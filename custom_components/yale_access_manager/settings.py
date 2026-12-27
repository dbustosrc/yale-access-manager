"""Installation-neutral settings validation shared by both configuration UIs."""
import voluptuous as vol
from homeassistant.helpers import config_validation as cv

from .unlock import bluetooth_target, canonical_origin

SETTINGS_SCHEMA = vol.Schema({
    vol.Optional("show_sidebar"): cv.boolean,
    vol.Optional("passkey_enabled"): cv.boolean,
    vol.Optional("passkey_origin"): cv.string,
    vol.Optional("bluetooth_entity_id"): cv.entity_id,
})


async def validated_options(hass, manager, current, changes):
    """Preserve unrelated options and require a valid matching Bluetooth target."""
    changes = SETTINGS_SCHEMA(changes)
    options = {**current, **changes}
    proof_settings = {"passkey_enabled", "passkey_origin", "bluetooth_entity_id"}
    if options.get("passkey_enabled") and proof_settings.intersection(changes):
        options["passkey_origin"] = canonical_origin(options.get("passkey_origin", ""))
        detail = await manager.api.detail(manager.lock_id)
        bluetooth_target(hass, options.get("bluetooth_entity_id", ""), detail.get("macAddress"))
    return options
