"""Admin boundaries and shared command behavior, using synthetic Yale only."""
from copy import deepcopy
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, AsyncMock, patch

import voluptuous as vol

from homeassistant.core import Context
from homeassistant.config_entries import ConfigEntryState

from yale_access_manager.commands import execute
from yale_access_manager.const import AccessError
from yale_access_manager.management_api import handle_management
from yale_access_manager.passkey_api import setup_panel, remove_unused_panel
from yale_access_manager.settings import validated_options

import test_integration as base


class ManagementChecks(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        await base.NativeChecks.asyncSetUp(self)
        self.user = SimpleNamespace(id="admin", is_admin=True, is_active=True, system_generated=False)
        self.hass.auth = SimpleNamespace(async_get_user=AsyncMock(return_value=self.user))
        self.connection = SimpleNamespace(user=self.user, send_result=Mock(), send_error=Mock())
        self.enterContext(patch("yale_access_manager.management_api.er.async_get", return_value=SimpleNamespace(entities={})))

    async def asyncTearDown(self):
        await base.NativeChecks.asyncTearDown(self)

    async def call(self, operation, data=None, entry_id="manager"):
        self.connection.send_result.reset_mock(); self.connection.send_error.reset_mock()
        await handle_management.__wrapped__(self.hass, self.connection,
            {"id": 1, "operation": operation, "entry_id": entry_id, "data": data or {}})
        return self.connection.send_result.call_args.args[1] if self.connection.send_result.called else None

    async def test_guest_inactive_and_system_accounts_cannot_read_or_write(self):
        for changes in ({"is_admin":False}, {"is_active":False}, {"system_generated":True}):
            old = vars(self.user).copy()
            self.user.__dict__.update(changes)
            for operation, data in [("snapshot", {}), ("create_access", base.TEMP), ("settings", {"show_sidebar":True})]:
                self.assertIsNone(await self.call(operation, data))
                self.assertEqual(self.connection.send_error.call_args.args[1], "access_denied")
            self.user.__dict__.update(old)
        self.assertEqual(self.api.writes, [])

    async def test_admin_commands_preserve_external_protection_and_original_yale_error(self):
        result = await self.call("create_access", base.TEMP)
        self.assertEqual(result["state"], "loaded")
        count = len(self.api.writes)
        self.assertIsNone(await self.call("delete_access", {"access_id":"external:external"}))
        self.assertEqual(len(self.api.writes), count)
        with patch.object(self.manager, "create", AsyncMock(side_effect=AccessError("yale_error", detail="Original sanitized Yale refusal"))):
            await self.call("create_access", base.TEMP)
        self.assertEqual(self.connection.send_error.call_args.args[2], "Original sanitized Yale refusal")

    async def test_snapshot_contains_metadata_forms_and_no_pins_or_account_tokens(self):
        key = (await self.call("create_access", base.TEMP))["access_id"]
        self.hass.states.async_set("person.synthetic", "home", {"friendly_name":"Synthetic Person"})
        result = await self.call("snapshot")
        item = next(i for i in result["accesses"] if i["access_id"]==key)
        self.assertEqual(item["form"]["name"], base.TEMP["name"])
        self.assertNotIn("pin", item["form"])
        self.assertEqual(result["settings"]["show_sidebar"], False)
        self.assertEqual(result["people"][0]["value"], "person.synthetic")
        import json
        self.assertNotIn(base.TEMP["pin"], json.dumps(result))
        self.assertNotIn("access_token", json.dumps(result))

    async def test_snapshot_exposes_only_public_passkey_metadata_per_linked_person(self):
        key = (await self.call("create_access", base.TEMP))["access_id"]
        self.hass.states.async_set("person.synthetic", "home", {"friendly_name": "Synthetic Person", "user_id": "user-1", "id": "person-uid-1"})
        self.manager.accesses[key]["person_unique_id"] = "person-uid-1"
        self.manager.unlock = SimpleNamespace(list_credentials=lambda uid: (
            [{"credential_id": "cred-secret-id", "name": "My Phone", "device_type": "phone",
              "origin": "https://ha.example.test", "public_key": "SECRET_KEY"}]
            if uid == "user-1" else []
        ))
        with patch.object(self.manager, "person_entity", side_effect=lambda k: "person.synthetic" if k == key else None):
            result = await self.call("snapshot")
        item = next(i for i in result["accesses"] if i["access_id"] == key)
        self.assertEqual(item["passkeys"], [{"name": "My Phone", "device_type": "phone", "origin": "https://ha.example.test"}])
        import json
        dumped = json.dumps(result)
        self.assertNotIn("SECRET_KEY", dumped)
        self.assertNotIn("cred-secret-id", dumped)

    async def test_schema_errors_never_echo_a_pin_and_no_unknown_input_is_forwarded(self):
        before = deepcopy(self.api.writes)
        await self.call("create_access", {**base.TEMP,"untrusted_target":"lock.another"})
        self.assertEqual(self.connection.send_error.call_args.args[1:], ("invalid_input", "Invalid or unexpected fields"))
        self.assertEqual(self.api.writes, before)
        await self.call("snapshot", {"pin":base.TEMP["pin"]})
        self.assertNotIn(base.TEMP["pin"], str(self.connection.send_error.call_args))

    async def test_wrong_domain_and_unloaded_entries_never_write(self):
        for domain, state in [("august",ConfigEntryState.LOADED), ("yale_access_manager",ConfigEntryState.SETUP_RETRY)]:
            self.entries["wrong"] = SimpleNamespace(domain=domain, state=state)
            await self.call("create_access",base.TEMP,entry_id="wrong")
            self.assertEqual(self.connection.send_error.call_args.args[1], "not_ready")
        self.assertEqual(self.api.writes, [])

    async def test_sidebar_settings_only_change_options_and_preserve_accesses(self):
        self.hass.config_entries.async_update_entry = Mock()
        self.entry.options = {"custom":"preserved"}
        before = deepcopy(self.manager.accesses)
        await self.call("settings", {"show_sidebar":True})
        self.hass.config_entries.async_update_entry.assert_called_once_with(self.entry,options={"custom":"preserved","show_sidebar":True})
        self.assertEqual(self.manager.accesses,before)
        self.assertEqual(self.api.writes, [])

    async def test_sidebar_change_does_not_require_cloud_when_passkeys_already_configured(self):
        original = {"passkey_enabled":True,"passkey_origin":"https://ha.example.test","bluetooth_entity_id":"lock.synthetic"}
        with patch.object(self.api,"detail",AsyncMock(side_effect=AccessError("cannot_connect"))) as detail:
            updated = await validated_options(self.hass,self.manager,original,{"show_sidebar":False})
        self.assertEqual(updated,{**original,"show_sidebar":False})
        detail.assert_not_awaited()

    async def test_unregistered_application_command_cannot_silently_succeed(self):
        with self.assertRaises(ValueError):
            await execute(self.manager,"unregistered_operation",{})

    async def test_origin_is_installation_neutral_and_validates_matching_bluetooth(self):
        self.api.detail = AsyncMock(return_value={"macAddress":"AA:BB:CC:DD:EE:FF"})
        with patch("yale_access_manager.settings.bluetooth_target") as target:
            for origin in ["https://ha.example.test", "https://another.example.org:8443", "https://trusted.home.local"]:
                result = await validated_options(self.hass,self.manager,{"custom":42},
                    {"passkey_enabled":True,"passkey_origin":origin,"bluetooth_entity_id":"lock.synthetic"})
                self.assertEqual(result["passkey_origin"],origin)
                self.assertEqual(result["custom"],42)
            target.assert_called_with(self.hass,"lock.synthetic","AA:BB:CC:DD:EE:FF")
            for origin in ["http://ha.example.test","https://127.0.0.1","https://ha.example.test/path"]:
                with self.assertRaises(AccessError):
                    await validated_options(self.hass,self.manager,{}, {"passkey_enabled":True,"passkey_origin":origin})


class PanelLifecycleChecks(unittest.IsolatedAsyncioTestCase):
    async def test_hidden_by_default_available_without_passkeys_and_multi_lock_visibility(self):
        entry = SimpleNamespace(entry_id="one",state=ConfigEntryState.LOADED,options={})
        other = SimpleNamespace(entry_id="two",state=ConfigEntryState.LOADED,options={"show_sidebar":True})
        entries = [entry]
        hass=SimpleNamespace(data={},http=SimpleNamespace(async_register_static_paths=AsyncMock()),
            config_entries=SimpleNamespace(async_entries=lambda domain:entries))
        with patch("yale_access_manager.passkey_api.panel_custom.async_register_panel",AsyncMock()) as register, \
                patch("yale_access_manager.passkey_api.frontend.async_remove_panel") as remove:
            await setup_panel(hass)
            self.assertIsNone(register.call_args.kwargs["sidebar_title"])
            self.assertEqual(register.call_args.kwargs["config_panel_domain"],"yale_access_manager")
            entries.append(other); await setup_panel(hass)
            self.assertEqual(register.call_args.kwargs["sidebar_title"],"Yale Access")
            await setup_panel(hass,exclude_entry_id="two")
            self.assertIsNone(register.call_args.kwargs["sidebar_title"])
            remove_unused_panel(hass,"one")
            self.assertTrue(hass.data["yale_access_manager"]["passkey_panel"])
        hass.http.async_register_static_paths.assert_awaited_once()
