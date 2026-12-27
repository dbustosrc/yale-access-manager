"""Administrator-only WebSocket adapter; no guest data in the public panel API."""
import re
import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import entity_registry as er

from .commands import execute
from .schemas import COMMAND_FIELDS
from .const import DOMAIN, AccessError
from .models import form_values
from .settings import validated_options

# User-facing management only. Issuance/notifications remain explicit HA actions.
OPERATIONS = ("snapshot", "settings", "create_access", "update_access", "reconcile_access",
              "delete_access", "cancel_pending_access", "disable_access", "enable_access",
              "bind_person", "unbind_person", "end_visit")


@websocket_api.websocket_command({
    vol.Required("type"): f"{DOMAIN}/manage",
    vol.Required("operation"): vol.In(OPERATIONS),
    vol.Required("entry_id"): str,
    vol.Optional("data", default=dict): dict,
})
@websocket_api.async_response
async def handle_management(hass, connection, msg):
    """Check the live account before any read or write, regardless of frontend."""
    user = await hass.auth.async_get_user(connection.user.id)
    if user is None or not user.is_active or not user.is_admin or user.system_generated:
        connection.send_error(msg["id"], "access_denied", "Administrator access required")
        return
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], "not_ready", "Integration not loaded")
        return
    manager = entry.runtime_data
    operation, values = msg["operation"], msg.get("data", {})
    try:
        if operation == "snapshot":
            vol.Schema({})(values)
            result = await snapshot(hass, entry)
        elif operation == "settings":
            options = await validated_options(hass, manager, dict(entry.options), values)
            if options != dict(entry.options):
                hass.config_entries.async_update_entry(entry, options=options)
            result = {"status": "saved"}
        else:
            result = await execute(manager, operation, vol.Schema(COMMAND_FIELDS[operation])(values))
        connection.send_result(msg["id"], result)
    except vol.Invalid:
        # Schema errors may contain input values (including PINs). Never echo them.
        connection.send_error(msg["id"], "invalid_input", "Invalid or unexpected fields")
    except AccessError as exc:
        connection.send_error(msg["id"], exc.code, exc.detail or exc.code)


async def snapshot(hass, entry):
    """Only public metadata and stable management IDs; never credentials/PINs."""
    manager = entry.runtime_data
    unlock = getattr(manager, "unlock", None)
    result = await manager.list_accesses()
    for item in result["accesses"]:
        key = item["access_id"]
        record = manager.accesses.get(key, manager.external_links.get(key, {}))
        item["notification_entry_id"] = record.get("notification_entry_id")
        item["form"] = form_values(record["metadata"]) if key in manager.accesses else {}
        item["renewable"] = key in manager.accesses and manager.can_renew_expired(key)
        item["active_lease"] = bool(record.get("lease"))
        item["visit_open"] = bool(record.get("visit", {}).get("open"))
        person_id = item.get("person_entity_id")
        pstate = hass.states.get(person_id) if person_id else None
        uid = pstate.attributes.get("user_id") if pstate else None
        item["passkeys"] = (
            [{"name": cred["name"], "device_type": cred["device_type"], "origin": cred["origin"]}
             for cred in unlock.list_credentials(uid)]
            if unlock is not None and uid else []
        )
    # Stale external links must remain visible so an administrator can unlink.
    present = {v["access_id"] for v in result["accesses"]}
    for key in manager.external_links.keys() - present:
        result["accesses"].append({"access_id": key, "name": key, "state": "not_found", "operation": "read_only",
            "managed": False, "person_entity_id": manager.person_entity(key), "stale_link": True, "passkeys": []})
    result["people"] = [{"value": s.entity_id, "label": f"{s.name} ({s.entity_id})"} for s in hass.states.async_all("person")]
    result["phones"] = [{"value": e.entry_id, "label": e.title, "user_id": e.data.get("user_id")}
                         for e in hass.config_entries.async_entries("mobile_app") if e.state is ConfigEntryState.LOADED]
    registry = er.async_get(hass)
    result["bluetooth_locks"] = [{"value": e.entity_id, "label": e.name or e.original_name or e.entity_id}
        for e in registry.entities.values() if e.domain == "lock" and e.platform == "yalexs_ble"
        and e.disabled_by is None and re.fullmatch(r"(?:[0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}", e.unique_id)]
    # Matching the selected entity's MAC is still mandatory when saving settings.
    result["settings"] = {"passkey_enabled": bool(entry.options.get("passkey_enabled")),
        "passkey_origin": entry.options.get("passkey_origin", ""),
        "bluetooth_entity_id": entry.options.get("bluetooth_entity_id", ""),
        "show_sidebar": bool(entry.options.get("show_sidebar", False))}
    return result
