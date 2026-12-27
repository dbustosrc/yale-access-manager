/* Administration view. HA owns the session; all authorization is server-side.
 * Guest metadata is rendered with textContent. PINs are transient input only.
 */
const labels = {
  es: {
    accesses: "Accesos", settings: "Ajustes", refresh: "Actualizar", create: "Crear acceso", loading: "Cargando…",
    empty: "Todavía no hay accesos. Crea uno para empezar.", managed: "Administrado aquí", external: "Solo lectura en Yale",
    person: "Persona", none: "Sin vínculo", name: "Nombre del invitado", pin: "PIN nuevo (4–8 dígitos)", originalPin: "PIN de la operación original",
    pinHelp: "El PIN no se guarda en esta página. Para reemplazar o renovar, introduce el PIN que quieras cargar.",
    always: "Permanente", temporary: "Temporal", recurring: "Semanal", type: "Tipo de acceso",
    starts_at: "Desde", ends_at: "Hasta", weekdays: "Días de la semana", start_time: "Hora inicial", end_time: "Hora final",
    weeklyHelp: "Horario de la cerradura; inicio y fin dentro del mismo día.",
    update_access: "Reemplazar o renovar", reconcile_access: "Verificar operación pendiente", bind_person: "Vincular persona",
    unbind_person: "Desvincular persona", enable_access: "Activar", disable_access: "Desactivar", delete_access: "Eliminar acceso",
    cancel_pending_access: "Cancelar operación pendiente", end_visit: "Finalizar visita", save: "Guardar", cancel: "Cancelar",
    phone: "Teléfono Companion", keepPhone: "Conservar teléfono actual", clearPhone: "Quitar teléfono vinculado",
    confirm: "¿Continuar con esta operación?", deleteHelp: "Elimina el acceso administrado de la cerradura. No se puede deshacer.",
    replaceHelp: "Reemplaza el PIN y horario conservando el ID y los vínculos. Puede haber una breve interrupción.",
    reconcileHelp: "Solo comprueba el PIN, nombre y horario esperados; no vuelve a escribir en Yale.",
    pendingHelp: "La operación anterior necesita revisión. Consulta su estado antes de repetir una escritura.",
    cancelHelp: "Introduce el PIN de la operación original para cancelar el acceso pendiente en Yale.",
    externalHelp: "Puedes vincular este acceso a una persona. Sus PINs y permisos se administran en Yale.",
    saved: "Cambios guardados.", completed: "Operación completada.", failed: "No se pudo completar la operación.",
    enabled: "Habilitar desbloqueo con passkey", origin: "Dirección HTTPS para passkeys",
    originHelp: "Tu propio dominio con un certificado de confianza. No requiere DuckDNS. Registra y utiliza las passkeys siempre en esa dirección.",
    originChange: "Cambiar de dominio requiere registrar nuevas passkeys. ¿Guardar el nuevo origen?",
    bluetooth: "Cerradura Yale Access Bluetooth", sidebar: "Mostrar Yale Access en la barra lateral",
    sidebarHelp: "Oculto por defecto. Siempre puedes abrir esta página desde Configurar en la integración. Es visible si alguna cerradura tiene esta opción activa.",
    settingsHelp: "Los cambios se aplican a la cerradura seleccionada y pueden recargar su integración. No cambian los códigos de acceso.",
    locked: "Cerrada", loaded: "Cargado", disabled: "Desactivado", not_found: "No encontrado", ready: "Listo", read_only: "Solo lectura",
    noPermission: "Se requiere una cuenta administradora.", invalid_input: "Revisa los campos obligatorios y su formato.",
    operation_pending: "Existe una operación pendiente; verifícala antes de repetir.",
    unmanaged_access: "Este acceso se administra desde Yale.", invalid_pin: "El PIN debe tener entre 4 y 8 dígitos.",
    invalid_schedule: "Revisa las fechas y el horario del acceso.", not_ready: "La integración se está cargando. Actualiza en unos segundos.",
    access_denied: "No tienes permisos para esta operación.", invalid_origin: "Introduce un origen HTTPS válido, sin rutas ni parámetros.",
    invalid_bluetooth_lock: "Selecciona la entidad Bluetooth principal de esta cerradura.",
    details: "Detalles", filter: "Buscar nombre o persona", stale: "Vínculo sin acceso disponible",
    linkHelp: "El vínculo usa identificadores, no nombres. El teléfono debe pertenecer a la cuenta de la persona seleccionada.",
  },
  en: {
    accesses: "Accesses", settings: "Settings", refresh: "Refresh", create: "Create access", loading: "Loading…",
    empty: "No accesses yet. Create one to get started.", managed: "Managed here", external: "Read-only in Yale",
    person: "Person", none: "Not linked", name: "Guest name", pin: "New PIN (4–8 digits)", originalPin: "Original operation PIN",
    pinHelp: "The PIN is not saved by this page. Enter the PIN to load when replacing or renewing.",
    always: "Permanent", temporary: "Temporary", recurring: "Weekly", type: "Access type",
    starts_at: "Starts at", ends_at: "Ends at", weekdays: "Weekdays", start_time: "Daily start", end_time: "Daily end",
    weeklyHelp: "Lock timezone; start and end must be on the same day.",
    update_access: "Replace or renew", reconcile_access: "Verify pending operation", bind_person: "Link person",
    unbind_person: "Unlink person", enable_access: "Enable", disable_access: "Disable", delete_access: "Delete access",
    cancel_pending_access: "Cancel pending operation", end_visit: "End visit", save: "Save", cancel: "Cancel",
    phone: "Companion phone", keepPhone: "Keep current phone", clearPhone: "Remove linked phone",
    confirm: "Continue with this operation?", deleteHelp: "Deletes this managed access from the lock. This cannot be undone.",
    replaceHelp: "Replace the PIN and schedule while keeping the ID and links. A short interruption is possible.",
    reconcileHelp: "Only checks the expected PIN, name and schedule; it never repeats a write to Yale.",
    pendingHelp: "The previous operation needs review. Inspect its state before repeating a write.",
    cancelHelp: "Enter the original operation's PIN to cancel the pending access in Yale.",
    externalHelp: "You can link this access to a person. Manage its PIN and permissions in Yale.",
    saved: "Changes saved.", completed: "Operation completed.", failed: "The operation could not be completed.",
    enabled: "Enable passkey unlocking", origin: "HTTPS origin for passkeys",
    originHelp: "Your own hostname with a trusted certificate. DuckDNS is optional. Always register and use passkeys at this origin.",
    originChange: "Changing the hostname requires new passkeys. Save the new origin?",
    bluetooth: "Yale Access Bluetooth lock", sidebar: "Show Yale Access in the sidebar",
    sidebarHelp: "Hidden by default. Configure on the integration always opens this page. Visible if enabled for any configured lock.",
    settingsHelp: "Changes apply to the selected lock and may reload its integration. They do not change access codes.",
    loaded: "Loaded", disabled: "Disabled", not_found: "Not found", ready: "Ready", read_only: "Read only",
    noPermission: "An administrator account is required.", invalid_input: "Check required fields and their format.",
    operation_pending: "A previous operation is pending; verify it before trying again.",
    unmanaged_access: "This access is managed in Yale.", invalid_pin: "The PIN must contain 4 to 8 digits.",
    invalid_schedule: "Check the access dates and schedule.", not_ready: "The integration is loading. Refresh in a few seconds.",
    access_denied: "Your account is not permitted to perform this operation.", invalid_origin: "Use a valid HTTPS origin without a path or query.",
    invalid_bluetooth_lock: "Select this lock's main Bluetooth entity.",
    details: "Details", filter: "Search name or person", stale: "Link without an available access",
    linkHelp: "Linking uses identifiers, not names. The phone must belong to the selected person's account.",
  },
};

