/* WebAuthn serialization adapted from vlcak/home-assistant-protected-actions
 * 427a1af7c6671d5029a3b926b94c9d5ee2140ccb, Apache-2.0; modified for Yale.
 * See NOTICE and licenses/Apache-2.0.txt. No private keys or biometrics reach HA.
 */
import "./management-panel.js?v=0.6.4";

const words = {
  es: {
    title: "Yale Access", lock: "Cerradura", refresh: "Actualizar",
    accesses: "Accesos", passkeys: "Mi acceso", settings: "Ajustes",
    linkedAccess: "Acceso vinculado", myAccessTitle: "Mi acceso",
    accessLabel: "Acceso", typeLabel: "Tipo", scheduleLabel: "Horario", pinLabel: "Código PIN",
    managedBadge: "Administrado", externalBadge: "Solo lectura · Yale",
    scheduleAlways: "Sin restricción de horario",
    pinActiveHidden: "Activo · oculto por seguridad",
    pinInactiveHidden: "Desactivado · oculto por seguridad",
    pinYaleManaged: "Gestionado en Yale · oculto",
    type_always: "Permanente", type_temporary: "Temporal", type_recurring: "Semanal",
    dev_phone: "Teléfono", dev_tablet: "Tableta", dev_desktop: "Computadora",
    dev_security_key: "Llave de seguridad", dev_passkey: "Passkey",
    otherOrigin: "Otro origen",
    add: "Registrar", addToggle: "Añadir passkey", cancel: "Cancelar", unlock: "Verificar y desbloquear", revoke: "Revocar",
    addHint: "Registra este dispositivo para abrir la puerta con tu huella o rostro.",
    name: "Nombre del dispositivo", defaultName: "Mi teléfono", credentials: "Mis passkeys",
    empty: "Aún no tienes passkeys registradas.",
    noLocks: "Configura una cerradura Yale Access Manager para empezar.",
    errNameRequired: "Introduce un nombre para esta passkey.",
    statusReady: "Listo para abrir", statusBlocked: "Acceso no disponible", statusDisabled: "Passkeys desactivadas",
    statusWaiting: "Esperando verificación…",
    ready: "Verificación biométrica lista. Los permisos se validan al abrir.",
    browser: "Abre esta dirección en Chrome o un navegador compatible para usar passkeys.",
    open: "Abrir dirección segura", waiting: "Confirma con tu huella o rostro en el teléfono…",
    confirmRevoke: "¿Revocar esta passkey?", registered: "Passkey registrada.", revoked: "Passkey revocada.",
    unlocked: "La entidad Bluetooth confirmó que la cerradura está desbloqueada.",
    unconfirmed: "No se pudo confirmar el desbloqueo. Comprueba la puerta antes de reintentar.",
    already_unlocked: "La cerradura ya está desbloqueada.",
    canceled: "Verificación cancelada o no disponible. No se envió el desbloqueo.",
    error: "No se pudo completar la operación.",
    access_not_linked: "Tu cuenta y persona no tienen un acceso Yale vinculado a esta cerradura.",
    ambiguous_person: "La vinculación de tu persona es ambigua. Consulta al administrador.",
    access_inactive: "Tu acceso Yale está desactivado, vencido o no disponible.",
    outside_schedule: "Estás fuera del día u horario autorizado.",
    schedule_unverifiable: "No se puede comprobar el horario o la zona horaria.",
    access_changed: "Los permisos cambiaron durante la verificación. Intenta de nuevo.",
    identity_changed: "La identidad del acceso Yale cambió. Consulta al administrador.",
    invalid_bluetooth_lock: "La entidad Bluetooth no corresponde a esta cerradura.",
    bluetooth_unavailable: "La cerradura Bluetooth no está disponible.",
    invalid_verification: "La verificación no es válida para esta solicitud.",
    verification_expired: "La solicitud venció. Inicia una nueva.",
    passkey_required: "Registra una passkey para desbloquear desde este dispositivo.",
    credential_exists: "Esta passkey ya está registrada.",
    credential_limit: "Máximo 10 passkeys por usuario y cerradura.",
    unlock_not_ready: "El desbloqueo con passkey está deshabilitado o recargándose.",
    operation_pending: "Hay una operación pendiente sin resolver.",
    active_code_lease: "Hay un código temporal activo. Espera a que termine antes de usar passkey.",
    access_denied: "Tu cuenta no tiene permiso para esta operación.",
    cannot_connect: "No se pudo consultar Yale para validar los permisos.",
    rate_limited: "Yale está limitando las consultas. Intenta más tarde.",
    source_auth: "El administrador debe reautenticar la cuenta August.",
    source_unavailable: "La cuenta August no está disponible.",
  },
  en: {
    title: "Yale Access", lock: "Lock", refresh: "Refresh",
    accesses: "Accesses", passkeys: "My access", settings: "Settings",
    linkedAccess: "Linked access", myAccessTitle: "My access",
    accessLabel: "Access", typeLabel: "Type", scheduleLabel: "Schedule", pinLabel: "PIN code",
    managedBadge: "Managed", externalBadge: "Read-only · Yale",
    scheduleAlways: "No schedule restrictions",
    pinActiveHidden: "Active · hidden for security",
    pinInactiveHidden: "Disabled · hidden for security",
    pinYaleManaged: "Managed in Yale · hidden",
    type_always: "Permanent", type_temporary: "Temporary", type_recurring: "Weekly",
    dev_phone: "Phone", dev_tablet: "Tablet", dev_desktop: "Computer",
    dev_security_key: "Security key", dev_passkey: "Passkey",
    otherOrigin: "Different origin",
    add: "Register", addToggle: "Add passkey", cancel: "Cancel", unlock: "Verify and unlock", revoke: "Revoke",
    addHint: "Register this device to unlock the door with your fingerprint or face.",
    name: "Device name", defaultName: "My phone", credentials: "My passkeys",
    empty: "No passkeys registered yet.",
    noLocks: "Configure a Yale Access Manager lock to get started.",
    errNameRequired: "Enter a name for this passkey.",
    statusReady: "Ready to unlock", statusBlocked: "Access unavailable", statusDisabled: "Passkeys disabled",
    statusWaiting: "Waiting for verification…",
    ready: "Biometric unlock ready. Access is rechecked before opening.",
    browser: "Open this address in Chrome or a compatible browser to use passkeys.",
    open: "Open secure address", waiting: "Confirm with fingerprint or face on your phone…",
    confirmRevoke: "Revoke this passkey?", registered: "Passkey registered.", revoked: "Passkey revoked.",
    unlocked: "The Bluetooth entity confirmed that the lock is unlocked.",
    unconfirmed: "Unlock could not be confirmed. Check the door before retrying.",
    already_unlocked: "The lock is already unlocked.",
    canceled: "Verification was canceled or unavailable. No unlock was sent.",
    error: "The operation could not be completed.",
    access_not_linked: "Your account and person have no Yale access linked to this lock.",
    ambiguous_person: "Your person linkage is ambiguous. Contact the administrator.",
    access_inactive: "Your Yale access is disabled, expired or unavailable.",
    outside_schedule: "Outside your authorized day or schedule.",
    schedule_unverifiable: "The access schedule or lock timezone cannot be verified.",
    access_changed: "Permissions changed during verification. Try again.",
    identity_changed: "The Yale access identity changed. Contact the administrator.",
    invalid_bluetooth_lock: "The Bluetooth entity does not match this lock.",
    bluetooth_unavailable: "The Bluetooth lock is unavailable.",
    invalid_verification: "Verification is invalid for this request.",
    verification_expired: "The verification request expired. Start a new one.",
    passkey_required: "Register a passkey to unlock from this device.",
    credential_exists: "This passkey is already registered.",
    credential_limit: "Up to 10 passkeys are allowed per user and lock.",
    unlock_not_ready: "Passkey unlocking is disabled or reloading.",
    operation_pending: "An access operation is pending.",
    active_code_lease: "A temporary one-use code is active. Wait until it finishes.",
    access_denied: "Your account is not allowed to perform this operation.",
    cannot_connect: "Could not reach Yale to verify permissions.",
    rate_limited: "Yale is limiting requests. Try later.",
    source_auth: "An administrator must reauthenticate the August account.",
    source_unavailable: "The August account is unavailable.",
  },
};

