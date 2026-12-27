"""Stock Home Assistant setup and native access-management forms."""

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigEntryState, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import device_registry as dr, selector

from .api import create_api
from .const import ACCESS_TYPES, CONF_DEVICE, CONF_LOCK, CONF_SOURCE, DAYS, DOMAIN, AccessError
from .models import form_values
from .native import validate_ca
from .unlock import bluetooth_target, canonical_origin


class YaleAccessManagerConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        sources = [entry for entry in self.hass.config_entries.async_entries("august")
                   if entry.state is ConfigEntryState.LOADED]
        if not sources:
            return self.async_abort(reason="no_august")
        errors = {}
        placeholders = {}
        if user_input is not None:
            device = dr.async_get(self.hass).async_get(user_input[CONF_DEVICE])
            source = self.hass.config_entries.async_get_entry(user_input[CONF_SOURCE])
            ids = [value for domain, value in device.identifiers if domain == "august"] if device else []
            if (source not in sources or device is None or source.entry_id not in device.config_entries or len(ids) != 1):
                errors["base"] = "unknown_device"
            else:
                await self.async_set_unique_id(ids[0])
                self._abort_if_unique_id_configured()
                api = None
                try:
                    api = await create_api(self.hass, source)
                    locks, detail = await api.locks(), await api.detail(ids[0])
                    if ids[0] not in locks or locks[ids[0]].get("UserType") != "superuser":
                        raise AccessError("access_denied")
                    if not detail.get("supportsEntryCodes"):
                        raise AccessError("unsupported_lock")
                    return self.async_create_entry(title=device.name_by_user or device.name or "Yale lock",
                                                    data={CONF_DEVICE: device.id, CONF_SOURCE: source.entry_id, CONF_LOCK: ids[0]})
                except AccessError as exc:
                    errors["base"] = "yale_error" if exc.detail else exc.code
                    placeholders = {"error": exc.detail} if exc.detail else {}
                finally:
                    if api:
                        await api.close()
        return self.async_show_form(step_id="user", errors=errors, description_placeholders=placeholders, data_schema=vol.Schema({
            vol.Required(CONF_SOURCE): selector.SelectSelector(selector.SelectSelectorConfig(
                options=[{"value": source.entry_id, "label": source.title} for source in sources],
                mode=selector.SelectSelectorMode.DROPDOWN)),
            vol.Required(CONF_DEVICE): selector.DeviceSelector(selector.DeviceSelectorConfig(integration="august")),
        }))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return AccessOptionsFlow()


