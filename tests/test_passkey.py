"""Native HA checks with real WebAuthn fixtures and a synthetic Bluetooth lock."""

from copy import deepcopy
import asyncio
from datetime import datetime, timezone
from hashlib import sha256
import json
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock, patch

import cbor2
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from webauthn.helpers import base64url_to_bytes, bytes_to_base64url

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import Context

from yale_access_manager.config_flow import AccessOptionsFlow
from yale_access_manager.const import AccessError
from yale_access_manager.models import require_current_access
from yale_access_manager.passkey_api import handle_passkey
from yale_access_manager.unlock import PasskeyUnlock, bluetooth_target, canonical_origin

import test_integration as base
from test_integration import MemoryStore, TEMP

ORIGIN = "https://ha.example.test"
MAC = "AA:BB:CC:DD:EE:FF"


class Authenticator:
    """Create valid registration/assertion fixtures using standard crypto APIs."""

    def __init__(self, credential_id=b"synthetic-passkey"):
        self.key = ec.generate_private_key(ec.SECP256R1())
        self.credential_id = credential_id

    def response(self, start, *, register=False, origin=ORIGIN, uv=True, rp_id="ha.example.test", counter=1, cross_origin=False):
        client = json.dumps({"type": "webauthn.create" if register else "webauthn.get",
                             "challenge": start["public_key"]["challenge"], "origin": origin, "crossOrigin": cross_origin}).encode()
        flags = 0x01 | (0x04 if uv else 0) | (0x40 if register else 0)
        auth = sha256(rp_id.encode()).digest() + bytes([flags]) + (0 if register else counter).to_bytes(4, "big")
        response = {"clientDataJSON": bytes_to_base64url(client)}
        if register:
            public = self.key.public_key().public_numbers()
            cose = cbor2.dumps({1: 2, 3: -7, -1: 1, -2: public.x.to_bytes(32, "big"), -3: public.y.to_bytes(32, "big")})
            auth += bytes(16) + len(self.credential_id).to_bytes(2, "big") + self.credential_id + cose
            response["attestationObject"] = bytes_to_base64url(cbor2.dumps({"fmt": "none", "attStmt": {}, "authData": auth}))
        else:
            response.update(authenticatorData=bytes_to_base64url(auth), userHandle=bytes_to_base64url(b"user-1"),
                            signature=bytes_to_base64url(self.key.sign(auth + sha256(client).digest(), ec.ECDSA(hashes.SHA256()))))
        key = bytes_to_base64url(self.credential_id)
        return {"id": key, "rawId": key, "type": "public-key", "response": response}


