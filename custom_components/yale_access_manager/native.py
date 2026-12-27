"""Delegated Android device signatures; no general HA token on the phone.

Native signing adapted from Protected Actions 427a1af (Apache-2.0).
The Android client must enforce strong biometric authentication for each use.
Signature verification alone is not hardware/app attestation. See NOTICE.
"""

import asyncio
import hmac
import json
import secrets
import time
from hashlib import sha256

from cryptography import x509
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import Context
from homeassistant.helpers.storage import Store
from webauthn.helpers import base64url_to_bytes, bytes_to_base64url

from .const import DOMAIN, AccessError
from .unlock import AccessPolicy, CEREMONY_SECONDS, canonical_origin

PACKAGE = "com.dbustosrc.yaleaccess"
BINDING = ("access_id", "yale_user_id", "person_unique_id")


def public_key(value):
    try:
        if not isinstance(value, str) or len(value) > 256:
            raise ValueError
        key = serialization.load_der_public_key(base64url_to_bytes(value))
        if not isinstance(key, ec.EllipticCurvePublicKey) or not isinstance(key.curve, ec.SECP256R1):
            raise ValueError
        return key
    except (ValueError, TypeError):
        raise AccessError("invalid_verification") from None


def fingerprint(value):
    return sha256(public_key(value).public_bytes(serialization.Encoding.DER,
                                                serialization.PublicFormat.SubjectPublicKeyInfo)).hexdigest()


def verify(value, signature, payload):
    try:
        if not isinstance(signature, str) or len(signature) > 128:
            raise ValueError
        public_key(value).verify(base64url_to_bytes(signature), payload, ec.ECDSA(hashes.SHA256()))
    except (ValueError, TypeError, InvalidSignature):
        raise AccessError("invalid_verification") from None


def validate_ca(pem):
    try:
        if not isinstance(pem, str) or len(pem) > 8192 or "PRIVATE" in pem:
            raise ValueError
        cert = x509.load_pem_x509_certificate(pem.encode())
        if not cert.extensions.get_extension_for_class(x509.BasicConstraints).value.ca:
            raise ValueError
        return cert.public_bytes(serialization.Encoding.PEM).decode()
    except (ValueError, TypeError, x509.ExtensionNotFound):
        raise AccessError("invalid_native_ca") from None


