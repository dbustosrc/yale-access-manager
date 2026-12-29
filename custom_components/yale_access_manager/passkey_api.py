"""Authenticated HA WebSocket interface and an integration-owned unlock panel."""

from pathlib import Path
import asyncio

import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntryState

from .const import DOMAIN, AccessError
from .models import form_values
from .unlock import DEVICE_TYPES, PANEL_PATH

PANEL_VERSION = "0.6.4"


async def setup_panel(hass, current_entry=None, *, exclude_entry_id=None):
    """Serialize shared registration when several locks set up concurrently."""
    data = hass.data.setdefault(DOMAIN, {})
    lock = data.setdefault("panel_lock", asyncio.Lock())
    async with lock:
        await _setup_panel(hass, current_entry, exclude_entry_id=exclude_entry_id)


async def _setup_panel(hass, current_entry=None, *, exclude_entry_id=None):
    data = hass.data.setdefault(DOMAIN, {})
    entries = [e for e in hass.config_entries.async_entries(DOMAIN)
               if e.entry_id != exclude_entry_id and (e.state is ConfigEntryState.LOADED or e is current_entry)]
    visible = any(e.options.get("show_sidebar", False) for e in entries)
    if data.get("passkey_panel") and data.get("sidebar_visible") == visible:
        return
    if not data.get("passkey_static"):
        await hass.http.async_register_static_paths([
            StaticPathConfig(f"/{DOMAIN}/{name}", str(Path(__file__).parent / name), cache_headers=False)
            for name in ("passkey-panel.js", "management-panel.js")])
        data["passkey_static"] = True
    if data.get("passkey_panel"):
        frontend.async_remove_panel(hass, PANEL_PATH)
    await panel_custom.async_register_panel(
        hass, frontend_url_path=PANEL_PATH, webcomponent_name="yale-passkey-panel", sidebar_title="Yale Access" if visible else None,
        sidebar_icon="mdi:lock-check", module_url=f"/{DOMAIN}/passkey-panel.js?v={PANEL_VERSION}", require_admin=False,
        config_panel_domain=DOMAIN)
    data["passkey_panel"] = True
    data["sidebar_visible"] = visible


def remove_unused_panel(hass, entry_id):
    data = hass.data.get(DOMAIN, {})
    if data.get("passkey_panel") and not any(
            entry.entry_id != entry_id and entry.state is ConfigEntryState.LOADED
            for entry in hass.config_entries.async_entries(DOMAIN)):
        frontend.async_remove_panel(hass, PANEL_PATH)
        data["passkey_panel"] = False


def register_api(hass):
    websocket_api.async_register_command(hass, handle_passkey)


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/passkey",
    vol.Required("operation"): vol.In(("locks", "status", "register_begin", "register_finish", "unlock_begin", "unlock_finish", "revoke")),
    vol.Optional("entry_id"): str,
    vol.Optional("name"): vol.All(str, vol.Length(min=1, max=80)),
    vol.Optional("device_type"): vol.In(DEVICE_TYPES),
    vol.Optional("transaction_id"): vol.All(str, vol.Length(max=128)),
    vol.Optional("credential"): dict,
    vol.Optional("credential_id"): vol.All(str, vol.Length(max=2048)),
})
@websocket_api.async_response
async def handle_passkey(hass, connection, msg):
    """Only the authenticated connection supplies identity and execution context."""
    try:
        user = await hass.auth.async_get_user(connection.user.id)
        if user is None or not user.is_active or user.system_generated:
            raise AccessError("access_denied")
        if msg["operation"] == "locks":
            result = {"locks": [{"entry_id": entry.entry_id, "name": entry.title}
                                for entry in hass.config_entries.async_entries(DOMAIN)
                                if entry.state is ConfigEntryState.LOADED]}
        else:
            entry = hass.config_entries.async_get_entry(msg.get("entry_id"))
            unlock = getattr(entry.runtime_data, "unlock", None) if entry and entry.state is ConfigEntryState.LOADED and entry.domain == DOMAIN else None
            if unlock is None and msg["operation"] == "status" and entry and entry.domain == DOMAIN and entry.state is ConfigEntryState.LOADED:
                connection.send_result(msg["id"], {"origin": entry.options.get("passkey_origin", ""),
                    "credentials": [], "eligible": False, "reason": "unlock_not_ready"})
                return
            if unlock is None:
                raise AccessError("unlock_not_ready")
            operation = msg["operation"]
            if operation == "status":
                unlock.ready()
                result = {"origin": unlock.origin, "credentials": unlock.list_credentials(user.id)}
                try:
                    async with unlock.manager.operation_lock:
                        authorized = await unlock.authorize(user.id)
                    result["eligible"] = True
                    meta = authorized.get("metadata") or {}
                    access_name = " ".join(filter(None, (meta.get("firstName"), meta.get("lastName")))).strip()
                    if access_name:
                        result["access_name"] = access_name
                    if meta.get("accessType"):
                        result["access_type"] = meta["accessType"]
                    result["access_managed"] = authorized["access_id"] in unlock.manager.accesses
                    if meta:
                        result["access_schedule"] = form_values(meta)
                    result["person_entity_id"] = authorized["person_entity_id"]
                except AccessError as exc:
                    result.update(eligible=False, reason=exc.code)
                    try:
                        access_key, record, person_id = unlock.linked_access(user.id)
                    except AccessError:
                        pass
                    else:
                        meta = record.get("metadata") or {}
                        access_name = " ".join(filter(None, (meta.get("firstName"), meta.get("lastName")))).strip()
                        if not access_name:
                            pstate = hass.states.get(person_id)
                            access_name = (pstate.attributes.get("friendly_name") if pstate else "") or ""
                        if access_name:
                            result["access_name"] = access_name
                        if meta.get("accessType"):
                            result["access_type"] = meta["accessType"]
                        result["access_managed"] = access_key in unlock.manager.accesses
                        if meta:
                            result["access_schedule"] = form_values(meta)
                        result["person_entity_id"] = person_id
            elif operation.endswith("_begin"):
                result = await unlock.begin(
                    user.id, "register" if operation == "register_begin" else "unlock",
                    msg.get("name", "Passkey"), device_type=msg.get("device_type"))
            elif operation.endswith("_finish"):
                result = await unlock.finish(user.id, "register" if operation == "register_finish" else "unlock",
                                             msg.get("transaction_id"), msg.get("credential", {}), connection.context(msg))
            else:
                result = await unlock.revoke(user.id, msg.get("credential_id"))
        connection.send_result(msg["id"], result)
    except AccessError as exc:
        # Yale transport already logs sanitized details; never echo proof material.
        connection.send_error(msg["id"], exc.code, exc.detail or exc.code)
