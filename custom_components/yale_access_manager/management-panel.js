/* Administration view. HA owns the session; all authorization is server-side.
 * Guest metadata is rendered with textContent. PINs are transient input only.
 */
const labels = {
  es: {
    accesses: "Accesos", settings: "Ajustes", refresh: "Actualizar", create: "Nuevo acceso", loading: "Actualizando…",
    empty: "Sin accesos todavía.", emptySearch: "Sin coincidencias.", managed: "Administrado", external: "Solo lectura",
    person: "Persona", nameOrPerson: "Nombre o persona", choosePerson: "Elegir persona de Home Assistant",
    linkedTo: "Vinculado a Home Assistant", unlinkInline: "Desvincular", namePlaceholder: "Nombre o elige persona",
    none: "Sin vincular", name: "Nombre", pin: "Código PIN", originalPin: "PIN original",
    pinPlaceholder: "4–8 dígitos", showPin: "Mostrar PIN", hidePin: "Ocultar PIN",
    clearKey: "Borrar", backspaceKey: "Retroceder",
    always: "Permanente", alwaysNote: "Acceso continuo sin restricción de fechas ni horarios.",
    temporary: "Temporal", recurring: "Semanal", type: "Tipo de acceso",
    starts_at: "Desde", ends_at: "Hasta", weekdays: "Días", start_time: "Inicio", end_time: "Fin",
    update_access: "Editar", reconcile_access: "Verificar", bind_person: "Vincular persona",
    changePerson: "Cambiar persona", linkShort: "Vincular", personShort: "Persona", cancelShort: "Cancelar",
    unbind_person: "Desvincular persona", enable_access: "Activar", disable_access: "Desactivar", delete_access: "Eliminar",
    cancel_pending_access: "Cancelar operación", end_visit: "Finalizar visita", save: "Guardar", cancel: "Cancelar", close: "Cerrar",
    more: "Más acciones",
    phone: "Teléfono Companion", keepPhone: "Conservar actual", noPhone: "Sin teléfono", clearPhone: "Quitar teléfono vinculado",
    confirm: "¿Confirmar esta operación?", deleteHelp: "Elimina este acceso de la cerradura. Esta acción no se puede deshacer.",
    replaceHelp: "Reemplaza PIN y horario conservando vínculos.",
    reconcileHelp: "Verifica el estado actual en Yale sin volver a escribir.",
    pendingHelp: "Operación pendiente de verificación.",
    cancelHelp: "Introduce el PIN original para cancelar la operación pendiente.",
    saved: "Cambios guardados.", completed: "Operación completada.", failed: "No se pudo completar la operación.",
    createdLinkWarn: "Acceso creado, pero no se pudo vincular la persona: ",
    passkeySectionHint: "Permite abrir por Bluetooth tras verificación biométrica.",
    enabled: "Habilitar passkeys", origin: "Origen HTTPS",
    originHelp: "Dominio con certificado de confianza. Cambiando el origen se requieren nuevas passkeys.",
    originChange: "Cambiar de dominio requiere registrar nuevas passkeys. ¿Guardar el nuevo origen?",
    bluetooth: "Cerradura Bluetooth", sidebar: "Mostrar en barra lateral",
    sidebarHelp: "Oculto por defecto. Siempre disponible desde Configurar.",
    loaded: "Activo", disabled: "Desactivado", not_found: "Expirado", ready: "Listo", read_only: "Solo lectura",
    op_loading: "Cargando", op_updating: "Actualizando", op_deleting: "Eliminando",
    op_enabling: "Activando", op_disabling: "Desactivando", op_unknown: "Pendiente de revisión",
    pending: "Pendiente", activeLease: "Código activo", visitOpen: "Visita activa",
    noPermission: "Se requiere una cuenta administradora.", invalid_input: "Revisa los campos obligatorios.",
    operation_pending: "Hay una operación pendiente; verifícala primero.",
    unmanaged_access: "Este acceso se administra en Yale.", invalid_pin: "El PIN debe tener entre 4 y 8 dígitos.",
    invalid_schedule: "Revisa las fechas y el horario.", not_ready: "La integración se está cargando.",
    access_denied: "Sin permisos para esta operación.", invalid_origin: "Usa un origen HTTPS válido sin ruta.",
    invalid_bluetooth_lock: "Selecciona la entidad Bluetooth principal de esta cerradura.",
    details: "Detalles", filter: "Buscar…", stale: "Vínculo huérfano",
    linkHelp: "El teléfono debe pertenecer a la cuenta de la persona seleccionada.",
    detailId: "ID", detailOp: "Operación", detailPerson: "Persona", detailNotify: "Notificación",
    detailSchedule: "Horario", detailRecurrence: "Recurrencia", detailInfo: "Estado técnico",
    detailPasskeys: "Passkeys", passkeySingle: "1 passkey", passkeysCount: "passkeys",
    noPasskeys: "Sin passkeys", addPasskey: "Añadir passkey", myPasskeys: "Mis passkeys",
    noneRegistered: "Ninguna registrada",
    dev_phone: "Teléfono", dev_tablet: "Tableta", dev_desktop: "Computadora",
    dev_security_key: "Llave de seguridad", dev_passkey: "Passkey",
    errName: "Introduce un nombre válido (máx. 80 caracteres).",
    errPin: "Digita un PIN de 4 a 8 números.",
    errDateRequired: "Selecciona fecha y hora.",
    errDateOrder: "La fecha final debe ser posterior a la inicial.",
    errDatePast: "La fecha final debe estar en el futuro.",
    errDays: "Selecciona al menos un día.",
    errTimeRequired: "Selecciona la hora.",
    errTimeOrder: "La hora de fin debe ser posterior a la de inicio.",
    errPerson: "Selecciona una persona.",
    errOrigin: "Usa una dirección https:// válida sin rutas ni IP.",
    errBluetooth: "Selecciona la cerradura Bluetooth.",
    pickerDateTimeTitle: "Fecha y hora", pickerTimeTitle: "Seleccionar hora",
    pickerDatePlaceholder: "Seleccionar fecha", pickerTimePlaceholder: "Seleccionar hora",
    pickerTimeLabel: "Hora", pickerSuggested: "Horas sugeridas",
    pickerSelected: "Seleccionado", pickerApply: "Aplicar",
    pickerPrevMonth: "Mes anterior", pickerNextMonth: "Mes siguiente",
    pickerHour: "Hora", pickerMinute: "Minuto", pickerPeriod: "Periodo",
  },
  en: {
    accesses: "Accesses", settings: "Settings", refresh: "Refresh", create: "New access", loading: "Refreshing…",
    empty: "No accesses yet.", emptySearch: "No matches.", managed: "Managed", external: "Read-only",
    person: "Person", nameOrPerson: "Name or person", choosePerson: "Choose Home Assistant person",
    linkedTo: "Linked to Home Assistant", unlinkInline: "Unlink", namePlaceholder: "Name or choose person",
    none: "Unlinked", name: "Name", pin: "PIN code", originalPin: "Original PIN",
    pinPlaceholder: "4–8 digits", showPin: "Show PIN", hidePin: "Hide PIN",
    clearKey: "Clear", backspaceKey: "Backspace",
    always: "Permanent", alwaysNote: "Continuous access with no date or schedule restrictions.",
    temporary: "Temporary", recurring: "Weekly", type: "Access type",
    starts_at: "Starts", ends_at: "Ends", weekdays: "Days", start_time: "Start", end_time: "End",
    update_access: "Edit", reconcile_access: "Verify", bind_person: "Link person",
    changePerson: "Change person", linkShort: "Link", personShort: "Person", cancelShort: "Cancel",
    unbind_person: "Unlink person", enable_access: "Enable", disable_access: "Disable", delete_access: "Delete",
    cancel_pending_access: "Cancel pending", end_visit: "End visit", save: "Save", cancel: "Cancel", close: "Close",
    more: "More actions",
    phone: "Companion phone", keepPhone: "Keep current", noPhone: "No phone", clearPhone: "Remove linked phone",
    confirm: "Confirm this operation?", deleteHelp: "Deletes this access from the lock. This cannot be undone.",
    replaceHelp: "Replaces PIN and schedule while keeping links.",
    reconcileHelp: "Checks current state in Yale without rewriting.",
    pendingHelp: "Pending operation requires verification.",
    cancelHelp: "Enter the original PIN to cancel the pending operation.",
    saved: "Changes saved.", completed: "Operation completed.", failed: "The operation could not be completed.",
    createdLinkWarn: "Access created, but linking person failed: ",
    passkeySectionHint: "Allows local Bluetooth unlock after biometric verification.",
    enabled: "Enable passkeys", origin: "HTTPS origin",
    originHelp: "Hostname with a trusted certificate. Changing origin requires new passkeys.",
    originChange: "Changing the hostname requires new passkeys. Save the new origin?",
    bluetooth: "Bluetooth lock", sidebar: "Show in sidebar",
    sidebarHelp: "Hidden by default. Always available via Configure.",
    loaded: "Active", disabled: "Disabled", not_found: "Expired", ready: "Ready", read_only: "Read-only",
    op_loading: "Loading", op_updating: "Updating", op_deleting: "Deleting",
    op_enabling: "Enabling", op_disabling: "Disabling", op_unknown: "Needs review",
    pending: "Pending", activeLease: "Active code", visitOpen: "Visit active",
    noPermission: "An administrator account is required.", invalid_input: "Check required fields.",
    operation_pending: "A pending operation must be verified first.",
    unmanaged_access: "This access is managed in Yale.", invalid_pin: "PIN must be 4 to 8 digits.",
    invalid_schedule: "Check access dates and schedule.", not_ready: "Integration is loading.",
    access_denied: "Permission denied.", invalid_origin: "Use a valid HTTPS origin without a path.",
    invalid_bluetooth_lock: "Select this lock's main Bluetooth entity.",
    details: "Details", filter: "Search…", stale: "Stale link",
    linkHelp: "The phone must belong to the selected person's account.",
    detailId: "ID", detailOp: "Operation", detailPerson: "Person", detailNotify: "Notification",
    detailSchedule: "Schedule", detailRecurrence: "Recurrence", detailInfo: "Technical state",
    detailPasskeys: "Passkeys", passkeySingle: "1 passkey", passkeysCount: "passkeys",
    noPasskeys: "No passkeys", addPasskey: "Add passkey", myPasskeys: "My passkeys",
    noneRegistered: "None registered",
    dev_phone: "Phone", dev_tablet: "Tablet", dev_desktop: "Computer",
    dev_security_key: "Security key", dev_passkey: "Passkey",
    errName: "Enter a valid name (max 80 characters).",
    errPin: "Enter a 4 to 8 digit PIN.",
    errDateRequired: "Select a date and time.",
    errDateOrder: "End time must be after start time.",
    errDatePast: "End time must be in the future.",
    errDays: "Select at least one day.",
    errTimeRequired: "Select a time.",
    errTimeOrder: "End time must be after start time.",
    errPerson: "Select a person.",
    errOrigin: "Use a valid https:// hostname without paths or IP.",
    errBluetooth: "Select the Bluetooth lock.",
    pickerDateTimeTitle: "Date and time", pickerTimeTitle: "Select time",
    pickerDatePlaceholder: "Select date", pickerTimePlaceholder: "Select time",
    pickerTimeLabel: "Time", pickerSuggested: "Suggested times",
    pickerSelected: "Selected", pickerApply: "Apply",
    pickerPrevMonth: "Previous month", pickerNextMonth: "Next month",
    pickerHour: "Hour", pickerMinute: "Minute", pickerPeriod: "Period",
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

function safeAvatarUrl(state) {
  const url = state?.attributes?.entity_picture;
  return typeof url === "string" && /^\/(?!\/)/.test(url) ? url : "";
}

function buildAvatar(name, state, kind = "managed") {
  const initial = (name || "?").trim().charAt(0).toLocaleUpperCase() || "?";
  const box = node("span", undefined, { class: "avatar", "data-kind": kind, "aria-hidden": "true" });
  const picture = safeAvatarUrl(state);
  if (picture) {
    const img = node("img", undefined, { src: picture, alt: "", class: "avatar-img", width: "40", height: "40", loading: "lazy" });
    img.onerror = () => { box.replaceChildren(); box.textContent = initial; };
    box.append(img);
  } else {
    box.textContent = initial;
  }
  return box;
}

function isValidHttpsOrigin(value) {
  if (!value || typeof value !== "string") return false;
  const match = /^https:\/\/([a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)(?::(\d{1,5}))?\/?$/i.exec(value.trim());
  if (!match) return false;
  const [, host, port] = match;
  if (/^\d+(?:\.\d+){3}$/.test(host)) return false;
  if (port !== undefined) {
    const num = Number(port);
    if (!Number.isInteger(num) || num < 1 || num > 65535) return false;
  }
  return true;
}

function formatShortRange(startsAt, endsAt, zone, lang) {
  if (!startsAt || !endsAt) return "";
  try {
    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
    const dFmt = new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: zone });
    const tFmt = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
    const sd = dFmt.format(start);
    const ed = dFmt.format(end);
    return sd === ed ? `${sd} · ${tFmt.format(start)}–${tFmt.format(end)}` : `${sd} – ${ed}`;
  } catch { return ""; }
}

function scheduleSummary(item, zone, lang, text) {
  const type = item.access_type || item.form?.access_type;
  if (!type) return "";
  if (type === "always") return text.always;
  if (type === "temporary") {
    const range = formatShortRange(item.form?.starts_at, item.form?.ends_at, zone, lang);
    return range || text.temporary;
  }
  if (type === "recurring") {
    const f = item.form || {};
    if (f.start_time && f.end_time) {
      const order = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
      const picked = order.filter(d => (f.weekdays || []).includes(d));
      const dayFmt = new Intl.DateTimeFormat(lang, { weekday: "short", timeZone: "UTC" });
      const dayText = picked.length === 7
        ? text.recurring
        : picked.length
          ? picked.map(d => dayFmt.format(new Date(Date.UTC(2026, 0, 5 + order.indexOf(d))))).join(", ")
          : text.recurring;
      return `${dayText} · ${f.start_time.slice(0, 5)}–${f.end_time.slice(0, 5)}`;
    }
    return text.recurring;
  }
  return text[type] || type;
}

function splitActions(actions, item, { hasToggle = false } = {}) {
  const filtered = hasToggle
    ? actions.filter(key => key !== "enable_access" && key !== "disable_access")
    : actions;
  const primaryOrder = item.operation !== "ready" && item.managed
    ? ["reconcile_access", "cancel_pending_access"]
    : item.managed
      ? ["update_access", "bind_person"]
      : ["bind_person"];
  const primary = [];
  for (const key of primaryOrder) {
    if (filtered.includes(key) && primary.length < 2) primary.push(key);
  }
  const secondary = filtered.filter(key => !primary.includes(key));
  return { primary, secondary };
}

function statusMeta(item, text) {
  if (item.stale_link) return { label: text.stale, tone: "warn" };
  if (item.managed && item.operation !== "ready") return { label: text.pending, tone: "warn" };
  if (item.state === "loaded") return { label: text.loaded, tone: "ok" };
  if (item.state === "disabled") return { label: text.disabled, tone: "muted" };
  return { label: text[item.state] || item.state || text.not_found, tone: "danger" };
}

function triggerShake(target) {
  if (!target) return;
  target.removeAttribute?.("data-shake");
  void target.offsetWidth;
  target.setAttribute("data-shake", "true");
}

const HOURS_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => i);
const PERIODS = ["am", "pm"];
const SUGGESTED_TIMES = [
  { hour: 9, minute: 0, period: "am" },
  { hour: 12, minute: 0, period: "pm" },
  { hour: 4, minute: 0, period: "pm" },
  { hour: 8, minute: 0, period: "pm" },
];
const PICKER_DAYS_ES = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];
const PICKER_DAYS_EN = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function formatTime12(hour12, minute, period, lang) {
  const minStr = String(minute).padStart(2, "0");
  if (String(lang || "").startsWith("es")) {
    return `${hour12}:${minStr} ${period === "am" ? "a. m." : "p. m."}`;
  }
  return `${hour12}:${minStr} ${period.toUpperCase()}`;
}

function parseLocalDateTime(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(value || "").trim());
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]), hour24: Number(m[4]), minute: Number(m[5]) };
}

function formatLocalDateTimeValue(year, month, day, hour24, minute) {
  const pad = n => String(n).padStart(2, "0");
  return `${year}-${pad(month + 1)}-${pad(day)}T${pad(hour24)}:${pad(minute)}`;
}

function parseTimeValue(value) {
  const m = /^(\d{2}):(\d{2})/.exec(String(value || "").trim());
  if (!m) return null;
  return { hour24: Number(m[1]), minute: Number(m[2]) };
}

function formatTime24Value(hour24, minute) {
  return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function to12Hour(hour24) {
  const period = hour24 >= 12 ? "pm" : "am";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour12, period };
}

function to24Hour(hour12, period) {
  return (hour12 % 12) + (period === "pm" ? 12 : 0);
}

function formatTriggerDate(parsed, lang) {
  if (!parsed) return "";
  const locale = String(lang || "").startsWith("es") ? "es-419" : "en-US";
  const dateObj = new Date(parsed.year, parsed.month, parsed.day);
  const mon = dateObj.toLocaleDateString(locale, { month: "short" }).replace(".", "");
  return `${parsed.day} ${mon} ${parsed.year}`;
}

function createSvgIcon(paths, size = 16) {
  if (typeof document === "undefined" || typeof document.createElementNS !== "function") return null;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  for (const [tag, attrs] of paths) {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  }
  return svg;
}

const CALENDAR_SVG = () => createSvgIcon([
  ["rect", { x: "3", y: "4", width: "18", height: "18", rx: "2" }],
  ["line", { x1: "16", y1: "2", x2: "16", y2: "6" }],
  ["line", { x1: "8", y1: "2", x2: "8", y2: "6" }],
  ["line", { x1: "3", y1: "10", x2: "21", y2: "10" }],
], 16);

const CLOCK_SVG = () => createSvgIcon([
  ["circle", { cx: "12", cy: "12", r: "10" }],
  ["polyline", { points: "12 6 12 12 16 14" }],
], 16);

const CHEVRON_DOWN_SVG = () => createSvgIcon([["polyline", { points: "6 9 12 15 18 9" }]], 15);
const CHEVRON_UP_SVG = () => createSvgIcon([["polyline", { points: "18 15 12 9 6 15" }]], 15);
const KEY_SVG = () => createSvgIcon([
  ["circle", { cx: "7.5", cy: "15.5", r: "4.5" }],
  ["path", { d: "m21 2-9.6 9.6" }],
  ["path", { d: "m15.5 7.5 3 3L22 7l-3-3" }],
], 13);