function node(tag, text, attrs = {}) {
  const value = document.createElement(tag);
  if (text !== undefined) value.textContent = text;
  for (const [key, item] of Object.entries(attrs)) value.setAttribute(key, item);
  return value;
}

// UI eligibility is guidance only. Every command repeats the manager's checks.
function actionsFor(item) {
  const actions = [];
  if (!item.stale_link && item.identity_valid !== false) actions.push("bind_person");
  if (item.person_entity_id && !item.active_lease) actions.push("unbind_person");
  if (!item.managed) return actions;
  if (item.operation !== "ready") {
    actions.push("reconcile_access");
    if (!item.active_lease) actions.push("cancel_pending_access");
    return actions;
  }
  if (!item.active_lease && (["loaded", "disabled"].includes(item.state) || item.renewable)) actions.push("update_access");
  if (!item.active_lease && item.state === "disabled") actions.push("enable_access");
  if (item.state === "loaded") actions.push("disable_access");
  if (item.visit_open && !item.active_lease) actions.push("end_visit");
  actions.push("delete_access");
  return actions;
}

function localDate(value, zone) {
  if (!value || !/[zZ]|[+-]\d\d:\d\d$/.test(value)) return value || "";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("sv-SE", { timeZone: zone,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(value)).map(p => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
}

class YaleManagementPanel extends HTMLElement {
  constructor() {
    super(); this.attachShadow({ mode: "open" }); this.generation = 0; this.tab = "accesses";
    this.shadowRoot.innerHTML = `<style>
      :host{display:block}button,input,select{font:inherit;box-sizing:border-box;min-height:44px;border-radius:8px}
      button{cursor:pointer;padding:9px 14px;border:1px solid var(--divider-color);background:var(--card-background-color);color:var(--primary-text-color)}
      button.primary{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}
      button.danger{color:var(--error-color,#db4437)}button:disabled{opacity:.5;cursor:default}
      nav,.toolbar,.actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}nav button[aria-selected=true]{border-color:var(--primary-color);color:var(--primary-color)}
      input,select{width:100%;padding:10px;background:var(--card-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color)}
      input[type=checkbox]{width:22px;min-height:22px}label{display:block;margin:16px 0 6px}label.check{display:flex;align-items:center;gap:10px}
      p,small{line-height:1.5}small{color:var(--secondary-text-color);display:block}article{border:1px solid var(--divider-color);background:var(--card-background-color);border-radius:14px;padding:18px;margin:14px 0}
      article h3{margin:0 0 8px;font-size:1.1rem;overflow-wrap:anywhere}.badge{display:inline-block;background:var(--secondary-background-color);padding:4px 9px;border-radius:20px;font-size:.85rem;margin:0 6px 6px 0}
      .pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.day{display:inline-flex;align-items:center;gap:6px;margin-right:12px}
      #editor{border:2px solid var(--primary-color);padding:20px;border-radius:14px;margin:16px 0}#notice{white-space:pre-wrap;overflow-wrap:anywhere}details{margin-top:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit}
      [hidden]{display:none!important}@media(max-width:500px){.pair{grid-template-columns:1fr}.actions button{flex:1 1 44%}}
    </style><nav id="tabs"></nav><p id="notice" role="status" aria-live="polite"></p><div id="body"></div><div id="editor" hidden></div>`;
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  get text() { return labels[this._hass?.language?.startsWith("es") ? "es" : "en"]; }
  set context({ hass, entryId }) {
    const changed = this.entryId !== entryId || this._hass?.user?.id !== hass.user.id;
    this._hass = hass; this.entryId = entryId;
    if (changed) { this.generation++; this.info = null; this.closeEditor(); this.$("body").replaceChildren(); this.load(); }
  }
  disconnectedCallback() { this.generation++; this.closeEditor(); }
  async api(operation, data = {}) {
    return this._hass.callWS({ type: "yale_access_manager/manage", operation, entry_id: this.entryId, data });
  }
  error(error) { return this.text[error.code] || error.message || this.text.failed; }
  async load() {
    if (!this._hass?.user?.is_admin) { this.$("body").replaceChildren(); this.$("notice").textContent = this.text.noPermission; return; }
    const generation = this.generation;
    this.$("notice").textContent = this.text.loading;
    try {
      const info = await this.api("snapshot");
      if (generation !== this.generation) return;
      this.info = info; this.render(); this.$("notice").textContent = "";
    } catch (error) { if (generation === this.generation) this.$("notice").textContent = this.error(error); }
  }
  button(label, click, kind = "") {
    const b = node("button", label, { type: "button", class: kind });
    b.disabled = Boolean(this.busy); b.onclick = click; return b;
  }
  render() {
    const tabs = this.$("tabs"); tabs.replaceChildren();
    for (const tab of ["accesses", "settings"]) {
      const button = this.button(this.text[tab], () => { if (!this.busy) { this.closeEditor(); this.tab = tab; this.render(); } });
      button.setAttribute("aria-selected", String(this.tab === tab)); tabs.append(button);
    }
    this.$("body").replaceChildren();
    if (this.tab === "settings") this.settings(); else this.accesses();
  }
  accesses() {
    const toolbar = node("div", undefined, { class: "toolbar" });
    toolbar.append(this.button(this.text.create, () => this.edit("create_access"), "primary"), this.button(this.text.refresh, () => { this.closeEditor(); this.load(); }));
    const search = node("input", undefined, { type: "search", placeholder: this.text.filter, "aria-label": this.text.filter });
    const list = node("div");
    const draw = () => {
      list.replaceChildren();
      const q = search.value.toLocaleLowerCase();
      const accesses = this.info.accesses.filter(i => `${i.name} ${i.person_entity_id || ""}`.toLocaleLowerCase().includes(q));
      if (!accesses.length) list.append(node("p", this.text.empty));
      for (const item of accesses) {
        const card = node("article"); card.append(node("h3", item.name));
        for (const key of [item.state, item.access_type]) if (key) card.append(node("span", this.text[key] || key, { class: "badge" }));
        card.append(node("small", this.text[item.managed ? "managed" : "external"]));
        const person = this._hass.states[item.person_entity_id];
        card.append(node("p", `${this.text.person}: ${person?.attributes?.friendly_name || item.person_entity_id || this.text.none}`));
        if (!item.managed) card.append(node("small", this.text.externalHelp));
        if (item.operation !== "ready" && item.operation !== "read_only") card.append(node("p", this.text.pendingHelp));
        const details = node("details"); details.append(node("summary", this.text.details));
        const publicDetail = { access_id: item.access_id, operation: item.operation, schedule: item.schedule, recurrence: item.recurrence,
          person_entity_id: item.person_entity_id, notification_status: item.notification_status, operation_info: item.operation_info };
        details.append(node("pre", JSON.stringify(publicDetail, null, 2))); card.append(details);
        const actions = node("div", undefined, { class: "actions" });
        for (const action of actionsFor(item)) actions.append(this.button(this.text[action], () => this.edit(action, item), action.includes("delete") || action.includes("cancel_pending") ? "danger" : ""));
        card.append(actions); list.append(card);
      }
    };
    search.oninput = draw; draw(); this.$("body").append(toolbar, search, list);
  }
  field(form, key, label, { type = "text", value = "", options, required = false } = {}) {
    const id = `field-${key}`; const row = node("div");
    row.append(node("label", label, { for: id }));
    const input = node(options ? "select" : "input", undefined, { id, name: key });
    if (options) for (const o of options) input.append(new Option(o.label, o.value));
    else input.type = type;
    if (type === "password") { input.autocomplete = "new-password"; input.inputMode = "numeric"; input.pattern = "[0-9]{4,8}"; input.maxLength = 8; }
    input.required = required; input.value = value; row.append(input); form.append(row); return input;
  }
  check(form, key, label, checked = false) {
    const row = node("label", undefined, { class: "check" });
    const input = node("input", undefined, { type: "checkbox", name: key }); input.checked = checked;
    row.append(input, node("span", label)); form.append(row); return input;
  }
  closeEditor() { const editor = this.$("editor"); if (editor) { editor.replaceChildren(); editor.hidden = true; } }
  edit(action, item = {}) {
    if (this.busy) return;
    this.closeEditor(); const editor = this.$("editor"); editor.hidden = false;
    editor.append(node("h3", this.text[action] || this.text.create));
    const form = node("form"); const fields = {}; const existing = item.form || {};
    const details = ["create_access", "update_access", "reconcile_access"].includes(action);
    if (details) {
      if (action !== "create_access") form.append(node("p", this.text[action === "update_access" ? "replaceHelp" : "reconcileHelp"]));
      fields.name = this.field(form, "name", this.text.name, { value: existing.name, required: true });
      fields.pin = this.field(form, "pin", this.text.pin, { type: "password", required: true });
      form.append(node("small", this.text.pinHelp));
      fields.access_type = this.field(form, "access_type", this.text.type, { options: ["temporary", "always", "recurring"].map(v => ({ value: v, label: this.text[v] })), value: existing.access_type || "temporary" });
      const temporary = node("div", undefined, { class: "pair" });
      const zone = this._hass.config.time_zone;
      for (const key of ["starts_at", "ends_at"]) fields[key] = this.field(temporary, key, `${this.text[key]} (${zone})`, { type: "datetime-local", value: localDate(existing[key], zone) });
      const recurring = node("div"); recurring.append(node("p", this.text.weeklyHelp));
      const days = node("div"); const weekdays = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
      fields.weekdays = weekdays.map((v, index) => {
        const label = new Intl.DateTimeFormat(this._hass.language, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 5 + index)));
        const input = this.check(days, v, label, (existing.weekdays || []).includes(v)); input.value = v; return input;
      }); recurring.append(days);
      for (const key of ["start_time", "end_time"]) fields[key] = this.field(recurring, key, this.text[key], { type: "time", value: existing[key] });
      const changed = () => {
        temporary.hidden = fields.access_type.value !== "temporary"; recurring.hidden = fields.access_type.value !== "recurring";
        fields.starts_at.required = fields.ends_at.required = !temporary.hidden;
        fields.start_time.required = fields.end_time.required = !recurring.hidden;
      };
      fields.access_type.onchange = changed; changed(); form.append(temporary, recurring);
    } else if (action === "bind_person") {
      form.append(node("p", this.text.linkHelp));
      fields.person_entity_id = this.field(form, "person_entity_id", this.text.person, { options: [{ value: "", label: this.text.none }, ...this.info.people], value: item.person_entity_id || "", required: true });
      fields.notification_entry_id = this.field(form, "notification_entry_id", this.text.phone, { options: [{ value: "", label: this.text.keepPhone }], value: "" });
      const phones = () => {
        const uid = this._hass.states[fields.person_entity_id.value]?.attributes?.user_id;
        fields.notification_entry_id.replaceChildren(new Option(this.text.keepPhone, ""), ...this.info.phones.filter(p => p.user_id === uid).map(p => new Option(p.label, p.value)));
      }; fields.person_entity_id.onchange = phones; phones();
      fields.clear_notification = this.check(form, "clear_notification", this.text.clearPhone);
    } else if (action === "cancel_pending_access") {
      form.append(node("p", this.text.cancelHelp)); fields.pin = this.field(form, "pin", this.text.originalPin, { type: "password", required: true });
    } else form.append(node("p", action === "delete_access" ? this.text.deleteHelp : this.text.confirm));
    const toolbar = node("div", undefined, { class: "toolbar" }); const submit = node("button", this.text.save, { type: "submit", class: "primary" });
    toolbar.append(submit, this.button(this.text.cancel, () => this.closeEditor())); form.append(toolbar); editor.append(form);
    form.onsubmit = event => {
      event.preventDefault(); if (this.busy || !form.reportValidity()) return;
      const data = item.access_id ? { access_id: item.access_id } : {};
      for (const key of ["name", "pin", "access_type", "person_entity_id"]) if (fields[key]) data[key] = fields[key].value;
      if (fields.pin) fields.pin.value = ""; // Never retain the PIN across server waits or errors.
      if (data.access_type === "temporary") for (const key of ["starts_at", "ends_at"]) data[key] = fields[key].value;
      if (data.access_type === "recurring") {
        data.weekdays = fields.weekdays.filter(i => i.checked).map(i => i.value);
        data.start_time = fields.start_time.value; data.end_time = fields.end_time.value;
      }
      if (action === "bind_person") {
        if (fields.notification_entry_id.value) data.notification_entry_id = fields.notification_entry_id.value;
        data.clear_notification = fields.clear_notification.checked;
      }
      if (action === "end_visit") { delete data.access_id; data.person_entity_id = item.person_entity_id; }
      this.commit(action, data);
    };
    (fields.name || fields.person_entity_id || fields.pin)?.focus();
  }
  async commit(operation, data) {
    if (this.busy) return;
    this.busy = true; const generation = this.generation;
    for (const e of this.shadowRoot.querySelectorAll("button,input,select")) e.disabled = true;
    this.$("notice").textContent = this.text.loading;
    try {
      await this.api(operation, data);
      if (generation !== this.generation) return;
      this.closeEditor(); await this.load(); this.$("notice").textContent = this.text.completed;
    } catch (error) { if (generation === this.generation) this.$("notice").textContent = this.error(error); }
    finally {
      this.busy = false;
      if (generation === this.generation) {
        for (const e of this.shadowRoot.querySelectorAll("button,input,select")) e.disabled = false;
      }
    }
  }
  settings() {
    const s = this.info.settings; const form = node("form"); form.append(node("p", this.text.settingsHelp));
    const enabled = this.check(form, "passkey_enabled", this.text.enabled, s.passkey_enabled);
    const origin = this.field(form, "passkey_origin", this.text.origin, { type: "url", value: s.passkey_origin });
    origin.placeholder = "https://ha.example.com"; form.append(node("small", this.text.originHelp));
    const target = this.field(form, "bluetooth_entity_id", this.text.bluetooth, { options: [{ value: "", label: "—" }, ...this.info.bluetooth_locks], value: s.bluetooth_entity_id });
    const sidebar = this.check(form, "show_sidebar", this.text.sidebar, s.show_sidebar); form.append(node("small", this.text.sidebarHelp));
    const submit = node("button", this.text.save, { type: "submit", class: "primary" }); submit.disabled = Boolean(this.busy); form.append(submit);
    const state = () => { origin.required = target.required = enabled.checked; }; enabled.onchange = state; state();
    form.onsubmit = async event => {
      event.preventDefault(); if (this.busy || !form.reportValidity()) return;
      if (s.passkey_origin && s.passkey_origin !== origin.value && !window.confirm(this.text.originChange)) return;
      const data = { show_sidebar: sidebar.checked };
      if (enabled.checked !== s.passkey_enabled) data.passkey_enabled = enabled.checked;
      if (origin.value !== s.passkey_origin) data.passkey_origin = origin.value;
      if (target.value && target.value !== s.bluetooth_entity_id) data.bluetooth_entity_id = target.value;
      this.busy = true; submit.disabled = true; const generation = this.generation;
      try {
        await this.api("settings", data);
        if (generation === this.generation) { this.info.settings = { ...s, ...data }; this.$("notice").textContent = this.text.saved; }
      }
      catch (error) { if (generation === this.generation) this.$("notice").textContent = this.error(error); }
      finally { this.busy = false; submit.disabled = false; }
    };
    this.$("body").append(form);
  }
}
customElements.define("yale-management-panel", YaleManagementPanel);