class ScheduleChecks(unittest.TestCase):
    def test_temporary_boundaries_and_inactive_states(self):
        now = datetime(2026, 12, 26, 22, 47, tzinfo=timezone.utc)
        pin = {"state": "loaded", "accessType": "temporary", "accessTimes": "DTSTART=2026-12-26T22:47:00Z;DTEND=2026-12-26T23:00:00Z"}
        require_current_access(pin, now, None)
        for clock in (datetime(2026, 12, 26, 22, 46, tzinfo=timezone.utc), datetime(2026, 12, 26, 23, 0, tzinfo=timezone.utc)):
            with self.assertRaises(AccessError) as error:
                require_current_access(pin, clock, None)
            self.assertEqual(error.exception.code, "outside_schedule")
        for state in ("disabled", "created", "not_found", "enabling"):
            with self.assertRaises(AccessError):
                require_current_access({**pin, "state": state}, now, None)

    def test_weekday_lock_timezone_boundaries_and_unrecognized_schedules(self):
        pin = {"state": "loaded", "accessType": "recurring", "accessTimes": "STARTSEC=32400;ENDSEC=68400",
               "accessRecurrence": "FREQ=WEEKLY;INTERVAL=1;BYDAY=SA"}
        for clock in (datetime(2026, 12, 26, 14, 0, tzinfo=timezone.utc), datetime(2026, 12, 26, 22, 47, tzinfo=timezone.utc)):
            require_current_access(pin, clock, "America/Guayaquil")
        for clock in (datetime(2026, 12, 26, 13, 59, tzinfo=timezone.utc), datetime(2026, 12, 27, 0, 0, tzinfo=timezone.utc), datetime(2026, 12, 27, 18, 0, tzinfo=timezone.utc)):
            with self.assertRaises(AccessError) as error:
                require_current_access(pin, clock, "America/Guayaquil")
            self.assertEqual(error.exception.code, "outside_schedule")
        for candidate, zone in ((pin, None), (pin, "invalid/zone"), ({**pin, "accessRecurrence": "FREQ=DAILY;INTERVAL=1;BYDAY=SA"}, "UTC"),
                                ({**pin, "accessTimes": "STARTSEC=68400;ENDSEC=32400"}, "UTC"),
                                ({**pin, "accessType": "other"}, "UTC"),
                                ({"state": "loaded", "accessType": "temporary", "accessTimes": "DTSTART=2026-01-01;DTEND=2026-12-31"}, "UTC")):
            with self.assertRaises(AccessError) as error:
                require_current_access(candidate, datetime.now(timezone.utc), zone)
            self.assertEqual(error.exception.code, "schedule_unverifiable")

    def test_exact_https_origin(self):
        self.assertEqual(canonical_origin("https://HA.example.test:443/"), ORIGIN)
        self.assertEqual(canonical_origin("https://ha.example.test:8443"), ORIGIN + ":8443")
        for value in ("http://ha.example.test", "https://127.0.0.1", "https://user:password@ha.example.test", ORIGIN + "/path", ORIGIN + "?x=1", ORIGIN + "#x"):
            with self.assertRaises(AccessError):
                canonical_origin(value)


