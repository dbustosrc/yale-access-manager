"""User-bound WebAuthn approval and one Bluetooth unlock, without PIN writes.

WebAuthn ceremony pattern adapted from vlcak/home-assistant-protected-actions
revision 427a1af7c6671d5029a3b926b94c9d5ee2140ccb (Apache-2.0).
Modified for Yale access eligibility, Bluetooth-only dispatch and HA lifecycle.
See NOTICE and licenses/Apache-2.0.txt.
"""

import asyncio
from datetime import datetime, timezone
from functools import partial
from hashlib import sha256
from ipaddress import ip_address
import json
import logging
import re
import secrets
import time
from urllib.parse import urlsplit

from webauthn import (generate_authentication_options, generate_registration_options,
                      options_to_json, verify_authentication_response, verify_registration_response)
from webauthn.helpers import base64url_to_bytes, bytes_to_base64url
from webauthn.helpers.exceptions import WebAuthnException
from webauthn.helpers.structs import (AuthenticatorSelectionCriteria, PublicKeyCredentialDescriptor,
                                     ResidentKeyRequirement, UserVerificationRequirement)

from homeassistant.auth.permissions.const import POLICY_CONTROL
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import Context, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.storage import Store

from .const import DOMAIN, AccessError
from .models import require_current_access, saved

_LOGGER = logging.getLogger(__name__)
CEREMONY_SECONDS = 60
CONFIRM_SECONDS = 15
MAX_CREDENTIALS = 10
PANEL_PATH = "yale-access"
DEVICE_TYPES = ("phone", "tablet", "desktop", "security_key", "passkey")
CREDENTIAL_REQUIRED_FIELDS = {"user_id", "name", "public_key", "sign_count", "origin"}
CREDENTIAL_ALLOWED_FIELDS = CREDENTIAL_REQUIRED_FIELDS | {"device_type"}


def canonical_origin(value: str) -> str:
    """Use one exact HTTPS origin; a self-hosted trusted certificate is supported."""
    try:
        parts = urlsplit(value)
        host = parts.hostname
        if (parts.scheme != "https" or not host or parts.username or parts.password
                or parts.path not in ("", "/") or parts.query or parts.fragment
                or not re.fullmatch(r"[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?", host)):
            raise ValueError
        try:
            ip_address(host)
        except ValueError:
            pass
        else:
            raise ValueError
        return f"https://{host}" + (f":{parts.port}" if parts.port not in (None, 443) else "")
    except (ValueError, TypeError, AttributeError):
        raise AccessError("invalid_origin") from None


def bluetooth_target(hass, entity_id: str, mac: str):
    """Reject cloud entities, secure-mode controls and a different physical lock."""
    entity = er.async_get(hass).async_get(entity_id)
    entry = hass.config_entries.async_get_entry(entity.config_entry_id) if entity else None
    expected = str(mac).upper()
    if (not re.fullmatch(r"(?:[0-9A-F]{2}:){5}[0-9A-F]{2}", expected)
            or entity is None or entity.platform != "yalexs_ble" or not entity_id.startswith("lock.")
            or entity.disabled_by is not None or entity.unique_id.upper() != expected
            or entry is None or entry.domain != "yalexs_ble" or entry.state is not ConfigEntryState.LOADED
            or str(entry.data.get("address", "")).upper() != expected):
        raise AccessError("invalid_bluetooth_lock")
    return entity


