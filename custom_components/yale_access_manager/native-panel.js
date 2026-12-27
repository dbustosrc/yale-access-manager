/* Administrator enrolment UI. No biometric data, HA tokens or public-key proof in links. */
class YaleNativePanel extends HTMLElement {
  constructor() { super(); this.attachShadow({mode: "open"}); }
  set hass(value) {
    this._hass = value;
    if (!this.started) { this.started = true; this.load().catch(e => this.error(e)); }
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  async api(operation, data = {}) {
    return this._hass.callWS({type: "yale_access_manager/native_admin", operation, entry_id: this.$("lock")?.value, ...data});
  }
  error(error) { if (this.$("notice")) this.$("notice").textContent = error.message || error.code || "Operation failed"; }
  async load() {
    this.shadowRoot.innerHTML = `<style>:host{display:block;padding:24px;max-width:850px;font:16px system-ui;color:var(--primary-text-color)}
      button,select,input{font:inherit;margin:8px;padding:12px}li{margin:16px 0;overflow-wrap:anywhere}small{display:block}button{cursor:pointer}</style>
      <h1>Yale Android · Prototipo</h1><p id="mode"></p><select id="lock"></select><button id="refresh">Actualizar</button>
      <p>Vincula un teléfono desde una invitación de cinco minutos. Compara su huella de clave antes de aprobarlo.</p>
      <select id="user"></select><input id="name" maxlength="80" placeholder="Nombre del teléfono">
      <button id="invite">Descargar invitación</button><p id="notice" role="status"></p><ul id="devices"></ul>`;
    const result = await this.api("locks");
    this.$("lock").replaceChildren(...result.locks.map(x => new Option(x.name, x.entry_id)));
    this.$("refresh").onclick = this.$("lock").onchange = () => this.refresh().catch(e => this.error(e));
    this.$("invite").onclick = () => this.invite().catch(e => this.error(e));
    if (result.locks.length) await this.refresh();
    else this.$("notice").textContent = "Habilita Android nativo en las opciones de Yale Access Manager.";
  }
  async refresh() {
    const result = await this.api("status");
    this.$("mode").textContent = result.dry_run ? "PRUEBA: verifica identidad y permisos; no abre la puerta." : "APERTURA REAL habilitada por el administrador.";
    this.$("user").replaceChildren(...result.users.map(x => new Option(x.name, x.user_id)));
    this.$("devices").replaceChildren();
    for (const device of result.devices) {
      const row = document.createElement("li");
      const title = document.createElement("strong"); title.textContent = device.name;
      const details = document.createElement("small"); details.textContent = `${device.approved ? "Aprobado" : "Pendiente"} · ${device.device_id}`;
      const digest = document.createElement("small"); digest.textContent = `SHA-256: ${device.fingerprint}`;
      row.append(title, details, digest);
      const actions = device.approved ? [
        ...(device.user_id === this._hass.user?.id ? [["Autorizar en este teléfono", "open"]] : []),
        ["Enviar notificación", "request"], ["Revocar", "revoke"],
      ] : [["Aprobar", "approve"], ["Eliminar", "revoke"]];
      for (const [label, operation] of actions) {
        const button = document.createElement("button"); button.textContent = label;
        button.onclick = async () => {
          if (button.disabled) return;
          if (operation === "approve" && window.prompt("Introduce la huella SHA-256 mostrada por el teléfono:") !== device.fingerprint) return;
          if (operation === "revoke" && !window.confirm("¿Revocar este teléfono?")) return;
          button.disabled = true;
          try {
            const r = await this.api(operation, {device_id: device.device_id, ...(operation === "approve" ? {fingerprint: device.fingerprint} : {})});
            if (operation === "open") {
              if (!/^intent:\/\/approve\?device=[A-Za-z0-9_-]{32}&request=[A-Za-z0-9_-]{32}#Intent;scheme=yaleaccess;package=com\.dbustosrc\.yaleaccess;end$/.test(r.intent_uri)) {
                throw new Error("El servidor devolvió un enlace de autorización inválido.");
              }
              this.$("notice").textContent = "Abriendo la app Yale Access. Completa la huella en el teléfono; la solicitud vence en 60 segundos.";
              window.location.assign(r.intent_uri);
            } else {
              this.$("notice").textContent = operation === "request"
                ? "Solicitud enviada a Companion. Toca Verificar en la notificación para abrir la app."
                : r.status;
              await this.refresh();
            }
          }
          catch (e) { this.error(e); } finally { button.disabled = false; }
        };
        row.append(button);
      }
      this.$("devices").append(row);
    }
  }
  async invite() {
    this.$("invite").disabled = true;
    try {
      const result = await this.api("invitation", {user_id: this.$("user").value, name: this.$("name").value});
      const url = URL.createObjectURL(new Blob([JSON.stringify(result)], {type: "application/json"}));
      const link = document.createElement("a"); link.href = url; link.download = "yale-invitation.json"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.$("notice").textContent = "Importa este archivo desde la app Yale Access en cinco minutos. No lo publiques ni lo compartas con otros invitados.";
    } finally { this.$("invite").disabled = false; }
  }
}
customElements.define("yale-native-panel", YaleNativePanel);
