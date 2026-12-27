"""Yale access management and optional user-verified Bluetooth unlocking."""

from functools import partial
from hashlib import sha256

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ConfigEntryNotReady, HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv, device_registry as dr, service
from homeassistant.helpers.storage import Store

from .api import create_api
from .const import CONF_DEVICE, CONF_LOCK, CONF_SOURCE, DOMAIN, AccessError
from .manager import AccessManager
from .commands import execute
from .schemas import COMMAND_FIELDS
from .management_api import handle_management
from .passkey_api import register_api, remove_unused_panel, setup_panel
from .unlock import PasskeyUnlock

PLATFORMS = [Platform.SENSOR, Platform.EVENT, Platform.BINARY_SENSOR, Platform.SWITCH]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Retire the Android prototype without changing access or passkey stores."""
    if entry.version != 1:
        return entry.version == 2
    retired = {"native_enabled", "native_dry_run", "native_origin", "native_ca"}
    if retired.intersection(entry.options):
        key = sha256(entry.data[CONF_LOCK].encode()).hexdigest()
        await Store(hass, 1, f"{DOMAIN}.native.{key}", private=True, atomic_writes=True).async_remove()
    hass.config_entries.async_update_entry(entry, version=2,
        options={key: value for key, value in entry.options.items() if key not in retired})
    return True


async def handle_action(hass: HomeAssistant, action: str, call: ServiceCall):
    device = dr.async_get(hass).async_get(call.data[CONF_DEVICE])
    # HA scopes device IDs per config entry; August and this integration differ.
    managers = [entry.runtime_data for entry in hass.config_entries.async_entries(DOMAIN)
                if entry.state is ConfigEntryState.LOADED
                and device is not None
                and ("august", entry.data[CONF_LOCK]) in device.identifiers
                and device.config_entry_id in (entry.entry_id, entry.data[CONF_SOURCE])]
    if len(managers) != 1:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_device")
    manager = managers[0]
    try:
        values = {k: v for k, v in call.data.items() if k != CONF_DEVICE}
        result = await execute(manager, action, values)
        if call.return_response or action in ("list_accesses", "begin_visit", "confirm_delivery"):
            return result
    except AccessError as exc:
        if action not in ("list_accesses", "begin_visit", "end_visit"):
            await manager.async_request_refresh()
        if exc.detail:
            raise HomeAssistantError(exc.detail) from None
        raise HomeAssistantError(translation_domain=DOMAIN, translation_key=exc.code) from None


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    register_api(hass)
    websocket_api.async_register_command(hass, handle_management)
    for action, fields in COMMAND_FIELDS.items():
        schema = {vol.Required(CONF_DEVICE): cv.string, **fields}
        response = (SupportsResponse.ONLY if action in ("list_accesses", "begin_visit", "confirm_delivery") else
                    SupportsResponse.OPTIONAL if action in ("create_access", "issue_access") else SupportsResponse.NONE)
        service.async_register_admin_service(hass, DOMAIN, action, partial(handle_action, hass, action),
                                             schema=vol.Schema(schema), supports_response=response)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    source = hass.config_entries.async_get_entry(entry.data[CONF_SOURCE])
    device = dr.async_get(hass).async_get(entry.data[CONF_DEVICE])
    if (source is None or source.domain != "august" or source.state is not ConfigEntryState.LOADED
            or device is None or ("august", entry.data[CONF_LOCK]) not in device.identifiers
            or source.entry_id not in device.config_entries):
        raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key="source_unavailable")
    api = None
    try:
        api = await create_api(hass, source)
        manager = AccessManager(hass, entry, api)
        await manager.load()
        await manager.async_config_entry_first_refresh()
    except AccessError as exc:
        if api:
            await api.close()
        if exc.detail:
            raise ConfigEntryNotReady(exc.detail) from None
        raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key=exc.code) from None
    except Exception:
        if api:
            await api.close()
        raise
    entry.runtime_data = manager
    entry.async_on_unload(manager.close)
    manager.unlock = None
    if entry.options.get("passkey_enabled"):
        try:
            manager.unlock = PasskeyUnlock(manager)
            await manager.unlock.load()
        except AccessError as exc:
            if manager.unlock:
                manager.unlock.close()
            manager.unlock = None
            manager.passkey_error = exc.code
        else:
            entry.async_on_unload(manager.unlock.close)
        manager.sync_issues()
    await setup_panel(hass, entry)
    entry.async_on_unload(entry.add_update_listener(_options_updated))
    # Register this integration's device using the same physical lock identity.
    dr.async_get(hass).async_get_or_create(config_entry_id=entry.entry_id,
                                          identifiers={("august", entry.data[CONF_LOCK])})
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    manager.start()
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        if getattr(entry.runtime_data, "unlock", None):
            entry.runtime_data.unlock.close()
        remove_unused_panel(hass, entry.entry_id)
        if hass.data.get(DOMAIN, {}).get("passkey_panel"):
            await setup_panel(hass, exclude_entry_id=entry.entry_id)
    return unloaded


async def _options_updated(hass, entry):
    await hass.config_entries.async_reload(entry.entry_id)
