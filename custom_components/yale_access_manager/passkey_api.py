"""Authenticated HA WebSocket interface and an integration-owned unlock panel."""

from pathlib import Path

import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntryState

from .const import DOMAIN, AccessError
from .unlock import PANEL_PATH


async def setup_panel(hass):
    data = hass.data.setdefault(DOMAIN, {})
    if data.get("passkey_panel"):
        return
    if not data.get("passkey_static"):
        await hass.http.async_register_static_paths([
            StaticPathConfig(f"/{DOMAIN}/passkey-panel.js", str(Path(__file__).parent / "passkey-panel.js"), cache_headers=False)])
        data["passkey_static"] = True
    await panel_custom.async_register_panel(
        hass, frontend_url_path=PANEL_PATH, webcomponent_name="yale-passkey-panel", sidebar_title="Yale Access",
        sidebar_icon="mdi:lock-check", module_url=f"/{DOMAIN}/passkey-panel.js", require_admin=False,
        config_panel_domain=DOMAIN)
    data["passkey_panel"] = True


def remove_unused_panel(hass, entry_id):
    data = hass.data.get(DOMAIN, {})
    if data.get("passkey_panel") and not any(
            entry.entry_id != entry_id and entry.state is ConfigEntryState.LOADED and getattr(entry.runtime_data, "unlock", None)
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
                                if entry.state is ConfigEntryState.LOADED and getattr(entry.runtime_data, "unlock", None)]}
        else:
            entry = hass.config_entries.async_get_entry(msg.get("entry_id"))
            unlock = getattr(entry.runtime_data, "unlock", None) if entry and entry.state is ConfigEntryState.LOADED and entry.domain == DOMAIN else None
            if unlock is None:
                raise AccessError("unlock_not_ready")
            operation = msg["operation"]
            if operation == "status":
                unlock.ready()
                result = {"origin": unlock.origin, "credentials": unlock.list_credentials(user.id)}
                try:
                    async with unlock.manager.operation_lock:
                        await unlock.authorize(user.id)
                    result["eligible"] = True
                except AccessError as exc:
                    result.update(eligible=False, reason=exc.code)
            elif operation.endswith("_begin"):
                result = await unlock.begin(user.id, "register" if operation == "register_begin" else "unlock", msg.get("name", "Passkey"))
            elif operation.endswith("_finish"):
                result = await unlock.finish(user.id, "register" if operation == "register_finish" else "unlock",
                                             msg.get("transaction_id"), msg.get("credential", {}), connection.context(msg))
            else:
                result = await unlock.revoke(user.id, msg.get("credential_id"))
        connection.send_result(msg["id"], result)
    except AccessError as exc:
        # Yale transport already logs sanitized details; never echo proof material.
        connection.send_error(msg["id"], exc.code, exc.detail or exc.code)