function setFieldError(target, errorEl, message, { shake = false } = {}) {
  const invalid = Boolean(message);
  const visual = target?._visualTarget;
  const targets = visual && visual !== target ? [target, visual] : (target ? [target] : []);
  for (const el of targets) {
    el.setAttribute("aria-invalid", invalid ? "true" : "false");
    if (invalid) el.setAttribute("data-invalid", "true");
    else el.removeAttribute?.("data-invalid");
    if (errorEl?.id) {
      if (invalid) el.setAttribute("aria-describedby", errorEl.id);
      else el.removeAttribute?.("aria-describedby");
    }
    if (invalid && shake) triggerShake(el);
  }
  if (errorEl) {
    errorEl.textContent = message || "";
    errorEl.hidden = !invalid;
  }
}

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (typeof window === "undefined" || !window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}
function supportsTopLayerExit() {
  return typeof window !== "undefined" && Boolean(window.CSS?.supports?.("overlay", "auto")) && canTransitionDisplay();
}

const TEMPLATE = `<style>
  :host {
    display: block;
    container-type: inline-size;
    --_bg: var(--primary-background-color, #0e1117);
    --_surface: var(--card-background-color, #161b24);
    --_text: var(--primary-text-color, #eef1f7);
    --_muted: var(--secondary-text-color, #95a0b3);
    --_brand: #176b63;
    --_brand-accent: light-dark(#176b63, #2ea89b);
    --_accent: var(--primary-color, #176b63);
    --_on-accent: var(--text-primary-color, #ffffff);
    --_ok: var(--success-color, #2ea06b);
    --_warn: var(--warning-color, #d99126);
    --_danger: var(--error-color, #db4f4f);

    /* 8-point spacing scale */
    --_sp-1: 4px;
    --_sp-2: 8px;
    --_sp-3: 12px;
    --_sp-4: 16px;
    --_sp-5: 20px;
    --_sp-6: 24px;
    --_sp-8: 32px;
    --_sp-10: 40px;
    --_sp-12: 48px;

    /* Disciplined modular typographic scale */
    --_fs-heading: 1.125rem;
    --_fs-title: 1rem;
    --_fs-body: 0.9375rem;
    --_fs-label: 0.875rem;
    --_fs-sm: 0.8125rem;
    --_fs-xs: 0.75rem;

    /* Physical elevation stack: solid base layers (1-2), frosted glass reserved for floating overlays (3-4) */
    --_layer-well: light-dark(
      color-mix(in oklab, var(--_text) 5%, var(--_bg)),
      color-mix(in oklab, #000 32%, var(--_bg))
    );
    --_layer-1: var(--_surface);
    --_layer-2: light-dark(
      #ffffff,
      color-mix(in oklab, #fff 7%, var(--_surface))
    );
    --_layer-2-hover: light-dark(
      color-mix(in oklab, var(--_text) 4%, #ffffff),
      color-mix(in oklab, #fff 12%, var(--_surface))
    );
    --_layer-3-solid: light-dark(
      #ffffff,
      color-mix(in oklab, #fff 10.5%, var(--_surface))
    );
    --_layer-3: light-dark(
      rgb(255 255 255 / 0.88),
      color-mix(in oklab, #fff 8%, color-mix(in oklab, var(--_surface) 84%, transparent))
    );
    --_layer-4-solid: light-dark(
      #ffffff,
      color-mix(in oklab, #fff 5.5%, var(--_surface))
    );
    --_layer-4: light-dark(
      rgb(255 255 255 / 0.92),
      color-mix(in oklab, #fff 5%, color-mix(in oklab, var(--_surface) 88%, transparent))
    );
    --_surface-soft: light-dark(
      color-mix(in oklab, var(--_text) 4.5%, var(--_surface)),
      color-mix(in oklab, #fff 5.5%, var(--_surface))
    );
    --_surface-hover: var(--_layer-2-hover);
    --_border: light-dark(
      color-mix(in oklab, var(--_text) 11%, transparent),
      rgb(255 255 255 / 0.10)
    );
    --_border-strong: light-dark(
      color-mix(in oklab, var(--_text) 20%, transparent),
      rgb(255 255 255 / 0.19)
    );
    --_rim-soft: light-dark(rgb(255 255 255 / 0.90), rgb(255 255 255 / 0.10));
    --_rim-strong: light-dark(rgb(255 255 255 / 0.96), rgb(255 255 255 / 0.16));
    --_well-top: light-dark(rgb(15 23 42 / 0.07), rgb(0 0 0 / 0.45));
    --_well-rim: light-dark(rgb(255 255 255 / 0.72), rgb(255 255 255 / 0.06));
    --_sh-contact: light-dark(rgb(15 23 42 / 0.07), rgb(0 0 0 / 0.46));
    --_sh-mid: light-dark(rgb(15 23 42 / 0.07), rgb(0 0 0 / 0.38));
    --_sh-far: light-dark(rgb(15 23 42 / 0.10), rgb(0 0 0 / 0.52));
    --_glass-blur-lg: blur(22px) saturate(160%);
    --_elev-well: inset 0 2px 4px var(--_well-top), 0 1px 0 var(--_well-rim);
    --_elev-1: inset 0 1px 0 var(--_rim-soft), 0 1px 2px var(--_sh-contact), 0 8px 20px -8px var(--_sh-mid), 0 16px 32px -16px var(--_sh-far);
    --_elev-1-hover: inset 0 1px 0 var(--_rim-strong), 0 2px 6px var(--_sh-contact), 0 12px 24px -8px var(--_sh-mid), 0 20px 36px -16px var(--_sh-far);
    --_elev-2: inset 0 1px 0 var(--_rim-strong), 0 1px 2px var(--_sh-contact);
    --_elev-2-active: inset 0 2px 4px var(--_well-top);
    --_elev-3: inset 0 1px 0 var(--_rim-strong), 0 2px 6px var(--_sh-contact), 0 14px 32px -4px var(--_sh-mid), 0 28px 56px -12px var(--_sh-far);
    --_elev-4: inset 0 1px 0 var(--_rim-strong), 0 4px 12px var(--_sh-contact), 0 24px 56px -8px var(--_sh-mid), 0 44px 84px -16px var(--_sh-far);
    --_shadow-sm: var(--_elev-2);
    --_shadow-md: var(--_elev-1);
    --_shadow-lg: var(--_elev-3);
  }
  :host([hidden]) { display: none; }
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    :host {
      --_layer-3: var(--_layer-3-solid);
      --_layer-4: var(--_layer-4-solid);
      --_glass-blur-lg: none;
    }
  }
  @media (prefers-reduced-transparency: reduce) {
    :host {
      --_layer-3: var(--_layer-3-solid);
      --_layer-4: var(--_layer-4-solid);
      --_glass-blur-lg: none;
    }
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  a[href], button:not(:disabled), summary, select:not(:disabled), label[for], .status-switch, .toggle-row, .day-pill, input.switch:not(:disabled) { cursor: pointer; }
  button:disabled, select:disabled, input:disabled { cursor: not-allowed; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }

  /* Workspace header: anchor-positioned sliding tab pill */
  .workspace-head {
    display: flex; align-items: center; justify-content: space-between;
    gap: var(--_sp-3); flex-wrap: wrap; margin-bottom: var(--_sp-4);
  }
  #tabs {
    position: relative;
    display: inline-flex; align-items: center; gap: var(--_sp-1); padding: var(--_sp-1);
    background: var(--_layer-well); border: 1px solid var(--_border);
    border-radius: var(--_sp-4); box-shadow: var(--_elev-well);
    isolation: isolate;
  }
  #tabs::before {
    content: "";
    position: absolute;
    z-index: 0;
    position-anchor: --active-sub-tab;
    inset-block-start: anchor(self-start);
    inset-block-end: anchor(self-end);
    inset-inline-start: anchor(self-start);
    inset-inline-end: anchor(self-end);
    border-radius: var(--_sp-3);
    background: var(--_layer-2);
    border: 1px solid color-mix(in oklab, var(--_brand-accent) 42%, var(--_border));
    box-shadow: var(--_shadow-sm);
    pointer-events: none;
    @media (prefers-reduced-motion: no-preference) {
      transition: inset 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    @media (forced-colors: active) {
      background: Canvas; border: 1px solid Highlight; box-shadow: none;
    }
  }
  #tabs button {
    position: relative; z-index: 1;
    display: inline-flex; align-items: center; gap: var(--_sp-2);
    font: inherit; font-size: var(--_fs-label); font-weight: 560; min-block-size: var(--_sp-10);
    padding: var(--_sp-2) var(--_sp-4); border-radius: var(--_sp-3); border: 0;
    background: transparent; color: var(--_muted);
    transition: color 180ms ease;
  }
  #tabs button:hover:not(:disabled) { color: var(--_text); background: transparent; }
  #tabs button[aria-selected="true"] {
    anchor-name: --active-sub-tab;
    color: var(--_text); font-weight: 620;
  }
  #tabs button:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
  @supports not (position-anchor: --active-sub-tab) {
    #tabs::before { content: none; }
    #tabs button[aria-selected="true"] { background: var(--_layer-2); border: 1px solid color-mix(in oklab, var(--_brand-accent) 42%, var(--_border)); box-shadow: var(--_shadow-sm); }
  }
  .tab-count {
    font-size: var(--_fs-xs); font-weight: 620; font-variant-numeric: tabular-nums;
    padding: 2px var(--_sp-2); border-radius: 999px;
    background: var(--_surface-soft); color: var(--_muted);
  }

  /* Smooth tab content transition */
  .tab-pane {
    opacity: 1;
    translate: 0 0;
    transition: opacity 210ms ease-out, translate 230ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  @starting-style {
    .tab-pane {
      opacity: 0;
      @media (prefers-reduced-motion: no-preference) { translate: 0 8px; }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tab-pane { translate: none; transition-duration: 100ms; }
  }

  /* Layer 3 floating glass toast notification (popover="manual", zero layout shift) */
  .toast-region { display: contents; }
  #toast {
    position: fixed; inset: auto var(--_sp-6) var(--_sp-6) auto; margin: 0;
    max-width: min(420px, calc(100vw - 24px)); min-width: 240px;
    padding: var(--_sp-3) var(--_sp-3) var(--_sp-3) var(--_sp-4); border-radius: var(--_sp-4);
    background: var(--_layer-3); border: 1px solid var(--_border-strong);
    color: var(--_text); box-shadow: var(--_elev-3);
    -webkit-backdrop-filter: var(--_glass-blur-lg); backdrop-filter: var(--_glass-blur-lg);
    align-items: center; justify-content: space-between; gap: var(--_sp-3);
    opacity: 0;
    translate: 0 8px;
    transition: opacity 200ms ease, translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1), display 200ms, overlay 200ms;
    transition-behavior: allow-discrete;
  }
  #toast:popover-open, #toast[data-open="true"] {
    display: flex;
    opacity: 1;
    translate: 0 0;
    @starting-style {
      opacity: 0;
      @media (prefers-reduced-motion: no-preference) { translate: 0 8px; }
    }
  }
  @supports not selector(:popover-open) {
    #toast:not([data-open="true"]) { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    #toast { translate: none; transition-duration: 0.01ms; }
  }
  @media (max-width: 560px) {
    #toast { inset: auto var(--_sp-3) var(--_sp-4) var(--_sp-3); max-width: none; min-width: 0; }
  }
  #toast[data-tone="ok"] {
    background: color-mix(in oklab, var(--_ok) 14%, var(--_layer-3));
    border-color: color-mix(in oklab, var(--_ok) 36%, transparent);
    color: var(--_ok);
  }
  #toast[data-tone="warn"] {
    background: color-mix(in oklab, var(--_warn) 14%, var(--_layer-3));
    border-color: color-mix(in oklab, var(--_warn) 36%, transparent);
    color: var(--_warn);
  }
  #toast[data-tone="danger"] {
    background: color-mix(in oklab, var(--_danger) 14%, var(--_layer-3));
    border-color: color-mix(in oklab, var(--_danger) 36%, transparent);
    color: var(--_danger);
  }
  #notice {
    margin: 0; flex: 1 1 auto; min-width: 0;
    font-size: var(--_fs-label); font-weight: 560; line-height: 1.4;
    white-space: pre-wrap; overflow-wrap: anywhere;
  }
  .toast-close {
    flex: 0 0 auto; width: var(--_sp-8); height: var(--_sp-8); min-block-size: var(--_sp-8); padding: 0;
    border-radius: var(--_sp-2); border: 1px solid transparent; box-shadow: none;
    background: transparent; color: currentColor; opacity: 0.72;
    display: inline-grid; place-items: center; font-size: var(--_fs-title); line-height: 1;
  }
  .toast-close:hover { opacity: 1; background: color-mix(in oklab, currentColor 12%, transparent); border-color: transparent; box-shadow: none; transform: none; }
  .toast-close:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; opacity: 1; }

  /* Toolbar: 8pt rhythm, primary action stands out cleanly */
  .toolbar {
    display: flex; align-items: center; gap: var(--_sp-3); flex-wrap: wrap; margin-bottom: var(--_sp-6);
  }
  .search-wrap { position: relative; flex: 1 1 240px; min-width: 184px; }
  @container (max-width: 520px) {
    .toolbar { display: grid; grid-template-columns: 1fr 1fr; gap: var(--_sp-2); margin-bottom: var(--_sp-4); }
    .search-wrap { grid-column: 1 / -1; min-width: 0; }
    .toolbar button { width: 100%; justify-content: center; min-block-size: 44px; }
  }
  .search-wrap::before {
    content: ""; position: absolute; left: 14px; top: 50%; z-index: 1; width: 13px; height: 13px;
    transform: translateY(-54%); pointer-events: none;
    border: 1.8px solid var(--_muted); border-radius: 50%;
    box-shadow: 5px 5px 0 -4.5px var(--_muted);
  }
  input[type="search"] {
    width: 100%; min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-4) var(--_sp-2) var(--_sp-10);
    font: inherit; font-size: var(--_fs-label); color: var(--_text);
    background: var(--_layer-well); border: 1px solid var(--_border);
    border-radius: var(--_sp-3); box-shadow: var(--_elev-well);
    transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
  }
  input[type="search"]:focus-visible {
    outline: 2px solid var(--_accent); outline-offset: 1px; border-color: var(--_accent);
    box-shadow: var(--_elev-well), 0 0 0 3px color-mix(in oklab, var(--_accent) 18%, transparent);
  }

  /* Buttons: crisp bordered interactive controls, shadows reserved for major surfaces */
  button {
    font: inherit; font-size: var(--_fs-label); font-weight: 560; line-height: 1.25;
    min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-4);
    border-radius: var(--_sp-3);
    border: 1px solid var(--_border); background: var(--_layer-2); color: var(--_text);
    transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, box-shadow 160ms ease, transform 120ms ease, opacity 160ms ease;
  }
  button:hover:not(:disabled) {
    background: var(--_layer-2-hover); border-color: var(--_border-strong);
  }
  button:active:not(:disabled) {
    box-shadow: var(--_elev-2-active);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  button:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; }
  button:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
  button.primary {
    background: var(--_accent); color: var(--_on-accent); font-weight: 620;
    border-color: color-mix(in oklab, #fff 16%, transparent);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.24), 0 1px 2px var(--_sh-contact);
  }
  button.primary:hover:not(:disabled) {
    filter: brightness(1.06); background: var(--_accent);
    border-color: color-mix(in oklab, #fff 24%, transparent);
  }
  button.primary:active:not(:disabled) {
    box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.32);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  button.tonal {
    background: color-mix(in oklab, var(--_accent) 13%, var(--_layer-2));
    color: var(--_accent); border-color: color-mix(in oklab, var(--_accent) 30%, transparent);
  }
  button.tonal:hover:not(:disabled) {
    background: color-mix(in oklab, var(--_accent) 20%, var(--_layer-2));
  }
  button.danger {
    color: var(--_danger);
    background: color-mix(in oklab, var(--_danger) 11%, var(--_layer-2));
    border-color: color-mix(in oklab, var(--_danger) 30%, transparent);
  }
  button.danger:hover:not(:disabled) {
    background: color-mix(in oklab, var(--_danger) 18%, var(--_layer-2));
  }
  button.danger-solid {
    background: var(--_danger); color: #fff; font-weight: 620;
    border-color: color-mix(in oklab, #fff 16%, transparent);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.22), 0 1px 2px var(--_sh-contact);
  }
  button.danger-solid:hover:not(:disabled) { filter: brightness(1.07); background: var(--_danger); }
  button.ghost { background: transparent; border-color: transparent; color: var(--_muted); box-shadow: none; }
  button.ghost:hover:not(:disabled) { background: var(--_surface-soft); color: var(--_text); box-shadow: none; transform: none; }
  button.ghost:active:not(:disabled) { box-shadow: none; transform: none; }

  /* Access cards grid: 8pt rhythm, Layer 1 cards with state-driven hierarchy and CSS subgrid */
  .cards-grid {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: auto; gap: var(--_sp-4); align-items: stretch;
  }
  @container (max-width: 680px) {
    .cards-grid { grid-template-columns: 1fr; }
  }
  .empty-box {
    grid-column: 1 / -1; text-align: center; padding: var(--_sp-10) var(--_sp-6);
    border-radius: var(--_sp-5); border: 1px dashed var(--_border-strong); color: var(--_muted);
    font-size: var(--_fs-body); background: var(--_layer-1);
  }

  article.access-card {
    position: relative; grid-row: span 3;
    display: grid;
    grid-template-rows: auto 1fr auto;
    grid-template-rows: subgrid;
    row-gap: var(--_sp-4);
    padding: var(--_sp-6); border-radius: var(--_sp-5);
    background: var(--_layer-1); border: 1px solid var(--_border);
    box-shadow: var(--_elev-1);
    transition: border-color 180ms ease, box-shadow 180ms ease, opacity 180ms ease, transform 180ms ease;
  }
  article.access-card[data-state="active"] {
    border-color: color-mix(in oklab, var(--_ok) 28%, var(--_border));
    box-shadow: inset 0 2px 0 color-mix(in oklab, var(--_ok) 50%, transparent), 0 1px 2px var(--_sh-contact), 0 8px 20px -8px var(--_sh-mid), 0 16px 32px -16px var(--_sh-far);
  }
  article.access-card[data-state="disabled"] {
    opacity: 0.78;
    border-color: var(--_border);
    background: color-mix(in oklab, var(--_bg) 32%, var(--_layer-1));
  }
  article.access-card[data-state="disabled"]:hover,
  article.access-card[data-state="disabled"]:focus-within {
    opacity: 1;
  }
  article.access-card[data-state="pending"] {
    border-color: color-mix(in oklab, var(--_warn) 34%, var(--_border));
    box-shadow: inset 0 2px 0 color-mix(in oklab, var(--_warn) 60%, transparent), 0 1px 2px var(--_sh-contact), 0 8px 20px -8px var(--_sh-mid), 0 16px 32px -16px var(--_sh-far);
  }
  article.access-card[data-state="expired"] {
    border-color: color-mix(in oklab, var(--_danger) 32%, var(--_border));
    box-shadow: inset 0 2px 0 color-mix(in oklab, var(--_danger) 56%, transparent), 0 1px 2px var(--_sh-contact), 0 8px 20px -8px var(--_sh-mid), 0 16px 32px -16px var(--_sh-far);
  }
  @container (max-width: 520px) {
    article.access-card { padding: var(--_sp-5); }
  }
  article.access-card:hover {
    border-color: var(--_border-strong); box-shadow: var(--_elev-1-hover);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(-1px); }
  }
  article.access-card[data-state="active"]:hover {
    border-color: color-mix(in oklab, var(--_ok) 44%, var(--_border));
    box-shadow: inset 0 2px 0 color-mix(in oklab, var(--_ok) 65%, transparent), 0 2px 6px var(--_sh-contact), 0 12px 24px -8px var(--_sh-mid);
  }
  article.access-card[data-state="pending"]:hover {
    border-color: color-mix(in oklab, var(--_warn) 48%, var(--_border));
    box-shadow: inset 0 2px 0 color-mix(in oklab, var(--_warn) 74%, transparent), 0 2px 6px var(--_sh-contact), 0 12px 24px -8px var(--_sh-mid);
  }
  article.access-card[data-state="expired"]:hover {
    border-color: color-mix(in oklab, var(--_danger) 46%, var(--_border));
    box-shadow: inset 0 2px 0 color-mix(in oklab, var(--_danger) 70%, transparent), 0 2px 6px var(--_sh-contact), 0 12px 24px -8px var(--_sh-mid);
  }
  article.access-card:has(details.overflow[open]) { z-index: 40; }
  .card-head { display: flex; align-items: flex-start; gap: var(--_sp-3); min-width: 0; }
  .card-body { display: flex; flex-direction: column; gap: var(--_sp-2); align-self: start; min-width: 0; }
  .avatar {
    width: var(--_sp-10); height: var(--_sp-10); border-radius: var(--_sp-3); flex: 0 0 auto; overflow: hidden;
    display: grid; place-items: center; font-size: var(--_fs-title); font-weight: 700;
    background: color-mix(in oklab, var(--_brand-accent) 14%, var(--_layer-2));
    color: var(--_brand-accent); border: 1px solid color-mix(in oklab, var(--_brand-accent) 26%, transparent);
  }
  .avatar[data-kind="external"] {
    background: var(--_surface-soft); color: var(--_muted); border-color: var(--_border);
  }
  .avatar-img { width: 100%; height: 100%; aspect-ratio: 1 / 1; object-fit: cover; display: block; }
  .head-main { flex: 1 1 auto; min-width: 0; }
  .head-row { display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-2); }
  article h3 {
    margin: 0; font-size: var(--_fs-title); font-weight: 660; letter-spacing: -0.015em;
    line-height: 1.3; overflow-wrap: anywhere; text-wrap: balance;
  }
  .subline {
    margin: var(--_sp-1) 0 0; font-size: var(--_fs-sm); color: var(--_muted);
    line-height: 1.4; font-variant-numeric: tabular-nums; overflow-wrap: anywhere;
  }

  .pill {
    display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto;
    padding: var(--_sp-1) var(--_sp-3); border-radius: 999px;
    font-size: var(--_fs-xs); font-weight: 620; line-height: 1.25;
    background: var(--_surface-soft); color: var(--_muted); border: 1px solid var(--_border);
  }
  .pill.status::before {
    content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor;
  }
  .pill[data-tone="ok"] {
    background: color-mix(in oklab, var(--_ok) 13%, transparent);
    border-color: color-mix(in oklab, var(--_ok) 30%, transparent); color: var(--_ok);
  }
  .pill[data-tone="warn"] {
    background: color-mix(in oklab, var(--_warn) 14%, transparent);
    border-color: color-mix(in oklab, var(--_warn) 32%, transparent); color: var(--_warn);
  }
  .pill[data-tone="danger"] {
    background: color-mix(in oklab, var(--_danger) 12%, transparent);
    border-color: color-mix(in oklab, var(--_danger) 30%, transparent); color: var(--_danger);
  }

  .meta-row { display: flex; flex-wrap: wrap; gap: var(--_sp-2); }
  .chip {
    display: inline-flex; align-items: center; gap: 6px;
    padding: var(--_sp-1) var(--_sp-3); border-radius: var(--_sp-2);
    font-size: var(--_fs-xs); font-weight: 520; line-height: 1.3;
    background: var(--_surface-soft); color: var(--_muted); border: 1px solid var(--_border);
    max-width: 100%; overflow-wrap: anywhere;
  }
  .chip[data-linked="true"] { color: var(--_text); }
  .chip-passkey { gap: 6px; font-variant-numeric: tabular-nums; }
  .chip-passkey svg { flex: 0 0 auto; opacity: 0.85; }
  .chip-passkey[data-has-keys="true"] { color: var(--_text); }
  button.chip.chip-own {
    min-block-size: 28px; padding: var(--_sp-1) var(--_sp-3); border-radius: var(--_sp-2);
    font-size: var(--_fs-xs); font-weight: 600;
    color: var(--_accent);
    background: color-mix(in oklab, var(--_accent) 12%, var(--_layer-2));
    border-color: color-mix(in oklab, var(--_accent) 30%, transparent);
  }
  button.chip.chip-own:hover:not(:disabled) {
    background: color-mix(in oklab, var(--_accent) 20%, var(--_layer-2));
    border-color: color-mix(in oklab, var(--_accent) 44%, transparent);
  }
  button.chip.chip-inspect {
    min-block-size: 28px; padding: var(--_sp-1) var(--_sp-3); border-radius: var(--_sp-2);
    font-size: var(--_fs-xs); font-weight: 560;
    color: var(--_text); background: var(--_layer-2); border-color: var(--_border);
  }
  button.chip.chip-inspect:hover:not(:disabled) {
    background: var(--_layer-2-hover); border-color: var(--_border-strong);
  }
  .detail-keys { display: flex; flex-direction: column; gap: var(--_sp-2); }
  .detail-key-item {
    display: inline-flex; align-items: center; gap: var(--_sp-2); flex-wrap: wrap;
    padding: var(--_sp-2) var(--_sp-3); border-radius: var(--_sp-2); font-size: var(--_fs-sm);
    background: var(--_surface-soft); border: 1px solid var(--_border);
  }
  .detail-key-type { color: var(--_muted); font-size: var(--_fs-xs); }

  /* Interactive status switch pill for managed ready accesses */
  .status-switch {
    display: inline-flex; align-items: center; gap: var(--_sp-2); flex: 0 0 auto;
    padding: var(--_sp-1) var(--_sp-1) var(--_sp-1) var(--_sp-3); border-radius: 999px;
    user-select: none;
    font-size: var(--_fs-xs); font-weight: 620; line-height: 1;
    background: var(--_surface-soft); color: var(--_muted); border: 1px solid var(--_border);
    transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;
  }
  .status-switch:hover { border-color: var(--_border-strong); }
  .status-switch[data-tone="ok"] {
    background: color-mix(in oklab, var(--_ok) 12%, transparent);
    border-color: color-mix(in oklab, var(--_ok) 30%, transparent); color: var(--_ok);
  }
  .status-switch input.switch.compact {
    width: 32px; height: 18px; min-block-size: 18px;
    accent-color: var(--_ok);
  }
  .status-switch input.switch.compact::after {
    top: 2px; left: 2px; width: 12px; height: 12px;
  }
  .status-switch input.switch.compact:checked {
    background: var(--_ok); border-color: var(--_ok);
  }
  .status-switch input.switch.compact:checked::after { transform: translateX(14px); }

  /* Card footer: normalized equal-width primary buttons + fixed overflow menu */
  .card-foot {
    display: grid; grid-template-columns: minmax(0, 1fr) var(--_sp-10);
    align-items: center; gap: var(--_sp-2); align-self: end;
    padding-top: var(--_sp-4); border-top: 1px solid var(--_border);
  }
  .primary-actions {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--_sp-2); min-width: 0;
  }
  .primary-actions[data-count="1"] { grid-template-columns: minmax(0, 1fr); }
  .primary-actions button {
    width: 100%; min-width: 0; min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-3);
    font-size: var(--_fs-sm); border-radius: var(--_sp-3);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  details.overflow { position: relative; }
  details.overflow summary {
    list-style: none; display: inline-grid; place-items: center;
    width: var(--_sp-10); height: var(--_sp-10); border-radius: var(--_sp-3);
    background: var(--_layer-2); color: var(--_muted); border: 1px solid var(--_border); user-select: none;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease, transform 120ms ease;
  }
  details.overflow summary::-webkit-details-marker { display: none; }
  details.overflow summary:hover, details.overflow[open] summary {
    background: var(--_layer-2-hover); color: var(--_text); border-color: var(--_border-strong);
  }
  details.overflow summary:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
  .overflow-menu {
    position: absolute; right: 0; top: calc(100% + var(--_sp-2)); z-index: 30;
    min-width: 192px; padding: var(--_sp-2); border-radius: var(--_sp-4);
    background: var(--_layer-3); border: 1px solid var(--_border-strong);
    box-shadow: var(--_elev-3);
    -webkit-backdrop-filter: var(--_glass-blur-lg); backdrop-filter: var(--_glass-blur-lg);
    display: flex; flex-direction: column; gap: var(--_sp-1);
  }
  details.overflow[data-flip="up"] .overflow-menu {
    top: auto; bottom: calc(100% + var(--_sp-2));
  }
  .overflow-menu button {
    width: 100%; justify-content: flex-start; text-align: left;
    min-block-size: var(--_sp-8); padding: var(--_sp-2) var(--_sp-3); border: 0; border-radius: var(--_sp-2);
    background: transparent; box-shadow: none; font-size: var(--_fs-sm); font-weight: 520;
  }
  .overflow-menu button:hover:not(:disabled) { background: var(--_surface-soft); box-shadow: none; transform: none; }
  .overflow-menu button:active:not(:disabled) { box-shadow: none; transform: none; }
  .overflow-menu button.danger { background: transparent; color: var(--_danger); box-shadow: none; }
  .overflow-menu button.danger:hover:not(:disabled) {
    background: color-mix(in oklab, var(--_danger) 12%, transparent); box-shadow: none; transform: none;
  }

  /* Native glass modal dialog: Layer 4 Top Layer */
  dialog#editor {
    padding: 0; border: 1px solid var(--_border-strong); border-radius: var(--_sp-6);
    width: min(480px, calc(100vw - 24px)); max-height: min(90dvh, 780px);
    background: var(--_layer-4); color: var(--_text); box-shadow: var(--_elev-4);
    -webkit-backdrop-filter: var(--_glass-blur-lg); backdrop-filter: var(--_glass-blur-lg);
    overflow: hidden; opacity: 0;
    transition-property: opacity, transform, display, overlay;
    transition-duration: 0.22s;
    transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
    transition-behavior: allow-discrete;
    @media (prefers-reduced-motion: no-preference) { transform: translateY(8px) scale(0.97); }
    @media (prefers-reduced-motion: reduce) { transition-duration: 0.1s; }
  }
  dialog#editor[open] { display: flex; flex-direction: column; }
  dialog#editor[data-wide="true"] {
    width: min(784px, calc(100vw - 32px));
  }
  .modal-columns {
    display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(256px, 0.85fr);
    gap: var(--_sp-6); align-items: start;
  }
  .modal-col { display: flex; flex-direction: column; gap: var(--_sp-4); min-width: 0; }
  @media (max-width: 720px) {
    .modal-columns { grid-template-columns: 1fr; gap: var(--_sp-4); }
  }
  dialog#editor:modal { overscroll-behavior: contain; }
  dialog#editor::backdrop {
    overflow: hidden; overscroll-behavior: contain;
    background-color: rgb(0 0 0 / 0);
    backdrop-filter: blur(0px);
    transition-property: background-color, backdrop-filter, display, overlay;
    transition-duration: 0.22s; transition-timing-function: ease-out;
    transition-behavior: allow-discrete;
    @media (prefers-reduced-motion: reduce) { transition-duration: 0.1s; }
  }
  dialog#editor[open]:where(:not([data-closing])) {
    opacity: 1;
    @starting-style { opacity: 0; }
    @media (prefers-reduced-motion: no-preference) {
      transform: translateY(0) scale(1);
      @starting-style { transform: translateY(8px) scale(0.97); }
    }
    &::backdrop {
      background-color: rgb(6 10 18 / 0.56);
      backdrop-filter: blur(6px);
      @starting-style { background-color: rgb(0 0 0 / 0); backdrop-filter: blur(0px); }
    }
  }
  .dialog-shell {
    display: flex; flex-direction: column; max-height: min(90dvh, 780px);
    min-height: 0; overflow: hidden;
  }
  .dialog-head {
    flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between;
    gap: var(--_sp-3); padding: var(--_sp-6) var(--_sp-6) var(--_sp-4);
  }
  .dialog-title {
    margin: 0; font-size: var(--_fs-heading); font-weight: 660;
    letter-spacing: -0.02em; line-height: 1.25; text-wrap: balance;
  }
  .dialog-close {
    width: var(--_sp-8); height: var(--_sp-8); min-block-size: var(--_sp-8); padding: 0; border-radius: var(--_sp-2);
    display: inline-grid; place-items: center; border: 1px solid transparent; box-shadow: none;
    background: transparent; color: var(--_muted); font-size: var(--_fs-heading); line-height: 1;
  }
  .dialog-close:hover { background: var(--_surface-soft); color: var(--_text); border-color: transparent; box-shadow: none; transform: none; }
  #editor-notice {
    flex: 0 0 auto; margin: 0 var(--_sp-6) var(--_sp-3); padding: var(--_sp-3) var(--_sp-4); border-radius: var(--_sp-3);
    font-size: var(--_fs-sm); line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere;
    background: var(--_surface-soft); border: 1px solid var(--_border); color: var(--_text);
  }
  #editor-notice:empty { display: none; }
  #editor-notice[data-tone="danger"] {
    background: color-mix(in oklab, var(--_danger) 12%, var(--_layer-3));
    border-color: color-mix(in oklab, var(--_danger) 30%, transparent); color: var(--_danger);
  }
  .dialog-form {
    display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; gap: 0;
  }
  .dialog-body {
    flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
    padding: var(--_sp-1) var(--_sp-6) var(--_sp-6); display: flex; flex-direction: column; gap: var(--_sp-4);
  }
  @media (max-width: 520px) {
    .dialog-head { padding: var(--_sp-4) var(--_sp-4) var(--_sp-3); }
    #editor-notice { margin: 0 var(--_sp-4) var(--_sp-3); }
    .dialog-body { padding: var(--_sp-1) var(--_sp-4) var(--_sp-4); }
  }

  /* Forms & Validation Error States */
  form { display: flex; flex-direction: column; gap: var(--_sp-4); min-width: 0; }
  .field-group { display: flex; flex-direction: column; gap: var(--_sp-2); min-width: 0; }
  label { font-size: var(--_fs-sm); font-weight: 560; color: var(--_muted); margin: 0; line-height: 1.3; }
  input, select {
    width: 100%; max-width: 100%; min-width: 0; min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-3);
    font: inherit; font-size: var(--_fs-body); color: var(--_text);
    background: var(--_layer-well); border: 1px solid var(--_border);
    border-radius: var(--_sp-3); box-shadow: var(--_elev-well);
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }
  input:focus-visible, select:focus-visible {
    outline: 2px solid var(--_accent); outline-offset: 1px; border-color: var(--_accent);
    box-shadow: var(--_elev-well), 0 0 0 3px color-mix(in oklab, var(--_accent) 18%, transparent);
  }
  :is(input, select, .keypad-shell, .days-row, .dt-trigger)[data-invalid="true"],
  :is(input, select, .dt-trigger)[aria-invalid="true"] {
    border-color: var(--_danger) !important;
    box-shadow: 0 0 0 3px color-mix(in oklab, var(--_danger) 18%, transparent);
  }
  @keyframes field-shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    45% { transform: translateX(6px); }
    70% { transform: translateX(-4px); }
    88% { transform: translateX(2px); }
  }
  [data-shake="true"] {
    @media (prefers-reduced-motion: no-preference) {
      animation: field-shake 340ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }
  }
  .field-error {
    margin: 0; font-size: var(--_fs-xs); font-weight: 560; color: var(--_danger);
    display: flex; align-items: center; gap: var(--_sp-2); line-height: 1.35;
  }
  .field-error::before {
    content: "!"; display: inline-grid; place-items: center;
    width: 16px; height: 16px; border-radius: 50%; flex: 0 0 auto;
    font-size: 0.7rem; font-weight: 750;
    background: color-mix(in oklab, var(--_danger) 16%, transparent);
    border: 1px solid color-mix(in oklab, var(--_danger) 40%, transparent);
    color: var(--_danger);
  }
  .pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--_sp-3); min-width: 0; }
  .stack-fields { display: flex; flex-direction: column; gap: var(--_sp-3); min-width: 0; }
  @media (max-width: 500px) { .pair { grid-template-columns: 1fr; } }
  .combo-wrap { position: relative; display: flex; align-items: center; min-width: 0; }
  .combo-wrap input { padding-right: var(--_sp-10); }
  .combo-btn {
    position: absolute; right: var(--_sp-1); width: var(--_sp-8); height: var(--_sp-8); min-block-size: var(--_sp-8); padding: 0;
    border-radius: var(--_sp-2); border: 0; background: transparent; box-shadow: none; color: var(--_muted);
    display: inline-grid; place-items: center;
  }
  .combo-btn:hover:not(:disabled) { background: var(--_surface-hover); color: var(--_text); box-shadow: none; transform: none; }
  .combo-list {
    position: absolute; left: 0; right: 0; top: calc(100% + var(--_sp-1)); z-index: 40;
    max-height: 200px; overflow-y: auto; padding: var(--_sp-2); border-radius: var(--_sp-4);
    background: var(--_layer-3); border: 1px solid var(--_border-strong);
    box-shadow: var(--_elev-3);
    -webkit-backdrop-filter: var(--_glass-blur-lg); backdrop-filter: var(--_glass-blur-lg);
    display: flex; flex-direction: column; gap: var(--_sp-1);
  }
  .combo-item {
    display: flex; align-items: center; gap: var(--_sp-3); width: 100%; min-block-size: var(--_sp-10);
    padding: var(--_sp-2) var(--_sp-3); border: 0; border-radius: var(--_sp-2); background: transparent; box-shadow: none;
    text-align: left; font-size: var(--_fs-label); font-weight: 520; color: var(--_text);
  }
  .combo-item:hover { background: var(--_surface-soft); box-shadow: none; transform: none; }
  .combo-item .avatar { width: 28px; height: 28px; border-radius: var(--_sp-2); font-size: var(--_fs-xs); }
  .combo-item-meta { display: flex; flex-direction: column; min-width: 0; }
  .combo-item-sub { font-size: var(--_fs-xs); color: var(--_muted); overflow: hidden; text-overflow: ellipsis; }
  .linked-badge {
    display: inline-flex; align-items: center; justify-content: space-between; gap: var(--_sp-2);
    padding: var(--_sp-2) var(--_sp-3); border-radius: var(--_sp-2); font-size: var(--_fs-xs); font-weight: 580;
    background: color-mix(in oklab, var(--_ok) 12%, var(--_layer-2));
    border: 1px solid color-mix(in oklab, var(--_ok) 28%, transparent); color: var(--_ok);
  }
  .linked-badge button {
    min-block-size: 28px; padding: var(--_sp-1) var(--_sp-2); border-radius: var(--_sp-1); font-size: var(--_fs-xs);
    background: transparent; border: 1px solid color-mix(in oklab, var(--_ok) 30%, transparent); color: inherit;
    box-shadow: none;
  }
  .hint { margin: 0; font-size: var(--_fs-sm); color: var(--_muted); line-height: 1.45; text-wrap: pretty; }
  .section-box {
    padding: var(--_sp-4); border-radius: var(--_sp-4); background: var(--_surface-soft);
    border: 1px solid var(--_border); display: flex; flex-direction: column; gap: var(--_sp-3);
    opacity: 1; translate: 0 0;
    transition: opacity 180ms ease-out, translate 180ms ease-out;
  }
  @starting-style {
    .section-box {
      opacity: 0;
      @media (prefers-reduced-motion: no-preference) { translate: 0 4px; }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .section-box { translate: none; transition-duration: 90ms; }
  }

  /* Segmented option buttons: recessed track + active pill */
  .type-segmented {
    position: relative;
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--_sp-1); padding: var(--_sp-1);
    border-radius: var(--_sp-3); background: var(--_layer-well); border: 1px solid var(--_border);
    box-shadow: var(--_elev-well); isolation: isolate;
  }
  .type-segmented::before {
    content: "";
    position: absolute; z-index: 0;
    position-anchor: --active-type-btn;
    inset-block-start: anchor(self-start);
    inset-block-end: anchor(self-end);
    inset-inline-start: anchor(self-start);
    inset-inline-end: anchor(self-end);
    border-radius: var(--_sp-2);
    background: var(--_layer-2);
    border: 1px solid var(--_border);
    box-shadow: var(--_elev-2);
    pointer-events: none;
    @media (prefers-reduced-motion: no-preference) {
      transition: inset 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    @media (forced-colors: active) { background: Canvas; border: 1px solid Highlight; }
  }
  .type-segmented button {
    position: relative; z-index: 1;
    min-block-size: var(--_sp-10); padding: var(--_sp-2); border: 0; border-radius: var(--_sp-2);
    background: transparent; box-shadow: none; color: var(--_muted); font-size: var(--_fs-sm); font-weight: 560;
    transition: color 160ms ease;
  }
  .type-segmented button:hover { color: var(--_text); background: transparent; box-shadow: none; transform: none; }
  .type-segmented button:active { box-shadow: none; transform: none; }
  .type-segmented button[aria-checked="true"] {
    anchor-name: --active-type-btn;
    color: var(--_text); font-weight: 620;
  }
  @supports not (position-anchor: --active-type-btn) {
    .type-segmented::before { content: none; }
    .type-segmented button[aria-checked="true"] { background: var(--_layer-2); box-shadow: var(--_elev-2); }
  }

  /* Yale Assure style visual PIN keypad: recessed housing + tactile keys */
  .keypad-shell {
    padding: var(--_sp-4); border-radius: var(--_sp-4);
    background: var(--_layer-well);
    border: 1px solid var(--_border);
    box-shadow: var(--_elev-well);
    display: flex; flex-direction: column; gap: var(--_sp-3);
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }
  .pin-display-bar {
    display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-2);
    padding: var(--_sp-2) var(--_sp-3); border-radius: var(--_sp-3); min-block-size: var(--_sp-12);
    background: var(--_layer-1); border: 1px solid var(--_border);
    box-shadow: var(--_elev-well);
  }
  .pin-dots {
    display: flex; align-items: center; gap: var(--_sp-2); flex: 1 1 auto; min-block-size: var(--_sp-6);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--_fs-title); font-weight: 650; letter-spacing: 0.12em;
    color: var(--_text);
  }
  .pin-slot {
    width: 10px; height: 10px; border-radius: 50%;
    background: color-mix(in oklab, var(--_text) 16%, transparent);
    transition: background-color 140ms ease, transform 140ms ease;
  }
  .pin-slot[data-filled="true"] {
    background: var(--_accent);
    @media (prefers-reduced-motion: no-preference) { transform: scale(1.12); }
  }
  .pin-slot[data-optional="true"]:not([data-filled="true"]) {
    background: color-mix(in oklab, var(--_text) 7%, transparent);
  }
  .pin-digits-text { letter-spacing: 0.24em; font-variant-numeric: tabular-nums; }
  .pin-placeholder { font-family: inherit; font-size: var(--_fs-sm); font-weight: 450; letter-spacing: 0; color: var(--_muted); }
  .pin-controls { display: inline-flex; align-items: center; gap: var(--_sp-2); }
  .pin-count {
    font-size: var(--_fs-xs); font-weight: 600; font-variant-numeric: tabular-nums; color: var(--_muted);
  }
  .pin-eye {
    min-block-size: var(--_sp-8); padding: var(--_sp-1) var(--_sp-2); border-radius: var(--_sp-2); font-size: var(--_fs-xs);
    border: 1px solid var(--_border); background: var(--_surface-soft); color: var(--_muted);
  }
  .keypad-grid {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--_sp-2);
    max-width: 264px; width: 100%; margin: 0 auto;
  }
  .keypad-key {
    min-block-size: var(--_sp-12); padding: var(--_sp-2) 0; border-radius: var(--_sp-3);
    font-size: var(--_fs-heading); font-weight: 620; font-variant-numeric: tabular-nums;
    background: var(--_layer-2); border: 1px solid var(--_border); color: var(--_text);
    box-shadow: var(--_elev-2);
    transition: background-color 120ms ease, border-color 120ms ease, box-shadow 120ms ease, transform 90ms ease;
  }
  .keypad-key:hover:not(:disabled) {
    background: var(--_layer-2-hover); border-color: var(--_border-strong);
  }
  .keypad-key:active:not(:disabled) {
    box-shadow: var(--_elev-2-active);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(1px) scale(0.97); }
  }
  .keypad-key.util {
    font-size: var(--_fs-sm); font-weight: 560; color: var(--_muted);
    background: var(--_surface-soft); box-shadow: none;
  }

  .always-note {
    display: flex; align-items: center; gap: var(--_sp-3);
    padding: var(--_sp-3) var(--_sp-4); border-radius: var(--_sp-4);
    background: var(--_surface-soft); border: 1px solid var(--_border);
    color: var(--_muted); font-size: var(--_fs-sm); line-height: 1.45; text-wrap: pretty;
    opacity: 1; translate: 0 0;
    transition: opacity 180ms ease-out, translate 180ms ease-out;
  }
  @starting-style {
    .always-note {
      opacity: 0;
      @media (prefers-reduced-motion: no-preference) { translate: 0 4px; }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .always-note { translate: none; transition-duration: 90ms; }
  }
  .always-note-icon {
    width: var(--_sp-8); height: var(--_sp-8); border-radius: var(--_sp-2); flex: 0 0 auto;
    display: grid; place-items: center; color: var(--_ok);
    background: color-mix(in oklab, var(--_ok) 12%, var(--_layer-2));
    border: 1px solid color-mix(in oklab, var(--_ok) 25%, transparent);
    font-size: var(--_fs-title); font-weight: 700;
  }

  /* Weekday pill toggles: even 7-column row with tight error outline */
  .days-row {
    display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--_sp-1);
    padding: var(--_sp-1); border-radius: var(--_sp-3);
    border: 1px solid transparent; transition: border-color 160ms ease, box-shadow 160ms ease;
  }
  .day-pill {
    position: relative; display: inline-flex; align-items: center; justify-content: center;
    min-width: 0; min-block-size: var(--_sp-10); padding: var(--_sp-1) 2px; border-radius: var(--_sp-2);
    font-size: var(--_fs-xs); font-weight: 620; color: var(--_muted);
    background: var(--_layer-2); border: 1px solid var(--_border); user-select: none;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
  }
  .day-pill input {
    position: absolute; opacity: 0; width: 1px; height: 1px; min-block-size: 0; padding: 0; margin: 0;
  }
  .day-pill:has(input:checked) {
    background: color-mix(in oklab, var(--_accent) 16%, var(--_layer-2));
    border-color: var(--_accent); color: var(--_accent);
  }
  .day-pill:has(input:focus-visible) { outline: 2px solid var(--_accent); outline-offset: 2px; }

  /* Switch toggle control backed by native checkbox */
  .toggle-row {
    display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-4);
    user-select: none;
  }
  .toggle-copy { display: flex; flex-direction: column; gap: var(--_sp-1); }
  .toggle-title { font-size: var(--_fs-body); font-weight: 600; color: var(--_text); line-height: 1.3; }
  .toggle-desc { font-size: var(--_fs-sm); color: var(--_muted); line-height: 1.45; text-wrap: pretty; }
  input.switch {
    appearance: none; -webkit-appearance: none; flex: 0 0 auto;
    width: 44px; height: 26px; min-block-size: 26px; padding: 0; border-radius: 999px;
    position: relative; accent-color: var(--_accent);
    background: var(--_layer-well);
    border: 1px solid var(--_border);
    box-shadow: var(--_elev-well);
    transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
  }
  input.switch::after {
    content: ""; position: absolute; top: 2px; left: 2px; width: 20px; height: 20px;
    border-radius: 50%; background: #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.36);
    transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  input.switch:checked { background: var(--_accent); border-color: var(--_accent); }
  input.switch:checked::after { transform: translateX(18px); }
  input.switch:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  .dialog-foot {
    flex: 0 0 auto; z-index: 2;
    display: flex; align-items: center; justify-content: flex-end; gap: var(--_sp-2);
    padding: var(--_sp-4) var(--_sp-6);
    background: var(--_layer-4); border-top: 1px solid var(--_border);
  }
  @media (max-width: 520px) { .dialog-foot { padding: var(--_sp-3) var(--_sp-4); } }

  /* Settings grouped cards: Layer 1 solid elevated panels */
  .settings-stack { max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; gap: var(--_sp-4); }
  .settings-card {
    padding: var(--_sp-6); border-radius: var(--_sp-5);
    background: var(--_layer-1); border: 1px solid var(--_border);
    box-shadow: var(--_elev-1);
    display: flex; flex-direction: column; gap: var(--_sp-4);
  }
  .settings-divider { height: 1px; background: var(--_border); }
  .settings-actions { display: flex; justify-content: flex-end; }

  /* Clean details key-value list inside modal */
  .kv-list { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--_sp-3) var(--_sp-4); margin: 0; font-size: var(--_fs-label); }
  .kv-list dt { color: var(--_muted); font-weight: 560; }
  .kv-list dd { margin: 0; color: var(--_text); overflow-wrap: anywhere; }
  .kv-list dd.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: var(--_fs-xs); }

  /* Split date/time trigger buttons: Layer 2 */
  .dt-trigger {
    display: flex; align-items: stretch; width: 100%; min-block-size: var(--_sp-10);
    border-radius: var(--_sp-3); overflow: hidden;
    background: var(--_layer-2); border: 1px solid var(--_border);
    transition: border-color 160ms ease;
  }
  .dt-trigger:hover { border-color: var(--_border-strong); }
  .dt-part {
    flex: 1 1 auto; display: inline-flex; align-items: center; gap: var(--_sp-2);
    min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-3); border: 0; border-radius: 0;
    background: transparent; box-shadow: none; color: var(--_text); font-size: var(--_fs-label); font-weight: 540;
    text-align: left; min-width: 0;
    transition: background-color 150ms ease;
  }
  .dt-part:hover:not(:disabled) { background: var(--_surface-hover); border-color: transparent; box-shadow: none; transform: none; }
  .dt-part:active:not(:disabled) { box-shadow: none; transform: none; }
  .dt-part.time-part { flex: 0 0 auto; border-left: 1px solid var(--_border); padding-inline: var(--_sp-3); }
  .dt-part.full-time { flex: 1 1 auto; justify-content: space-between; }
  .dt-part-left { display: inline-flex; align-items: center; gap: var(--_sp-2); min-width: 0; }
  .dt-part svg { color: var(--_brand-accent); flex: 0 0 auto; }
  .dt-val { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .dt-val[data-empty="true"] { color: var(--_muted); font-weight: 450; }
  .dt-chev { color: var(--_muted); font-size: var(--_fs-xs); margin-left: var(--_sp-1); }

  /* Glass Picker Modal: Layer 4 (elevated above editor) */
  dialog#picker {
    padding: 0; border: 1px solid var(--_border-strong); border-radius: var(--_sp-6);
    width: min(400px, calc(100vw - 24px)); max-height: min(92dvh, 720px);
    background: var(--_layer-4); color: var(--_text); box-shadow: var(--_elev-4);
    -webkit-backdrop-filter: var(--_glass-blur-lg); backdrop-filter: var(--_glass-blur-lg);
    overflow: hidden; opacity: 0;
    transition-property: opacity, transform, display, overlay;
    transition-duration: 0.2s;
    transition-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
    transition-behavior: allow-discrete;
    @media (prefers-reduced-motion: no-preference) { transform: scale(0.96); }
    @media (prefers-reduced-motion: reduce) { transition-duration: 0.1s; }
  }
  dialog#picker[open] { display: flex; flex-direction: column; }
  dialog#picker:modal { overscroll-behavior: contain; }
  dialog#picker::backdrop {
    overflow: hidden; overscroll-behavior: contain;
    background-color: rgb(0 0 0 / 0);
    backdrop-filter: blur(0px);
    transition-property: background-color, backdrop-filter, display, overlay;
    transition-duration: 0.2s; transition-timing-function: ease-out;
    transition-behavior: allow-discrete;
  }
  dialog#picker[open]:where(:not([data-closing])) {
    opacity: 1;
    @starting-style { opacity: 0; }
    @media (prefers-reduced-motion: no-preference) {
      transform: scale(1);
      @starting-style { transform: scale(0.96); }
    }
    &::backdrop {
      background-color: rgb(6 10 18 / 0.62);
      backdrop-filter: blur(5px);
      @starting-style { background-color: rgb(0 0 0 / 0); backdrop-filter: blur(0px); }
    }
  }
  .pk-shell { padding: var(--_sp-5); display: flex; flex-direction: column; gap: var(--_sp-4); overflow-y: auto; max-height: min(92dvh, 720px); }
  .pk-head { display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-3); }
  .pk-title-wrap { display: flex; align-items: center; gap: var(--_sp-3); min-width: 0; }
  .pk-icon-badge {
    width: var(--_sp-10); height: var(--_sp-10); border-radius: var(--_sp-3); flex: 0 0 auto;
    display: grid; place-items: center; color: var(--_brand-accent);
    background: color-mix(in oklab, var(--_brand-accent) 14%, var(--_layer-2));
    border: 1px solid color-mix(in oklab, var(--_brand-accent) 26%, transparent);
  }
  .pk-title { margin: 0; font-size: var(--_fs-title); font-weight: 660; line-height: 1.25; }
  .pk-sub { margin: 2px 0 0; font-size: var(--_fs-xs); color: var(--_muted); line-height: 1.25; }

  .pk-card {
    border-radius: var(--_sp-4); padding: var(--_sp-4);
    background: var(--_layer-well); border: 1px solid var(--_border);
    box-shadow: var(--_elev-well);
    user-select: none; overflow: hidden;
  }
  .pk-month-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--_sp-3); }
  .pk-month-label { margin: 0; font-size: var(--_fs-body); font-weight: 620; }
  .pk-nav-btn {
    width: var(--_sp-8); height: var(--_sp-8); min-block-size: var(--_sp-8); padding: 0; border-radius: var(--_sp-2);
    display: inline-grid; place-items: center; font-size: var(--_fs-title);
    background: var(--_layer-2); border: 1px solid var(--_border); color: var(--_text);
  }
  .pk-weekdays {
    display: grid; grid-template-columns: repeat(7, 1fr); gap: var(--_sp-1);
    text-align: center; font-size: var(--_fs-xs); font-weight: 650;
    color: var(--_muted); letter-spacing: 0.04em; margin-bottom: var(--_sp-2);
  }
  .pk-days {
    display: grid; grid-template-columns: repeat(7, 1fr); gap: var(--_sp-1); text-align: center;
    touch-action: pan-y;
  }
  .pk-day {
    width: var(--_sp-8); height: var(--_sp-8); min-block-size: var(--_sp-8); padding: 0; margin: 0 auto;
    border-radius: 999px; border: 1px solid transparent; background: transparent; box-shadow: none;
    color: var(--_text); font-size: var(--_fs-sm); font-weight: 520; font-variant-numeric: tabular-nums;
    display: inline-grid; place-items: center;
    transition: background-color 140ms ease, color 140ms ease, transform 120ms ease;
  }
  .pk-day:hover { background: var(--_surface-hover); border-color: transparent; }
  .pk-day[data-today="true"] { border-color: color-mix(in oklab, var(--_accent) 45%, transparent); }
  .pk-day[data-selected="true"] {
    background: var(--_accent); color: var(--_on-accent); font-weight: 700;
  }

  .pk-time-head { display: flex; align-items: center; justify-content: space-between; min-block-size: var(--_sp-8); gap: var(--_sp-2); }
  .pk-time-label { display: inline-flex; align-items: center; gap: var(--_sp-2); font-size: var(--_fs-label); font-weight: 600; }
  .pk-time-label svg { color: var(--_brand-accent); }
  .pk-time-pill {
    min-block-size: var(--_sp-8); padding: var(--_sp-1) var(--_sp-3); border-radius: var(--_sp-2); font-size: var(--_fs-sm); font-weight: 600;
    background: color-mix(in oklab, var(--_accent) 14%, var(--_layer-2));
    border: 1px solid color-mix(in oklab, var(--_accent) 42%, transparent); color: var(--_text);
    display: inline-flex; align-items: center; gap: var(--_sp-2); font-variant-numeric: tabular-nums;
  }
  .pk-time-collapsed-btn {
    width: 100%; min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-4); border-radius: var(--_sp-3);
    background: var(--_surface-soft); border: 1px solid var(--_border); color: var(--_text);
    display: flex; align-items: center; justify-content: space-between;
    font-size: var(--_fs-body); font-weight: 600; font-variant-numeric: tabular-nums; margin-bottom: var(--_sp-3);
  }
  .pk-suggested-label { margin: var(--_sp-3) 0 var(--_sp-2); font-size: var(--_fs-xs); font-weight: 560; color: var(--_muted); }
  .pk-suggested-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--_sp-2); }
  @media (max-width: 420px) {
    .pk-suggested-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--_sp-2); }
  }
  .pk-preset {
    min-block-size: var(--_sp-8); padding: var(--_sp-1) var(--_sp-2); border-radius: var(--_sp-2); font-size: var(--_fs-xs); font-weight: 560;
    background: var(--_surface-soft); border: 1px solid var(--_border); color: var(--_muted);
    white-space: nowrap; font-variant-numeric: tabular-nums;
  }
  .pk-preset[data-active="true"] {
    background: color-mix(in oklab, var(--_accent) 16%, var(--_layer-2));
    border-color: var(--_accent); color: var(--_accent); font-weight: 650;
  }

  /* Smooth 3-column Wheel Spinner */
  .pk-wheels {
    display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--_sp-2); align-items: center;
  }
  .wheel-col {
    position: relative; height: 170px; overflow: hidden; user-select: none;
    touch-action: none; cursor: grab; border-radius: var(--_sp-3);
  }
  .wheel-col:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
  .wheel-col:active { cursor: grabbing; }
  .wheel-fade-top, .wheel-fade-bot {
    position: absolute; left: 0; right: 0; height: 42px; pointer-events: none; z-index: 3;
  }
  .wheel-fade-top { top: 0; background: linear-gradient(to bottom, var(--_layer-well), transparent); }
  .wheel-fade-bot { bottom: 0; background: linear-gradient(to top, var(--_layer-well), transparent); }
  .wheel-pill {
    position: absolute; left: var(--_sp-1); right: var(--_sp-1); top: 68px; height: 34px; border-radius: var(--_sp-3);
    background: color-mix(in oklab, var(--_accent) 15%, transparent);
    border: 1px solid color-mix(in oklab, var(--_accent) 55%, transparent);
    pointer-events: none; z-index: 1;
  }
  .wheel-track {
    position: relative; z-index: 2; will-change: transform;
    transition: transform 200ms cubic-bezier(0.25, 1, 0.5, 1);
  }
  .wheel-track[data-instant="true"] { transition: none; }
  .wheel-item {
    height: 34px; display: flex; align-items: center; justify-content: center;
    font-variant-numeric: tabular-nums; font-size: var(--_fs-xs); color: var(--_muted); opacity: 0.45;
    transition: color 140ms ease, opacity 140ms ease, font-size 140ms ease;
  }
  .wheel-item[data-dist="1"] { opacity: 0.8; font-size: var(--_fs-sm); color: var(--_text); }
  .wheel-item[data-dist="0"] { opacity: 1; font-size: var(--_fs-title); font-weight: 700; color: var(--_text); }

  .pk-foot {
    padding-top: var(--_sp-3); border-top: 1px solid var(--_border);
    display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-3);
  }
  .pk-preview { display: flex; align-items: center; gap: var(--_sp-2); min-width: 0; }
  .pk-preview-icon {
    width: var(--_sp-8); height: var(--_sp-8); border-radius: var(--_sp-2); flex: 0 0 auto;
    display: grid; place-items: center; color: var(--_muted);
    background: var(--_surface-soft); border: 1px solid var(--_border);
  }
  .pk-preview-meta { min-width: 0; }
  .pk-preview-kicker { margin: 0; font-size: var(--_fs-xs); color: var(--_muted); line-height: 1.25; }
  .pk-preview-val {
    margin: 2px 0 0; font-size: var(--_fs-sm); font-weight: 620; color: var(--_text);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums;
  }
  .pk-apply {
    border-radius: var(--_sp-3); padding: var(--_sp-2) var(--_sp-5); min-block-size: var(--_sp-10); flex: 0 0 auto;
    display: inline-flex; align-items: center; gap: var(--_sp-2);
  }

  /* 44px minimum tap targets on touch/mobile viewports */
  @container (max-width: 560px) {
    .card-foot { grid-template-columns: minmax(0, 1fr) 44px; }
    .primary-actions button, button.chip.chip-own, button.chip.chip-inspect, input[type="search"], .overflow-menu button { min-block-size: 44px; }
    details.overflow summary { width: 44px; height: 44px; }
  }
  @media (max-width: 560px), (pointer: coarse) {
    .dialog-close, .toast-close, .combo-btn, .pk-nav-btn { width: 44px; height: 44px; min-block-size: 44px; }
    .combo-wrap input { padding-right: 48px; }
    .pk-day { min-width: 38px; min-block-size: 44px; height: 44px; }
    .pk-preset, .pk-time-pill, .pk-apply, .pin-eye, .day-pill, .type-segmented button, input, select, .dt-trigger, .dt-part, .overflow-menu button { min-block-size: 44px; }
  }

  @media (forced-colors: active) {
    article.access-card, .settings-card, dialog#editor, dialog#picker, #toast, .overflow-menu, .combo-list, .chip, .pill, .status-switch, input, select, .keypad-shell, .keypad-key, .dt-trigger, .pk-card {
      border: 1px solid CanvasText; box-shadow: none;
      -webkit-backdrop-filter: none; backdrop-filter: none;
    }
    .wheel-pill { border: 1px solid Highlight; }
    button.primary, button.danger-solid { border: 1px solid ButtonText; }
    .day-pill:has(input:checked) { border: 2px solid Highlight; }
  }
</style>
<div id="workspace-head" class="workspace-head">
  <nav id="tabs"></nav>
</div>
<div class="toast-region" role="region" aria-label="Notificaciones">
  <div id="toast" class="toast" popover="manual">
    <p id="notice" role="status" aria-live="polite"></p>
    <button id="toast-close" class="toast-close" type="button" popovertarget="toast" popovertargetaction="hide" aria-label="Cerrar">×</button>
  </div>
</div>
<div id="body"></div>
<dialog id="editor" closedby="any"></dialog>
<dialog id="picker" closedby="any"></dialog>`;

class YaleManagementPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.generation = 0;
    this.tab = "accesses";
    this.shadowRoot.innerHTML = TEMPLATE;
    this.bindDialogLifecycle();
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  get text() { return labels[this._hass?.language?.startsWith("es") ? "es" : "en"]; }
  bindDialogLifecycle() {
    const editor = this.$("editor");
    this.shadowRoot.addEventListener?.("pointerdown", event => {
      for (const menu of this.shadowRoot.querySelectorAll("details.overflow[open]")) {
        if (!menu.contains?.(event.target)) menu.open = false;
      }
    });
    this.shadowRoot.addEventListener?.("keydown", event => {
      if (event.key !== "Escape") return;
      for (const menu of this.shadowRoot.querySelectorAll("details.overflow[open]")) menu.open = false;
    });
    if (!editor?.addEventListener) return;
    this.wireModalDismiss(editor, () => { if (!this.busy) this.closeEditor(); });
    const picker = this.$("picker");
    if (picker?.addEventListener) this.wireModalDismiss(picker, () => this.closePicker());
    const toast = this.$("toast");
    const toastClose = this.$("toast-close");
    if (toastClose) {
      toastClose.onclick = () => {
        const returnTo = this._toastReturnFocus;
        this.clearNotice();
        if (returnTo?.isConnected) returnTo.focus?.();
      };
    }
    toast?.addEventListener?.("focusout", () => {
      if (this._toastPendingDismiss) {
        this._toastPendingDismiss = false;
        this.scheduleToastDismiss(this.$("notice")?.textContent || "");
      }
    });
  }
  wireModalDismiss(dialog, onClose) {
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      onClose();
    });
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      const outside = event => {
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", event => { pressedOutside = outside(event); });
      dialog.addEventListener("pointerup", event => {
        if (pressedOutside && outside(event)) onClose();
      });
    }
  }
  set context({ hass, entryId, tab, externalTabs = false, onCount = null, onOpenPasskeys = null }) {
    const changed = this.entryId !== entryId || this._hass?.user?.id !== hass.user.id;
    const prevTab = this.tab;
    this._hass = hass;
    this.entryId = entryId;
    if (this.style && typeof hass?.themes?.darkMode === "boolean") {
      this.style.colorScheme = hass.themes.darkMode ? "dark" : "light";
    }
    this.externalTabs = Boolean(externalTabs);
    this.onCount = onCount;
    this.onOpenPasskeys = onOpenPasskeys;
    if (tab === "accesses" || tab === "settings") this.tab = tab;
    const head = this.$("workspace-head");
    if (head) head.hidden = this.externalTabs;
    if (changed) {
      this.generation++;
      this.info = null;
      this.clearNotice();
      this.closeEditor(true);
      this.$("body").replaceChildren();
      this.load();
    } else if (this.info && this.tab !== prevTab) {
      this.clearNotice();
      this.closeEditor();
      this.render();
    }
  }
  syncTheme(hass) {
    if (hass) this._hass = hass;
    if (this.style && typeof hass?.themes?.darkMode === "boolean") {
      this.style.colorScheme = hass.themes.darkMode ? "dark" : "light";
    }
  }
  disconnectedCallback() { this.generation++; this.clearNotice(); this.closeEditor(true); }
  async api(operation, data = {}) {
    return this._hass.callWS({ type: "yale_access_manager/manage", operation, entry_id: this.entryId, data });
  }
  error(error) { return this.text[error.code] || error.message || this.text.failed; }
  clearNotice() {
    if (this._noticeTimer && typeof clearTimeout === "function") {
      clearTimeout(this._noticeTimer);
      this._noticeTimer = null;
    }
    this._toastPendingDismiss = false;
    this._toastReturnFocus = null;
    const el = this.$("notice");
    if (el) {
      el.textContent = "";
      el.removeAttribute?.("data-tone");
    }
    const toast = this.$("toast");
    if (toast) {
      toast.removeAttribute?.("data-tone");
      toast.removeAttribute?.("data-open");
      if (typeof toast.hidePopover === "function") {
        try { toast.hidePopover(); } catch { /* already hidden */ }
      }
    }
  }
  scheduleToastDismiss(message) {
    if (this._noticeTimer && typeof clearTimeout === "function") {
      clearTimeout(this._noticeTimer);
      this._noticeTimer = null;
    }
    if (typeof setTimeout !== "function") return;
    this._noticeTimer = setTimeout(() => {
      this._noticeTimer = null;
      const toast = this.$("toast");
      const active = this.shadowRoot?.activeElement;
      if (toast && active && toast.contains?.(active)) {
        this._toastPendingDismiss = true;
        return;
      }
      if (this.$("notice")?.textContent === message) this.clearNotice();
    }, 4500);
  }
  setNotice(message, tone = "") {
    if (this._noticeTimer && typeof clearTimeout === "function") {
      clearTimeout(this._noticeTimer);
      this._noticeTimer = null;
    }
    this._toastPendingDismiss = false;
    const el = this.$("notice");
    el.textContent = message;
    if (tone) el.setAttribute("data-tone", tone);
    else el.removeAttribute?.("data-tone");
    const toast = this.$("toast");
    const showToast = Boolean(message && tone && !this.$("editor")?.open);
    if (toast) {
      const closeBtn = this.$("toast-close");
      if (closeBtn) closeBtn.setAttribute("aria-label", this.text.close);
      if (showToast) {
        this._toastReturnFocus = this.shadowRoot?.activeElement || null;
        toast.setAttribute("data-tone", tone);
        toast.setAttribute("data-open", "true");
        if (typeof toast.showPopover === "function") {
          try { toast.showPopover(); } catch { /* already open */ }
        }
        if (typeof document !== "undefined" && typeof document.ariaNotify === "function") {
          document.ariaNotify(message);
        }
      } else {
        toast.removeAttribute?.("data-tone");
        toast.removeAttribute?.("data-open");
        if (typeof toast.hidePopover === "function") {
          try { toast.hidePopover(); } catch { /* already hidden */ }
        }
      }
    }
    if (showToast && tone === "ok") this.scheduleToastDismiss(message);
  }
  async load() {
    if (!this._hass?.user?.is_admin) {
      this.$("body").replaceChildren();
      this.setNotice(this.text.noPermission, "danger");
      return;
    }
    const generation = this.generation;
    this.setNotice(this.text.loading);
    try {
      const info = await this.api("snapshot");
      if (generation !== this.generation) return;
      this.info = info;
      this.render();
      this.setNotice("");
    } catch (error) {
      if (generation === this.generation) this.setNotice(this.error(error), "danger");
    }
  }
  button(label, click, kind = "") {
    const b = node("button", label, { type: "button", class: kind });
    b.disabled = Boolean(this.busy);
    b.onclick = click;
    return b;
  }
  render() {
    this.onCount?.(this.info?.accesses ? this.info.accesses.length : null);
    const head = this.$("workspace-head");
    if (head) head.hidden = Boolean(this.externalTabs);
    const tabs = this.$("tabs");
    tabs.replaceChildren();
    if (!this.externalTabs) {
      for (const tab of ["accesses", "settings"]) {
        const button = this.button(this.text[tab], () => {
          if (!this.busy && this.tab !== tab) { this.clearNotice(); this.closeEditor(); this.tab = tab; this.render(); }
        });
        if (tab === "accesses" && this.info?.accesses) {
          button.append(node("span", String(this.info.accesses.length), { class: "tab-count" }));
        }
        button.setAttribute("aria-selected", String(this.tab === tab));
        tabs.append(button);
      }
    }
    this.$("body").replaceChildren();
    if (this.tab === "settings") this.settings();
    else this.accesses();
  }
  accesses() {
    const pane = node("div", undefined, { class: "tab-pane" });
    const toolbar = node("div", undefined, { class: "toolbar" });
    const searchWrap = node("div", undefined, { class: "search-wrap" });
    const search = node("input", undefined, { type: "search", placeholder: this.text.filter, "aria-label": this.text.filter });
    searchWrap.append(search);
    toolbar.append(
      searchWrap,
      this.button(this.text.refresh, () => { this.closeEditor(); this.load(); }),
      this.button(`+ ${this.text.create}`, () => this.edit("create_access"), "primary"),
    );
    const list = node("div", undefined, { class: "cards-grid" });
    const draw = () => {
      list.replaceChildren();
      const q = search.value.trim().toLocaleLowerCase();
      const accesses = this.info.accesses.filter(i => {
        const personName = this._hass.states[i.person_entity_id]?.attributes?.friendly_name || "";
        return `${i.name} ${i.person_entity_id || ""} ${personName}`.toLocaleLowerCase().includes(q);
      });
      if (!accesses.length) {
        list.append(node("div", q ? this.text.emptySearch : this.text.empty, { class: "empty-box" }));
        return;
      }
      for (const item of accesses) list.append(this.buildAccessCard(item));
    };
    search.oninput = draw;
    draw();
    pane.append(toolbar, list);
    this.$("body").append(pane);
  }
  buildAccessCard(item) {
    const t = this.text;
    const allActions = actionsFor(item);
    const canToggle = Boolean(
      item.managed && item.operation === "ready" &&
      (allActions.includes("enable_access") || allActions.includes("disable_access"))
    );
    const isEnabled = item.state === "loaded";

    const cardState = (item.managed && item.operation !== "ready") || item.stale_link
      ? "pending"
      : item.state === "loaded"
        ? "active"
        : item.state === "disabled"
          ? "disabled"
          : "expired";
    const card = node("article", undefined, { class: "access-card", "data-state": cardState });
    const head = node("header", undefined, { class: "card-head" });
    const personState = this._hass.states[item.person_entity_id];
    head.append(buildAvatar(item.name, personState, item.managed ? "managed" : "external"));

    const headMain = node("div", undefined, { class: "head-main" });
    const headRow = node("div", undefined, { class: "head-row" });
    headRow.append(node("h3", item.name));
    const status = statusMeta(item, t);
    if (canToggle) {
      const switchWrap = node("label", undefined, { class: "status-switch", "data-tone": isEnabled ? "ok" : "muted" });
      switchWrap.append(node("span", isEnabled ? t.loaded : t.disabled));
      const toggleInput = node("input", undefined, {
        type: "checkbox", switch: "", role: "switch", class: "switch compact",
        "aria-label": `${isEnabled ? t.disable_access : t.enable_access} ${item.name}`,
      });
      toggleInput.checked = isEnabled;
      toggleInput.disabled = Boolean(this.busy);
      toggleInput.onchange = () => {
        const targetAction = toggleInput.checked ? "enable_access" : "disable_access";
        toggleInput.checked = isEnabled;
        if (!this.busy && allActions.includes(targetAction)) this.edit(targetAction, item);
      };
      switchWrap.append(toggleInput);
      headRow.append(switchWrap);
    } else {
      const pillAttrs = { class: "pill status", "data-tone": status.tone };
      if (item.managed && item.operation !== "ready") pillAttrs.title = t.pendingHelp;
      headRow.append(node("span", status.label, pillAttrs));
    }
    headMain.append(headRow);

    const scheduleText = scheduleSummary(item, this._hass.config.time_zone, this._hass.language, t);
    if (scheduleText) headMain.append(node("p", scheduleText, { class: "subline" }));
    head.append(headMain);
    card.append(head);

    const cardBody = node("div", undefined, { class: "card-body" });
    const meta = node("div", undefined, { class: "meta-row" });
    const personLabel = personState?.attributes?.friendly_name || item.person_entity_id || t.none;
    meta.append(node("span", personLabel, { class: "chip", "data-linked": String(Boolean(item.person_entity_id)) }));
    if (!item.managed) meta.append(node("span", t.external, { class: "chip" }));

    const personUserId = personState?.attributes?.user_id;
    const isOwnAccess = Boolean(personUserId && personUserId === this._hass?.user?.id);
    const passkeys = Array.isArray(item.passkeys) ? item.passkeys : [];
    const passkeysEnabled = Boolean(this.info?.settings?.passkey_enabled);
    if (item.person_entity_id && passkeysEnabled) {
      const countText = passkeys.length === 1 ? t.passkeySingle
        : passkeys.length > 1 ? `${passkeys.length} ${t.passkeysCount}`
        : isOwnAccess ? `+ ${t.addPasskey}` : t.noPasskeys;
      const keyIcon = KEY_SVG();
      if (isOwnAccess && this.onOpenPasskeys) {
        const pkBtn = this.button("", () => this.onOpenPasskeys({ openAdd: passkeys.length === 0 }), "chip chip-passkey chip-own");
        pkBtn.setAttribute("data-has-keys", String(passkeys.length > 0));
        if (keyIcon) pkBtn.append(keyIcon);
        pkBtn.append(node("span", countText));
        meta.append(pkBtn);
      } else if (passkeys.length > 0) {
        const pkBtn = this.button("", () => this.showDetails(item), "chip chip-passkey chip-inspect");
        pkBtn.setAttribute("data-has-keys", "true");
        pkBtn.setAttribute("title", t.details);
        if (keyIcon) pkBtn.append(keyIcon);
        pkBtn.append(node("span", countText));
        meta.append(pkBtn);
      } else {
        const pkChip = node("span", undefined, { class: "chip chip-passkey", "data-has-keys": "false" });
        if (keyIcon) pkChip.append(keyIcon);
        pkChip.append(node("span", countText));
        meta.append(pkChip);
      }
    }
    if (item.active_lease) meta.append(node("span", t.activeLease, { class: "pill", "data-tone": "warn" }));
    if (item.visit_open) meta.append(node("span", t.visitOpen, { class: "pill", "data-tone": "ok" }));
    cardBody.append(meta);
    card.append(cardBody);

    const { primary, secondary } = splitActions(allActions, item, { hasToggle: canToggle });
    const foot = node("footer", undefined, { class: "card-foot" });
    const primaryBox = node("div", undefined, { class: "primary-actions", "data-count": String(primary.length) });
    const isSingle = primary.length === 1;
    const actionLabel = action => {
      if (action === "cancel_pending_access") return t.cancelShort;
      if (action === "bind_person") {
        if (isSingle) return item.person_entity_id ? t.changePerson : t.bind_person;
        return item.person_entity_id ? t.personShort : t.linkShort;
      }
      return t[action];
    };
    for (const action of primary) {
      const style = action === "reconcile_access" ? "tonal"
        : action === "cancel_pending_access" ? "danger" : "";
      primaryBox.append(this.button(actionLabel(action), () => this.edit(action, item), style));
    }
    foot.append(primaryBox);

    const overflow = node("details", undefined, { class: "overflow" });
    overflow.append(node("summary", "⋯", { "aria-label": t.more, title: t.more }));
    const menu = node("div", undefined, { class: "overflow-menu" });
    const safeSecondary = secondary.filter(a => !a.includes("delete") && !a.includes("cancel_pending"));
    const dangerSecondary = secondary.filter(a => a.includes("delete") || a.includes("cancel_pending"));
    for (const action of safeSecondary) {
      const lbl = action === "bind_person" && item.person_entity_id ? t.changePerson : t[action];
      menu.append(this.button(lbl, () => { overflow.open = false; this.edit(action, item); }));
    }
    if (isOwnAccess && passkeysEnabled && this.onOpenPasskeys) {
      const ownLabel = passkeys.length ? t.myPasskeys : t.addPasskey;
      menu.append(this.button(ownLabel, () => { overflow.open = false; this.onOpenPasskeys({ openAdd: passkeys.length === 0 }); }));
    }
    menu.append(this.button(t.details, () => { overflow.open = false; this.showDetails(item); }));
    for (const action of dangerSecondary) {
      menu.append(this.button(t[action], () => { overflow.open = false; this.edit(action, item); }, "danger"));
    }
    overflow.append(menu);
    overflow.addEventListener?.("toggle", () => {
      if (overflow.open) {
        for (const other of this.shadowRoot.querySelectorAll("details.overflow[open]")) {
          if (other !== overflow) other.open = false;
        }
        const rect = overflow.getBoundingClientRect?.();
        const menuHeight = menu.offsetHeight || 168;
        const viewportH = typeof window !== "undefined" ? window.innerHeight : 900;
        if (rect && rect.bottom + menuHeight + 16 > viewportH && rect.top > menuHeight + 16) {
          overflow.setAttribute("data-flip", "up");
        } else {
          overflow.removeAttribute?.("data-flip");
        }
      }
    });
    foot.append(overflow);
    card.append(foot);
    return card;
  }
  field(container, key, label, { type = "text", value = "", options, required = false } = {}) {
    const id = `field-${key}`;
    const errorId = `error-${key}`;
    const row = node("div", undefined, { class: "field-group" });
    row.append(node("label", label, { for: id }));
    const input = node(options ? "select" : "input", undefined, { id, name: key, "aria-invalid": "false" });
    if (options) for (const o of options) input.append(new Option(o.label, o.value));
    else input.type = type;
    input.required = required;
    input.value = value;
    const errorEl = node("p", "", { id: errorId, class: "field-error" });
    errorEl.hidden = true;
    input._errorEl = errorEl;
    row.append(input, errorEl);
    container.append(row);
    return input;
  }
  buildPinKeypad(container, key, label) {
    const t = this.text;
    const group = node("div", undefined, { class: "field-group" });
    group.append(node("label", label, { for: `field-${key}` }));

    const shell = node("div", undefined, { class: "keypad-shell" });
    const input = node("input", undefined, {
      id: `field-${key}`, name: key, type: "password", class: "sr-only",
      autocomplete: "new-password", inputmode: "numeric", pattern: "[0-9]{4,8}", maxlength: "8",
      "aria-invalid": "false",
    });
    input.required = true;
    input.value = "";

    const displayBar = node("div", undefined, { class: "pin-display-bar" });
    const dotsBox = node("div", undefined, { class: "pin-dots", "aria-hidden": "true" });
    const controls = node("div", undefined, { class: "pin-controls" });
    const counter = node("span", "0/8", { class: "pin-count" });
    let revealed = false;
    const eyeBtn = this.button(t.showPin, () => {
      revealed = !revealed;
      eyeBtn.textContent = revealed ? t.hidePin : t.showPin;
      syncDisplay();
    }, "pin-eye");
    controls.append(counter, eyeBtn);
    displayBar.append(dotsBox, controls);

    const grid = node("div", undefined, { class: "keypad-grid" });
    const syncDisplay = () => {
      const digits = String(input.value || "").replace(/[^0-9]/g, "").slice(0, 8);
      if (input.value !== digits) input.value = digits;
      counter.textContent = `${digits.length}/8`;
      dotsBox.replaceChildren();
      if (!digits.length) {
        dotsBox.append(node("span", t.pinPlaceholder, { class: "pin-placeholder" }));
      } else if (revealed) {
        dotsBox.append(node("span", digits, { class: "pin-digits-text" }));
      } else {
        const count = Math.max(4, digits.length);
        for (let i = 0; i < count; i++) {
          dotsBox.append(node("span", undefined, {
            class: "pin-slot",
            "data-filled": String(i < digits.length),
            "data-optional": String(i >= 4),
          }));
        }
      }
      if (/^[0-9]{4,8}$/.test(digits)) setFieldError(shell, errorEl, "");
    };

    const keys = [
      "1", "2", "3",
      "4", "5", "6",
      "7", "8", "9",
      "clear", "0", "back",
    ];
    for (const k of keys) {
      const isClear = k === "clear";
      const isBack = k === "back";
      const labelText = isClear ? "C" : isBack ? "⌫" : k;
      const btn = this.button(labelText, () => {
        if (this.busy) return;
        const current = String(input.value || "").replace(/[^0-9]/g, "");
        if (isClear) input.value = "";
        else if (isBack) input.value = current.slice(0, -1);
        else if (current.length < 8) input.value = current + k;
        syncDisplay();
      }, isClear || isBack ? "keypad-key util" : "keypad-key");
      if (isClear) btn.setAttribute("aria-label", t.clearKey);
      if (isBack) btn.setAttribute("aria-label", t.backspaceKey);
      grid.append(btn);
    }

    input.oninput = syncDisplay;
    displayBar.onclick = () => input.focus?.();

    const errorEl = node("p", "", { id: `error-${key}`, class: "field-error" });
    errorEl.hidden = true;
    input._errorEl = errorEl;
    input._visualTarget = shell;
    input._syncDisplay = syncDisplay;

    shell.append(input, displayBar, grid);
    group.append(shell, errorEl);
    container.append(group);
    syncDisplay();
    return input;
  }
  buildTypeSegmented(container, initialValue) {
    const t = this.text;
    const group = node("div", undefined, { class: "field-group" });
    group.append(node("label", t.type, { id: "label-access-type" }));
    const select = node("select", undefined, { name: "access_type", class: "sr-only", tabindex: "-1", "aria-hidden": "true" });
    const types = ["temporary", "always", "recurring"];
    for (const v of types) select.append(new Option(t[v], v));
    select.value = types.includes(initialValue) ? initialValue : "temporary";

    const bar = node("div", undefined, { class: "type-segmented", role: "radiogroup", "aria-labelledby": "label-access-type" });
    const buttons = types.map(v => {
      const btn = node("button", t[v], { type: "button", role: "radio", "aria-checked": String(select.value === v) });
      btn.onclick = () => {
        if (this.busy || select.value === v) return;
        select.value = v;
        syncButtons();
        select.onchange?.();
      };
      bar.append(btn);
      return [v, btn];
    });
    const syncButtons = () => {
      for (const [v, btn] of buttons) btn.setAttribute("aria-checked", String(select.value === v));
    };
    select._syncButtons = syncButtons;
    group.append(select, bar);
    container.append(group);
    return select;
  }
  toggle(container, key, title, desc = "", checked = false) {
    const row = node("label", undefined, { class: "toggle-row" });
    const copy = node("span", undefined, { class: "toggle-copy" });
    copy.append(node("span", title, { class: "toggle-title" }));
    if (desc) copy.append(node("span", desc, { class: "toggle-desc" }));
    const input = node("input", undefined, { type: "checkbox", switch: "", role: "switch", name: key, class: "switch" });
    input.checked = checked;
    row.append(copy, input);
    container.append(row);
    return input;
  }
  setDialogNotice(message, tone = "") {
    const el = this.$("editor-notice");
    if (!el) return;
    el.textContent = message;
    el.setAttribute("role", tone === "danger" ? "alert" : "status");
    el.setAttribute("aria-live", tone === "danger" ? "assertive" : "polite");
    if (tone) el.setAttribute("data-tone", tone);
    else el.removeAttribute?.("data-tone");
  }
  openDialog(titleText, buildContent, { wide = false } = {}) {
    const editor = this.$("editor");
    editor.removeAttribute?.("data-closing");
    if (wide) editor.setAttribute("data-wide", "true");
    else editor.removeAttribute?.("data-wide");
    editor.replaceChildren();
    editor.hidden = false;
    const shell = node("div", undefined, { class: "dialog-shell" });
    const head = node("div", undefined, { class: "dialog-head" });
    const titleId = "editor-title";
    head.append(node("h1", titleText, { id: titleId, class: "dialog-title" }));
    const closeBtn = this.button("×", () => { if (!this.busy) this.closeEditor(); }, "dialog-close");
    closeBtn.setAttribute("aria-label", this.text.close);
    head.append(closeBtn);
    const dialogNotice = node("p", "", { id: "editor-notice", role: "status", "aria-live": "polite" });
    shell.append(head, dialogNotice);
    const focusTarget = buildContent(shell);
    editor.append(shell);
    editor.setAttribute("aria-labelledby", titleId);
    if (typeof editor.showModal === "function" && !editor.open) editor.showModal();
    focusTarget?.focus?.();
  }
  async closeEditor(immediate = false) {
    await this.closePicker(true);
    const editor = this.$("editor");
    if (!editor) return;
    if (typeof editor.close === "function" && editor.open) {
      if (!immediate && !supportsTopLayerExit()) {
        editor.setAttribute("data-closing", "");
        const animations = editor.getAnimations?.({ subtree: true }) || [];
        if (animations.length) {
          await Promise.race([
            Promise.allSettled(animations.map(a => a.finished)),
            new Promise(resolve => setTimeout(resolve, 400)),
          ]);
        }
        if (!editor.hasAttribute?.("data-closing")) return;
        editor.removeAttribute?.("data-closing");
      }
      editor.close();
    }
    editor.replaceChildren();
    editor.hidden = true;
  }
  async closePicker(immediate = false) {
    const picker = this.$("picker");
    if (!picker) return;
    if (typeof picker.close === "function" && picker.open) {
      if (!immediate && !supportsTopLayerExit()) {
        picker.setAttribute("data-closing", "");
        const animations = picker.getAnimations?.({ subtree: true }) || [];
        if (animations.length) {
          await Promise.race([
            Promise.allSettled(animations.map(a => a.finished)),
            new Promise(resolve => setTimeout(resolve, 300)),
          ]);
        }
        if (!picker.hasAttribute?.("data-closing")) return;
        picker.removeAttribute?.("data-closing");
      }
      picker.close();
    }
    picker.replaceChildren();
    picker.hidden = true;
  }
  buildWheelColumn(items, initialValue, onSelect, { format = String, isPeriod = false, label = "", pageStep = 1 } = {}) {
    const ROW_H = 34;
    const CENTER = 68;
    const len = items.length;
    const startIdx = Math.max(0, items.indexOf(initialValue));
    let virtualIdx = isPeriod ? startIdx : 2 * len + startIdx;
    let dragY = 0;
    let pointerDown = false;
    let startY = 0;
    let wheelAcc = 0;
    let lastWheel = 0;
    let digitBuf = "";
    let digitAt = 0;

    const col = node("div", undefined, {
      class: "wheel-col",
      tabindex: "0",
      role: "spinbutton",
      "aria-label": label,
      "aria-valuemin": String(isPeriod ? 0 : items[0]),
      "aria-valuemax": String(isPeriod ? len - 1 : items[len - 1]),
    });
    col.append(
      node("div", undefined, { class: "wheel-fade-top", "aria-hidden": "true" }),
      node("div", undefined, { class: "wheel-fade-bot", "aria-hidden": "true" }),
      node("div", undefined, { class: "wheel-pill", "aria-hidden": "true" }),
    );
    const track = node("div", undefined, { class: "wheel-track", "aria-hidden": "true" });
    const rows = [];
    const reps = isPeriod ? 1 : 5;
    for (let r = 0; r < reps; r++) {
      items.forEach((val, idx) => {
        const vIndex = r * len + idx;
        const itemEl = node("div", format(val), { class: "wheel-item" });
        rows.push({ el: itemEl, vIndex });
        track.append(itemEl);
      });
    }
    col.append(track);

    const syncAria = () => {
      const idx = ((virtualIdx % len) + len) % len;
      const val = items[idx];
      col.setAttribute("aria-valuenow", String(isPeriod ? idx : val));
      col.setAttribute("aria-valuetext", format(val));
    };
    const paint = (instant = false) => {
      if (track.style) track.style.transform = `translateY(${CENTER - virtualIdx * ROW_H + dragY}px)`;
      if (instant) track.setAttribute("data-instant", "true");
      else track.removeAttribute?.("data-instant");
      for (const row of rows) {
        const dist = Math.min(3, Math.abs(row.vIndex - virtualIdx));
        row.el.setAttribute("data-dist", String(dist));
      }
      syncAria();
    };
    const commitIdx = next => {
      virtualIdx = isPeriod ? Math.max(0, Math.min(len - 1, next)) : next;
      dragY = 0;
      paint(false);
      onSelect(items[((virtualIdx % len) + len) % len]);
    };
    const selectValue = val => {
      const targetIdx = items.indexOf(val);
      if (targetIdx === -1) return false;
      const curIdx = ((virtualIdx % len) + len) % len;
      if (curIdx === targetIdx) { syncAria(); return true; }
      let diff = targetIdx - curIdx;
      if (!isPeriod) {
        if (diff > len / 2) diff -= len;
        if (diff < -len / 2) diff += len;
      }
      commitIdx(virtualIdx + diff);
      return true;
    };
    const syncExternal = val => {
      const targetIdx = items.indexOf(val);
      if (targetIdx === -1) return;
      const curIdx = ((virtualIdx % len) + len) % len;
      if (curIdx === targetIdx) { syncAria(); return; }
      if (isPeriod) virtualIdx = targetIdx;
      else {
        let diff = targetIdx - curIdx;
        if (diff > len / 2) diff -= len;
        if (diff < -len / 2) diff += len;
        virtualIdx += diff;
      }
      paint(false);
    };

    track.addEventListener?.("transitionend", () => {
      if (isPeriod || len <= 1) return;
      if (virtualIdx < len || virtualIdx >= 4 * len) {
        virtualIdx = 2 * len + (((virtualIdx % len) + len) % len);
        paint(true);
      }
    });
    col.addEventListener?.("keydown", e => {
      if (e.key === "ArrowUp") { e.preventDefault(); commitIdx(virtualIdx - 1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); commitIdx(virtualIdx + 1); }
      else if (e.key === "PageUp") { e.preventDefault(); commitIdx(virtualIdx - pageStep); }
      else if (e.key === "PageDown") { e.preventDefault(); commitIdx(virtualIdx + pageStep); }
      else if (e.key === "Home") { e.preventDefault(); selectValue(items[0]); }
      else if (e.key === "End") { e.preventDefault(); selectValue(items[len - 1]); }
      else if (isPeriod && /^[aApP]$/.test(e.key)) {
        e.preventDefault();
        selectValue(e.key.toLowerCase() === "a" ? "am" : "pm");
      } else if (!isPeriod && /^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const nowMs = Date.now();
        digitBuf = (nowMs - digitAt < 750 ? digitBuf : "") + e.key;
        digitAt = nowMs;
        const two = Number(digitBuf.slice(-2));
        const one = Number(e.key);
        if (digitBuf.length >= 2 && items.includes(two)) {
          selectValue(two);
        } else if (items.includes(one)) {
          selectValue(one);
          digitBuf = e.key;
        } else {
          digitBuf = "";
        }
      }
    });
    col.addEventListener?.("pointerdown", e => {
      if (e.button !== 0) return;
      pointerDown = true; startY = e.clientY; dragY = 0;
      try { col.setPointerCapture?.(e.pointerId); } catch {}
      paint(true);
    });
    col.addEventListener?.("pointermove", e => {
      if (!pointerDown) return;
      dragY = e.clientY - startY;
      paint(true);
    });
    const endPointer = e => {
      if (!pointerDown) return;
      pointerDown = false;
      try { col.releasePointerCapture?.(e.pointerId); } catch {}
      const delta = e.clientY - startY;
      if (Math.abs(delta) < 6) {
        const rect = col.getBoundingClientRect?.();
        if (rect) {
          const clickedRow = Math.floor((e.clientY - rect.top) / ROW_H);
          const diff = clickedRow - 2;
          if (diff !== 0) { commitIdx(virtualIdx + diff); return; }
        }
        dragY = 0; paint(false);
      } else {
        commitIdx(virtualIdx - Math.round(delta / ROW_H));
      }
    };
    col.addEventListener?.("pointerup", endPointer);
    col.addEventListener?.("pointercancel", endPointer);
    col.addEventListener?.("wheel", e => {
      e.preventDefault(); e.stopPropagation();
      const nowMs = Date.now();
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) >= 22 || nowMs - lastWheel > 70) {
        commitIdx(virtualIdx + (wheelAcc > 0 ? 1 : -1));
        wheelAcc = 0; lastWheel = nowMs;
      }
    }, { passive: false });

    paint(true);
    return { el: col, sync: syncExternal };
  }
  openSchedulePicker({ mode, subtitle, value, initialStep = "date", onApply }) {
    const picker = this.$("picker");
    if (!picker) return;
    const t = this.text;
    const lang = this._hass?.language || "es";
    const locale = lang.startsWith("es") ? "es-419" : "en-US";
    const now = new Date();
    const haZone = this._hass?.config?.time_zone;
    const nowHa = haZone ? parseLocalDateTime(localDate(now.toISOString(), haZone)) : null;
    const todayYear = nowHa?.year ?? now.getFullYear();
    const todayMonth = nowHa?.month ?? now.getMonth();
    const todayDay = nowHa?.day ?? now.getDate();
    const isDateTime = mode === "datetime";

    const parsedDT = isDateTime ? parseLocalDateTime(value) : null;
    const parsedT = !isDateTime ? parseTimeValue(value) : null;
    let viewYear = parsedDT?.year ?? todayYear;
    let viewMonth = parsedDT?.month ?? todayMonth;
    let selYear = parsedDT?.year ?? todayYear;
    let selMonth = parsedDT?.month ?? todayMonth;
    let selDay = parsedDT?.day ?? todayDay;
    const initH = to12Hour(parsedDT?.hour24 ?? parsedT?.hour24 ?? 9);
    let selHour12 = initH.hour12;
    let selMinute = parsedDT?.minute ?? parsedT?.minute ?? 0;
    let selPeriod = initH.period;
    let timeExpanded = !isDateTime || initialStep === "time";

    picker.removeAttribute?.("data-closing");
    picker.replaceChildren();
    picker.hidden = false;

    const shell = node("div", undefined, { class: "pk-shell" });

    // Header
    const head = node("div", undefined, { class: "pk-head" });
    const titleWrap = node("div", undefined, { class: "pk-title-wrap" });
    const badge = node("span", undefined, { class: "pk-icon-badge" });
    const headIcon = isDateTime ? CALENDAR_SVG() : CLOCK_SVG();
    if (headIcon) badge.append(headIcon);
    const titleCol = node("div");
    titleCol.append(
      node("h1", isDateTime ? t.pickerDateTimeTitle : t.pickerTimeTitle, { id: "picker-title", class: "pk-title" }),
      node("p", subtitle, { class: "pk-sub" }),
    );
    titleWrap.append(badge, titleCol);
    const closeBtn = this.button("×", () => this.closePicker(), "dialog-close");
    closeBtn.setAttribute("aria-label", t.close);
    head.append(titleWrap, closeBtn);
    shell.append(head);

    // 1. Calendar card (datetime mode only)
    let drawCalendar = () => {};
    if (isDateTime) {
      const calCard = node("div", undefined, { class: "pk-card" });
      const monthBar = node("div", undefined, { class: "pk-month-bar" });
      const prevBtn = this.button("‹", () => {
        if (viewMonth === 0) { viewMonth = 11; viewYear--; } else viewMonth--;
        drawCalendar();
      }, "pk-nav-btn");
      prevBtn.setAttribute("aria-label", t.pickerPrevMonth);
      const monthTitle = node("h2", "", { class: "pk-month-label" });
      const nextBtn = this.button("›", () => {
        if (viewMonth === 11) { viewMonth = 0; viewYear++; } else viewMonth++;
        drawCalendar();
      }, "pk-nav-btn");
      nextBtn.setAttribute("aria-label", t.pickerNextMonth);
      monthBar.append(prevBtn, monthTitle, nextBtn);

      const wkRow = node("div", undefined, { class: "pk-weekdays" });
      for (const d of (lang.startsWith("es") ? PICKER_DAYS_ES : PICKER_DAYS_EN)) wkRow.append(node("div", d));
      const daysGrid = node("div", undefined, { class: "pk-days" });

      let swipeStart = null;
      daysGrid.addEventListener?.("pointerdown", e => { swipeStart = { x: e.clientX, y: e.clientY }; });
      daysGrid.addEventListener?.("pointerup", e => {
        if (!swipeStart) return;
        const dx = e.clientX - swipeStart.x;
        const dy = e.clientY - swipeStart.y;
        swipeStart = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) nextBtn.onclick(); else prevBtn.onclick();
        }
      });

      drawCalendar = () => {
        const mText = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(viewYear, viewMonth, 1));
        monthTitle.textContent = mText.charAt(0).toUpperCase() + mText.slice(1);
        daysGrid.replaceChildren();
        const firstDow = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
        const total = new Date(viewYear, viewMonth + 1, 0).getDate();
        for (let i = 0; i < firstDow; i++) daysGrid.append(node("div"));
        for (let d = 1; d <= total; d++) {
          const isSel = selYear === viewYear && selMonth === viewMonth && selDay === d;
          const isToday = todayYear === viewYear && todayMonth === viewMonth && todayDay === d;
          const btn = this.button(String(d), () => {
            selYear = viewYear; selMonth = viewMonth; selDay = d;
            drawCalendar(); updateLivePreview();
          }, "pk-day");
          btn.setAttribute("data-selected", String(isSel));
          if (isToday) btn.setAttribute("data-today", "true");
          daysGrid.append(btn);
        }
      };
      calCard.append(monthBar, wkRow, daysGrid);
      shell.append(calCard);
      drawCalendar();
    }

    // 2. Time section (Collapsed bar + Suggested pills <-> Expanded Wheel Spinner)
    const timeWrap = node("div");
    const timeHead = node("div", undefined, { class: "pk-time-head" });
    const timeLabel = node("span", undefined, { class: "pk-time-label" });
    const clkIcon = CLOCK_SVG();
    if (clkIcon) timeLabel.append(clkIcon);
    timeLabel.append(node("span", t.pickerTimeLabel));
    const activeTimePill = this.button("", () => { timeExpanded = false; syncTimeView(); }, "pk-time-pill");
    const activeTimeVal = node("span");
    const upChev = CHEVRON_UP_SVG();
    activeTimePill.append(activeTimeVal);
    if (upChev) activeTimePill.append(upChev);
    timeHead.append(timeLabel, activeTimePill);

    const collapsedBox = node("div");
    const collapsedBtn = this.button("", () => { timeExpanded = true; syncTimeView(); }, "pk-time-collapsed-btn");
    const collapsedVal = node("span");
    const downChev = CHEVRON_DOWN_SVG();
    collapsedBtn.append(collapsedVal);
    if (downChev) collapsedBtn.append(downChev);
    collapsedBox.append(collapsedBtn);

    const presetWrap = node("div");
    presetWrap.append(node("p", t.pickerSuggested, { class: "pk-suggested-label" }));
    const presetGrid = node("div", undefined, { class: "pk-suggested-grid" });
    const presetButtons = SUGGESTED_TIMES.map(p => {
      const btn = this.button(formatTime12(p.hour, p.minute, p.period, lang), () => {
        selHour12 = p.hour; selMinute = p.minute; selPeriod = p.period;
        hourWheel.sync(selHour12); minWheel.sync(selMinute); periodWheel.sync(selPeriod);
        updateLivePreview();
      }, "pk-preset");
      presetGrid.append(btn);
      return [p, btn];
    });
    presetWrap.append(presetGrid);

    const wheelCard = node("div", undefined, { class: "pk-card" });
    const wheelsRow = node("div", undefined, { class: "pk-wheels" });
    const hourWheel = this.buildWheelColumn(HOURS_12, selHour12, v => { selHour12 = v; updateLivePreview(); }, {
      label: t.pickerHour, pageStep: 3,
    });
    const minWheel = this.buildWheelColumn(MINUTES_60, selMinute, v => { selMinute = v; updateLivePreview(); }, {
      format: m => String(m).padStart(2, "0"),
      label: t.pickerMinute, pageStep: 5,
    });
    const periodWheel = this.buildWheelColumn(PERIODS, selPeriod, v => { selPeriod = v; updateLivePreview(); }, {
      format: p => lang.startsWith("es") ? (p === "am" ? "a. m." : "p. m.") : p.toUpperCase(),
      isPeriod: true, label: t.pickerPeriod, pageStep: 1,
    });
    wheelsRow.append(hourWheel.el, minWheel.el, periodWheel.el);
    wheelCard.append(wheelsRow);

    if (isDateTime) {
      collapsedBox.append(presetWrap);
      timeWrap.append(timeHead, collapsedBox, wheelCard);
    } else {
      timeWrap.append(wheelCard, presetWrap);
    }
    shell.append(timeWrap);

    // 3. Footer with live preview + Apply
    const foot = node("div", undefined, { class: "pk-foot" });
    const prevWrap = node("div", undefined, { class: "pk-preview" });
    const prevIconBox = node("span", undefined, { class: "pk-preview-icon" });
    const footIcon = isDateTime ? CALENDAR_SVG() : CLOCK_SVG();
    if (footIcon) prevIconBox.append(footIcon);
    const prevMeta = node("div", undefined, { class: "pk-preview-meta" });
    prevMeta.append(node("p", t.pickerSelected, { class: "pk-preview-kicker" }));
    const prevVal = node("p", "", { class: "pk-preview-val" });
    prevMeta.append(prevVal);
    prevWrap.append(prevIconBox, prevMeta);

    const applyBtn = this.button(`✓ ${t.pickerApply}`, () => {
      const h24 = to24Hour(selHour12, selPeriod);
      const nextVal = isDateTime
        ? formatLocalDateTimeValue(selYear, selMonth, selDay, h24, selMinute)
        : formatTime24Value(h24, selMinute);
      onApply(nextVal);
      this.closePicker();
    }, "primary pk-apply");
    foot.append(prevWrap, applyBtn);
    shell.append(foot);

    const syncTimeView = () => {
      if (!isDateTime) return;
      collapsedBox.hidden = timeExpanded;
      wheelCard.hidden = !timeExpanded;
      activeTimePill.hidden = !timeExpanded;
    };
    const updateLivePreview = () => {
      const timeStr = formatTime12(selHour12, selMinute, selPeriod, lang);
      collapsedVal.textContent = timeStr;
      activeTimeVal.textContent = timeStr;
      prevVal.textContent = isDateTime
        ? `${formatTriggerDate({ year: selYear, month: selMonth, day: selDay }, lang)} · ${timeStr}`
        : timeStr;
      for (const [p, btn] of presetButtons) {
        btn.setAttribute("data-active", String(selHour12 === p.hour && selMinute === p.minute && selPeriod === p.period));
      }
    };
    syncTimeView();
    updateLivePreview();

    picker.append(shell);
    picker.setAttribute("aria-labelledby", "picker-title");
    if (typeof picker.showModal === "function" && !picker.open) picker.showModal();
  }
  buildDateTimeControl(container, key, label, initialValue, { mode = "datetime" } = {}) {
    const t = this.text;
    const lang = this._hass?.language || "es";
    const row = node("div", undefined, { class: "field-group" });
    row.append(node("label", label, { id: `label-${key}` }));

    const input = node("input", undefined, {
      id: `field-${key}`, name: key, type: "hidden", "aria-invalid": "false",
    });
    input.value = initialValue || "";

    const trigger = node("div", undefined, { class: "dt-trigger", "aria-labelledby": `label-${key}` });
    const errorEl = node("p", "", { id: `error-${key}`, class: "field-error" });
    errorEl.hidden = true;
    input._errorEl = errorEl;
    input._visualTarget = trigger;

    if (mode === "datetime") {
      const dateBtn = node("button", undefined, { type: "button", class: "dt-part" });
      const cal = CALENDAR_SVG();
      if (cal) dateBtn.append(cal);
      const dateSpan = node("span", "", { class: "dt-val" });
      dateBtn.append(dateSpan);

      const timeBtn = node("button", undefined, { type: "button", class: "dt-part time-part" });
      const clk = CLOCK_SVG();
      if (clk) timeBtn.append(clk);
      const timeSpan = node("span", "", { class: "dt-val" });
      timeBtn.append(timeSpan);

      const syncTrigger = () => {
        const parsed = parseLocalDateTime(input.value);
        if (parsed) {
          const { hour12, period } = to12Hour(parsed.hour24);
          dateSpan.textContent = formatTriggerDate(parsed, lang);
          dateSpan.setAttribute("data-empty", "false");
          timeSpan.textContent = formatTime12(hour12, parsed.minute, period, lang);
          timeSpan.setAttribute("data-empty", "false");
        } else {
          dateSpan.textContent = t.pickerDatePlaceholder;
          dateSpan.setAttribute("data-empty", "true");
          timeSpan.textContent = "--:--";
          timeSpan.setAttribute("data-empty", "true");
        }
      };
      const open = step => this.openSchedulePicker({
        mode: "datetime", subtitle: label, value: input.value, initialStep: step,
        onApply: val => { input.value = val; syncTrigger(); input.onchange?.(); },
      });
      dateBtn.onclick = () => { if (!this.busy) open("date"); };
      timeBtn.onclick = () => { if (!this.busy) open("time"); };
      trigger.append(dateBtn, timeBtn);
      input._syncTrigger = syncTrigger;
      input._focusTarget = dateBtn;
      syncTrigger();
    } else {
      const timeBtn = node("button", undefined, { type: "button", class: "dt-part full-time" });
      const left = node("span", undefined, { class: "dt-part-left" });
      const clk = CLOCK_SVG();
      if (clk) left.append(clk);
      const timeSpan = node("span", "", { class: "dt-val" });
      left.append(timeSpan);
      timeBtn.append(left);
      const triggerChev = CHEVRON_DOWN_SVG();
      if (triggerChev) timeBtn.append(triggerChev);

      const syncTrigger = () => {
        const parsed = parseTimeValue(input.value);
        if (parsed) {
          const { hour12, period } = to12Hour(parsed.hour24);
          timeSpan.textContent = formatTime12(hour12, parsed.minute, period, lang);
          timeSpan.setAttribute("data-empty", "false");
        } else {
          timeSpan.textContent = t.pickerTimePlaceholder;
          timeSpan.setAttribute("data-empty", "true");
        }
      };
      timeBtn.onclick = () => {
        if (this.busy) return;
        this.openSchedulePicker({
          mode: "time", subtitle: label, value: input.value, initialStep: "time",
          onApply: val => { input.value = val; syncTrigger(); input.onchange?.(); },
        });
      };
      trigger.append(timeBtn);
      input._syncTrigger = syncTrigger;
      input._focusTarget = timeBtn;
      syncTrigger();
    }

    row.append(input, trigger, errorEl);
    container.append(row);
    return input;
  }
  showDetails(item) {
    const t = this.text;
    const opLabel = t[`op_${item.operation}`] || t[item.operation] || item.operation;
    const personState = this._hass.states[item.person_entity_id];
    const isOwnAccess = Boolean(personState?.attributes?.user_id && personState.attributes.user_id === this._hass?.user?.id);
    const passkeys = Array.isArray(item.passkeys) ? item.passkeys : [];
    const passkeysEnabled = Boolean(this.info?.settings?.passkey_enabled);
    this.openDialog(`${item.name} · ${t.details}`, shell => {
      const body = node("div", undefined, { class: "dialog-body" });
      const dl = node("dl", undefined, { class: "kv-list" });
      const rows = [
        [t.detailId, item.access_id, true],
        [t.detailOp, opLabel, false],
        [t.detailPerson, item.person_entity_id || t.none, false],
        [t.detailNotify, item.notification_status || "-", false],
        [t.detailSchedule, item.schedule || scheduleSummary(item, this._hass.config.time_zone, this._hass.language, t) || "-", Boolean(item.schedule)],
      ];
      if (item.recurrence) rows.push([t.detailRecurrence, item.recurrence, true]);
      if (item.operation_info) rows.push([t.detailInfo, JSON.stringify(item.operation_info), true]);
      for (const [k, v, isMono] of rows) {
        dl.append(node("dt", k), node("dd", String(v), isMono ? { class: "mono" } : {}));
      }
      if ((item.person_entity_id && passkeysEnabled) || passkeys.length) {
        dl.append(node("dt", t.detailPasskeys));
        const dd = node("dd");
        if (passkeys.length) {
          const list = node("div", undefined, { class: "detail-keys" });
          for (const pk of passkeys) {
            const row = node("div", undefined, { class: "detail-key-item" });
            const keyIcon = KEY_SVG();
            if (keyIcon) row.append(keyIcon);
            row.append(node("span", pk.name));
            const typeText = t[`dev_${pk.device_type}`] || t.dev_passkey;
            row.append(node("span", `· ${typeText}`, { class: "detail-key-type" }));
            list.append(row);
          }
          dd.append(list);
        } else {
          dd.textContent = t.noneRegistered;
        }
        dl.append(dd);
      }
      body.append(dl);
      const foot = node("div", undefined, { class: "dialog-foot" });
      if (isOwnAccess && passkeysEnabled && this.onOpenPasskeys) {
        foot.append(this.button(passkeys.length ? t.myPasskeys : t.addPasskey, () => {
          this.closeEditor();
          this.onOpenPasskeys({ openAdd: passkeys.length === 0 });
        }));
      }
      const ok = this.button(t.close, () => this.closeEditor(), "primary");
      ok.setAttribute("autofocus", "");
      foot.append(ok);
      shell.append(body, foot);
      return ok;
    });
  }
  edit(action, item = {}) {
    if (this.busy) return;
    const t = this.text;
    const isDestructive = action === "delete_access" || action === "cancel_pending_access";
    const details = ["create_access", "update_access", "reconcile_access"].includes(action);
    const dialogTitle = action === "bind_person" && item.person_entity_id ? t.changePerson : (t[action] || t.create);
    this.openDialog(dialogTitle, shell => {
      const form = node("form", undefined, { class: "dialog-form" });
      form.setAttribute("novalidate", "");
      const body = node("div", undefined, { class: "dialog-body" });
      const fields = {};
      const existing = item.form || {};
      let daysBox;
      let daysError;
      let selectedPerson = null;
      let prefillPhone = null;

      if (details) {
        const columns = node("div", undefined, { class: "modal-columns" });
        const leftCol = node("div", undefined, { class: "modal-col" });
        const rightCol = node("div", undefined, { class: "modal-col" });

        if (action !== "create_access") {
          leftCol.append(node("p", t[action === "update_access" ? "replaceHelp" : "reconcileHelp"], { class: "hint" }));
        }
        if (action === "create_access" && this.info.people?.length) {
          const nameGroup = node("div", undefined, { class: "field-group" });
          nameGroup.append(node("label", t.nameOrPerson, { for: "field-name" }));
          const combo = node("div", undefined, { class: "combo-wrap" });
          const nameInput = node("input", undefined, {
            id: "field-name", name: "name", type: "text", autocomplete: "off",
            placeholder: t.namePlaceholder, "aria-invalid": "false",
          });
          nameInput.required = true;
          nameInput.value = existing.name || "";
          const nameError = node("p", "", { id: "error-name", class: "field-error" });
          nameError.hidden = true;
          nameInput._errorEl = nameError;
          fields.name = nameInput;

          let blurTimer = null;
          const hideList = () => {
            if (blurTimer) { clearTimeout(blurTimer); blurTimer = null; }
            listBox.hidden = true;
          };
          const toggleBtn = this.button("▾", () => {
            if (blurTimer) { clearTimeout(blurTimer); blurTimer = null; }
            if (listBox.hidden) {
              renderSuggestions(nameInput.value, true);
              nameInput.focus?.();
            } else {
              listBox.hidden = true;
            }
          }, "combo-btn");
          toggleBtn.onmousedown = e => e.preventDefault();
          toggleBtn.setAttribute("aria-label", t.choosePerson);
          toggleBtn.setAttribute("title", t.choosePerson);

          const listBox = node("div", undefined, { class: "combo-list", role: "listbox" });
          listBox.hidden = true;

          const linkedBadge = node("div", undefined, { class: "linked-badge" });
          linkedBadge.hidden = true;
          const linkedLabel = node("span");
          const unlinkBtn = this.button(t.unlinkInline, () => clearPersonLink());
          linkedBadge.append(linkedLabel, unlinkBtn);

          const phoneWrap = node("div");
          phoneWrap.hidden = true;
          prefillPhone = this.field(phoneWrap, "prefill_phone", t.phone, {
            options: [{ value: "", label: t.noPhone }],
            value: "",
          });

          const clearPersonLink = () => {
            selectedPerson = null;
            linkedBadge.hidden = true;
            prefillPhone.value = "";
            phoneWrap.hidden = true;
          };

          const selectPerson = personOption => {
            const state = this._hass.states[personOption.value];
            const friendly = (state?.attributes?.friendly_name || personOption.label.replace(/\s*\([^)]+\)$/, "")).trim();
            nameInput.value = friendly;
            selectedPerson = { entity_id: personOption.value, name: friendly };
            linkedLabel.textContent = `${t.linkedTo} · ${personOption.value}`;
            linkedBadge.hidden = false;
            listBox.hidden = true;
            const hasControl = [...friendly].some(c => c.charCodeAt(0) < 32);
            if (!friendly || friendly.length > 80 || hasControl) setFieldError(nameInput, nameError, t.errName, { shake: true });
            else setFieldError(nameInput, nameError, "");
            const uid = state?.attributes?.user_id;
            const matching = this.info.phones.filter(p => p.user_id === uid);
            prefillPhone.replaceChildren(new Option(t.noPhone, ""), ...matching.map(p => new Option(p.label, p.value)));
            phoneWrap.hidden = !matching.length;
          };

          const renderSuggestions = (query = "", showAll = false) => {
            const q = showAll ? "" : query.trim().toLocaleLowerCase();
            const matches = this.info.people.filter(p => {
              const state = this._hass.states[p.value];
              const friendly = state?.attributes?.friendly_name || "";
              return !q || `${friendly} ${p.label} ${p.value}`.toLocaleLowerCase().includes(q);
            });
            listBox.replaceChildren();
            if (!matches.length) { listBox.hidden = true; return; }
            for (const p of matches) {
              const state = this._hass.states[p.value];
              const friendly = state?.attributes?.friendly_name || p.label;
              const opt = node("button", undefined, { type: "button", class: "combo-item", role: "option", "data-person": p.value });
              opt.append(buildAvatar(friendly, state, "managed"));
              const metaCol = node("span", undefined, { class: "combo-item-meta" });
              metaCol.append(node("span", friendly), node("span", p.value, { class: "combo-item-sub" }));
              opt.append(metaCol);
              opt.onmousedown = e => e.preventDefault();
              opt.onclick = () => selectPerson(p);
              listBox.append(opt);
            }
            listBox.hidden = false;
          };

          nameInput.oninput = () => {
            if (selectedPerson && nameInput.value.trim() !== selectedPerson.name) clearPersonLink();
            if (nameInput.value.trim()) setFieldError(nameInput, nameError, "");
            if (nameInput.value.trim()) renderSuggestions(nameInput.value, false);
            else hideList();
          };
          combo.addEventListener?.("keydown", e => {
            if (e.key === "ArrowDown" && listBox.hidden) {
              e.preventDefault();
              renderSuggestions(nameInput.value, !nameInput.value.trim());
            } else if (e.key === "Escape" && !listBox.hidden) {
              e.preventDefault();
              e.stopPropagation();
              hideList();
            }
          });
          nameInput.addEventListener?.("blur", () => {
            if (blurTimer) clearTimeout(blurTimer);
            blurTimer = setTimeout(() => { blurTimer = null; listBox.hidden = true; }, 160);
          });
          combo.append(nameInput, toggleBtn, listBox);
          nameGroup.append(combo, linkedBadge, nameError);
          leftCol.append(nameGroup, phoneWrap);
        } else {
          fields.name = this.field(leftCol, "name", t.name, { value: existing.name || "", required: true });
          fields.name.oninput = () => {
            if (fields.name.value.trim()) setFieldError(fields.name, fields.name._errorEl, "");
          };
        }

        fields.access_type = this.buildTypeSegmented(leftCol, existing.access_type || "temporary");

        const temporary = node("div", undefined, { class: "section-box" });
        const tempStack = node("div", undefined, { class: "stack-fields" });
        const zone = this._hass.config.time_zone;
        for (const key of ["starts_at", "ends_at"]) {
          fields[key] = this.buildDateTimeControl(tempStack, key, t[key], localDate(existing[key], zone), { mode: "datetime" });
          fields[key].onchange = () => {
            setFieldError(fields.starts_at, fields.starts_at._errorEl, "");
            setFieldError(fields.ends_at, fields.ends_at._errorEl, "");
          };
        }
        temporary.append(tempStack);

        const recurring = node("div", undefined, { class: "section-box" });
        daysBox = node("div", undefined, { class: "days-row" });
        daysError = node("p", "", { id: "error-weekdays", class: "field-error" });
        daysError.hidden = true;
        const weekdays = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
        fields.weekdays = weekdays.map((v, index) => {
          const dayLabel = new Intl.DateTimeFormat(this._hass.language, { weekday: "short", timeZone: "UTC" })
            .format(new Date(Date.UTC(2026, 0, 5 + index)));
          const pill = node("label", undefined, { class: "day-pill" });
          const input = node("input", undefined, { type: "checkbox", name: v });
          input.checked = (existing.weekdays || []).includes(v);
          input.value = v;
          input.onchange = () => {
            if (fields.weekdays.some(d => d.checked)) setFieldError(daysBox, daysError, "");
          };
          pill.append(input, node("span", dayLabel));
          daysBox.append(pill);
          return input;
        });
        recurring.append(daysBox, daysError);

        const timePair = node("div", undefined, { class: "pair" });
        for (const key of ["start_time", "end_time"]) {
          fields[key] = this.buildDateTimeControl(timePair, key, t[key], existing[key] || "", { mode: "time" });
          fields[key].onchange = () => {
            setFieldError(fields.start_time, fields.start_time._errorEl, "");
            setFieldError(fields.end_time, fields.end_time._errorEl, "");
          };
        }
        recurring.append(timePair);

        const alwaysNote = node("div", undefined, { class: "always-note" });
        alwaysNote.append(node("span", "∞", { class: "always-note-icon", "aria-hidden": "true" }), node("span", t.alwaysNote));

        const changed = () => {
          fields.access_type._syncButtons?.();
          temporary.hidden = fields.access_type.value !== "temporary";
          recurring.hidden = fields.access_type.value !== "recurring";
          alwaysNote.hidden = fields.access_type.value !== "always";
          fields.starts_at.required = fields.ends_at.required = !temporary.hidden;
          fields.start_time.required = fields.end_time.required = !recurring.hidden;
        };
        fields.access_type.onchange = changed;
        changed();
        leftCol.append(temporary, recurring, alwaysNote);

        fields.pin = this.buildPinKeypad(rightCol, "pin", t.pin);
        columns.append(leftCol, rightCol);
        body.append(columns);
      } else if (action === "bind_person") {
        body.append(node("p", t.linkHelp, { class: "hint" }));
        fields.person_entity_id = this.field(body, "person_entity_id", t.person, {
          options: [{ value: "", label: t.none }, ...this.info.people],
          value: item.person_entity_id || "",
          required: true,
        });
        fields.notification_entry_id = this.field(body, "notification_entry_id", t.phone, {
          options: [{ value: "", label: t.keepPhone }],
          value: "",
        });
        const phones = () => {
          if (fields.person_entity_id.value) setFieldError(fields.person_entity_id, fields.person_entity_id._errorEl, "");
          const uid = this._hass.states[fields.person_entity_id.value]?.attributes?.user_id;
          fields.notification_entry_id.replaceChildren(
            new Option(t.keepPhone, ""),
            ...this.info.phones.filter(p => p.user_id === uid).map(p => new Option(p.label, p.value)),
          );
        };
        fields.person_entity_id.onchange = phones;
        phones();
        fields.clear_notification = this.toggle(body, "clear_notification", t.clearPhone);
      } else if (action === "cancel_pending_access") {
        body.append(node("p", t.cancelHelp, { class: "hint" }));
        fields.pin = this.buildPinKeypad(body, "pin", t.originalPin);
      } else {
        body.append(node("p", action === "delete_access" ? t.deleteHelp : t.confirm, { class: "hint" }));
      }

      const validateForm = () => {
        let firstInvalid = null;
        const fail = (target, errorEl, msg, focusEl = target) => {
          setFieldError(target, errorEl, msg, { shake: true });
          if (!firstInvalid) firstInvalid = focusEl;
        };

        if (fields.name) {
          const trimmed = fields.name.value.trim();
          const hasControl = [...fields.name.value].some(c => c.charCodeAt(0) < 32);
          if (!trimmed || trimmed.length > 80 || hasControl) fail(fields.name, fields.name._errorEl, t.errName);
          else setFieldError(fields.name, fields.name._errorEl, "");
        }
        if (fields.pin) {
          const validPin = /^[0-9]{4,8}$/.test(fields.pin.value);
          if (!validPin) fail(fields.pin, fields.pin._errorEl, t.errPin, fields.pin);
          else setFieldError(fields.pin, fields.pin._errorEl, "");
        }
        if (details && fields.access_type.value === "temporary") {
          const sVal = fields.starts_at.value;
          const eVal = fields.ends_at.value;
          if (!sVal) fail(fields.starts_at, fields.starts_at._errorEl, t.errDateRequired, fields.starts_at._focusTarget || fields.starts_at);
          else setFieldError(fields.starts_at, fields.starts_at._errorEl, "");
          if (!eVal) {
            fail(fields.ends_at, fields.ends_at._errorEl, t.errDateRequired, fields.ends_at._focusTarget || fields.ends_at);
          } else {
            const norm = v => String(v || "").trim().slice(0, 16);
            const sNorm = norm(sVal);
            const eNorm = norm(eVal);
            let nowHa = "";
            try {
              const haZone = this._hass?.config?.time_zone;
              if (haZone) nowHa = norm(localDate(new Date().toISOString(), haZone));
            } catch { nowHa = ""; }
            if (sNorm && eNorm <= sNorm) {
              fail(fields.ends_at, fields.ends_at._errorEl, t.errDateOrder, fields.ends_at._focusTarget || fields.ends_at);
            } else if (nowHa && eNorm <= nowHa) {
              fail(fields.ends_at, fields.ends_at._errorEl, t.errDatePast, fields.ends_at._focusTarget || fields.ends_at);
            } else {
              setFieldError(fields.ends_at, fields.ends_at._errorEl, "");
            }
          }
        }
        if (details && fields.access_type.value === "recurring") {
          if (!fields.weekdays.some(d => d.checked)) fail(daysBox, daysError, t.errDays, fields.weekdays[0]);
          else setFieldError(daysBox, daysError, "");
          const sTime = fields.start_time.value;
          const eTime = fields.end_time.value;
          if (!sTime) fail(fields.start_time, fields.start_time._errorEl, t.errTimeRequired, fields.start_time._focusTarget || fields.start_time);
          else setFieldError(fields.start_time, fields.start_time._errorEl, "");
          if (!eTime) fail(fields.end_time, fields.end_time._errorEl, t.errTimeRequired, fields.end_time._focusTarget || fields.end_time);
          else if (sTime && eTime <= sTime) fail(fields.end_time, fields.end_time._errorEl, t.errTimeOrder, fields.end_time._focusTarget || fields.end_time);
          else setFieldError(fields.end_time, fields.end_time._errorEl, "");
        }
        if (action === "bind_person") {
          if (!fields.person_entity_id.value) fail(fields.person_entity_id, fields.person_entity_id._errorEl, t.errPerson);
          else setFieldError(fields.person_entity_id, fields.person_entity_id._errorEl, "");
        }

        if (firstInvalid) {
          firstInvalid.focus?.();
          return false;
        }
        return true;
      };

      const foot = node("div", undefined, { class: "dialog-foot" });
      const cancelBtn = this.button(t.cancel, () => this.closeEditor(), "ghost");
      const submitBtn = node("button", isDestructive ? t[action] : t.save, {
        type: "submit", class: isDestructive ? "danger-solid" : "primary",
      });
      if (isDestructive && !fields.pin) cancelBtn.setAttribute("autofocus", "");
      foot.append(cancelBtn, submitBtn);
      form.append(body, foot);
      shell.append(form);

      form.onsubmit = event => {
        event.preventDefault();
        if (this.busy || !validateForm()) return;
        const data = item.access_id ? { access_id: item.access_id } : {};
        for (const key of ["name", "pin", "access_type", "person_entity_id"]) {
          if (fields[key]) data[key] = fields[key].value;
        }
        if (fields.pin) {
          fields.pin.value = ""; // Never retain the PIN across server waits or errors.
          fields.pin._syncDisplay?.();
        }
        if (data.access_type === "temporary") {
          for (const key of ["starts_at", "ends_at"]) data[key] = fields[key].value;
        }
        if (data.access_type === "recurring") {
          data.weekdays = fields.weekdays.filter(i => i.checked).map(i => i.value);
          data.start_time = fields.start_time.value;
          data.end_time = fields.end_time.value;
        }
        if (action === "bind_person") {
          if (fields.notification_entry_id.value) data.notification_entry_id = fields.notification_entry_id.value;
          data.clear_notification = fields.clear_notification.checked;
        }
        if (action === "end_visit") { delete data.access_id; data.person_entity_id = item.person_entity_id; }
        const postLink = action === "create_access" && selectedPerson && fields.name.value.trim() === selectedPerson.name
          ? { person_entity_id: selectedPerson.entity_id, ...(prefillPhone?.value ? { notification_entry_id: prefillPhone.value } : {}) }
          : null;
        this.commit(action, data, postLink);
      };
      return isDestructive && !fields.pin ? cancelBtn : (fields.name || fields.person_entity_id || fields.pin);
    }, { wide: details });
  }
  async commit(operation, data, postLink = null) {
    if (this.busy) return;
    this.busy = true;
    const generation = this.generation;
    for (const e of this.shadowRoot.querySelectorAll("button,input,select")) e.disabled = true;
    this.setNotice(this.text.loading);
    this.setDialogNotice(this.text.loading);
    try {
      const created = await this.api(operation, data);
      if (generation !== this.generation) return;
      let noticeText = this.text.completed;
      let noticeTone = "ok";
      if (postLink && created?.access_id) {
        try {
          await this.api("bind_person", { access_id: created.access_id, ...postLink });
        } catch (linkError) {
          noticeText = this.text.createdLinkWarn + this.error(linkError);
          noticeTone = "warn";
        }
      }
      if (generation !== this.generation) return;
      await this.closeEditor(true);
      await this.load();
      this.setNotice(noticeText, noticeTone);
    } catch (error) {
      if (generation === this.generation) {
        const msg = this.error(error);
        this.setNotice(msg, "danger");
        this.setDialogNotice(msg, "danger");
      }
    } finally {
      this.busy = false;
      if (generation === this.generation) {
        for (const e of this.shadowRoot.querySelectorAll("button,input,select")) e.disabled = false;
      }
    }
  }
  settings() {
    const t = this.text;
    const initial = this.info.settings;
    const pane = node("div", undefined, { class: "tab-pane" });
    const form = node("form", undefined, { class: "settings-stack" });
    form.setAttribute("novalidate", "");

    const passkeyCard = node("section", undefined, { class: "settings-card" });
    const enabled = this.toggle(passkeyCard, "passkey_enabled", t.enabled, t.passkeySectionHint, initial.passkey_enabled);
    const passkeyFields = node("div", undefined, { class: "field-group" });
    passkeyFields.style && (passkeyFields.style.gap = "14px");
    passkeyFields.append(node("div", undefined, { class: "settings-divider" }));
    const origin = this.field(passkeyFields, "passkey_origin", t.origin, { type: "url", value: initial.passkey_origin });
    origin.placeholder = "https://ha.example.com";
    origin.oninput = () => {
      if (isValidHttpsOrigin(origin.value)) setFieldError(origin, origin._errorEl, "");
    };
    passkeyFields.append(node("p", t.originHelp, { class: "hint" }));
    const target = this.field(passkeyFields, "bluetooth_entity_id", t.bluetooth, {
      options: [{ value: "", label: "-" }, ...this.info.bluetooth_locks],
      value: initial.bluetooth_entity_id,
    });
    target.onchange = () => {
      if (target.value) setFieldError(target, target._errorEl, "");
    };
    passkeyCard.append(passkeyFields);

    const navCard = node("section", undefined, { class: "settings-card" });
    const sidebar = this.toggle(navCard, "show_sidebar", t.sidebar, t.sidebarHelp, initial.show_sidebar);

    const actions = node("div", undefined, { class: "settings-actions" });
    const submit = node("button", t.save, { type: "submit", class: "primary" });
    submit.disabled = Boolean(this.busy);
    actions.append(submit);

    form.append(passkeyCard, navCard, actions);

    const syncVisibility = () => {
      passkeyFields.hidden = !enabled.checked;
      origin.required = target.required = enabled.checked;
      if (!enabled.checked) {
        setFieldError(origin, origin._errorEl, "");
        setFieldError(target, target._errorEl, "");
      }
    };
    enabled.onchange = syncVisibility;
    syncVisibility();

    form.onsubmit = async event => {
      event.preventDefault();
      if (this.busy) return;
      if (enabled.checked) {
        let firstInvalid = null;
        if (!isValidHttpsOrigin(origin.value)) {
          setFieldError(origin, origin._errorEl, t.errOrigin, { shake: true });
          firstInvalid = origin;
        } else {
          setFieldError(origin, origin._errorEl, "");
        }
        if (!target.value) {
          setFieldError(target, target._errorEl, t.errBluetooth, { shake: true });
          if (!firstInvalid) firstInvalid = target;
        } else {
          setFieldError(target, target._errorEl, "");
        }
        if (firstInvalid) { firstInvalid.focus?.(); return; }
      }
      const current = this.info.settings;
      if (current.passkey_origin && current.passkey_origin !== origin.value && !window.confirm(t.originChange)) return;
      const data = { show_sidebar: sidebar.checked };
      if (enabled.checked !== current.passkey_enabled) data.passkey_enabled = enabled.checked;
      if (origin.value !== current.passkey_origin) data.passkey_origin = origin.value;
      if (target.value && target.value !== current.bluetooth_entity_id) data.bluetooth_entity_id = target.value;
      this.busy = true;
      submit.disabled = true;
      const generation = this.generation;
      try {
        await this.api("settings", data);
        if (generation === this.generation) {
          this.info.settings = { ...current, ...data };
          this.setNotice(t.saved, "ok");
        }
      } catch (error) {
        if (generation === this.generation) this.setNotice(this.error(error), "danger");
      } finally {
        this.busy = false;
        submit.disabled = false;
      }
    };
    pane.append(form);
    this.$("body").append(pane);
  }
}
if (!customElements.get?.("yale-management-panel")) {
  customElements.define("yale-management-panel", YaleManagementPanel);
}