class PasskeyChecks(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        await base.NativeChecks.asyncSetUp(self)
        self.entry.options = {"passkey_enabled": True, "passkey_origin": ORIGIN, "bluetooth_entity_id": "lock.bluetooth"}
        self.api.detail = AsyncMock(return_value={"supportsEntryCodes": True, "accessSchedulesAllowed": True,
                                                 "HouseID": "test-house", "macAddress": MAC, "timeZone": "America/Guayaquil"})
        self.key = await self.manager.create({"name": "Test Guest", "pin": TEMP["pin"], "access_type": "always"})
        self.manager.accesses[self.key]["person_unique_id"] = "guest-person"
        self.hass.states.async_set("person.guest", "home", {"user_id": "user-1"})
        self.users = {"user-1": SimpleNamespace(id="user-1", is_active=True, system_generated=False,
                                              permissions=SimpleNamespace(check_entity=lambda entity_id, permission: True)),
                      "other": SimpleNamespace(id="other", is_active=True, system_generated=False,
                                               permissions=SimpleNamespace(check_entity=lambda entity_id, permission: True))}
        self.hass.auth = SimpleNamespace(async_get_user=AsyncMock(side_effect=lambda key: self.users.get(key)))
        self.entries["ble"] = SimpleNamespace(domain="yalexs_ble", state=ConfigEntryState.LOADED, data={"address": MAC})
        self.target = SimpleNamespace(id="ble-registry", config_entry_id="ble", platform="yalexs_ble", unique_id=MAC, disabled_by=None)
        registry = SimpleNamespace(async_get=lambda key: self.target if key == "lock.bluetooth" else None,
                                   async_get_entity_id=lambda domain, platform, key: "person.guest" if key == "guest-person" else None)
        self.enterContext(patch("yale_access_manager.unlock.er.async_get", return_value=registry))
        self.hass.states.async_set("lock.bluetooth", "locked")
        self.credential_store = MemoryStore()
        self.unlock = PasskeyUnlock(self.manager, store=self.credential_store)
        await self.unlock.load()
        self.manager.unlock = self.unlock
        self.context = Context(user_id="user-1")
        self.authenticator = Authenticator()
        self.calls = []
        async def unlock(call):
            self.calls.append(call)
            self.hass.states.async_set("lock.bluetooth", "unlocked")
        self.hass.services.async_register("lock", "unlock", unlock)

    async def asyncTearDown(self):
        self.unlock.close()
        await base.NativeChecks.asyncTearDown(self)

    async def register(self):
        start = await self.unlock.begin("user-1", "register", "Test phone")
        proof = self.authenticator.response(start, register=True)
        result = await self.unlock.finish("user-1", "register", start["transaction_id"], proof, self.context)
        self.assertEqual(result["status"], "registered")
        return next(iter(self.unlock.credentials))

    async def test_real_registration_assertion_bluetooth_context_and_no_pin_writes(self):
        key = await self.register()
        before = deepcopy(self.manager.accesses)
        writes = len(self.api.writes)
        start = await self.unlock.begin("user-1", "unlock")
        self.assertEqual(start["public_key"]["userVerification"], "required")
        self.assertEqual(len(start["public_key"]["allowCredentials"]), 1)
        result = await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(result["status"], "unlocked")
        self.assertEqual(len(self.calls), 1)
        self.assertEqual(self.calls[0].data, {"entity_id": "lock.bluetooth"})
        self.assertEqual(self.calls[0].context.user_id, "user-1")
        self.assertEqual(self.calls[0].context.parent_id, self.context.id)
        self.assertEqual(self.unlock.credentials[key]["sign_count"], 1)
        self.assertEqual(self.manager.accesses, before)
        self.assertEqual(len(self.api.writes), writes)
        with self.assertRaises(AccessError):
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(len(self.calls), 1)
        self.assertNotIn(TEMP["pin"], json.dumps(self.credential_store.data))
        self.assertNotIn("signature", json.dumps(self.credential_store.data))

    async def test_unlinked_inactive_and_outside_schedule_rejected_before_ceremony(self):
        with self.assertRaises(AccessError) as error:
            await self.unlock.begin("other", "unlock")
        self.assertEqual(error.exception.code, "access_not_linked")
        self.assertEqual(self.unlock.pending, {})
        self.api.entries[-1]["state"] = "disabled"
        with self.assertRaises(AccessError) as error:
            await self.unlock.begin("user-1", "register")
        self.assertEqual(error.exception.code, "access_inactive")
        self.api.entries[-1].update(state="loaded", accessType="temporary", accessTimes="DTSTART=2000-01-01T00:00:00Z;DTEND=2000-01-02T00:00:00Z")
        with self.assertRaises(AccessError) as error:
            await self.unlock.begin("user-1", "register")
        self.assertEqual(error.exception.code, "outside_schedule")
        self.assertEqual(self.unlock.pending, {})
        self.assertEqual(self.calls, [])

    async def test_external_owner_is_eligible_without_managed_permissions(self):
        del self.manager.accesses[self.key]["person_unique_id"]
        self.manager.external_links["external:external"] = {"person_unique_id": "guest-person", "user_id": "external-user"}
        await self.register()
        start = await self.unlock.begin("user-1", "unlock")
        self.assertEqual(self.unlock.pending[start["transaction_id"]]["snapshot"]["access_id"], "external:external")
        await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(len(self.calls), 1)
        self.assertNotIn("external:external", self.manager.accesses)

    async def test_bad_user_verification_origin_signature_and_handle_never_unlock(self):
        await self.register()
        for options in ({"uv": False}, {"origin": "https://other.example.test"}, {"rp_id": "other.example.test"}, {"cross_origin": True}, {"wrong_key": True}, {"wrong_handle": True}):
            with self.subTest(options=options):
                start = await self.unlock.begin("user-1", "unlock")
                proof = self.authenticator.response(start, **{key: value for key, value in options.items() if not key.startswith("wrong_")})
                if options.get("wrong_key"):
                    proof["response"]["signature"] = bytes_to_base64url(b"not a signature")
                if options.get("wrong_handle"):
                    proof["response"]["userHandle"] = bytes_to_base64url(b"other")
                with self.assertRaises(AccessError) as error:
                    await self.unlock.finish("user-1", "unlock", start["transaction_id"], proof, self.context)
                self.assertEqual(error.exception.code, "invalid_verification")
                self.assertNotIn(start["transaction_id"], self.unlock.pending)
        self.assertEqual(self.calls, [])

    async def test_permissions_links_schedule_and_identity_rechecked_after_assertion(self):
        await self.register()
        baseline = deepcopy(self.api.entries[-1])
        record = self.manager.accesses[self.key]
        for counter, kind in enumerate(("unlinked", "disabled", "expired", "identity", "revoked_user", "permission", "pending"), 1):
            with self.subTest(kind=kind):
                start = await self.unlock.begin("user-1", "unlock")
                if kind == "unlinked": record.pop("person_unique_id")
                if kind == "disabled": self.api.entries[-1]["state"] = "disabled"
                if kind == "expired": self.api.entries[-1].update(accessType="temporary", accessTimes="DTSTART=2000-01-01T00:00:00Z;DTEND=2000-01-02T00:00:00Z")
                if kind == "identity": self.api.entries[-1]["userID"] = "different-user"
                if kind == "revoked_user": self.users["user-1"].is_active = False
                if kind == "permission": self.users["user-1"].permissions.check_entity = lambda entity_id, permission: False
                if kind == "pending": record["operation"] = "unknown"
                with self.assertRaises(AccessError) as error:
                    await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start, counter=counter), self.context)
                self.assertEqual(error.exception.code, {"unlinked": "access_not_linked", "disabled": "access_inactive",
                                                       "expired": "outside_schedule", "identity": "identity_changed",
                                                       "revoked_user": "access_denied", "permission": "access_denied", "pending": "operation_pending"}[kind])
                self.api.entries[-1] = deepcopy(baseline)
                record["person_unique_id"], record["operation"] = "guest-person", "ready"
                self.users["user-1"].is_active = True
                self.users["user-1"].permissions.check_entity = lambda entity_id, permission: True
        self.assertEqual(self.calls, [])

    async def test_expiry_replay_cross_user_and_revocation(self):
        key = await self.register()
        start = await self.unlock.begin("user-1", "unlock")
        with self.assertRaises(AccessError):
            await self.unlock.finish("other", "unlock", start["transaction_id"], self.authenticator.response(start), Context(user_id="other"))
        self.unlock.pending[start["transaction_id"]]["expires"] = 0
        with self.assertRaises(AccessError) as error:
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(error.exception.code, "verification_expired")
        start = await self.unlock.begin("user-1", "unlock")
        with self.assertRaises(AccessError): await self.unlock.revoke("other", key)
        await self.unlock.revoke("user-1", key)
        with self.assertRaises(AccessError):
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(self.calls, [])

    async def test_cloud_failures_wrong_bluetooth_target_and_unavailability(self):
        for field, value in (("platform", "august"), ("unique_id", MAC + "_secure_mode"), ("unique_id", "00:00:00:00:00:00"), ("disabled_by", "user")):
            old = getattr(self.target, field)
            setattr(self.target, field, value)
            with self.assertRaises(AccessError) as error: await self.unlock.begin("user-1", "register")
            self.assertEqual(error.exception.code, "invalid_bluetooth_lock")
            setattr(self.target, field, old)
        self.hass.states.async_set("lock.bluetooth", "unavailable")
        with self.assertRaises(AccessError): await self.unlock.begin("user-1", "register")
        self.hass.states.async_set("lock.bluetooth", "locked")
        self.api.detail.side_effect = AccessError("cannot_connect")
        with self.assertRaises(AccessError) as error: await self.unlock.begin("user-1", "register")
        self.assertEqual(error.exception.code, "cannot_connect")
        self.assertEqual(self.calls, [])

    async def test_ambiguous_person_missing_credential_and_unload(self):
        with self.assertRaises(AccessError) as error: await self.unlock.begin("user-1", "unlock")
        self.assertEqual(error.exception.code, "passkey_required")
        self.manager.external_links["external:external"] = {"person_unique_id": "guest-person", "user_id": "external-user"}
        with self.assertRaises(AccessError) as error: await self.unlock.begin("user-1", "register")
        self.assertEqual(error.exception.code, "ambiguous_person")
        self.manager.external_links.clear()
        await self.register()
        start = await self.unlock.begin("user-1", "unlock")
        self.unlock.close()
        with self.assertRaises(AccessError):
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(self.calls, [])

    async def test_registration_origin_uv_and_store_roundtrip(self):
        for kwargs in ({"uv": False}, {"origin": "https://other.example.test"}, {"cross_origin": True}):
            start = await self.unlock.begin("user-1", "register")
            with self.assertRaises(AccessError):
                await self.unlock.finish("user-1", "register", start["transaction_id"], self.authenticator.response(start, register=True, **kwargs), self.context)
        self.assertEqual(self.unlock.credentials, {})
        key = await self.register()
        restarted = PasskeyUnlock(self.manager, store=self.credential_store)
        await restarted.load()
        self.assertEqual(restarted.credentials, self.unlock.credentials)
        self.assertEqual(restarted.pending, {})
        self.assertEqual(restarted.list_credentials("other"), [])
        self.assertNotIn("public_key", json.dumps(restarted.list_credentials("user-1")))
        await restarted.revoke("user-1", key)
        self.assertEqual(self.credential_store.data, {"credentials": {}})
        restarted.close()

    async def test_malformed_proofs_are_consumed_without_dispatch(self):
        await self.register()
        for proof in ({}, {"response": None}, {"response": {"clientDataJSON": bytes_to_base64url(b"[]")}},
                      {"response": {"clientDataJSON": "invalid"}}, {"id": [], "response": {"clientDataJSON": bytes_to_base64url(b"{}")}}):
            start = await self.unlock.begin("user-1", "unlock")
            with self.assertRaises(AccessError) as error:
                await self.unlock.finish("user-1", "unlock", start["transaction_id"], proof, self.context)
            self.assertEqual(error.exception.code, "invalid_verification")
            self.assertNotIn(start["transaction_id"], self.unlock.pending)
        self.assertEqual(self.calls, [])

    async def test_concurrent_replay_produces_exactly_one_bluetooth_call(self):
        await self.register()
        start = await self.unlock.begin("user-1", "unlock")
        proof = self.authenticator.response(start)
        results = await asyncio.gather(*[self.unlock.finish("user-1", "unlock", start["transaction_id"], proof, self.context) for _ in range(2)], return_exceptions=True)
        self.assertEqual(sum(isinstance(result, AccessError) for result in results), 1)
        self.assertEqual(len(self.calls), 1)

    async def test_schedule_change_and_expiry_during_final_read_do_not_unlock(self):
        await self.register()
        start = await self.unlock.begin("user-1", "unlock")
        self.api.entries[-1].update(accessType="temporary", accessTimes="DTSTART=2000-01-01T00:00:00Z;DTEND=2099-01-01T00:00:00Z")
        with self.assertRaises(AccessError) as error:
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(error.exception.code, "access_changed")
        self.api.entries[-1].update(accessType="always")
        self.api.entries[-1].pop("accessTimes")
        start = await self.unlock.begin("user-1", "unlock")
        detail = self.api.detail.return_value
        async def expire_during_read(lock_id):
            transaction["expires"] = 0
            return detail
        transaction = self.unlock.pending[start["transaction_id"]]
        self.api.detail.side_effect = expire_during_read
        with self.assertRaises(AccessError) as error:
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start, counter=2), self.context)
        self.assertEqual(error.exception.code, "verification_expired")
        self.assertEqual(self.calls, [])

    async def test_active_one_use_lease_and_option_changes_do_not_bypass_existing_flow(self):
        await self.register()
        record = self.manager.accesses[self.key]
        record["lease"] = {"started_at": "2000-01-01T00:00:00Z", "expires_at": "2099-01-01T00:00:00Z", "revoke": False}
        with self.assertRaises(AccessError) as error:
            await self.unlock.begin("user-1", "unlock")
        self.assertEqual(error.exception.code, "active_code_lease")
        record.pop("lease")
        start = await self.unlock.begin("user-1", "unlock")
        self.entry.options["passkey_enabled"] = False
        with self.assertRaises(AccessError) as error:
            await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(error.exception.code, "unlock_not_ready")
        self.assertEqual(self.calls, [])

    async def test_passkey_setup_failure_preserves_access_management(self):
        from yale_access_manager import async_setup_entry
        self.entry.state = ConfigEntryState.SETUP_IN_PROGRESS
        self.entries["source"] = SimpleNamespace(domain="august", entry_id="source", state=ConfigEntryState.LOADED)
        self.hass.data.pop("device_registry", None)
        from homeassistant.helpers import device_registry as dr
        self.devices["device"] = SimpleNamespace(identifiers={("august", "lock")}, config_entry_id="source")
        registry = SimpleNamespace(async_get=self.devices.get, async_get_or_create=Mock())
        self.hass.data[dr.DATA_REGISTRY] = registry
        self.hass.config_entries.async_forward_entry_setups = AsyncMock()
        with patch("yale_access_manager.create_api", AsyncMock(return_value=self.api)), \
                patch("yale_access_manager.AccessManager", return_value=self.manager), \
                patch("yale_access_manager.PasskeyUnlock.load", AsyncMock(side_effect=AccessError("journal_invalid"))):
            self.assertTrue(await async_setup_entry(self.hass, self.entry))
        self.assertIsNone(self.manager.unlock)
        self.assertEqual(self.manager.passkey_error, "journal_invalid")
        self.assertFalse(self.api.closed)
        self.assertIn(self.key, self.manager.accesses)

    async def test_panel_registration_uses_native_static_paths_and_is_idempotent(self):
        from yale_access_manager.passkey_api import remove_unused_panel, setup_panel
        hass = SimpleNamespace(data={}, http=SimpleNamespace(async_register_static_paths=AsyncMock()),
                               config_entries=SimpleNamespace(async_entries=lambda domain: []))
        with patch("yale_access_manager.passkey_api.panel_custom.async_register_panel", AsyncMock()) as register:
            await setup_panel(hass)
            await setup_panel(hass)
            register.assert_awaited_once()
            with patch("yale_access_manager.passkey_api.frontend.async_remove_panel") as remove:
                remove_unused_panel(hass, "manager")
                remove.assert_called_once_with(hass, "yale-access")
            await setup_panel(hass)
        self.assertEqual(register.await_count, 2)
        self.assertEqual(register.call_args.kwargs["frontend_url_path"], "yale-access")
        self.assertFalse(register.call_args.kwargs["require_admin"])
        self.assertRegex(register.call_args.kwargs["module_url"], r"^/yale_access_manager/passkey-panel\.js\?v=\d+\.\d+\.\d+")
        hass.http.async_register_static_paths.assert_awaited_once()

    async def test_service_acceptance_without_state_confirmation_is_not_success_and_no_retry(self):
        await self.register()
        async def no_confirmation(call): self.calls.append(call)
        self.hass.services.async_register("lock", "unlock", no_confirmation)
        start = await self.unlock.begin("user-1", "unlock")
        with patch("yale_access_manager.unlock.CONFIRM_SECONDS", 0.03):
            result = await self.unlock.finish("user-1", "unlock", start["transaction_id"], self.authenticator.response(start), self.context)
        self.assertEqual(result["status"], "unconfirmed")
        self.assertEqual(len(self.calls), 1)
        self.assertEqual(self.calls[0].data["entity_id"], "lock.bluetooth")

    async def test_websocket_identity_is_connection_user_and_status_does_not_prompt(self):
        connection = SimpleNamespace(user=self.users["other"], send_result=Mock(), send_error=Mock(), context=lambda msg: Context(user_id="other"))
        # async_response schedules a task; call its documented wrapper's coroutine.
        await handle_passkey.__wrapped__(self.hass, connection, {"id": 1, "operation": "status", "entry_id": "manager"})
        result = connection.send_result.call_args.args[1]
        self.assertFalse(result["eligible"])
        self.assertEqual(result["reason"], "access_not_linked")
        self.assertEqual(result["credentials"], [])
        self.assertEqual(self.unlock.pending, {})

    async def test_options_validate_bluetooth_and_management_preserves_settings(self):
        flow = AccessOptionsFlow()
        flow.hass, flow.flow_id, flow.handler = self.hass, "passkey-settings", "manager"
        result = await flow.async_step_passkey_unlock({"passkey_enabled": True, "passkey_origin": ORIGIN, "bluetooth_entity_id": "lock.bluetooth"})
        self.assertEqual(result["data"], self.entry.options)
        self.target.unique_id = MAC + "_secure_mode"
        result = await flow.async_step_passkey_unlock({"passkey_enabled": True, "passkey_origin": ORIGIN, "bluetooth_entity_id": "lock.bluetooth"})
        self.assertEqual(result["errors"], {"base": "invalid_bluetooth_lock"})
        self.target.unique_id = MAC
        flow._mode = "update_access"
        flow._access_id = self.key
        flow._draft = {"name": "Test Guest", "pin": "234567", "access_type": "always"}
        result = await flow._apply("details")
        self.assertEqual(result["data"], self.entry.options)

    async def test_device_type_persists_with_legacy_store_compatibility(self):
        start = await self.unlock.begin("user-1", "register", "My Pixel", device_type="phone")
        response = self.authenticator.response(start, register=True)
        await self.unlock.finish("user-1", "register", start["transaction_id"], response, self.context)
        creds = self.unlock.list_credentials("user-1")
        self.assertEqual(creds[0]["device_type"], "phone")
        # Legacy credentials without device_type must remain loadable.
        stored = self.unlock.store.data["credentials"][creds[0]["credential_id"]]
        stored.pop("device_type")
        reloaded = PasskeyUnlock(self.manager, store=self.unlock.store)
        await reloaded.load()
        self.assertEqual(reloaded.list_credentials("user-1")[0]["device_type"], "passkey")
        # USB/NFC transport without internal classifies as hardware security key.
        second = Authenticator(b"second-passkey")
        start2 = await reloaded.begin("user-1", "register", "Key", device_type="desktop")
        resp2 = second.response(start2, register=True)
        resp2["response"]["transports"] = ["usb", "nfc"]
        await reloaded.finish("user-1", "register", start2["transaction_id"], resp2, self.context)
        by_name = {c["name"]: c["device_type"] for c in reloaded.list_credentials("user-1")}
        self.assertEqual(by_name["Key"], "security_key")

    async def test_status_reports_linked_access_identity_for_linked_user_only(self):
        linked_conn = SimpleNamespace(user=self.users["user-1"], send_result=Mock(), send_error=Mock(), context=lambda msg: Context(user_id="user-1"))
        await handle_passkey.__wrapped__(self.hass, linked_conn, {"id": 1, "operation": "status", "entry_id": "manager"})
        linked_res = linked_conn.send_result.call_args.args[1]
        self.assertTrue(linked_res["eligible"])
        self.assertEqual(linked_res["access_name"], "Test Guest")
        self.assertEqual(linked_res["access_type"], "always")
        self.assertTrue(linked_res["access_managed"])
        self.assertEqual(linked_res["access_schedule"]["access_type"], "always")
        self.assertNotIn("pin", linked_res["access_schedule"])
        self.assertEqual(linked_res["person_entity_id"], "person.guest")

        unlinked_conn = SimpleNamespace(user=self.users["other"], send_result=Mock(), send_error=Mock(), context=lambda msg: Context(user_id="other"))
        await handle_passkey.__wrapped__(self.hass, unlinked_conn, {"id": 2, "operation": "status", "entry_id": "manager"})
        unlinked_res = unlinked_conn.send_result.call_args.args[1]
        self.assertFalse(unlinked_res["eligible"])
        self.assertNotIn("access_name", unlinked_res)