function decode(value) {
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
}
function encode(value) {
  return btoa(String.fromCharCode(...new Uint8Array(value))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function optionsFromJSON(value) {
  const result = { ...value, challenge: decode(value.challenge) };
  if (value.user) result.user = { ...value.user, id: decode(value.user.id) };
  for (const key of ["excludeCredentials", "allowCredentials"]) {
    if (value[key]) result[key] = value[key].map(item => ({ ...item, id: decode(item.id) }));
  }
  return result;
}
function credentialJSON(value, registering) {
  const response = { clientDataJSON: encode(value.response.clientDataJSON) };
  if (registering) {
    response.attestationObject = encode(value.response.attestationObject);
    response.transports = value.response.getTransports?.() || [];
  } else {
    response.authenticatorData = encode(value.response.authenticatorData);
    response.signature = encode(value.response.signature);
    response.userHandle = value.response.userHandle ? encode(value.response.userHandle) : null;
  }
  return { id: value.id, rawId: encode(value.rawId), type: value.type, response };
}

function fallbackDeviceName(fallback) {
  const ua = typeof navigator !== "undefined" ? String(navigator.userAgent || "") : "";
  const browser = /firefox|fxios/i.test(ua) ? "Firefox"
    : /edg/i.test(ua) ? "Edge"
    : /samsungbrowser/i.test(ua) ? "Samsung Internet"
    : /opr\//i.test(ua) ? "Opera"
    : /chrome|crios/i.test(ua) ? "Chrome"
    : /safari/i.test(ua) ? "Safari" : "";
  const os = /iphone/i.test(ua) ? "iPhone"
    : /ipad/i.test(ua) ? "iPad"
    : /android/i.test(ua) ? "Android"
    : /macintosh/i.test(ua) ? "Mac"
    : /windows/i.test(ua) ? "Windows"
    : /cros/i.test(ua) ? "Chromebook"
    : /linux/i.test(ua) ? "Linux" : "";
  if (browser && os) return `${browser} ${os}`;
  if (os) return os;
  return fallback;
}

async function suggestDeviceName(fallback) {
  try {
    const uad = typeof navigator !== "undefined" ? navigator.userAgentData : null;
    if (uad && typeof uad.getHighEntropyValues === "function") {
      const info = await uad.getHighEntropyValues(["model", "platform"]);
      const model = String(info?.model || "").trim();
      if (model && !/^(generic|unknown|android)$/i.test(model)) return model.slice(0, 80);
    }
  } catch { /* browsers without high-entropy hints fall through */ }
  return fallbackDeviceName(fallback);
}

function parseQueryParams() {
  const search = typeof location !== "undefined" ? String(location.search || "") : "";
  const out = {};
  if (!search || search[0] !== "?") return out;
  for (const part of search.slice(1).split("&")) {
    if (!part) continue;
    const eq = part.indexOf("=");
    const key = decodeURIComponent(eq >= 0 ? part.slice(0, eq) : part);
    const val = decodeURIComponent(eq >= 0 ? part.slice(eq + 1) : "");
    out[key] = val;
  }
  return out;
}

function detectDeviceType() {
  const ua = typeof navigator !== "undefined" ? String(navigator.userAgent || "") : "";
  const mobileHint = typeof navigator !== "undefined" ? navigator.userAgentData?.mobile : undefined;
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (mobileHint === true || /iphone|ipod|android.*mobile|mobile/i.test(ua)) return "phone";
  if (/windows|macintosh|linux|cros/i.test(ua)) return "desktop";
  return "passkey";
}

function formatAccessSchedule(info, zone, lang, t) {
  const sched = info?.access_schedule || {};
  const kind = info?.access_type || sched.access_type;
  if (!kind) return "-";
  if (kind === "always") return t.scheduleAlways;
  if (kind === "temporary") {
    if (sched.starts_at && sched.ends_at) {
      try {
        const start = new Date(sched.starts_at);
        const end = new Date(sched.ends_at);
        if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
          const dFmt = new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: zone || undefined });
          const tFmt = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone || undefined });
          const sd = dFmt.format(start);
          const ed = dFmt.format(end);
          return sd === ed ? `${sd} · ${tFmt.format(start)}–${tFmt.format(end)}` : `${sd} ${tFmt.format(start)} – ${ed} ${tFmt.format(end)}`;
        }
      } catch { /* fallback below */ }
    }
    return t.type_temporary;
  }
  if (kind === "recurring") {
    if (sched.start_time && sched.end_time) {
      const order = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
      const picked = order.filter(d => (sched.weekdays || []).includes(d));
      try {
        const dayFmt = new Intl.DateTimeFormat(lang, { weekday: "short", timeZone: "UTC" });
        const dayText = picked.length === 7
          ? t.type_recurring
          : picked.length
            ? picked.map(d => dayFmt.format(new Date(Date.UTC(2026, 0, 5 + order.indexOf(d))))).join(", ")
            : t.type_recurring;
        return `${dayText} · ${sched.start_time.slice(0, 5)}–${sched.end_time.slice(0, 5)}`;
      } catch {
        return `${picked.join(", ") || t.type_recurring} · ${sched.start_time.slice(0, 5)}–${sched.end_time.slice(0, 5)}`;
      }
    }
    return t.type_recurring;
  }
  return t[`type_${kind}`] || kind;
}

function resolveDeviceIcon(credential) {
  const explicit = credential?.device_type;
  if (["phone", "tablet", "desktop", "security_key"].includes(explicit)) return explicit;
  const label = String(credential?.name || "").toLocaleLowerCase();
  if (/yubikey|fido|usb|nfc|llave|security.?key/.test(label)) return "security_key";
  if (/ipad|tablet|tab\b/.test(label)) return "tablet";
  if (/pixel|iphone|galaxy|samsung|oneplus|xiaomi|motorola|phone|teléfono|telefono|móvil|movil|celular|android/.test(label)) return "phone";
  if (/macbook|imac|laptop|desktop|windows|linux|chromebook|\bpc\b|pc\s|ordenador|computadora|portátil|portatil/.test(label)) return "desktop";
  return "passkey";
}

