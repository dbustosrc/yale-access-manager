"""Allowlisted HA transport inputs, shared by service and WebSocket adapters."""
import voluptuous as vol
from homeassistant.helpers import config_validation as cv
from .const import ACCESS_TYPES

ACCESS_FIELDS = {
    vol.Required("name"): cv.string,
    vol.Required("pin"): cv.string,
    vol.Required("access_type"): vol.In(ACCESS_TYPES),
    vol.Optional("starts_at"): cv.string,
    vol.Optional("ends_at"): cv.string,
    vol.Optional("weekdays"): [cv.string],
    vol.Optional("start_time"): cv.string,
    vol.Optional("end_time"): cv.string,
}
COMMAND_FIELDS = {
    "list_accesses": {},
    "create_access": ACCESS_FIELDS,
    "update_access": {vol.Required("access_id"): cv.string, **ACCESS_FIELDS},
    "reconcile_access": {vol.Required("access_id"): cv.string, **ACCESS_FIELDS},
    "delete_access": {vol.Required("access_id"): cv.string},
    "cancel_pending_access": {vol.Required("access_id"): cv.string, vol.Required("pin"): cv.string},
    "disable_access": {vol.Required("access_id"): cv.string},
    "enable_access": {vol.Required("access_id"): cv.string},
    "bind_person": {vol.Required("access_id"): cv.string, vol.Required("person_entity_id"): cv.entity_id,
                    vol.Optional("notification_entry_id"): cv.string, vol.Optional("clear_notification"): cv.boolean},
    "unbind_person": {vol.Required("access_id"): cv.string},
    "confirm_delivery": {vol.Required("access_id"): cv.string, vol.Required("receipt_action"): cv.string},
    "issue_access": {vol.Required("person_entity_id"): cv.entity_id,
                     vol.Optional("validity_minutes"): vol.All(vol.Coerce(int), vol.Range(min=5, max=30)),
                     vol.Optional("language"): vol.In(("en", "es"))},
    "begin_visit": {vol.Required("person_entity_id"): cv.entity_id,
                    vol.Optional("cooldown_minutes"): vol.All(vol.Coerce(int), vol.Range(min=5, max=120))},
    "end_visit": {vol.Required("person_entity_id"): cv.entity_id},
}
