/* WebAuthn serialization adapted from vlcak/home-assistant-protected-actions
 * 427a1af7c6671d5029a3b926b94c9d5ee2140ccb, Apache-2.0; modified for Yale.
 * See NOTICE and licenses/Apache-2.0.txt. No private keys or biometrics reach HA.
 */
import "./management-panel.js";

const words = {
  es: {
    title: "Yale Access Manager", lock: "Cerradura", refresh: "Actualizar", manage: "Administración", passkeys: "Mis passkeys y apertura",
    add: "Registrar passkey", unlock: "Verificar y desbloquear", revoke: "Revocar",
    name: "Nombre de la passkey", defaultName: "Mi teléfono", credentials: "Mis passkeys",
    empty: "No tienes passkeys registradas para esta cerradura.",
    noLocks: "El administrador debe habilitar el desbloqueo por passkey en Configurar → Desbloqueo con passkey.",
    ready: "Tu acceso permite continuar. Se comprobará de nuevo antes de desbloquear.",
    browser: "Usa la dirección HTTPS configurada en un navegador compatible con passkeys. En Android, abre Chrome si Companion no ofrece esta función.",
    open: "Abrir dirección segura", waiting: "Esperando la verificación del teléfono…",
    confirmRevoke: "¿Revocar esta passkey?", registered: "Passkey registrada.", revoked: "Passkey revocada.",
    unlocked: "La entidad Bluetooth confirmó que la cerradura está desbloqueada.",
    unconfirmed: "No se pudo confirmar el desbloqueo. Comprueba el estado de la puerta antes de volver a solicitarlo. No se reintentó por August.",
    already_unlocked: "La cerradura ya está desbloqueada.",
    canceled: "Verificación cancelada o no disponible. No se envió el desbloqueo.",
    error: "No se pudo completar la operación.",
    access_not_linked: "Tu cuenta y persona no tienen un acceso Yale vinculado a esta cerradura.",
    ambiguous_person: "La vinculación de tu persona es ambigua. Consulta al administrador.",
    access_inactive: "Tu acceso Yale está desactivado, vencido o ya no está disponible. Consulta al administrador.",
    outside_schedule: "Estás fuera del día u horario autorizado para tu acceso Yale.",
    schedule_unverifiable: "No se puede comprobar el horario o la zona horaria del acceso.",
    access_changed: "El acceso o sus vínculos cambiaron durante la verificación. Solicita una nueva comprobación.",
    identity_changed: "La identidad del acceso Yale cambió. Consulta al administrador.",
    invalid_bluetooth_lock: "La entidad Bluetooth no corresponde a esta cerradura o es el control de modo seguro.",
    bluetooth_unavailable: "La cerradura Bluetooth no está disponible para desbloquear.",
    invalid_verification: "La verificación no es válida para esta solicitud y usuario.",
    verification_expired: "La solicitud de verificación venció. Inicia una nueva.",
    passkey_required: "Registra una passkey antes de solicitar el desbloqueo.",
    credential_exists: "Esta passkey ya está registrada.", credential_limit: "Puedes registrar hasta 10 passkeys por usuario y cerradura.",
    unlock_not_ready: "El desbloqueo con passkey no está habilitado o la integración se está recargando.",
    operation_pending: "Existe una operación de acceso sin resolver. Consulta al administrador.",
    active_code_lease: "Hay un código de un solo uso activo para este acceso. Espera a que se consuma o finalice antes de usar la passkey.",
    access_denied: "Tu cuenta no tiene permiso para esta operación.",
    cannot_connect: "No se pudo consultar Yale para verificar los permisos actuales.",
    rate_limited: "Yale está limitando las consultas. Inténtalo más tarde.",
    source_auth: "El administrador debe volver a autenticar la cuenta August.",
    source_unavailable: "La cuenta August no está disponible para comprobar los accesos.",
  },
  en: {
    title: "Yale Access Manager", lock: "Lock", refresh: "Refresh", manage: "Administration", passkeys: "My passkeys and unlock", add: "Register passkey",
    unlock: "Verify and unlock", revoke: "Revoke", name: "Passkey name", defaultName: "My phone",
    credentials: "My passkeys", empty: "You have no passkeys registered for this lock.",
    noLocks: "An administrator must enable passkey unlocking in Configure → Passkey unlocking.",
    ready: "Your access is eligible. It will be checked again before unlocking.",
    browser: "Use the configured HTTPS address in a browser supporting passkeys. On Android, open Chrome if Companion does not expose this feature.",
    open: "Open secure address", waiting: "Waiting for phone verification…",
    confirmRevoke: "Revoke this passkey?", registered: "Passkey registered.", revoked: "Passkey revoked.",
    unlocked: "The Bluetooth entity confirmed that the lock is unlocked.",
    unconfirmed: "Unlocking could not be confirmed. Check the door state before another request. No August fallback was attempted.",
    already_unlocked: "The lock is already unlocked.",
    canceled: "Verification was canceled or unavailable. No unlock was sent.", error: "The operation could not be completed.",
    access_not_linked: "Your account and person have no Yale access linked to this lock.",
    ambiguous_person: "Your person linkage is ambiguous. Contact the administrator.",
    access_inactive: "Your Yale access is disabled, expired or no longer available. Contact the administrator.",
    outside_schedule: "Your Yale access does not permit entry on this day or at this time.",
    schedule_unverifiable: "The access schedule or lock timezone cannot be verified.",
    access_changed: "The access or its links changed during verification. Start a new request.",
    identity_changed: "The Yale access identity changed. Contact the administrator.",
    invalid_bluetooth_lock: "The Bluetooth entity belongs to a different lock or controls secure mode.",
    bluetooth_unavailable: "The Bluetooth lock is unavailable for unlocking.",
    invalid_verification: "Verification is invalid for this request and user.",
    verification_expired: "The verification request expired. Start a new request.",
    passkey_required: "Register a passkey before requesting an unlock.",
    credential_exists: "This passkey is already registered.", credential_limit: "Up to 10 passkeys are allowed per user and lock.",
    unlock_not_ready: "Passkey unlocking is disabled or the integration is reloading.",
    operation_pending: "An access operation is unresolved. Contact the administrator.",
    active_code_lease: "A one-use code is active for this access. Wait until it is consumed or finishes before using a passkey.",
    access_denied: "Your account is not allowed to perform this operation.",
    cannot_connect: "Yale could not be reached to verify current permissions.", rate_limited: "Yale is limiting requests. Try later.",
    source_auth: "An administrator must reauthenticate the August account.",
    source_unavailable: "The August account is unavailable for checking access permissions.",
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

class YalePasskeyPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;color:var(--primary-text-color);background:var(--primary-background-color);min-height:100%;box-sizing:border-box}
      main{max-width:900px;margin:auto;padding:24px 20px 48px}header{display:flex;align-items:center;gap:8px}h1{font-size:1.5rem}h2{font-size:1.1rem;margin-top:28px}
      label{display:block;margin:18px 0 8px}select,input,button{box-sizing:border-box;font:inherit;min-height:44px;border-radius:8px}
      select,input{width:100%;padding:10px;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color)}
      button{padding:10px 16px;margin:12px 8px 0 0;cursor:pointer;background:var(--primary-color);color:var(--text-primary-color,#fff);border:0}
      button:disabled{opacity:.5;cursor:default}p{line-height:1.5}.message{padding:14px;border:1px solid var(--divider-color);border-radius:8px;white-space:pre-wrap}
      .credential{padding:12px 0;border-bottom:1px solid var(--divider-color);overflow-wrap:anywhere}small{display:block;color:var(--secondary-text-color)}
      a{color:var(--primary-color);overflow-wrap:anywhere}[hidden]{display:none!important}
    </style><main>
      <header><ha-menu-button></ha-menu-button><h1></h1></header><label id="lock-label" for="lock"></label><select id="lock"></select>
      <nav id="admin-nav" hidden><button id="manage-tab"></button><button id="passkey-tab"></button></nav>
      <section id="management" hidden></section><section id="passkey-view">
      <button id="refresh"></button><p id="notice" class="message" role="status" aria-live="polite"></p>
      <section id="content" hidden><p id="eligibility"></p><p id="browser" hidden></p><a id="secure" target="_blank" rel="noopener" hidden></a>
        <button id="unlock"></button><h2></h2><div id="credentials"></div>
        <label id="name-label" for="name"></label><input id="name" maxlength="80" autocomplete="off"><button id="register"></button>
      </section></section></main>`;
    this.$("lock").onchange = () => this.view === "manage" ? this.syncManagement() : this.refresh();
    this.$("refresh").onclick = () => this.refresh();
    this.$("register").onclick = () => this.ceremony(true);
    this.$("unlock").onclick = () => this.ceremony(false);
    this.$("manage-tab").onclick = () => this.selectView("manage");
    this.$("passkey-tab").onclick = () => { this.selectView("passkeys"); this.refresh(); };
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  get text() { return words[this._hass?.language?.startsWith("es") ? "es" : "en"]; }
  set hass(value) {
    const changed = this._hass?.user?.id !== value.user?.id;
    this._hass = value;
    if (changed) {
      this.$("management").replaceChildren(); this.management = null;
    }
    this.shadowRoot.querySelector("ha-menu-button").hass = value;
    if (changed && this.isConnected) this.load();
    if (!value.user?.is_admin) {
      this.$("management").replaceChildren(); this.$("management").hidden = true;
      this.$("admin-nav").hidden = true; this.$("passkey-view").hidden = false;
    }
  }
  connectedCallback() { if (this._hass) this.load(); }
  disconnectedCallback() { this.abort?.abort(); }
  async api(operation, data = {}) {
    return this._hass.callWS({ type: "yale_access_manager/passkey", operation, entry_id: this.$("lock").value, ...data });
  }
  message(error) {
    return this.text[error?.code] || error?.message || this.text.error;
  }
  async load() {
    const generation = this.loadGeneration = (this.loadGeneration || 0) + 1;
    this.loading = true;
    const t = this.text;
    this.shadowRoot.querySelector("h1").textContent = t.title;
    this.shadowRoot.querySelector("h2").textContent = t.credentials;
    for (const [id, key] of [["lock-label", "lock"], ["refresh", "refresh"], ["register", "add"], ["unlock", "unlock"], ["name-label", "name"]]) this.$(id).textContent = t[key];
    this.$("name").value = t.defaultName;
    try {
      const result = await this._hass.callWS({ type: "yale_access_manager/passkey", operation: "locks" });
      if (generation !== this.loadGeneration) return;
      this.$("lock").replaceChildren(...result.locks.map(item => new Option(item.name, item.entry_id)));
      this.view = this._hass.user.is_admin ? "manage" : "passkeys";
      this.selectView(this.view);
      if (result.locks.length && this.view !== "manage") await this.refresh();
      else this.$("notice").textContent = t.noLocks;
    } catch (error) { if (generation === this.loadGeneration) this.$("notice").textContent = this.message(error); }
    finally { if (generation === this.loadGeneration) this.loading = false; }
  }
  async refresh() {
    if (this.busy || !this.$("lock").value) return;
    this.syncManagement();
    this.$("content").hidden = true;
    try {
      const entryId = this.$("lock").value;
      const accountId = this._hass.user.id;
      const info = await this.api("status", { entry_id: entryId });
      if (entryId !== this.$("lock").value || accountId !== this._hass.user.id) return;
      this.info = info;
      this.$("notice").textContent = this.info.eligible ? this.text.ready : (this.text[this.info.reason] || this.text.error);
      this.render();
    } catch (error) { this.$("notice").textContent = this.message(error); }
  }
  selectView(view) {
    const admin = Boolean(this._hass?.user?.is_admin);
    this.view = admin ? view : "passkeys";
    this.$("admin-nav").hidden = !admin;
    this.$("manage-tab").textContent = this.text.manage;
    this.$("passkey-tab").textContent = this.text.passkeys;
    this.$("management").hidden = this.view !== "manage";
    this.$("passkey-view").hidden = this.view === "manage";
    this.syncManagement();
  }
  syncManagement() {
    if (!this._hass?.user?.is_admin || !this.$("lock").value) return;
    if (!this.management) {
      this.management = document.createElement("yale-management-panel");
      this.$("management").replaceChildren(this.management);
    }
    this.management.context = { hass: this._hass, entryId: this.$("lock").value };
  }
  supported() {
    return window.isSecureContext && location.origin === this.info?.origin && Boolean(window.PublicKeyCredential && navigator.credentials?.create && navigator.credentials?.get);
  }
  render() {
    const t = this.text;
    this.$("content").hidden = false;
    this.$("eligibility").textContent = this.info.eligible ? t.ready : (t[this.info.reason] || t.error);
    const supported = this.supported();
    this.$("browser").textContent = t.browser;
    this.$("browser").hidden = supported;
    const secure = this.$("secure");
    secure.href = this.info.origin + "/yale-access";
    secure.textContent = t.open + ": " + secure.href;
    secure.hidden = supported;
    const list = this.$("credentials");
    list.replaceChildren();
    if (!this.info.credentials.length) list.textContent = t.empty;
    for (const credential of this.info.credentials) {
      const row = document.createElement("div"); row.className = "credential";
      const label = document.createElement("strong"); label.textContent = credential.name;
      const origin = document.createElement("small"); origin.textContent = credential.origin;
      const button = document.createElement("button"); button.textContent = t.revoke;
      button.disabled = Boolean(this.busy);
      button.onclick = () => this.revoke(credential.credential_id);
      row.append(label, origin, button); list.append(row);
    }
    this.$("lock").disabled = Boolean(this.busy);
    this.$("refresh").disabled = Boolean(this.busy);
    this.$("name").disabled = Boolean(this.busy);
    this.$("register").disabled = Boolean(this.busy) || !supported || !this.info.eligible;
    this.$("unlock").disabled = Boolean(this.busy) || !supported || !this.info.eligible || !this.info.credentials.some(c => c.origin === this.info.origin);
  }
  async ceremony(registering) {
    if (this.busy || !this.supported() || !this.info.eligible) return;
    this.busy = true; this.render(); this.abort = new AbortController();
    this.$("notice").textContent = this.text.waiting;
    let notice;
    try {
      const start = await this.api(registering ? "register_begin" : "unlock_begin", registering ? { name: this.$("name").value } : {});
      const options = { publicKey: optionsFromJSON(start.public_key), signal: this.abort.signal };
      const credential = registering ? await navigator.credentials.create(options) : await navigator.credentials.get(options);
      const result = await this.api(registering ? "register_finish" : "unlock_finish", { transaction_id: start.transaction_id, credential: credentialJSON(credential, registering) });
      notice = this.text[result.status] || this.text.error;
    } catch (error) {
      notice = ["NotAllowedError", "AbortError"].includes(error.name) ? this.text.canceled : this.message(error);
    } finally {
      this.busy = false; this.abort = null;
      await this.refresh(); this.$("notice").textContent = notice;
    }
  }
  async revoke(credentialId) {
    if (this.busy || !window.confirm(this.text.confirmRevoke)) return;
    this.busy = true; this.render();
    let notice;
    try { await this.api("revoke", { credential_id: credentialId }); notice = this.text.revoked; }
    catch (error) { notice = this.message(error); }
    finally { this.busy = false; await this.refresh(); this.$("notice").textContent = notice; }
  }
}
customElements.define("yale-passkey-panel", YalePasskeyPanel);
