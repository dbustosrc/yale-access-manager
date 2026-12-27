"""Native device proof and delegated API checks. All actuator IO is synthetic."""

import asyncio
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import json
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID
from webauthn.helpers import base64url_to_bytes, bytes_to_base64url

from yale_access_manager.const import AccessError
from yale_access_manager.native import NativeUnlock, fingerprint, public_key, validate_ca
from yale_access_manager.native_api import NativeView, native_admin
import test_integration as base
import test_passkey as fixtures


def certificate():
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Synthetic CA")])
    now = datetime.now(timezone.utc)
    return x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(1).not_valid_before(
        now - timedelta(days=1)).not_valid_after(now + timedelta(days=365)).add_extension(
        x509.BasicConstraints(ca=True, path_length=None), critical=True).sign(key, hashes.SHA256()).public_bytes(serialization.Encoding.PEM).decode()


class NativeChecks(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        await fixtures.PasskeyChecks.asyncSetUp(self)
        self.entry.title = "Synthetic lock"
        self.entry.options.update(native_enabled=True, native_origin="https://ha.example.test", native_ca=certificate(), native_dry_run=True)
        self.native_store = base.MemoryStore()
        self.native = NativeUnlock(self.manager, store=self.native_store)
        await self.native.load()
        self.manager.native = self.native
        self.device_key = ec.generate_private_key(ec.SECP256R1())
        self.public = bytes_to_base64url(self.device_key.public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo))
        for user in self.users.values():
            user.is_admin = False
        self.users["user-1"].is_admin = True

    async def asyncTearDown(self):
        self.native.close()
        self.unlock.close()
        await base.NativeChecks.asyncTearDown(self)

    def sign(self, start, key=None):
        return bytes_to_base64url((key or self.device_key).sign(base64url_to_bytes(start["payload"]), ec.ECDSA(hashes.SHA256())))

    async def enrolled(self, *, approve=True):
        invite = await self.native.invitation("user-1", "Synthetic phone")
        result = await self.native.enroll(invite["invitation_id"], invite["token"], self.public, self.sign(invite))
        if approve:
            await self.native.approve(result["device_id"], result["fingerprint"])
        return result["device_id"]

    async def test_enrolment_manual_approval_dry_run_and_replay(self):
        writes = len(self.api.writes)
        device = await self.enrolled(approve=False)
        with self.assertRaises(AccessError):
            await self.native.begin(device)
        with self.assertRaises(AccessError):
            await self.native.approve(device, "not-the-phone-fingerprint")
        await self.native.approve(device, fingerprint(self.public))
        start = await self.native.begin(device)
        self.assertTrue(start["dry_run"])
        self.assertEqual(await self.native.finish(device, start["transaction_id"], self.sign(start)), {"status": "verified"})
        with self.assertRaises(AccessError):
            await self.native.finish(device, start["transaction_id"], self.sign(start))
        self.assertEqual(self.calls, [])
        self.assertEqual(len(self.api.writes), writes)

    async def test_explicit_live_mode_uses_only_synthetic_bluetooth_and_owner_context(self):
        device = await self.enrolled()
        self.native.close()
        self.entry.options["native_dry_run"] = False
        self.native = NativeUnlock(self.manager, store=self.native_store)
        await self.native.load()
        start = await self.native.begin(device)
        result = await self.native.finish(device, start["transaction_id"], self.sign(start))
        self.assertEqual(result["status"], "unlocked")
        self.assertEqual(len(self.calls), 1)
        self.assertEqual(self.calls[0].context.user_id, "user-1")
        self.assertEqual(self.calls[0].data["entity_id"], "lock.bluetooth")

    async def test_wrong_signature_consumes_request_and_other_device_cannot_take_it(self):
        device = await self.enrolled()
        start = await self.native.begin(device)
        with self.assertRaises(AccessError):
            await self.native.finish("unknown", start["transaction_id"], self.sign(start))
        self.assertIn(start["transaction_id"], self.native.pending)
        with self.assertRaises(AccessError):
            await self.native.finish(device, start["transaction_id"], self.sign(start, ec.generate_private_key(ec.SECP256R1())))
        self.assertNotIn(start["transaction_id"], self.native.pending)
        self.assertEqual(self.calls, [])

    async def test_revocation_and_expiry(self):
        device = await self.enrolled()
        start = await self.native.begin(device)
        self.native.pending[start["transaction_id"]]["expires"] = 0
        with self.assertRaises(AccessError) as error:
            await self.native.finish(device, start["transaction_id"], self.sign(start))
        self.assertEqual(error.exception.code, "verification_expired")
        start = await self.native.begin(device)
        await self.native.revoke(device)
        with self.assertRaises(AccessError):
            await self.native.finish(device, start["transaction_id"], self.sign(start))
        restored = NativeUnlock(self.manager, store=self.native_store)
        await restored.load()
        self.assertEqual(restored.devices, {})
        self.assertEqual(self.calls, [])

    async def test_schedule_permission_identity_and_reload_changes_fail_closed(self):
        device = await self.enrolled()
        for mutation in ("disabled", "permission", "identity", "options"):
            with self.subTest(mutation=mutation):
                start = await self.native.begin(device)
                if mutation == "disabled":
                    self.api.entries[-1]["state"] = "disabled"
                elif mutation == "permission":
                    self.users["user-1"].permissions.check_entity = lambda *args: False
                elif mutation == "identity":
                    self.manager.accesses[self.key]["person_unique_id"] = "changed-person"
                else:
                    self.entry.options["native_enabled"] = False
                with self.assertRaises(AccessError):
                    await self.native.finish(device, start["transaction_id"], self.sign(start))
                self.api.entries[-1]["state"] = "loaded"
                self.users["user-1"].permissions.check_entity = lambda *args: True
                self.manager.accesses[self.key]["person_unique_id"] = "guest-person"
                self.entry.options["native_enabled"] = True
        self.assertEqual(self.calls, [])

    async def test_request_read_revalidates_before_the_phone_prompt(self):
        device = await self.enrolled()
        start = await self.native.begin(device)
        self.assertEqual((await self.native.read(device, start["transaction_id"]))["payload"], start["payload"])
        self.api.entries[-1].update(accessType="temporary", accessTimes="DTSTART=2000-01-01T00:00:00Z;DTEND=2001-01-01T00:00:00Z")
        with self.assertRaises(AccessError) as error:
            await self.native.read(device, start["transaction_id"])
        self.assertEqual(error.exception.code, "outside_schedule")
        self.assertEqual(self.calls, [])

    async def test_invitations_are_one_use_and_bound_to_current_access(self):
        invitation = await self.native.invitation("user-1", "Phone")
        with self.assertRaises(AccessError):
            await self.native.enroll(invitation["invitation_id"], "wrong", self.public, self.sign(invitation))
        self.assertIn(invitation["invitation_id"], self.native.invitations)
        await self.native.enroll(invitation["invitation_id"], invitation["token"], self.public, self.sign(invitation))
        with self.assertRaises(AccessError):
            await self.native.enroll(invitation["invitation_id"], invitation["token"], self.public, self.sign(invitation))
        self.assertEqual(self.calls, [])

    async def test_invalid_journal_ca_and_curve(self):
        with self.assertRaises(AccessError):
            validate_ca("-----BEGIN PRIVATE KEY-----")
        bad = bytes_to_base64url(ec.generate_private_key(ec.SECP384R1()).public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo))
        with self.assertRaises(AccessError):
            public_key(bad)
        self.native_store.data = {"devices": {"x": {}}}
        with self.assertRaises(AccessError):
            await NativeUnlock(self.manager, store=self.native_store).load()

    async def test_expiry_during_final_cloud_read_and_concurrent_proof(self):
        device = await self.enrolled()
        start = await self.native.begin(device)
        detail = self.api.detail.return_value
        transaction = self.native.pending[start["transaction_id"]]
        async def expire(lock_id):
            transaction["expires"] = 0
            return detail
        self.api.detail.side_effect = expire
        with self.assertRaises(AccessError) as error:
            await self.native.finish(device, start["transaction_id"], self.sign(start))
        self.assertEqual(error.exception.code, "verification_expired")
        self.api.detail.side_effect = None
        start = await self.native.begin(device)
        results = await asyncio.gather(*[self.native.finish(device, start["transaction_id"], self.sign(start)) for _ in range(2)], return_exceptions=True)
        self.assertEqual(sum(isinstance(result, dict) for result in results), 1)
        self.assertEqual(self.calls, [])

    async def test_http_contract_rejects_identity_action_and_oversize_injection(self):
        view = NativeView(self.hass)
        for data in ({"operation": "begin", "device_id": "unknown", "user_id": "user-1"},
                     {"operation": "finish", "device_id": "unknown", "transaction_id": "x", "signature": "x", "action": "unlock"},
                     {"operation": "begin", "device_id": "x" * 17000}, ["begin"]):
            raw = json.dumps(data).encode()
            read = AsyncMock(return_value=raw) if len(raw) >= 16385 else AsyncMock(side_effect=asyncio.IncompleteReadError(raw, 16385))
            request = SimpleNamespace(content=SimpleNamespace(readexactly=read))
            response = await view.post(request, self.entry.entry_id)
            self.assertIn(response.status, (400, 403))
        self.assertEqual(self.calls, [])

    async def test_http_enrolment_request_and_finish_end_to_end(self):
        invitation = await self.native.invitation("user-1", "Phone")
        view = NativeView(self.hass)
        async def post(data):
            request = SimpleNamespace(content=SimpleNamespace(readexactly=AsyncMock(side_effect=asyncio.IncompleteReadError(json.dumps(data).encode(), 16385))))
            response = await view.post(request, self.entry.entry_id)
            self.assertEqual(response.status, 200, response.body)
            self.assertEqual(response.headers["Cache-Control"], "no-store")
            return json.loads(response.body)
        device = await post({"operation": "enroll", "invitation_id": invitation["invitation_id"], "token": invitation["token"],
                             "public_key": self.public, "signature": self.sign(invitation)})
        await self.native.approve(device["device_id"], device["fingerprint"])
        start = await post({"operation": "begin", "device_id": device["device_id"]})
        result = await post({"operation": "finish", "device_id": device["device_id"], "transaction_id": start["transaction_id"], "signature": self.sign(start)})
        self.assertEqual(result["status"], "verified")
        self.assertEqual(self.calls, [])

    async def test_known_device_polling_is_bounded_before_cloud_reads(self):
        device = await self.enrolled()
        for _ in range(6):
            await self.native.begin(device)
        reads = self.api.detail.await_count
        with self.assertRaises(AccessError) as error:
            await self.native.begin(device)
        self.assertEqual(error.exception.code, "native_rate_limited")
        self.assertEqual(self.api.detail.await_count, reads)

    async def test_admin_api_rejects_non_admin_even_with_victim_user_id(self):
        connection = SimpleNamespace(user=self.users["other"], send_result=lambda *args: self.fail("Non-admin accepted"),
                                     send_error=lambda *args: None)
        await native_admin.__wrapped__(self.hass, connection, {"id": 1, "operation": "invitation", "entry_id": self.entry.entry_id,
                                                             "user_id": "user-1", "name": "Attack"})
        self.assertEqual(self.native.invitations, {})

    async def test_notification_targets_the_app_package_and_never_unlocks(self):
        device = await self.enrolled()
        self.manager.accesses[self.key]["notification_entry_id"] = "phone"
        from homeassistant.config_entries import ConfigEntryState
        self.entries["phone"] = SimpleNamespace(entry_id="phone", domain="mobile_app", state=ConfigEntryState.LOADED,
                                                data={"user_id": "user-1", "device_name": "Synthetic phone"})
        notifications = []
        async def notify(call):
            notifications.append(call.data)
        self.hass.services.async_register("notify", "mobile_app_synthetic_phone", notify)
        await self.native.request_notification(device)
        uri = notifications[0]["data"]["actions"][0]["uri"]
        self.assertTrue(uri.startswith("intent://approve?"))
        self.assertIn("scheme=yaleaccess;package=com.dbustosrc.yaleaccess;end", uri)
        self.assertNotIn("https://", uri)
        self.assertEqual(self.calls, [])

    async def test_direct_launch_uses_callers_device_and_creates_no_notification(self):
        device = await self.enrolled()
        with self.assertRaises(AccessError):
            await self.native.open_on_phone("other", device)
        result = await self.native.open_on_phone("user-1", device)
        self.assertEqual(result["status"], "ready")
        self.assertTrue(result["dry_run"])
        self.assertTrue(result["intent_uri"].startswith(f"intent://approve?device={device}&request="))
        self.assertTrue(result["intent_uri"].endswith("scheme=yaleaccess;package=com.dbustosrc.yaleaccess;end"))
        self.assertEqual(self.calls, [])

    async def test_direct_launch_api_uses_connection_identity_even_for_admin(self):
        device = await self.enrolled()
        results, errors = [], []
        connection = SimpleNamespace(user=self.users["user-1"], send_result=lambda _, value: results.append(value),
                                     send_error=lambda _, code, detail: errors.append(code))
        await native_admin.__wrapped__(self.hass, connection, {"id": 1, "operation": "open", "entry_id": self.entry.entry_id,
                                                             "device_id": device, "user_id": "other"})
        self.assertEqual(results[0]["status"], "ready")
        self.users["other"].is_admin = True
        connection.user = self.users["other"]
        await native_admin.__wrapped__(self.hass, connection, {"id": 2, "operation": "open", "entry_id": self.entry.entry_id,
                                                             "device_id": device, "user_id": "user-1"})
        self.assertEqual(errors, ["access_denied"])
        self.assertEqual(len(results), 1)
        self.assertEqual(self.calls, [])