class AccessOptionsFlow(OptionsFlow):
    """Manage credentials through native forms; never save a PIN in options."""

    def __init__(self):
        self._draft = {}
        self._mode = "create_access"
        self._access_id = None

    @property
    def manager(self):
        return self.config_entry.runtime_data

    async def async_step_init(self, user_input=None):
        if self.config_entry.state is not ConfigEntryState.LOADED:
            return self.async_abort(reason="not_ready")
        return self.async_show_menu(step_id="init", menu_options=["list_accesses", "create_access", "update_access", "bind_person",
                                                                 "disable_access", "enable_access", "reconcile_access", "delete_access",
                                                                 "cancel_pending_access", "unbind_person", "end_visit", "passkey_unlock", "native_unlock"])

    async def async_step_native_unlock(self, user_input=None):
        options = dict(self.config_entry.options)
        errors, placeholders = {}, {}
        if user_input is not None:
            try:
                if user_input["native_enabled"]:
                    origin = canonical_origin(user_input.get("native_origin", ""))
                    ca = validate_ca(user_input.get("native_ca", ""))
                    detail = await self.manager.api.detail(self.manager.lock_id)
                    target = user_input.get("bluetooth_entity_id", "")
                    bluetooth_target(self.hass, target, detail.get("macAddress"))
                    options.update(native_enabled=True, native_origin=origin, native_ca=ca,
                                   native_dry_run=user_input["native_dry_run"], bluetooth_entity_id=target)
                else:
                    options["native_enabled"] = False
                return self.async_create_entry(title="", data=options)
            except AccessError as exc:
                errors["base"] = "yale_error" if exc.detail else exc.code
                placeholders = {"error": exc.detail} if exc.detail else {}
        return self.async_show_form(step_id="native_unlock", errors=errors, description_placeholders=placeholders,
            data_schema=self.add_suggested_values_to_schema(vol.Schema({
                vol.Required("native_enabled", default=options.get("native_enabled", False)): selector.BooleanSelector(),
                vol.Required("native_dry_run", default=options.get("native_dry_run", True)): selector.BooleanSelector(),
                vol.Optional("native_origin", default=options.get("native_origin", "")): selector.TextSelector(),
                vol.Optional("native_ca", default=options.get("native_ca", "")): selector.TextSelector(selector.TextSelectorConfig(multiline=True)),
                vol.Optional("bluetooth_entity_id"): selector.EntitySelector(selector.EntitySelectorConfig(
                    filter={"domain": "lock", "integration": "yalexs_ble"})),
            }), {**options, **(user_input or {})}))

    async def async_step_passkey_unlock(self, user_input=None):
        options = dict(self.config_entry.options)
        errors = {}
        placeholders = {}
        if user_input is not None:
            try:
                enabled = user_input["passkey_enabled"]
                if enabled:
                    origin = canonical_origin(user_input.get("passkey_origin", ""))
                    detail = await self.manager.api.detail(self.manager.lock_id)
                    bluetooth_target(self.hass, user_input.get("bluetooth_entity_id", ""), detail.get("macAddress"))
                    options.update(passkey_enabled=True, passkey_origin=origin, bluetooth_entity_id=user_input["bluetooth_entity_id"])
                else:
                    options["passkey_enabled"] = False
                return self.async_create_entry(title="", data=options)
            except AccessError as exc:
                errors["base"] = "yale_error" if exc.detail else exc.code
                placeholders = {"error": exc.detail} if exc.detail else {}
        return self.async_show_form(step_id="passkey_unlock", errors=errors, description_placeholders=placeholders,
                                   data_schema=self.add_suggested_values_to_schema(vol.Schema({
            vol.Required("passkey_enabled", default=options.get("passkey_enabled", False)): selector.BooleanSelector(),
            vol.Optional("passkey_origin", default=options.get("passkey_origin", "")): selector.TextSelector(),
            vol.Optional("bluetooth_entity_id"): selector.EntitySelector(selector.EntitySelectorConfig(
                filter={"domain": "lock", "integration": "yalexs_ble"})),
        }), {**options, **(user_input or {})}))

    async def async_step_list_accesses(self, user_input=None):
        if user_input is not None:
            return await self.async_step_init()
        try:
            listing = await self.manager.list_accesses()
        except AccessError as exc:
            if exc.detail:
                return self.async_abort(reason="yale_error", description_placeholders={"error": exc.detail})
            return self.async_abort(reason="cannot_connect")
        lines = [f"{item['name']} | {item['access_type']} | {item['state']} | "
                 f"{item['operation']} | {item['access_id']} | {item.get('person_entity_id') or '—'}" for item in listing["accesses"]]
        # Fenced plain text keeps guest names from becoming Markdown links.
        content = "```text\n" + "\n".join(lines).replace("`", "") + "\n```" if lines else "—"
        return self.async_show_form(step_id="list_accesses", data_schema=vol.Schema({}),
                                    description_placeholders={"accesses": content})

    async def async_step_create_access(self, user_input=None):
        self._mode, self._access_id = "create_access", None
        return await self._details(user_input)

    async def _select(self, step_id, user_input):
        errors = {}
        placeholders = {}
        if user_input is not None:
            self._access_id = user_input["access_id"]
            if step_id in ("update_access", "reconcile_access"):
                self._mode = step_id
                self._draft = form_values(self.manager.accesses[self._access_id]["metadata"])
                return await self._details()
            if step_id == "bind_person":
                return await self.async_step_person()
            if step_id == "cancel_pending_access":
                return await self.async_step_cancel_pending_pin()
            try:
                if step_id == "delete_access":
                    await self.manager.delete(self._access_id)
                elif step_id == "unbind_person":
                    await self.manager.unbind_person(self._access_id)
                elif step_id == "end_visit":
                    person = self.manager.person_entity(self._access_id)
                    if person is None:
                        raise AccessError("invalid_person")
                    await self.manager.end_visit(person)
                else:
                    await self.manager.set_enabled(self._access_id, step_id == "enable_access")
                return self.async_create_entry(title="", data=dict(getattr(self.config_entry, "options", {})))
            except AccessError as exc:
                errors["base"] = "yale_error" if exc.detail else exc.code
                placeholders = {"error": exc.detail} if exc.detail else {}
        try:
            listing = await self.manager.list_accesses()
        except AccessError as exc:
            if exc.detail:
                return self.async_abort(reason="yale_error", description_placeholders={"error": exc.detail})
            return self.async_abort(reason="cannot_connect")
        items = listing["accesses"]
        links = {**self.manager.accesses, **self.manager.external_links}
        if step_id == "unbind_person":
            present = {item["access_id"] for item in items}
            items += [{"access_id": key, "name": key, "state": "not_found", "operation": "read_only", "managed": False}
                      for key in self.manager.external_links if key not in present]
        choices = []
        for item in items:
            record = links.get(item["access_id"], {})
            if not item["managed"] and step_id not in ("bind_person", "unbind_person"):
                continue
            if step_id == "cancel_pending_access" and (item["operation"] == "ready" or record.get("lease")):
                continue
            if step_id == "enable_access" and (item["state"] != "disabled" or item["operation"] != "ready" or record.get("lease")):
                continue
            if step_id == "disable_access" and item["state"] != "loaded":
                continue
            renewable = item["state"] == "not_found" and self.manager.can_renew_expired(item["access_id"])
            if step_id == "update_access" and ((item["state"] not in ("loaded", "disabled") and not renewable)
                                             or item["operation"] != "ready" or record.get("lease")):
                continue
            if step_id == "reconcile_access" and item["operation"] == "ready":
                continue
            if step_id == "unbind_person" and (not record.get("person_unique_id") or record.get("lease")):
                continue
            if step_id == "end_visit" and (not record.get("visit", {}).get("open") or record.get("lease")):
                continue
            choices.append({"value": item["access_id"], "label": f"{item['name']} · {item['state']} · {item['operation']}"})
        if not choices:
            return self.async_abort(reason="no_eligible_accesses")
        return self.async_show_form(step_id=step_id, errors=errors, description_placeholders=placeholders, data_schema=vol.Schema({
            vol.Required("access_id"): selector.SelectSelector(selector.SelectSelectorConfig(options=choices))}))

    async def async_step_update_access(self, user_input=None):
        return await self._select("update_access", user_input)

    async def async_step_delete_access(self, user_input=None):
        return await self._select("delete_access", user_input)

    async def async_step_reconcile_access(self, user_input=None):
        return await self._select("reconcile_access", user_input)

    async def async_step_cancel_pending_access(self, user_input=None):
        return await self._select("cancel_pending_access", user_input)

    async def async_step_cancel_pending_pin(self, user_input=None):
        errors, placeholders = {}, {}
        if user_input is not None:
            try:
                await self.manager.delete(self._access_id, cancellation_pin=user_input["pin"])
                return self.async_create_entry(title="", data=dict(getattr(self.config_entry, "options", {})))
            except AccessError as exc:
                errors["base"] = "yale_error" if exc.detail else exc.code
                placeholders = {"error": exc.detail} if exc.detail else {}
        return self.async_show_form(step_id="cancel_pending_pin", errors=errors, description_placeholders=placeholders,
                                    data_schema=vol.Schema({vol.Required("pin"): selector.TextSelector(
                                        selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD))}))

    async def async_step_disable_access(self, user_input=None):
        return await self._select("disable_access", user_input)

    async def async_step_enable_access(self, user_input=None):
        return await self._select("enable_access", user_input)

    async def async_step_bind_person(self, user_input=None):
        return await self._select("bind_person", user_input)

    async def async_step_unbind_person(self, user_input=None):
        return await self._select("unbind_person", user_input)

    async def async_step_end_visit(self, user_input=None):
        return await self._select("end_visit", user_input)

    async def async_step_person(self, user_input=None):
        errors = {}
        placeholders = {}
        if user_input is not None:
            try:
                await self.manager.bind_person(self._access_id, user_input["person_entity_id"], user_input.get("notification_entry_id"), clear_notification=user_input.get("clear_notification", False))
                return self.async_create_entry(title="", data=dict(getattr(self.config_entry, "options", {})))
            except AccessError as exc:
                errors["base"] = "yale_error" if exc.detail else exc.code
                placeholders = {"error": exc.detail} if exc.detail else {}
        phones = [{"value": entry.entry_id, "label": entry.title} for entry in self.hass.config_entries.async_entries("mobile_app")
                  if entry.state is ConfigEntryState.LOADED]
        fields = {vol.Required("person_entity_id"): selector.EntitySelector(selector.EntitySelectorConfig(filter={"domain": "person"}))}
        if phones:
            fields[vol.Optional("notification_entry_id")] = selector.SelectSelector(selector.SelectSelectorConfig(options=phones))
        fields[vol.Optional("clear_notification", default=False)] = selector.BooleanSelector()
        return self.async_show_form(step_id="person", errors=errors, description_placeholders=placeholders, data_schema=vol.Schema(fields))

    async def _details(self, user_input=None, errors=None, detail=None):
        if user_input is not None:
            self._draft = dict(user_input)
            if self._draft.get("access_type") not in ACCESS_TYPES:
                return await self._details(errors={"base": "invalid_schedule"})
            if self._draft["access_type"] == "always":
                return await self._apply("details")
            return await self.async_step_schedule()
        return self.async_show_form(step_id="details", errors=errors or {},
                                   description_placeholders={"error": detail} if detail else {}, data_schema=vol.Schema({
            vol.Required("name", default=self._draft.get("name", "")): selector.TextSelector(),
            vol.Required("pin"): selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)),
            vol.Required("access_type", default=self._draft.get("access_type", "temporary")): selector.SelectSelector(selector.SelectSelectorConfig(
                options=list(ACCESS_TYPES), translation_key="access_type")),
        }))

    async def async_step_details(self, user_input=None):
        return await self._details(user_input)

    async def async_step_schedule(self, user_input=None, errors=None, detail=None):
        if user_input is not None:
            self._draft.update(user_input)
            return await self._apply("schedule")
        if self._draft["access_type"] == "temporary":
            fields = {vol.Required("starts_at"): selector.DateTimeSelector(),
                      vol.Required("ends_at"): selector.DateTimeSelector()}
        else:
            fields = {vol.Required("weekdays"): selector.SelectSelector(selector.SelectSelectorConfig(
                options=list(DAYS), multiple=True, translation_key="weekdays")),
                      vol.Required("start_time"): selector.TimeSelector(),
                      vol.Required("end_time"): selector.TimeSelector()}
        return self.async_show_form(step_id="schedule", errors=errors or {},
                                   description_placeholders={"error": detail} if detail else {},
                                   data_schema=self.add_suggested_values_to_schema(vol.Schema(fields), self._draft))

    async def _apply(self, step_id):
        if self.config_entry.state is not ConfigEntryState.LOADED:
            self._draft.clear()
            return self.async_abort(reason="not_ready")
        try:
            if self._mode == "create_access":
                await self.manager.create(self._draft)
            elif self._mode == "update_access":
                await self.manager.update(self._access_id, self._draft)
            else:
                await self.manager.reconcile(self._access_id, self._draft)
        except AccessError as exc:
            await self.manager.async_request_refresh()
            errors = {"base": "yale_error" if exc.detail else exc.code}
            if step_id == "schedule":
                return await self.async_step_schedule(errors=errors, detail=exc.detail)
            return await self._details(errors=errors, detail=exc.detail)
        self._draft.clear()
        return self.async_create_entry(title="", data=dict(getattr(self.config_entry, "options", {})))