class PasskeyUnlock:
    """All approvals terminate here; no caller-supplied user, action or target."""

    def __init__(self, manager, *, store=None):
        self.manager, self.hass, self.entry = manager, manager.hass, manager.entry
        self.origin = canonical_origin(self.entry.options["passkey_origin"])
        self.entity_id = self.entry.options["bluetooth_entity_id"]
        self.rp_id = urlsplit(self.origin).hostname
        self.store = store or Store(self.hass, 1, f"{DOMAIN}.passkeys.{sha256(manager.lock_id.encode()).hexdigest()}",
                                    private=True, atomic_writes=True)
        self.credentials = {}
        self.pending = {}
        self.lock = asyncio.Lock()
        self.closed = False

    async def load(self):
        data = await self.store.async_load()
        if data is None:
            return
        if not isinstance(data, dict) or set(data) != {"credentials"} or not isinstance(data["credentials"], dict):
            raise AccessError("journal_invalid")
        for key, record in data["credentials"].items():
            if (not isinstance(record, dict)
                    or not CREDENTIAL_REQUIRED_FIELDS.issubset(record)
                    or not set(record).issubset(CREDENTIAL_ALLOWED_FIELDS)
                    or any(not isinstance(record[field], str) or not record[field] for field in ("user_id", "name", "public_key", "origin"))
                    or ("device_type" in record and record["device_type"] not in DEVICE_TYPES)
                    or type(record["sign_count"]) is not int or record["sign_count"] < 0):
                raise AccessError("journal_invalid")
            try:
                if not base64url_to_bytes(key) or not base64url_to_bytes(record["public_key"]):
                    raise ValueError
                canonical_origin(record["origin"])
            except (ValueError, TypeError, AccessError):
                raise AccessError("journal_invalid") from None
        self.credentials = data["credentials"]

    async def save(self):
        await self.store.async_save({"credentials": self.credentials})

    def close(self):
        self.closed = True
        self.pending.clear()

    def ready(self):
        options = self.entry.options
        if (self.closed or self.entry.state is not ConfigEntryState.LOADED
                or self.hass.config_entries.async_get_entry(self.entry.entry_id) is not self.entry
                or not options.get("passkey_enabled") or options.get("passkey_origin") != self.origin
                or options.get("bluetooth_entity_id") != self.entity_id):
            raise AccessError("unlock_not_ready")

    def linked_access(self, user_id):
        links = {**self.manager.accesses, **self.manager.external_links}
        found = []
        for key, record in links.items():
            person_id = self.manager.person_entity(key)
            state = self.hass.states.get(person_id) if person_id else None
            if state and state.attributes.get("user_id") == user_id:
                found.append((key, record, person_id))
        if len(found) != 1:
            raise AccessError("access_not_linked" if not found else "ambiguous_person")
        return found[0]

    async def authorize(self, user_id):
        """Caller holds manager.operation_lock; re-read Yale and resolve links last."""
        self.ready()
        self.linked_access(user_id)  # Reject unlinked users before cloud reads or a prompt.
        self.manager.ensure_idle()
        items = await self.manager.raw()
        detail = await self.manager.api.detail(self.manager.lock_id)
        user = await self.hass.auth.async_get_user(user_id)
        self.ready()
        if user is None or not user.is_active or user.system_generated:
            raise AccessError("access_denied")
        key, record, person_id = self.linked_access(user_id)
        if record.get("lease"):
            # The existing one-use PIN flow owns consumption/revocation until its lease finishes.
            raise AccessError("active_code_lease")
        if key in self.manager.accesses:
            pin = self.manager.owned(items, key)
        else:
            matches = [item for item in items if f"external:{item.get('_id', '')}" == key]
            if len(matches) != 1:
                raise AccessError("access_inactive")
            pin = matches[0]
        if pin is None:
            raise AccessError("access_inactive")
        if not record.get("user_id") or record["user_id"] != pin.get("userID"):
            raise AccessError("identity_changed")
        now = datetime.now(timezone.utc)
        require_current_access(pin, now, detail.get("timeZone"))
        target = bluetooth_target(self.hass, self.entity_id, detail.get("macAddress"))
        if not user.permissions.check_entity(self.entity_id, POLICY_CONTROL):
            raise AccessError("access_denied")
        state = self.hass.states.get(self.entity_id)
        if state is None or state.state not in ("locked", "unlocked"):
            raise AccessError("bluetooth_unavailable")
        return {"access_id": key, "yale_user_id": record["user_id"], "person_entity_id": person_id,
                "person_unique_id": record["person_unique_id"], "metadata": saved(pin),
                "bluetooth_registry_id": target.id}

    def list_credentials(self, user_id):
        return [{"credential_id": key, "name": record["name"], "origin": record["origin"],
                 "device_type": record.get("device_type", "passkey")}
                for key, record in self.credentials.items() if record["user_id"] == user_id]

    def descriptors(self, user_id):
        return [PublicKeyCredentialDescriptor(id=base64url_to_bytes(key))
                for key, record in self.credentials.items()
                if record["user_id"] == user_id and record["origin"] == self.origin]

    async def begin(self, user_id, kind, name="Passkey", device_type=None):
        async with self.lock, self.manager.operation_lock:
            snapshot = await self.authorize(user_id)
            if kind == "register" and (not name.strip() or len(name) > 80 or any(ord(c) < 32 for c in name)):
                raise AccessError("invalid_name")
            if device_type is not None and device_type not in DEVICE_TYPES:
                device_type = None
            descriptors = self.descriptors(user_id)
            if kind == "register":
                if len(self.list_credentials(user_id)) >= MAX_CREDENTIALS:
                    raise AccessError("credential_limit")
            elif not descriptors:
                raise AccessError("passkey_required")
            elif self.hass.states.get(self.entity_id).state == "unlocked":
                raise AccessError("already_unlocked")
            challenge = secrets.token_bytes(32)
            if kind == "register":
                options = generate_registration_options(
                    rp_id=self.rp_id, rp_name="Yale Access Manager", user_id=user_id.encode(),
                    user_name=self.hass.states.get(snapshot["person_entity_id"]).attributes.get("friendly_name", user_id),
                    challenge=challenge, timeout=CEREMONY_SECONDS * 1000, exclude_credentials=descriptors,
                    authenticator_selection=AuthenticatorSelectionCriteria(
                        resident_key=ResidentKeyRequirement.PREFERRED, user_verification=UserVerificationRequirement.REQUIRED))
            else:
                options = generate_authentication_options(
                    rp_id=self.rp_id, challenge=challenge, timeout=CEREMONY_SECONDS * 1000,
                    allow_credentials=descriptors, user_verification=UserVerificationRequirement.REQUIRED)
            self.pending = {key: value for key, value in self.pending.items()
                            if value["expires"] > time.monotonic() and value["user_id"] != user_id}
            transaction = secrets.token_urlsafe(24)
            self.pending[transaction] = {"user_id": user_id, "kind": kind, "challenge": challenge,
                                         "snapshot": snapshot, "expires": time.monotonic() + CEREMONY_SECONDS,
                                         "name": name.strip(), "device_type": device_type}
            return {"transaction_id": transaction, "public_key": json.loads(options_to_json(options))}

    async def finish(self, user_id, kind, transaction_id, credential, context):
        async with self.lock:
            self.ready()
            if context.user_id != user_id:
                raise AccessError("access_denied")
            transaction = self.pending.get(transaction_id)
            if (transaction is None or transaction["user_id"] != user_id or transaction["kind"] != kind):
                raise AccessError("invalid_verification")
            self.pending.pop(transaction_id)  # Consume even rejected proofs; never dispatch twice.
            if time.monotonic() >= transaction["expires"]:
                raise AccessError("verification_expired")
            try:
                client = json.loads(base64url_to_bytes(credential["response"]["clientDataJSON"]))
                if client.get("crossOrigin", False) is not False:
                    raise ValueError
                if kind == "register":
                    verifier = partial(verify_registration_response, credential=credential,
                                       expected_challenge=transaction["challenge"], expected_rp_id=self.rp_id,
                                       expected_origin=self.origin, require_user_verification=True)
                else:
                    record = self.credentials.get(credential["id"])
                    if record is None or record["user_id"] != user_id or record["origin"] != self.origin:
                        raise ValueError
                    handle = credential["response"].get("userHandle")
                    if handle is not None and base64url_to_bytes(handle) != user_id.encode():
                        raise ValueError
                    verifier = partial(verify_authentication_response, credential=credential,
                                       expected_challenge=transaction["challenge"], expected_rp_id=self.rp_id,
                                       expected_origin=self.origin, credential_public_key=base64url_to_bytes(record["public_key"]),
                                       credential_current_sign_count=record["sign_count"], require_user_verification=True)
                verified = await self.hass.async_add_executor_job(verifier)
            except (WebAuthnException, ValueError, TypeError, KeyError, AttributeError):
                raise AccessError("invalid_verification") from None
            if time.monotonic() >= transaction["expires"]:
                raise AccessError("verification_expired")
            if kind != "register":
                record["sign_count"] = verified.new_sign_count
                await self.save()
            async with self.manager.operation_lock:
                snapshot = await self.authorize(user_id)
                if snapshot != transaction["snapshot"]:
                    raise AccessError("access_changed")
                if time.monotonic() >= transaction["expires"]:
                    raise AccessError("verification_expired")
                if kind == "register":
                    key = bytes_to_base64url(verified.credential_id)
                    if key in self.credentials:
                        raise AccessError("credential_exists")
                    record = {"user_id": user_id, "name": transaction["name"],
                              "public_key": bytes_to_base64url(verified.credential_public_key),
                              "sign_count": verified.sign_count, "origin": self.origin}
                    transports = credential.get("response", {}).get("transports") or []
                    if isinstance(transports, list) and any(t in ("usb", "nfc", "ble") for t in transports) and "internal" not in transports:
                        resolved_type = "security_key"
                    else:
                        resolved_type = transaction.get("device_type")
                    if resolved_type in DEVICE_TYPES:
                        record["device_type"] = resolved_type
                    self.credentials[key] = record
                    await self.save()
                    return {"status": "registered"}
                return await self.dispatch(snapshot, context)

    async def revoke(self, user_id, credential_id):
        async with self.lock:
            self.ready()
            record = self.credentials.get(credential_id)
            if record is None or record["user_id"] != user_id:
                raise AccessError("invalid_verification")
            del self.credentials[credential_id]
            self.pending = {key: value for key, value in self.pending.items() if value["user_id"] != user_id}
            await self.save()
            return {"status": "revoked"}

    async def dispatch(self, snapshot, context):
        """A service return is not physical confirmation; no cloud fallback or retry."""
        self.ready()
        if self.hass.states.get(self.entity_id).state == "unlocked":
            return {"status": "already_unlocked"}
        observed = self.hass.loop.create_future()

        @callback
        def changed(event):
            state = event.data.get("new_state")
            if state and state.state == "unlocked" and not observed.done():
                observed.set_result(True)

        cancel = async_track_state_change_event(self.hass, [self.entity_id], changed)
        status = "unconfirmed"
        try:
            async with asyncio.timeout(CONFIRM_SECONDS):
                await self.hass.services.async_call("lock", "unlock", {"entity_id": self.entity_id}, blocking=True,
                                                   context=Context(user_id=context.user_id, parent_id=context.id))
                if self.hass.states.get(self.entity_id).state == "unlocked":
                    status = "unlocked"
                else:
                    await observed
                    status = "unlocked"
        except Exception as exc:
            _LOGGER.warning("Bluetooth unlock result unconfirmed (%s); inspect lock state before another request", type(exc).__name__)
        finally:
            cancel()
            if not observed.done():
                observed.cancel()
        kind = "passkey_unlock_confirmed" if status == "unlocked" else "passkey_unlock_unconfirmed"
        self.manager.emit(snapshot["access_id"], kind)
        return {"status": status}
