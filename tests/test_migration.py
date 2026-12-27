"""Retired prototype cleanup with all storage and config writes mocked."""
from hashlib import sha256
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, Mock, patch

from yale_access_manager import async_migrate_entry


class MigrationChecks(unittest.IsolatedAsyncioTestCase):
    def fixture(self, **retired):
        preserved = {"passkey_enabled": True, "passkey_origin": "https://ha.example.test",
                     "bluetooth_entity_id": "lock.synthetic", "unrelated_option": "preserved"}
        entry = SimpleNamespace(version=1, data={"lock_id": "synthetic-lock"},
                                options={**preserved, **retired})
        update = Mock()
        hass = SimpleNamespace(config_entries=SimpleNamespace(async_update_entry=update))
        return hass, entry, update, preserved

    async def test_retirement_removes_only_android_store_and_options(self):
        hass, entry, update, preserved = self.fixture(native_enabled=True, native_dry_run=True,
            native_origin="https://old.example.test", native_ca="synthetic public certificate")
        original = dict(entry.options)
        remove = AsyncMock()
        with patch("yale_access_manager.Store", return_value=SimpleNamespace(async_remove=remove)) as store:
            self.assertTrue(await async_migrate_entry(hass, entry))
        key = sha256(b"synthetic-lock").hexdigest()
        store.assert_called_once_with(hass, 1, "yale_access_manager.native." + key,
                                      private=True, atomic_writes=True)
        remove.assert_awaited_once_with()
        update.assert_called_once_with(entry, version=2, options=preserved)
        self.assertEqual(entry.options, original)
        self.assertEqual(entry.data, {"lock_id": "synthetic-lock"})

    async def test_stable_users_do_not_touch_any_store(self):
        hass, entry, update, preserved = self.fixture()
        with patch("yale_access_manager.Store") as store:
            self.assertTrue(await async_migrate_entry(hass, entry))
        store.assert_not_called()
        update.assert_called_once_with(entry, version=2, options=preserved)

    async def test_failed_cleanup_does_not_commit_migration(self):
        hass, entry, update, _ = self.fixture(native_enabled=False)
        with patch("yale_access_manager.Store", return_value=SimpleNamespace(
                async_remove=AsyncMock(side_effect=OSError("synthetic unavailable storage")))):
            with self.assertRaises(OSError):
                await async_migrate_entry(hass, entry)
        update.assert_not_called()

    async def test_current_version_is_idempotent_and_future_version_is_rejected(self):
        hass, entry, update, _ = self.fixture()
        with patch("yale_access_manager.Store") as store:
            entry.version = 2
            self.assertTrue(await async_migrate_entry(hass, entry))
            entry.version = 3
            self.assertFalse(await async_migrate_entry(hass, entry))
        update.assert_not_called()
        store.assert_not_called()