const TEMPLATE = `<style>
  :host {
    display: block;
    position: relative;
    isolation: isolate;
    container-type: inline-size;
    min-height: 100%;
    overflow-x: clip;
    box-sizing: border-box;
    font-family: var(--paper-font-body1_-_font-family, system-ui, -apple-system, "Segoe UI", sans-serif);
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
    --_sp-16: 64px;

    /* Disciplined modular typographic scale */
    --_fs-display: clamp(1.25rem, 1.15rem + 0.4cqi, 1.5rem);
    --_fs-heading: 1.125rem;
    --_fs-title: 1rem;
    --_fs-body: 0.9375rem;
    --_fs-label: 0.875rem;
    --_fs-sm: 0.8125rem;
    --_fs-xs: 0.75rem;

    /* Single subtle brand-anchored ambient light wash */
    --_ambient-a: light-dark(
      color-mix(in oklab, var(--_brand) 9%, transparent),
      color-mix(in oklab, var(--_brand) 16%, transparent)
    );
    --_in-oklab: ;

    /* Solid physical elevation surfaces (glass reserved for Layer 3-4 overlays in management panel) */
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
    --_elev-well: inset 0 2px 4px var(--_well-top), 0 1px 0 var(--_well-rim);
    --_elev-1: inset 0 1px 0 var(--_rim-soft), 0 1px 2px var(--_sh-contact), 0 8px 20px -8px var(--_sh-mid), 0 16px 32px -16px var(--_sh-far);
    --_elev-2: inset 0 1px 0 var(--_rim-strong), 0 1px 2px var(--_sh-contact);
    --_elev-2-active: inset 0 2px 4px var(--_well-top);
    color: var(--_text);
    background: var(--_bg);
  }
  @supports (background: radial-gradient(in oklab, white, black)) {
    :host { --_in-oklab: in oklab; }
  }
  :host([hidden]) { display: none; }
  :host::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    background: radial-gradient(ellipse 64% 34% at 18% 0% var(--_in-oklab), var(--_ambient-a), transparent 72%);
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  a[href], button:not(:disabled), select:not(:disabled), label[for] { cursor: pointer; }
  button:disabled, select:disabled, input:disabled { cursor: not-allowed; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  main { position: relative; z-index: 1; max-width: 960px; margin: 0 auto; padding: var(--_sp-6) var(--_sp-6) var(--_sp-16); }

  /* Compact top bar on 8pt rhythm */
  .topbar {
    display: flex; align-items: center; justify-content: space-between;
    gap: var(--_sp-4); flex-wrap: wrap;
    padding-bottom: var(--_sp-6); margin-bottom: var(--_sp-6);
    border-bottom: 1px solid var(--_border);
  }
  .brand { display: flex; align-items: center; gap: var(--_sp-3); min-width: 0; flex: 1 1 auto; }
  .brand-mark {
    width: var(--_sp-10); height: var(--_sp-10); border-radius: var(--_sp-3); flex: 0 0 auto;
    display: grid; place-items: center; overflow: hidden;
    box-shadow: var(--_elev-2);
  }
  .brand-mark svg { width: 100%; height: 100%; display: block; }
  .brand-text { display: flex; align-items: center; gap: var(--_sp-3); flex-wrap: wrap; min-width: 0; }
  h1 {
    margin: 0; font-size: var(--_fs-display); font-weight: 700;
    letter-spacing: -0.025em; line-height: 1.2; text-wrap: balance;
  }
  .lock-select-wrap { position: relative; display: inline-flex; align-items: center; }
  .lock-badge {
    display: inline-flex; align-items: center; min-block-size: var(--_sp-8); padding: var(--_sp-1) var(--_sp-3);
    border-radius: 999px; font-size: var(--_fs-xs); font-weight: 560; line-height: 1.25;
    color: var(--_muted); background: var(--_layer-well); border: 1px solid var(--_border);
    max-width: 240px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  #lock {
    font: inherit; font-size: var(--_fs-sm); font-weight: 560; color: var(--_text);
    background: var(--_layer-2); border: 1px solid var(--_border);
    border-radius: var(--_sp-3); min-block-size: var(--_sp-10); padding: var(--_sp-1) var(--_sp-3);
    max-width: 240px; text-overflow: ellipsis;
    transition: border-color 160ms ease, background-color 160ms ease;
  }
  #lock:hover:not(:disabled) { border-color: var(--_border-strong); background: var(--_layer-2-hover); }
  #lock:disabled { opacity: 0.45; cursor: not-allowed; }
  #lock:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  /* Segmented view switcher: recessed track + sliding indicator with Yale brand motif */
  #admin-nav {
    position: relative;
    display: inline-flex; align-items: center; gap: var(--_sp-1); padding: var(--_sp-1);
    background: var(--_layer-well); border: 1px solid var(--_border);
    border-radius: var(--_sp-4); box-shadow: var(--_elev-well);
    isolation: isolate;
  }
  #admin-nav::before {
    content: "";
    position: absolute;
    z-index: 0;
    position-anchor: --active-main-tab;
    inset-block-start: anchor(self-start);
    inset-block-end: anchor(self-end);
    inset-inline-start: anchor(self-start);
    inset-inline-end: anchor(self-end);
    border-radius: var(--_sp-3);
    background: var(--_layer-2);
    border: 1px solid color-mix(in oklab, var(--_brand-accent) 42%, var(--_border));
    box-shadow: var(--_elev-2);
    pointer-events: none;
    @media (prefers-reduced-motion: no-preference) {
      transition: inset 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    @media (forced-colors: active) {
      background: Canvas;
      border: 1px solid Highlight;
      box-shadow: none;
    }
  }
  #admin-nav button {
    position: relative; z-index: 1;
    display: inline-flex; align-items: center; gap: var(--_sp-2);
    font: inherit; font-size: var(--_fs-label); font-weight: 560; line-height: 1.25;
    min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-4); border: 0; border-radius: var(--_sp-3);
    background: transparent; color: var(--_muted);
    transition: color 180ms ease;
  }
  #admin-nav button:hover { color: var(--_text); }
  #admin-nav button:active { opacity: 0.85; }
  #admin-nav button[aria-pressed="true"] {
    anchor-name: --active-main-tab;
    color: var(--_text); font-weight: 620;
  }
  #admin-nav button:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }
  .tab-count {
    font-size: var(--_fs-xs); font-weight: 620; font-variant-numeric: tabular-nums;
    padding: 2px var(--_sp-2); border-radius: 999px;
    background: color-mix(in oklab, var(--_text) 9%, transparent); color: var(--_muted);
  }
  @supports not (position-anchor: --active-main-tab) {
    #admin-nav::before { content: none; }
    #admin-nav button[aria-pressed="true"] {
      background: var(--_layer-2); border: 1px solid color-mix(in oklab, var(--_brand-accent) 42%, var(--_border)); box-shadow: var(--_elev-2);
    }
  }

  /* Smooth entry-only view transition (exiting view leaves flow immediately to prevent stacking glitch) */
  .view-panel {
    opacity: 1;
    translate: 0 0;
    transition: opacity 200ms ease-out, translate 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  @starting-style {
    .view-panel {
      opacity: 0;
      @media (prefers-reduced-motion: no-preference) { translate: 0 8px; }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .view-panel { translate: none; transition-duration: 90ms; }
  }

  /* Passkey / Unlock workspace: primary-first hierarchy on 8pt grid */
  #passkey-view {
    max-width: 512px; margin: 0 auto;
    display: flex; flex-direction: column; gap: var(--_sp-4);
  }
  .card {
    position: relative;
    background: var(--_layer-1); border: 1px solid var(--_border);
    border-radius: var(--_sp-5); box-shadow: var(--_elev-1);
  }
  .hero-card {
    position: relative; overflow: hidden;
    padding: var(--_sp-8) var(--_sp-6) var(--_sp-6);
    border-radius: var(--_sp-6);
    display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--_sp-4);
  }
  .hero-top {
    width: 100%; display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-2);
  }
  .status-pill {
    display: inline-flex; align-items: center; gap: var(--_sp-2);
    padding: var(--_sp-1) var(--_sp-3); min-block-size: var(--_sp-8);
    border-radius: 999px; font-size: var(--_fs-xs); font-weight: 620; line-height: 1.25;
    background: var(--_surface-soft); color: var(--_muted); border: 1px solid var(--_border);
  }
  .status-pill::before {
    content: ""; width: 8px; height: 8px; border-radius: 50%; background: currentColor; flex: 0 0 auto;
  }
  .status-pill[data-tone="ok"] {
    background: color-mix(in oklab, var(--_ok) 13%, var(--_surface));
    border-color: color-mix(in oklab, var(--_ok) 30%, transparent);
    color: var(--_ok);
  }
  .status-pill[data-tone="warn"] {
    background: color-mix(in oklab, var(--_warn) 13%, var(--_surface));
    border-color: color-mix(in oklab, var(--_warn) 30%, transparent);
    color: var(--_warn);
  }
  .status-pill[data-tone="danger"] {
    background: color-mix(in oklab, var(--_danger) 12%, var(--_surface));
    border-color: color-mix(in oklab, var(--_danger) 28%, transparent);
    color: var(--_danger);
  }
  .icon-btn {
    display: inline-grid; place-items: center; width: var(--_sp-10); height: var(--_sp-10);
    border-radius: var(--_sp-3); border: 1px solid var(--_border);
    background: var(--_layer-2); color: var(--_muted);
    transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease, transform 120ms ease;
  }
  .icon-btn:hover:not(:disabled) {
    color: var(--_text); background: var(--_layer-2-hover); border-color: var(--_border-strong);
  }
  .icon-btn:active:not(:disabled) {
    box-shadow: var(--_elev-2-active);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  .icon-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .icon-btn:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  .emblem {
    width: 72px; height: 72px; border-radius: var(--_sp-5); margin-top: var(--_sp-1);
    display: grid; place-items: center; color: var(--_ok);
    background: color-mix(in oklab, var(--_ok) 12%, var(--_layer-2));
    border: 1px solid color-mix(in oklab, var(--_ok) 30%, transparent);
    transition: background-color 220ms ease, color 220ms ease, border-color 220ms ease;
    overflow: hidden;
  }
  .emblem[data-tone="ok"] {
    color: var(--_ok);
    background: color-mix(in oklab, var(--_ok) 12%, var(--_layer-2));
    border-color: color-mix(in oklab, var(--_ok) 30%, transparent);
  }
  .emblem[data-tone="danger"] {
    color: var(--_danger);
    background: color-mix(in oklab, var(--_danger) 11%, var(--_layer-2));
    border-color: color-mix(in oklab, var(--_danger) 28%, transparent);
  }
  .emblem[data-tone="muted"] {
    color: var(--_muted); background: var(--_surface-soft);
    border-color: var(--_border);
  }
  @keyframes pulse-ring {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.04); opacity: 0.85; }
  }
  .emblem[data-busy="true"] {
    @media (prefers-reduced-motion: no-preference) {
      animation: pulse-ring 1.4s ease-in-out infinite;
    }
  }
  @keyframes emblem-shake {
    0%, 100% { transform: translateX(0); }
    18% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    62% { transform: translateX(-4px); }
    82% { transform: translateX(2px); }
  }
  .emblem[data-shake="true"] {
    @media (prefers-reduced-motion: no-preference) {
      animation: emblem-shake 340ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }
  }
  .fp-svg { width: 36px; height: 36px; overflow: visible; }
  .fp-base path {
    stroke: var(--_muted); opacity: 0.28;
    transition: opacity 220ms ease;
  }
  .fp-active path {
    stroke: currentColor; stroke-dasharray: 1; stroke-dashoffset: 0;
    transition: stroke 220ms ease, opacity 220ms ease;
  }
  @keyframes fp-draw {
    0% { stroke-dashoffset: 1; opacity: 0.25; }
    100% { stroke-dashoffset: 0; opacity: 1; }
  }
  @keyframes fp-retract {
    0% { stroke-dashoffset: 0; opacity: 1; }
    100% { stroke-dashoffset: 1; opacity: 0; }
  }
  @keyframes fp-mark-draw {
    0% { stroke-dashoffset: 1; opacity: 0; }
    20% { opacity: 1; }
    100% { stroke-dashoffset: 0; opacity: 1; }
  }
  .emblem[data-fp-state="init"] .fp-active path {
    @media (prefers-reduced-motion: no-preference) {
      animation: fp-draw 620ms cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: calc(var(--i) * 42ms);
    }
  }
  .emblem[data-fp-state="static"] .fp-base path { opacity: 0.16; }
  .emblem[data-fp-state="static"] .fp-active path { stroke-dashoffset: 0; opacity: 1; }
  .fp-mark {
    opacity: 0; stroke: currentColor; stroke-dasharray: 1; stroke-dashoffset: 1;
  }
  .emblem[data-fp-state="ok"] .fp-base path { opacity: 0; }
  .emblem[data-fp-state="ok"] .fp-active path {
    @media (prefers-reduced-motion: no-preference) {
      animation: fp-retract 260ms ease-in both;
      animation-delay: calc(var(--i) * 16ms);
    }
    @media (prefers-reduced-motion: reduce) { opacity: 0; }
  }
  .emblem[data-fp-state="ok"] .fp-check {
    opacity: 1; stroke-dashoffset: 0;
    @media (prefers-reduced-motion: no-preference) {
      animation: fp-mark-draw 360ms cubic-bezier(0.22, 1, 0.36, 1) 240ms both;
    }
  }
  .emblem[data-fp-state="err"] .fp-base path { opacity: 0.16; }
  .emblem[data-fp-state="err"] .fp-active path {
    @media (prefers-reduced-motion: no-preference) {
      animation: fp-retract 240ms ease-in 120ms both;
    }
    @media (prefers-reduced-motion: reduce) { opacity: 0; }
  }
  .emblem[data-fp-state="err"] .fp-cross {
    opacity: 1; stroke-dashoffset: 0;
    @media (prefers-reduced-motion: no-preference) {
      animation: fp-mark-draw 280ms cubic-bezier(0.22, 1, 0.36, 1) 260ms both;
    }
  }

  #notice {
    margin: 0; font-size: var(--_fs-body); line-height: 1.5; color: var(--_muted);
    max-width: 40ch; text-wrap: pretty; white-space: pre-wrap; overflow-wrap: anywhere;
  }
  #notice[data-tone="ok"] { color: var(--_ok); font-weight: 550; }
  #notice[data-tone="danger"] { color: var(--_danger); font-weight: 550; }

  #content { width: 100%; display: flex; flex-direction: column; gap: var(--_sp-3); margin-top: var(--_sp-1); }
  .origin-card {
    padding: var(--_sp-4); border-radius: var(--_sp-4); text-align: left;
    background: color-mix(in oklab, var(--_accent) 8%, var(--_surface-soft));
    border: 1px solid color-mix(in oklab, var(--_accent) 24%, transparent);
    display: flex; flex-direction: column; gap: var(--_sp-3);
  }
  #browser { margin: 0; font-size: var(--_fs-sm); line-height: 1.45; color: var(--_text); text-wrap: pretty; }
  #secure {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--_sp-2);
    min-block-size: var(--_sp-12); padding: var(--_sp-3) var(--_sp-4);
    border-radius: var(--_sp-3); font-size: var(--_fs-label); font-weight: 620; line-height: 1.25;
    text-decoration: none; color: var(--_on-accent); background: var(--_accent);
    border: 1px solid color-mix(in oklab, #fff 16%, transparent);
    overflow-wrap: anywhere; transition: filter 160ms ease, transform 120ms ease;
  }
  #secure:hover { filter: brightness(1.07); }
  #secure:active {
    box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.30);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  #secure:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  /* Single primary focal glow on main biometric unlock action */
  .btn-primary {
    display: inline-flex; align-items: center; justify-content: center; gap: var(--_sp-2);
    width: 100%; min-block-size: var(--_sp-12); padding: var(--_sp-3) var(--_sp-6);
    border: 1px solid color-mix(in oklab, #fff 18%, transparent); border-radius: var(--_sp-3);
    font: inherit; font-size: var(--_fs-title); font-weight: 640; letter-spacing: -0.01em; line-height: 1.25;
    background: var(--_accent); color: var(--_on-accent);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.28), 0 8px 22px -8px color-mix(in oklab, var(--_accent) 55%, transparent);
    transition: filter 160ms ease, transform 140ms ease, opacity 160ms ease, box-shadow 160ms ease;
  }
  .btn-primary:hover:not(:disabled) {
    filter: brightness(1.06);
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.34), 0 12px 26px -8px color-mix(in oklab, var(--_accent) 62%, transparent);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(-1px); }
  }
  .btn-primary:active:not(:disabled) {
    box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.32);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  .btn-primary:disabled { opacity: 0.42; cursor: not-allowed; box-shadow: none; }
  .btn-primary:focus-visible { outline: 2px solid var(--_accent); outline-offset: 3px; }

  /* Passkeys list card & My Access summary card */
  .keys-card { padding: var(--_sp-6); display: flex; flex-direction: column; gap: var(--_sp-4); }
  .access-meta-grid {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--_sp-2);
  }
  @container (max-width: 310px) {
    .access-meta-grid { grid-template-columns: 1fr; }
  }
  .add-hint {
    margin: 0; font-size: var(--_fs-sm); line-height: 1.45; color: var(--_muted); text-wrap: pretty;
  }
  .access-meta-item {
    padding: var(--_sp-3); border-radius: var(--_sp-3);
    background: var(--_layer-well); border: 1px solid var(--_border);
    box-shadow: var(--_elev-well);
    display: flex; flex-direction: column; gap: var(--_sp-1); min-width: 0;
  }
  .access-meta-label {
    font-size: var(--_fs-xs); font-weight: 600; color: var(--_muted); letter-spacing: 0.01em; line-height: 1.25;
  }
  .access-meta-value {
    font-size: var(--_fs-label); font-weight: 580; color: var(--_text); overflow-wrap: anywhere; line-height: 1.35;
    font-variant-numeric: tabular-nums;
  }
  .access-origin-badge {
    font-size: var(--_fs-xs); font-weight: 580; padding: var(--_sp-1) var(--_sp-3); border-radius: 999px;
    background: var(--_surface-soft); color: var(--_muted); border: 1px solid var(--_border);
  }
  .keys-head { display: flex; align-items: center; justify-content: space-between; gap: var(--_sp-3); }
  .keys-title { display: inline-flex; align-items: center; gap: var(--_sp-2); }
  h2 { margin: 0; font-size: var(--_fs-title); font-weight: 650; letter-spacing: -0.015em; line-height: 1.3; text-wrap: balance; }
  .count-pill {
    font-size: var(--_fs-xs); font-weight: 620; font-variant-numeric: tabular-nums; line-height: 1.25;
    padding: 2px var(--_sp-2); border-radius: 999px;
    background: var(--_surface-soft); color: var(--_muted); border: 1px solid var(--_border);
  }
  .btn-subtle {
    display: inline-flex; align-items: center; gap: var(--_sp-2); min-block-size: var(--_sp-10);
    padding: var(--_sp-2) var(--_sp-3); border-radius: var(--_sp-3);
    font: inherit; font-size: var(--_fs-sm); font-weight: 580; line-height: 1.25;
    background: var(--_layer-2); color: var(--_text); border: 1px solid var(--_border);
    transition: background-color 160ms ease, border-color 160ms ease, transform 120ms ease;
  }
  .btn-subtle:hover:not(:disabled) {
    background: var(--_layer-2-hover); border-color: var(--_border-strong);
  }
  .btn-subtle:active:not(:disabled) {
    box-shadow: var(--_elev-2-active);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  .btn-subtle:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-subtle:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  .add-drawer {
    display: flex; flex-direction: column; gap: var(--_sp-2); padding: var(--_sp-3);
    border-radius: var(--_sp-4); background: var(--_layer-well); border: 1px solid var(--_border);
    box-shadow: var(--_elev-well);
    opacity: 1; translate: 0 0;
    transition: opacity 180ms ease-out, translate 180ms ease-out, display 180ms;
    transition-behavior: allow-discrete;
  }
  @starting-style {
    .add-drawer {
      opacity: 0;
      @media (prefers-reduced-motion: no-preference) { translate: 0 -4px; }
    }
  }
  .add-row { display: flex; gap: var(--_sp-2); align-items: center; }
  #name {
    flex: 1 1 auto; min-width: 0; min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-3);
    font: inherit; font-size: var(--_fs-body); color: var(--_text);
    background: var(--_layer-1); border: 1px solid var(--_border); border-radius: var(--_sp-3);
    box-shadow: var(--_elev-well);
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }
  #name:focus-visible {
    outline: 2px solid var(--_accent); outline-offset: 1px; border-color: var(--_accent);
    box-shadow: var(--_elev-well), 0 0 0 3px color-mix(in oklab, var(--_accent) 18%, transparent);
  }
  #name[aria-invalid="true"] {
    border-color: var(--_danger);
    box-shadow: 0 0 0 3px color-mix(in oklab, var(--_danger) 18%, transparent);
  }
  @keyframes field-shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-5px); }
    45% { transform: translateX(5px); }
    70% { transform: translateX(-3px); }
    88% { transform: translateX(2px); }
  }
  [data-shake="true"] {
    @media (prefers-reduced-motion: no-preference) {
      animation: field-shake 320ms cubic-bezier(0.36, 0.07, 0.19, 0.97);
    }
  }
  .field-error { margin: 0; font-size: var(--_fs-xs); color: var(--_danger); font-weight: 560; line-height: 1.35; }
  #register {
    flex: 0 0 auto; min-block-size: var(--_sp-10); padding: var(--_sp-2) var(--_sp-4);
    border: 1px solid color-mix(in oklab, #fff 16%, transparent); border-radius: var(--_sp-3);
    font: inherit; font-size: var(--_fs-label); font-weight: 620;
    background: var(--_accent); color: var(--_on-accent);
    transition: filter 160ms ease, opacity 160ms ease, transform 120ms ease;
  }
  #register:hover:not(:disabled) { filter: brightness(1.07); }
  #register:active:not(:disabled) {
    box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.30);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  #register:disabled { opacity: 0.45; cursor: not-allowed; }
  #register:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  #credentials { display: flex; flex-direction: column; }
  .empty-state { margin: var(--_sp-1) 0; font-size: var(--_fs-sm); color: var(--_muted); line-height: 1.45; }
  .credential {
    display: grid; grid-template-columns: var(--_sp-10) minmax(0, 1fr) auto;
    grid-template-rows: auto auto; column-gap: var(--_sp-3); align-items: center;
    padding: var(--_sp-3) 0; border-top: 1px solid var(--_border);
  }
  .credential:first-child { border-top: 0; padding-top: var(--_sp-1); }
  .credential:last-child { padding-bottom: 0; }
  .credential::before {
    content: ""; grid-column: 1; grid-row: 1 / span 2;
    width: var(--_sp-10); height: var(--_sp-10); border-radius: var(--_sp-3);
    background: color-mix(in oklab, var(--_brand-accent) 11%, var(--_layer-2));
    border: 1px solid color-mix(in oklab, var(--_brand-accent) 24%, transparent);
    position: relative;
  }
  .credential::after {
    content: ""; grid-column: 1; grid-row: 1 / span 2; justify-self: center; align-self: center;
    width: 20px; height: 20px; background-color: var(--_brand-accent); pointer-events: none;
    -webkit-mask: var(--_dev-icon) center / contain no-repeat;
    mask: var(--_dev-icon) center / contain no-repeat;
    --_dev-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='7.5' cy='15.5' r='4.5'/%3E%3Cpath d='m21 2-9.6 9.6'/%3E%3Cpath d='m15.5 7.5 3 3L22 7l-3-3'/%3E%3C/svg%3E");
  }
  .credential[data-device="phone"]::after {
    --_dev-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='6' y='2' width='12' height='20' rx='2.5'/%3E%3Cpath d='M11 18h2'/%3E%3C/svg%3E");
  }
  .credential[data-device="tablet"]::after {
    --_dev-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='4' y='2' width='16' height='20' rx='2.5'/%3E%3Cpath d='M11 18h2'/%3E%3C/svg%3E");
  }
  .credential[data-device="desktop"]::after {
    --_dev-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='12' rx='2'/%3E%3Cpath d='M2 20h20'/%3E%3C/svg%3E");
  }
  .credential[data-device="security_key"]::after {
    --_dev-icon: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.25' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='7' y='2' width='10' height='6' rx='1'/%3E%3Crect x='5' y='8' width='14' height='14' rx='3'/%3E%3Ccircle cx='12' cy='15' r='2'/%3E%3C/svg%3E");
  }
  @media (forced-colors: active) {
    .credential::before { border: 1px solid CanvasText; }
    .credential::after { background-color: CanvasText; }
  }
  .credential strong {
    grid-column: 2; grid-row: 1; font-size: var(--_fs-label); font-weight: 620;
    overflow-wrap: anywhere; line-height: 1.3;
  }
  .credential small {
    grid-column: 2; grid-row: 2; font-size: var(--_fs-xs); color: var(--_muted);
    overflow-wrap: anywhere; line-height: 1.3; margin-top: 2px;
  }
  .credential small[data-mismatch="true"] { color: var(--_warn); font-weight: 560; }
  .credential button {
    grid-column: 3; grid-row: 1 / span 2;
    font: inherit; font-size: var(--_fs-xs); font-weight: 600; min-block-size: var(--_sp-8);
    padding: var(--_sp-1) var(--_sp-3); border-radius: var(--_sp-2);
    background: var(--_layer-2); color: var(--_muted); border: 1px solid var(--_border);
    transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease, transform 120ms ease;
  }
  .credential button:hover:not(:disabled) {
    color: var(--_danger);
    background: color-mix(in oklab, var(--_danger) 12%, var(--_layer-2));
    border-color: color-mix(in oklab, var(--_danger) 30%, transparent);
  }
  .credential button:active:not(:disabled) {
    box-shadow: var(--_elev-2-active);
    @media (prefers-reduced-motion: no-preference) { transform: translateY(0.5px); }
  }
  .credential button:disabled { opacity: 0.45; cursor: not-allowed; }
  .credential button:focus-visible { outline: 2px solid var(--_accent); outline-offset: 2px; }

  @container (max-width: 560px) {
    main { padding: var(--_sp-4) var(--_sp-4) var(--_sp-12); }
    .topbar { padding-bottom: var(--_sp-4); margin-bottom: var(--_sp-4); gap: var(--_sp-3); }
    #admin-nav { width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
    #admin-nav button { justify-content: center; min-block-size: 44px; padding: var(--_sp-2); font-size: var(--_fs-sm); }
    #lock, .btn-subtle, .credential button, #name, #register { min-block-size: 44px; }
    .icon-btn { width: 44px; height: 44px; }
    .hero-card { padding: var(--_sp-6) var(--_sp-5); }
    .keys-card { padding: var(--_sp-5) var(--_sp-4); }
    .add-row { flex-direction: column; align-items: stretch; }
  }
  @media (pointer: coarse) {
    #admin-nav button, #lock, .btn-subtle, .credential button, #name, #register { min-block-size: 44px; }
    .icon-btn { width: 44px; height: 44px; }
  }
  @media (forced-colors: active) {
    :host::before { display: none; }
    .card, .status-pill, #admin-nav, .add-drawer, #lock, .btn-subtle, .icon-btn {
      border: 1px solid CanvasText; box-shadow: none;
    }
    .btn-primary, #register, #secure { border: 1px solid ButtonText; }
    #admin-nav button[aria-pressed="true"] { border: 1px solid Highlight; }
  }
</style>
<main>
  <header class="topbar">
    <div class="brand">
      <ha-menu-button></ha-menu-button>
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="8" width="240" height="240" rx="48" fill="#176b63"/>
          <path d="M88 114V82a40 40 0 0 1 80 0v32" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/>
          <rect x="65" y="105" width="126" height="108" rx="18" fill="#fff"/>
          <circle cx="128" cy="145" r="13" fill="#176b63"/>
          <path d="M128 151v28" stroke="#176b63" stroke-width="12" stroke-linecap="round"/>
        </svg>
      </span>
      <div class="brand-text">
        <h1></h1>
        <span class="lock-select-wrap">
          <label id="lock-label" class="sr-only" for="lock"></label>
          <span id="lock-badge" class="lock-badge" hidden></span>
          <select id="lock"></select>
        </span>
      </div>
    </div>
    <nav id="admin-nav" hidden>
      <button id="accesses-tab" type="button" aria-pressed="false">
        <span id="accesses-tab-label"></span>
        <span id="access-count" class="tab-count" hidden></span>
      </button>
      <button id="passkey-tab" type="button" aria-pressed="false"></button>
      <button id="settings-tab" type="button" aria-pressed="false"></button>
    </nav>
  </header>

  <section id="management" class="view-panel" hidden></section>

  <section id="passkey-view" class="view-panel">
    <div id="hero-card" class="card hero-card">
      <div class="hero-top">
        <span id="eligibility" class="status-pill"></span>
        <button id="refresh" class="icon-btn" type="button">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-2.64-6.36"></path>
            <polyline points="21 3 21 9 15 9"></polyline>
          </svg>
        </button>
      </div>
      <div id="emblem" class="emblem" data-fp-state="static" aria-hidden="true">
        <svg class="fp-svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
          <g class="fp-base">
            <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"></path>
            <path d="M14 13.12c0 2.38 0 6.38-1 8.88"></path>
            <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"></path>
            <path d="M2 12a10 10 0 0 1 18-6"></path>
            <path d="M2 16h.01"></path>
            <path d="M21.8 16c.2-2 .131-5.354 0-6"></path>
            <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"></path>
            <path d="M8.65 22c.21-.66.45-1.32.57-2"></path>
            <path d="M9 6.8a6 6 0 0 1 9 5.2v2"></path>
          </g>
          <g class="fp-active">
            <path pathLength="1" style="--i:0" d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"></path>
            <path pathLength="1" style="--i:1" d="M14 13.12c0 2.38 0 6.38-1 8.88"></path>
            <path pathLength="1" style="--i:2" d="M9 6.8a6 6 0 0 1 9 5.2v2"></path>
            <path pathLength="1" style="--i:3" d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"></path>
            <path pathLength="1" style="--i:4" d="M8.65 22c.21-.66.45-1.32.57-2"></path>
            <path pathLength="1" style="--i:5" d="M17.29 21.02c.12-.6.43-2.3.5-3.02"></path>
            <path pathLength="1" style="--i:6" d="M2 12a10 10 0 0 1 18-6"></path>
            <path pathLength="1" style="--i:7" d="M21.8 16c.2-2 .131-5.354 0-6"></path>
            <path pathLength="1" style="--i:8" d="M2 16h.01"></path>
          </g>
          <path class="fp-mark fp-check" pathLength="1" stroke-width="2.25" d="M5.5 12.5 10 17l8.5-9.5"></path>
          <path class="fp-mark fp-cross" pathLength="1" stroke-width="2.25" d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5"></path>
        </svg>
      </div>
      <p id="notice" role="status" aria-live="polite"></p>
      <div id="content" hidden>
        <div id="origin-card" class="origin-card" hidden>
          <p id="browser" hidden></p>
          <a id="secure" target="_blank" rel="noopener" hidden></a>
        </div>
        <button id="unlock" class="btn-primary" type="button"></button>
      </div>
    </div>

    <div id="access-card" class="card keys-card" hidden>
      <div class="keys-head">
        <div class="keys-title">
          <h2 id="access-card-title"></h2>
        </div>
        <span id="access-origin-badge" class="access-origin-badge" hidden></span>
      </div>
      <div id="access-meta-grid" class="access-meta-grid"></div>
    </div>

    <div id="keys-card" class="card keys-card" hidden>
      <div class="keys-head">
        <div class="keys-title">
          <h2 id="keys-title"></h2>
          <span id="cred-count" class="count-pill">0</span>
        </div>
        <button id="add-toggle" class="btn-subtle" type="button"></button>
      </div>
      <div id="add-drawer" class="add-drawer" hidden>
        <p id="add-hint" class="add-hint" hidden></p>
        <div class="add-row">
          <label id="name-label" class="sr-only" for="name"></label>
          <input id="name" maxlength="80" autocomplete="off" aria-invalid="false">
          <button id="register" type="button"></button>
        </div>
        <p id="name-error" class="field-error" hidden></p>
      </div>
      <div id="credentials"></div>
    </div>
  </section>
</main>`;

class YalePasskeyPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = TEMPLATE;
    this.showAddForm = false;
    this.managementDirty = false;
    this._fpState = "static";
    this._fpTimer = null;
    this._shouldAnimateInit = true;
    this.$("lock").onchange = () => this.view === "passkeys" ? this.refresh() : this.syncManagement();
    this.$("refresh").onclick = () => this.refresh();
    this.$("register").onclick = () => this.ceremony(true);
    this.$("unlock").onclick = () => this.ceremony(false);
    this.$("accesses-tab").onclick = () => this.selectView("accesses");
    this.$("passkey-tab").onclick = () => { this.selectView("passkeys"); this.refresh(); };
    this.$("settings-tab").onclick = () => this.selectView("settings");
    this.$("add-toggle").onclick = () => { this.showAddForm = !this.showAddForm; this.clearNameError(); this.renderAddDrawer(); };
    this.$("name").oninput = () => { this._userEditedName = true; this.clearNameError(); };
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  get text() { return words[this._hass?.language?.startsWith("es") ? "es" : "en"]; }
  set hass(value) {
    const changed = this._hass?.user?.id !== value.user?.id;
    this._hass = value;
    if (this.style && typeof value?.themes?.darkMode === "boolean") {
      this.style.colorScheme = value.themes.darkMode ? "dark" : "light";
    }
    if (changed) {
      this.$("management").replaceChildren(); this.management = null;
      this.managementDirty = false;
    } else if (this.management) {
      this.management.syncTheme?.(value);
    }
    this.shadowRoot.querySelector("ha-menu-button").hass = value;
    if (changed && this.isConnected) this.load();
    if (!value.user?.is_admin) {
      this.$("management").replaceChildren(); this.$("management").hidden = true;
      this.$("admin-nav").hidden = true; this.$("passkey-view").hidden = false;
    }
  }
  connectedCallback() { if (this._hass) this.load(); }
  disconnectedCallback() {
    this.abort?.abort();
    if (this._fpTimer && typeof clearTimeout === "function") { clearTimeout(this._fpTimer); this._fpTimer = null; }
  }
  setFingerprintState(state, { autoResetMs = 0 } = {}) {
    if (this._fpTimer && typeof clearTimeout === "function") { clearTimeout(this._fpTimer); this._fpTimer = null; }
    this._fpState = state;
    const emblem = this.$("emblem");
    if (!emblem) return;
    emblem.removeAttribute?.("data-shake");
    if (state !== "static") {
      emblem.setAttribute?.("data-fp-state", "reset");
      void emblem.offsetWidth;
    }
    emblem.setAttribute?.("data-fp-state", state);
    if (state === "err") {
      this.setTone(emblem, "danger");
      emblem.setAttribute?.("data-shake", "true");
    } else if (state === "ok") {
      this.setTone(emblem, "ok");
    }
    if (autoResetMs > 0 && typeof setTimeout === "function") {
      this._fpTimer = setTimeout(() => {
        this._fpTimer = null;
        if (!this.busy && this._fpState === state) {
          this.setFingerprintState("static");
          if (this.info) this.render();
        }
      }, autoResetMs);
      this._fpTimer?.unref?.();
    }
  }
  async api(operation, data = {}) {
    return this._hass.callWS({ type: "yale_access_manager/passkey", operation, entry_id: this.$("lock").value, ...data });
  }
  message(error) {
    return this.text[error?.code] || error?.message || this.text.error;
  }
  setTone(element, tone) {
    if (!element) return;
    if (tone) element.setAttribute?.("data-tone", tone);
    else element.removeAttribute?.("data-tone");
  }
  clearNameError() {
    const input = this.$("name");
    const err = this.$("name-error");
    input.setAttribute?.("aria-invalid", "false");
    input.removeAttribute?.("data-shake");
    input.removeAttribute?.("aria-describedby");
    if (err) { err.hidden = true; err.textContent = ""; }
  }
  flagNameError() {
    const input = this.$("name");
    const err = this.$("name-error");
    input.setAttribute?.("aria-invalid", "true");
    input.setAttribute?.("aria-describedby", "name-error");
    input.removeAttribute?.("data-shake");
    void input.offsetWidth;
    input.setAttribute?.("data-shake", "true");
    if (err) { err.textContent = this.text.errNameRequired; err.hidden = false; }
    input.focus?.();
  }
  async load() {
    const generation = this.loadGeneration = (this.loadGeneration || 0) + 1;
    this.loading = true;
    const t = this.text;
    this.shadowRoot.querySelector("h1").textContent = t.title;
    this.$("keys-title").textContent = t.credentials;
    this.$("access-card-title").textContent = t.myAccessTitle;
    for (const [id, key] of [["lock-label", "lock"], ["register", "add"], ["unlock", "unlock"], ["name-label", "name"]]) {
      this.$(id).textContent = t[key];
    }
    this.$("refresh").setAttribute?.("aria-label", t.refresh);
    this.$("refresh").setAttribute?.("title", t.refresh);
    this.$("name").placeholder = t.name;
    this.$("add-hint").textContent = t.addHint;
    if (!this._userEditedName) {
      this.$("name").value = fallbackDeviceName(t.defaultName);
      suggestDeviceName(t.defaultName).then(suggested => {
        if (!this._userEditedName && suggested) this.$("name").value = suggested;
      });
    }
    const query = parseQueryParams();
    const wantsMyAccess = query.view === "my-access" || query.view === "passkeys";
    const wantsAdd = query.add === "1";
    if (wantsAdd) {
      this.showAddForm = true;
      this._preferAddFirst = true;
    }
    if ((wantsMyAccess || wantsAdd) && typeof history !== "undefined" && typeof history.replaceState === "function" && location.pathname) {
      try { history.replaceState(null, "", location.pathname); } catch { /* ignore */ }
    }
    try {
      const result = await this._hass.callWS({ type: "yale_access_manager/passkey", operation: "locks" });
      if (generation !== this.loadGeneration) return;
      this.$("lock").replaceChildren(...result.locks.map(item => new Option(item.name, item.entry_id)));
      const single = result.locks.length === 1;
      this.$("lock").hidden = single || !result.locks.length;
      const badge = this.$("lock-badge");
      if (badge) {
        badge.hidden = !single;
        badge.textContent = single ? result.locks[0].name : "";
      }
      this.view = (wantsMyAccess || wantsAdd || !this._hass.user.is_admin) ? "passkeys" : "accesses";
      this.selectView(this.view);
      if (!result.locks.length) {
        this.$("notice").textContent = t.noLocks;
        this.$("eligibility").textContent = t.statusBlocked;
        this.setTone(this.$("eligibility"), "warn");
        this.setTone(this.$("emblem"), "muted");
      } else if (this.view === "passkeys") {
        await this.refresh();
      } else {
        this.$("notice").textContent = "";
      }
    } catch (error) {
      if (generation === this.loadGeneration) {
        this.$("notice").textContent = this.message(error);
        this.setTone(this.$("notice"), "danger");
      }
    } finally {
      if (generation === this.loadGeneration) this.loading = false;
    }
  }
  async refresh() {
    if (this.busy || !this.$("lock").value) return;
    this.syncManagement();
    this.$("content").hidden = true;
    this.$("access-card").hidden = true;
    this.$("keys-card").hidden = true;
    try {
      const entryId = this.$("lock").value;
      const accountId = this._hass.user.id;
      const info = await this.api("status", { entry_id: entryId });
      if (entryId !== this.$("lock").value || accountId !== this._hass.user.id) return;
      this.info = info;
      const playInit = Boolean(this._shouldAnimateInit && this.info.eligible);
      this._shouldAnimateInit = false;
      if (this._fpState !== "static") this.setFingerprintState("static");
      this.render();
      if (playInit) this.setFingerprintState("init");
      this.updateNotice(this.info.eligible ? this.text.ready : (this.text[this.info.reason] || this.text.error), "");
    } catch (error) {
      this.updateNotice(this.message(error), "danger");
    }
  }
  updateNotice(text, tone = "") {
    this.$("notice").textContent = text;
    this.setTone(this.$("notice"), tone);
  }
  selectView(view, { openAdd = false } = {}) {
    const admin = Boolean(this._hass?.user?.is_admin);
    const valid = ["accesses", "passkeys", "settings"].includes(view) ? view : "accesses";
    const wasPasskeys = this.view === "passkeys" && !this.$("passkey-view").hidden;
    this.view = admin ? valid : "passkeys";
    if (this.view === "passkeys" && !wasPasskeys) this._shouldAnimateInit = true;
    if (openAdd) this.showAddForm = true;
    this.$("admin-nav").hidden = !admin;
    this.$("accesses-tab-label").textContent = this.text.accesses;
    this.$("passkey-tab").textContent = this.text.passkeys;
    this.$("settings-tab").textContent = this.text.settings;
    this.$("accesses-tab").setAttribute?.("aria-pressed", String(this.view === "accesses"));
    this.$("passkey-tab").setAttribute?.("aria-pressed", String(this.view === "passkeys"));
    this.$("settings-tab").setAttribute?.("aria-pressed", String(this.view === "settings"));
    const isMgmt = this.view !== "passkeys";
    if (!isMgmt) this.management?.clearNotice?.();
    this.$("management").hidden = !isMgmt;
    this.$("passkey-view").hidden = isMgmt;
    this.syncManagement();
    if (isMgmt && this.managementDirty && this.management) {
      this.managementDirty = false;
      this.management.load?.();
    }
  }
  syncManagement() {
    if (!this._hass?.user?.is_admin || !this.$("lock").value) return;
    if (!this.management) {
      this.management = document.createElement("yale-management-panel");
      this.$("management").replaceChildren(this.management);
    }
    const mgmtTab = this.view === "settings" ? "settings" : "accesses";
    this.management.context = {
      hass: this._hass,
      entryId: this.$("lock").value,
      tab: mgmtTab,
      externalTabs: true,
      onCount: count => {
        const badge = this.$("access-count");
        if (!badge) return;
        badge.hidden = typeof count !== "number";
        if (typeof count === "number") badge.textContent = String(count);
      },
      onOpenPasskeys: opts => {
        this.selectView("passkeys", opts || {});
        this.refresh();
      },
    };
  }
  supported() {
    return window.isSecureContext && location.origin === this.info?.origin && Boolean(window.PublicKeyCredential && navigator.credentials?.create && navigator.credentials?.get);
  }
  renderAddDrawer() {
    const t = this.text;
    const supported = this.supported();
    const canRegister = supported && Boolean(this.info?.eligible);
    const canAdd = !this.busy && canRegister;
    const hasOriginKey = Boolean(this.info?.credentials?.some(c => c.origin === this.info?.origin));
    const shouldShow = canRegister && (this.showAddForm || !hasOriginKey);
    this.$("add-drawer").hidden = !shouldShow;
    this.$("add-hint").hidden = !shouldShow;
    this.$("add-toggle").textContent = shouldShow ? t.cancel : t.addToggle;
    this.$("add-toggle").hidden = !canRegister;
    this.$("add-toggle").disabled = !canAdd;
  }
  render() {
    const t = this.text;
    const supported = this.supported();
    const disabledFeature = !this.info.eligible && this.info.reason === "unlock_not_ready";
    this.$("content").hidden = false;
    this.$("keys-card").hidden = disabledFeature && !this.info.credentials.length;
    const statusText = this.busy ? t.statusWaiting : (this.info.eligible ? t.statusReady : (disabledFeature ? t.statusDisabled : t.statusBlocked));
    const tone = this.busy ? "" : (this.info.eligible ? "ok" : (disabledFeature ? "" : "danger"));
    this.$("eligibility").textContent = statusText;
    this.setTone(this.$("eligibility"), tone);
    const emblemTone = this._fpState === "err" ? "danger" : (this._fpState === "ok" ? "ok" : (disabledFeature ? "muted" : tone));
    this.setTone(this.$("emblem"), emblemTone);
    this.setTone(this.$("hero-card"), disabledFeature ? "muted" : tone);
    this.$("emblem").setAttribute?.("data-busy", String(Boolean(this.busy)));

    const accessName = this.info.access_name || "";
    const typeLabel = this.info.access_type ? (t[`type_${this.info.access_type}`] || "") : "";

    const accessCard = this.$("access-card");
    if (accessCard) {
      accessCard.hidden = !accessName;
      if (accessName) {
        this.$("access-card-title").textContent = t.myAccessTitle;
        const originBadge = this.$("access-origin-badge");
        if (originBadge) {
          const hasOriginFlag = typeof this.info.access_managed === "boolean";
          originBadge.hidden = !hasOriginFlag;
          originBadge.textContent = hasOriginFlag
            ? (this.info.access_managed ? t.managedBadge : t.externalBadge)
            : "";
        }
        const pinText = this.info.access_managed === false
          ? t.pinYaleManaged
          : this.info.reason === "access_inactive"
            ? t.pinInactiveHidden
            : t.pinActiveHidden;
        const scheduleText = formatAccessSchedule(this.info, this._hass?.config?.time_zone, this._hass?.language || "es", t);
        const grid = this.$("access-meta-grid");
        grid.replaceChildren();
        for (const [lbl, val] of [
          [t.accessLabel, accessName],
          [t.typeLabel, typeLabel || "-"],
          [t.scheduleLabel, scheduleText],
          [t.pinLabel, pinText],
        ]) {
          const box = document.createElement("div");
          box.className = "access-meta-item";
          const k = document.createElement("span");
          k.className = "access-meta-label";
          k.textContent = lbl;
          const v = document.createElement("span");
          v.className = "access-meta-value";
          v.textContent = val;
          box.append(k, v);
          grid.append(box);
        }
      }
    }

    const hasOriginKey = this.info.credentials.some(c => c.origin === this.info.origin);
    const showOriginCard = !supported && Boolean(this.info.origin) && !disabledFeature;
    this.$("origin-card").hidden = !showOriginCard;
    this.$("browser").textContent = t.browser;
    this.$("browser").hidden = !showOriginCard;
    const secure = this.$("secure");
    secure.href = this.info.origin
      ? this.info.origin + (hasOriginKey ? "/yale-access?view=my-access" : "/yale-access?view=my-access&add=1")
      : "";
    secure.textContent = t.open;
    secure.hidden = !showOriginCard;

    const registrationFirst = Boolean(supported && this.info.eligible && (!hasOriginKey || this._preferAddFirst));
    const viewEl = this.$("passkey-view");
    const heroCard = this.$("hero-card");
    const keysCard = this.$("keys-card");
    if (viewEl && heroCard && keysCard && accessCard && typeof viewEl.replaceChildren === "function") {
      if (registrationFirst) viewEl.replaceChildren(keysCard, heroCard, accessCard);
      else viewEl.replaceChildren(heroCard, keysCard, accessCard);
    }

    this.$("cred-count").textContent = String(this.info.credentials.length);
    const list = this.$("credentials");
    list.replaceChildren();
    if (!this.info.credentials.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = t.empty;
      list.append(empty);
    }
    for (const credential of this.info.credentials) {
      const row = document.createElement("div");
      row.className = "credential";
      const iconKind = resolveDeviceIcon(credential);
      row.setAttribute?.("data-device", iconKind);
      const label = document.createElement("strong"); label.textContent = credential.name;
      const meta = document.createElement("small");
      const mismatch = Boolean(this.info.origin && credential.origin && credential.origin !== this.info.origin);
      if (mismatch) {
        meta.textContent = `${t.otherOrigin} · ${credential.origin}`;
        meta.setAttribute?.("data-mismatch", "true");
      } else {
        meta.textContent = t[`dev_${iconKind}`] || t.dev_passkey;
      }
      const button = document.createElement("button"); button.textContent = t.revoke;
      button.disabled = Boolean(this.busy);
      button.onclick = () => this.revoke(credential.credential_id);
      row.append(label, meta, button); list.append(row);
    }
    this.$("lock").disabled = Boolean(this.busy);
    this.$("refresh").disabled = Boolean(this.busy);
    this.$("name").disabled = Boolean(this.busy);
    this.$("register").disabled = Boolean(this.busy) || !supported || !this.info.eligible;
    const hideUnlock = !supported || disabledFeature || !hasOriginKey;
    this.$("unlock").hidden = hideUnlock;
    this.$("unlock").disabled = Boolean(this.busy) || !supported || !this.info.eligible || !hasOriginKey;
    this.$("content").hidden = !showOriginCard && hideUnlock;
    this.renderAddDrawer();
  }
  async ceremony(registering) {
    if (this.busy || !this.supported() || !this.info.eligible) return;
    if (registering && !this.$("name").value.trim()) {
      this.flagNameError();
      return;
    }
    this.setFingerprintState("static");
    this.busy = true; this.render(); this.abort = new AbortController();
    this.updateNotice(this.text.waiting, "");
    let notice;
    let tone = "";
    try {
      const start = await this.api(
        registering ? "register_begin" : "unlock_begin",
        registering ? { name: this.$("name").value.trim(), device_type: detectDeviceType() } : {},
      );
      const options = { publicKey: optionsFromJSON(start.public_key), signal: this.abort.signal };
      const credential = registering ? await navigator.credentials.create(options) : await navigator.credentials.get(options);
      const result = await this.api(registering ? "register_finish" : "unlock_finish", { transaction_id: start.transaction_id, credential: credentialJSON(credential, registering) });
      notice = this.text[result.status] || this.text.error;
      if (["registered", "unlocked", "already_unlocked"].includes(result.status)) {
        tone = "ok";
        if (registering) {
          this.showAddForm = false;
          this._preferAddFirst = false;
          this.managementDirty = true;
        }
      } else {
        tone = "danger";
      }
    } catch (error) {
      notice = ["NotAllowedError", "AbortError"].includes(error.name) ? this.text.canceled : this.message(error);
      tone = "danger";
    } finally {
      this.busy = false; this.abort = null;
      await this.refresh();
      this.updateNotice(notice, tone);
      if (tone === "ok") this.setFingerprintState("ok", { autoResetMs: 3200 });
      else if (tone === "danger") this.setFingerprintState("err", { autoResetMs: 2800 });
    }
  }
  async revoke(credentialId) {
    if (this.busy || !window.confirm(this.text.confirmRevoke)) return;
    this.busy = true; this.render();
    let notice;
    let tone = "";
    try {
      await this.api("revoke", { credential_id: credentialId });
      notice = this.text.revoked; tone = "ok";
      this.managementDirty = true;
    }
    catch (error) { notice = this.message(error); tone = "danger"; }
    finally { this.busy = false; await this.refresh(); this.updateNotice(notice, tone); }
  }
}
if (!customElements.get?.("yale-passkey-panel")) {
  customElements.define("yale-passkey-panel", YalePasskeyPanel);
}
