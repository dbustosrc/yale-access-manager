"""Bounded native HTTP proof endpoint and administrator-only enrolment API."""

import asyncio
import json

from aiohttp import web
import voluptuous as vol
from homeassistant.components import panel_custom, websocket_api
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntryState
from pathlib import Path

from .const import DOMAIN, AccessError


def runtime(hass, entry_id):
    entry = hass.config_entries.async_get_entry(entry_id)
    native = getattr(entry.runtime_data, "native", None) if entry and entry.domain == DOMAIN and entry.state is ConfigEntryState.LOADED else None
    if native is None:
        raise AccessError("unlock_not_ready")
    native.ready()
    return native


class NativeView(HomeAssistantView):
    url = f"/api/{DOMAIN}/native/{{entry_id}}"
    name = f"api:{DOMAIN}:native"
    # These routes authenticate a scoped device proof, not an HA bearer token.
    requires_auth = False

    def __init__(self, hass):
        self.hass = hass

    async def post(self, request, entry_id):
        try:
            try:
                async with asyncio.timeout(10):
                    raw = await request.content.readexactly(16385)
            except asyncio.IncompleteReadError as exc:
                raw = exc.partial
            if len(raw) > 16384:
                raise AccessError("invalid_verification")
            data = json.loads(raw)
            if not isinstance(data, dict) or any(not isinstance(value, str) or len(value) > 512 for value in data.values()):
                raise AccessError("invalid_verification")
            native = runtime(self.hass, entry_id)
            operation = data.get("operation")
            fields = {"enroll": {"invitation_id", "token", "public_key", "signature"},
                      "begin": {"device_id"}, "read": {"device_id", "transaction_id"},
                      "finish": {"device_id", "transaction_id", "signature"}}
            if operation not in fields or set(data) != fields[operation] | {"operation"}:
                raise AccessError("invalid_verification")
            values = {key: value for key, value in data.items() if key != "operation"}
            if operation == "enroll":
                values["key"] = values.pop("public_key")
            result = await getattr(native, operation)(**values)
            return web.json_response(result, headers={"Cache-Control": "no-store"})
        except (ValueError, TypeError, KeyError, UnicodeError, TimeoutError):
            return web.json_response({"error": "invalid_verification"}, status=400, headers={"Cache-Control": "no-store"})
        except AccessError as exc:
            return web.json_response({"error": exc.code}, status=403, headers={"Cache-Control": "no-store"})


def register_native_api(hass):
    websocket_api.async_register_command(hass, native_admin)


async def setup_native_panel(hass):
    data = hass.data.setdefault(DOMAIN, {})
    if data.get("native_panel"):
        return
    if not data.get("native_static"):
        hass.http.register_view(NativeView(hass))
        await hass.http.async_register_static_paths([
            StaticPathConfig(f"/{DOMAIN}/native-panel.js", str(Path(__file__).parent / "native-panel.js"), cache_headers=False)])
        data["native_static"] = True
    await panel_custom.async_register_panel(hass, frontend_url_path="yale-android", webcomponent_name="yale-native-panel",
        sidebar_title="Yale Android", sidebar_icon="mdi:fingerprint", module_url=f"/{DOMAIN}/native-panel.js",
        require_admin=True, config_panel_domain=DOMAIN)
    data["native_panel"] = True


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/native_admin",
    vol.Required("operation"): vol.In(("locks", "status", "invitation", "approve", "revoke", "request", "open")),
    vol.Optional("entry_id"): str,
    vol.Optional("user_id"): str,
    vol.Optional("name"): vol.All(str, vol.Length(min=1, max=80)),
    vol.Optional("device_id"): vol.All(str, vol.Length(max=64)),
    vol.Optional("fingerprint"): vol.All(str, vol.Length(max=64)),
})
@websocket_api.async_response
async def native_admin(hass, connection, msg):
    try:
        user = await hass.auth.async_get_user(connection.user.id)
        if user is None or not user.is_active or not user.is_admin:
            raise AccessError("access_denied")
        operation = msg["operation"]
        if operation == "locks":
            result = {"locks": [{"entry_id": entry.entry_id, "name": entry.title}
                for entry in hass.config_entries.async_entries(DOMAIN)
                if entry.state is ConfigEntryState.LOADED and getattr(entry.runtime_data, "native", None)]}
        else:
            native = runtime(hass, msg.get("entry_id"))
            if operation == "status":
                users = []
                for account in await hass.auth.async_get_users():
                    if not account.is_active or account.system_generated:
                        continue
                    try:
                        _, _, person = native.linked_access(account.id)
                    except AccessError:
                        continue
                    users.append({"user_id": account.id, "name": hass.states.get(person).attributes.get("friendly_name", person)})
                result = {"users": users, "devices": native.list_devices(), "dry_run": native.dry_run}
            elif operation == "invitation":
                result = await native.invitation(msg.get("user_id"), msg.get("name", "Android"))
            elif operation == "approve":
                result = await native.approve(msg.get("device_id"), msg.get("fingerprint"))
            elif operation == "revoke":
                result = await native.revoke(msg.get("device_id"))
            elif operation == "open":
                result = await native.open_on_phone(user.id, msg.get("device_id"))
            else:
                result = await native.request_notification(msg.get("device_id"))
        connection.send_result(msg["id"], result)
    except AccessError as exc:
        connection.send_error(msg["id"], exc.code, exc.detail or exc.code)