class NativeUnlock(AccessPolicy):
    event_prefix = "native_unlock"

    def __init__(self, manager, *, store=None):
        self.manager, self.hass, self.entry = manager, manager.hass, manager.entry
        self.origin = canonical_origin(self.entry.options.get("native_origin", ""))
        self.ca = validate_ca(self.entry.options.get("native_ca", ""))
        self.entity_id = self.entry.options.get("bluetooth_entity_id", "")
        self.dry_run = self.entry.options.get("native_dry_run", True)
        if type(self.dry_run) is not bool:
            raise AccessError("invalid_verification")
        self.store = store or Store(self.hass, 1, f"{DOMAIN}.native.{sha256(manager.lock_id.encode()).hexdigest()}",
                                    private=True, atomic_writes=True)
        self.devices, self.invitations, self.pending = {}, {}, {}
        self.recent = {}
        self.lock = asyncio.Lock()
        self.closed = False

    def ready(self):
        options = self.entry.options
        if (self.closed or self.entry.state is not ConfigEntryState.LOADED
                or self.hass.config_entries.async_get_entry(self.entry.entry_id) is not self.entry
                or not options.get("native_enabled") or options.get("native_origin") != self.origin
                or options.get("native_ca") != self.ca or options.get("bluetooth_entity_id") != self.entity_id
                or options.get("native_dry_run", True) != self.dry_run):
            raise AccessError("unlock_not_ready")

    def close(self):
        self.closed = True
        self.invitations.clear()
        self.pending.clear()
        self.recent.clear()

    async def load(self):
        data = await self.store.async_load()
        if data is None:
            return
        try:
            if set(data) != {"devices"} or not isinstance(data["devices"], dict) or len(data["devices"]) > 50:
                raise ValueError
            for key, record in data["devices"].items():
                if (not isinstance(key, str) or len(key) != 32 or not isinstance(record, dict)
                        or set(record) != {"name", "user_id", "public_key", "approved", "binding"}
                        or type(record["approved"]) is not bool or not isinstance(record["binding"], dict)
                        or set(record["binding"]) != set(BINDING)
                        or any(not isinstance(record[f], str) or not record[f] for f in ("name", "user_id", "public_key"))
                        or any(not isinstance(record["binding"][f], str) or not record["binding"][f] for f in BINDING)):
                    raise ValueError
                public_key(record["public_key"])
        except (ValueError, TypeError, KeyError, AccessError):
            raise AccessError("journal_invalid") from None
        self.devices = data["devices"]

    async def save(self):
        await self.store.async_save({"devices": self.devices})

    def prune(self):
        now = time.monotonic()
        self.pending = {key: value for key, value in self.pending.items() if value["expires"] > now}
        self.invitations = {key: value for key, value in self.invitations.items() if value["expires"] > now}

    async def invitation(self, user_id, name):
        async with self.lock, self.manager.operation_lock:
            self.prune()
            if not isinstance(name, str) or not name.strip() or len(name) > 80 or any(ord(c) < 32 for c in name):
                raise AccessError("invalid_name")
            if len(self.devices) >= 50 or len(self.invitations) >= 20:
                raise AccessError("credential_limit")
            snapshot = await self.authorize(user_id)
            identifier, token = secrets.token_urlsafe(24), secrets.token_urlsafe(32)
            payload = secrets.token_bytes(32)
            self.invitations[identifier] = {"token": sha256(token.encode()).digest(), "payload": payload,
                "user_id": user_id, "name": name.strip(), "snapshot": snapshot, "expires": time.monotonic() + 300}
            return {"version": 1, "origin": self.origin, "ca": self.ca, "entry_id": self.entry.entry_id,
                    "invitation_id": identifier, "token": token, "payload": bytes_to_base64url(payload),
                    "lock_name": self.entry.title, "expires_at": int(time.time()) + 300}

    async def enroll(self, invitation_id, token, key, signature):
        async with self.lock, self.manager.operation_lock:
            self.ready()
            invitation = self.invitations.get(invitation_id)
            if (invitation is None or not isinstance(token, str) or len(token) > 128
                    or not hmac.compare_digest(invitation["token"], sha256(token.encode()).digest())):
                raise AccessError("invalid_verification")
            self.invitations.pop(invitation_id)
            if time.monotonic() >= invitation["expires"]:
                raise AccessError("verification_expired")
            verify(key, signature, invitation["payload"])
            if any(fingerprint(record["public_key"]) == fingerprint(key) for record in self.devices.values()) or len(self.devices) >= 50:
                raise AccessError("credential_exists")
            snapshot = await self.authorize(invitation["user_id"])
            if snapshot != invitation["snapshot"]:
                raise AccessError("access_changed")
            if time.monotonic() >= invitation["expires"]:
                raise AccessError("verification_expired")
            identifier = secrets.token_urlsafe(24)
            self.devices[identifier] = {"name": invitation["name"], "user_id": invitation["user_id"],
                "public_key": key, "approved": False, "binding": {f: snapshot[f] for f in BINDING}}
            await self.save()
            return {"device_id": identifier, "fingerprint": fingerprint(key), "status": "awaiting_approval"}

    def device(self, device_id):
        self.ready()
        record = self.devices.get(device_id)
        if record is None or not record["approved"]:
            raise AccessError("access_denied")
        return record

    def list_devices(self):
        self.ready()
        return [{"device_id": key, "name": value["name"], "user_id": value["user_id"],
                 "approved": value["approved"], "fingerprint": fingerprint(value["public_key"])}
                for key, value in self.devices.items()]

    async def approve(self, device_id, expected_fingerprint):
        async with self.lock, self.manager.operation_lock:
            self.ready()
            record = self.devices.get(device_id)
            if record is None or fingerprint(record["public_key"]) != expected_fingerprint:
                raise AccessError("invalid_verification")
            snapshot = await self.authorize(record["user_id"])
            if any(snapshot[f] != record["binding"][f] for f in BINDING):
                raise AccessError("identity_changed")
            record["approved"] = True
            try:
                await self.save()
            except Exception:
                record["approved"] = False
                raise
            return {"status": "approved"}

    async def revoke(self, device_id):
        async with self.lock:
            self.ready()
            if device_id not in self.devices:
                raise AccessError("invalid_verification")
            del self.devices[device_id]
            self.recent.pop(device_id, None)
            self.pending = {key: value for key, value in self.pending.items() if value["device_id"] != device_id}
            await self.save()
            return {"status": "revoked"}

    def request_data(self, transaction_id, device_id):
        self.device(device_id)
        item = self.pending.get(transaction_id)
        if item is None or item["device_id"] != device_id:
            raise AccessError("invalid_verification")
        if time.monotonic() >= item["expires"]:
            self.pending.pop(transaction_id)
            raise AccessError("verification_expired")
        return {"transaction_id": transaction_id, "payload": bytes_to_base64url(item["payload"]),
                "lock_name": self.entry.title, "dry_run": self.dry_run,
                "expires_in": max(0, int(item["expires"] - time.monotonic()))}

    def limit_requests(self, device_id):
        now = time.monotonic()
        recent = [clock for clock in self.recent.get(device_id, []) if clock > now - 60]
        if len(recent) >= 6:
            raise AccessError("native_rate_limited")
        self.recent[device_id] = [*recent, now]

    async def begin(self, device_id):
        async with self.lock, self.manager.operation_lock:
            self.prune()
            record = self.device(device_id)
            self.limit_requests(device_id)
            snapshot = await self.authorize(record["user_id"])
            if any(snapshot[f] != record["binding"][f] for f in BINDING):
                raise AccessError("identity_changed")
            for key, item in self.pending.items():
                if item["device_id"] == device_id:
                    if item["snapshot"] != snapshot:
                        self.pending.pop(key)
                        raise AccessError("access_changed")
                    return self.request_data(key, device_id)
            if len(self.pending) >= 50:
                raise AccessError("credential_limit")
            identifier = secrets.token_urlsafe(24)
            # The signed bytes are server-generated and immutable; no caller-supplied action.
            payload = json.dumps({"v": 1, "nonce": secrets.token_urlsafe(32), "request": identifier,
                                  "entry": self.entry.entry_id, "device": device_id,
                                  "purpose": "verify" if self.dry_run else "unlock"}, sort_keys=True).encode()
            self.pending[identifier] = {"device_id": device_id, "payload": payload, "snapshot": snapshot,
                                        "expires": time.monotonic() + CEREMONY_SECONDS}
            return self.request_data(identifier, device_id)

    async def read(self, device_id, transaction_id):
        async with self.lock, self.manager.operation_lock:
            record = self.device(device_id)
            self.limit_requests(device_id)
            self.request_data(transaction_id, device_id)
            if await self.authorize(record["user_id"]) != self.pending[transaction_id]["snapshot"]:
                self.pending.pop(transaction_id)
                raise AccessError("access_changed")
            return self.request_data(transaction_id, device_id)

    async def finish(self, device_id, transaction_id, signature):
        async with self.lock, self.manager.operation_lock:
            record = self.device(device_id)
            item = self.pending.get(transaction_id)
            if item is None or item["device_id"] != device_id:
                raise AccessError("invalid_verification")
            self.pending.pop(transaction_id)
            if time.monotonic() >= item["expires"]:
                raise AccessError("verification_expired")
            verify(record["public_key"], signature, item["payload"])
            snapshot = await self.authorize(record["user_id"])
            if snapshot != item["snapshot"]:
                raise AccessError("access_changed")
            if time.monotonic() >= item["expires"]:
                raise AccessError("verification_expired")
            if self.dry_run:
                self.manager.emit(snapshot["access_id"], "native_approval_verified")
                return {"status": "verified"}
            return await self.dispatch(snapshot, Context(user_id=record["user_id"]))

    async def request_notification(self, device_id):
        result = await self.begin(device_id)
        record = self.device(device_id)
        service = self.manager.notification_service(record["binding"]["access_id"])
        identifier = result["transaction_id"]
        uri = self.intent_uri(device_id, identifier)
        try:
            await self.hass.services.async_call("notify", service, {
                "title": "Yale Access", "message": "Verifica tu identidad para autorizar la solicitud.",
                "data": {"tag": f"yale-native-{device_id}", "ttl": 0, "priority": "high",
                         "clickAction": uri, "actions": [{"action": "URI", "title": "Verificar", "uri": uri}]}}, blocking=True)
        except Exception:
            self.pending.pop(identifier, None)
            raise AccessError("native_notification_failed") from None
        return {"status": "requested", "expires_in": result["expires_in"], "dry_run": self.dry_run}

    @staticmethod
    def intent_uri(device_id, transaction_id):
        return f"intent://approve?device={device_id}&request={transaction_id}#Intent;scheme=yaleaccess;package={PACKAGE};end"

    async def open_on_phone(self, user_id, device_id):
        """A direct launch is bound to the authenticated HA account, not an admin-selected user."""
        if self.device(device_id)["user_id"] != user_id:
            raise AccessError("access_denied")
        result = await self.begin(device_id)
        return {"status": "ready", "intent_uri": self.intent_uri(device_id, result["transaction_id"]),
                "expires_in": result["expires_in"], "dry_run": result["dry_run"]}
