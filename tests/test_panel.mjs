// Exercise the shipped panel with a small DOM fixture; no browser, phone or lock IO.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../custom_components/yale_access_manager/passkey-panel.js", import.meta.url), "utf8");
const origin = "https://ha.example.test";

class Element {
  constructor(key = "") { this.key = key; this.value = ""; this.children = []; this.attrs = {}; }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  removeAttribute(name) { delete this.attrs[name]; }
  replaceChildren(...nodes) {
    this.children = nodes;
    if (this.key === "lock") this.value = nodes[0]?.value || "";
  }
  append(...nodes) { this.children.push(...nodes); }
}
class Shadow {
  constructor() { this.nodes = new Map(); }
  getElementById(key) {
    if (!this.nodes.has(key)) this.nodes.set(key, new Element(key));
    return this.nodes.get(key);
  }
  querySelector(key) { return this.getElementById(key); }
}

async function fixture({ eligible = true, supported = true, cancel = false, account = "user-1", search = "", userAgent = "", userAgentData = null } = {}) {
  let Panel;
  const calls = [];
  const prompts = [];
  const info = { origin, eligible, reason: "access_not_linked", credentials: [{ credential_id: "a2V5", name: "<img onerror=alert(1)>", origin }] };
  const binary = () => new Uint8Array([1, 2, 3]).buffer;
  const credential = () => ({ id: "a2V5", rawId: binary(), type: "public-key", response: {
    clientDataJSON: binary(), attestationObject: binary(), authenticatorData: binary(), signature: binary(),
    userHandle: binary(), getTransports: () => ["internal"],
  } });
  async function prompt(kind, options) {
    prompts.push({ kind, options });
    if (cancel) { const error = new Error("Canceled"); error.name = "NotAllowedError"; throw error; }
    return credential();
  }
  const context = vm.createContext({
    HTMLElement: class { attachShadow() { this.shadowRoot = new Shadow(); } },
    customElements: { define(name, value) { assert.equal(name, "yale-passkey-panel"); Panel = value; } },
    document: { createElement: tag => new Element(tag) },
    Option: class { constructor(text, value) { this.textContent = text; this.value = value; } },
    window: { isSecureContext: true, PublicKeyCredential: supported ? class {} : undefined, confirm: () => true },
    location: { origin, pathname: "/yale-access", search },
    navigator: { userAgent, userAgentData, credentials: { create: options => prompt("create", options), get: options => prompt("get", options) } },
    AbortController, Uint8Array, atob, btoa,
  });
  vm.runInContext(source.replace(/^import "\.\/management-panel\.js(?:\?[^"]*)?";$/m, ""), context);
  const panel = new Panel();
  panel.hass = { language: "es", user: { id: account }, callWS: async request => {
    calls.push(request);
    if (request.operation === "locks") return { locks: [{ entry_id: "entry", name: "Test lock" }] };
    if (request.operation === "status") return structuredClone(info);
    if (request.operation.endsWith("_begin")) return { transaction_id: "request", public_key: {
      challenge: "Y2hhbGxlbmdl", user: request.operation === "register_begin" ? { id: "dXNlcg", name: "user" } : undefined,
      allowCredentials: [{ id: "a2V5", type: "public-key" }], userVerification: "required",
    } };
    if (request.operation === "unlock_finish") return { status: "unlocked" };
    if (request.operation === "register_finish") return { status: "registered" };
    if (request.operation === "revoke") return { status: "revoked" };
    throw new Error("Unexpected operation");
  } };
  await panel.load();
  return { panel, calls, prompts, info };
}

test("unlinked user sees a denial and cannot start a passkey prompt", async () => {
  const { panel, calls, prompts } = await fixture({ eligible: false });
  assert.equal(panel.$("unlock").disabled, true);
  assert.equal(panel.$("register").disabled, true);
  assert.match(panel.$("notice").textContent, /no tienen un acceso Yale vinculado/);
  await panel.ceremony(false);
  assert.equal(prompts.length, 0);
  assert.equal(calls.some(call => call.operation.endsWith("_begin")), false);
});

test("unlock sends a serialized assertion to its own transaction, without user/target input", async () => {
  const { panel, calls, prompts } = await fixture();
  await panel.ceremony(false);
  assert.equal(prompts.length, 1);
  assert.equal(prompts[0].kind, "get");
  assert.equal(prompts[0].options.publicKey.userVerification, "required");
  const finish = calls.find(call => call.operation === "unlock_finish");
  assert.equal(finish.entry_id, "entry");
  assert.equal(finish.transaction_id, "request");
  assert.equal(typeof finish.credential.response.signature, "string");
  assert.equal("entity_id" in finish, false);
  assert.equal("user_id" in finish, false);
  assert.match(panel.$("notice").textContent, /Bluetooth confirmó/);
});

test("registration and revocation use the integration backend", async () => {
  const { panel, calls, prompts } = await fixture();
  await panel.ceremony(true);
  assert.equal(prompts[0].kind, "create");
  const finish = calls.find(call => call.operation === "register_finish");
  assert.equal(typeof finish.credential.response.attestationObject, "string");
  assert.match(panel.$("notice").textContent, /Passkey registrada/);
  await panel.revoke("a2V5");
  assert.equal(calls.find(call => call.operation === "revoke").credential_id, "a2V5");
});

test("cancellation never completes an unlock request", async () => {
  const { panel, calls } = await fixture({ cancel: true });
  await panel.ceremony(false);
  assert.equal(calls.some(call => call.operation === "unlock_finish"), false);
  assert.match(panel.$("notice").textContent, /cancelada/);
});

test("unsupported Companion WebView offers canonical browser address without prompting", async () => {
  const { panel, prompts, info } = await fixture({ supported: false });
  assert.equal(panel.$("unlock").hidden, true);
  assert.equal(panel.$("unlock").disabled, true);
  assert.equal(panel.$("add-toggle").hidden, true);
  assert.equal(panel.$("secure").href, origin + "/yale-access?view=my-access");
  assert.equal(panel.$("secure").hidden, false);
  info.credentials = [];
  await panel.refresh();
  assert.equal(panel.$("secure").href, origin + "/yale-access?view=my-access&add=1");
  assert.equal(panel.$("unlock").hidden, true);
  await panel.ceremony(false);
  assert.equal(prompts.length, 0);
});

test("credential names are rendered as text, not HTML", async () => {
  const { panel } = await fixture();
  const row = panel.$("credentials").children[0];
  assert.equal(row.children[0].textContent, "<img onerror=alert(1)>");
  assert.equal(row.children[0].innerHTML, undefined);
});

test("admin opening with locks opens unified accesses view without flashing noLocks notice", async () => {
  const { panel } = await fixture();
  panel._hass.user.is_admin = true;
  await panel.load();
  assert.equal(panel.view, "accesses");
  assert.equal(panel.$("admin-nav").hidden, false);
  assert.equal(panel.$("accesses-tab").attrs["aria-pressed"], "true");
  assert.equal(panel.$("notice").textContent, "");
  panel.selectView("settings");
  assert.equal(panel.view, "settings");
  assert.equal(panel.$("settings-tab").attrs["aria-pressed"], "true");
  assert.equal(panel.management.context.tab, "settings");
  assert.equal(panel.management.context.externalTabs, true);
  panel.selectView("passkeys");
  assert.equal(panel.view, "passkeys");
  assert.equal(panel.$("passkey-tab").attrs["aria-pressed"], "true");
});

test("my access view displays linked access card with schedule and hidden PIN status", async () => {
  const { panel, info } = await fixture();
  panel.style = {};
  panel.hass = { ...panel._hass, themes: { darkMode: true }, user: { ...panel._hass.user, is_admin: true } };
  assert.equal(panel.style.colorScheme, "dark");
  panel.hass = { ...panel._hass, themes: { darkMode: false }, user: { ...panel._hass.user, is_admin: true } };
  assert.equal(panel.style.colorScheme, "light");
  await panel.load();
  assert.equal(panel.$("passkey-tab").textContent, "Mi acceso");

  info.access_name = "Synthetic Guest";
  info.access_type = "recurring";
  info.access_managed = true;
  info.access_schedule = { access_type: "recurring", weekdays: ["MO", "WE"], start_time: "09:00:00", end_time: "13:00:00" };
  await panel.refresh();
  assert.equal(panel.$("access-card").hidden, false);
  assert.equal(panel.$("access-origin-badge").textContent, "Administrado");
  const values = panel.$("access-meta-grid").children.map(item => item.children[1].textContent);
  assert.equal(values[0], "Synthetic Guest");
  assert.equal(values[1], "Semanal");
  assert.match(values[2], /09:00–13:00/);
  assert.match(values[3], /oculto por seguridad/);
});

test("disabled passkeys with empty origin hides secure browser link", async () => {
  const { panel, info } = await fixture({ eligible: false, supported: false });
  info.origin = "";
  info.reason = "unlock_not_ready";
  info.credentials = [];
  await panel.refresh();
  assert.equal(panel.$("secure").hidden, true);
  assert.equal(panel.$("origin-card").hidden, true);
});

test("passkey rows assign matching device icon from device_type and legacy name", async () => {
  const { panel, info } = await fixture();
  info.credentials = [
    { credential_id: "c1", name: "Dispositivo A", origin, device_type: "phone" },
    { credential_id: "c2", name: "MacBook Pro", origin },
    { credential_id: "c3", name: "YubiKey 5C", origin: "https://old.example.test", device_type: "security_key" },
  ];
  await panel.refresh();
  const rows = panel.$("credentials").children;
  assert.equal(rows[0].attrs["data-device"], "phone");
  assert.equal(rows[0].children[1].textContent, "Teléfono");
  assert.equal(rows[1].attrs["data-device"], "desktop");
  assert.equal(rows[1].children[1].textContent, "Computadora");
  assert.equal(rows[2].attrs["data-device"], "security_key");
  assert.equal(rows[2].children[1].attrs["data-mismatch"], "true");
  assert.match(rows[2].children[1].textContent, /Otro origen · https:\/\/old\.example\.test/);
});

test("single lock shows static lock badge without select dropdown, multiple locks show select", async () => {
  const { panel } = await fixture();
  assert.equal(panel.$("lock").hidden, true);
  assert.equal(panel.$("lock").value, "entry");
  assert.equal(panel.$("lock-badge").hidden, false);
  assert.equal(panel.$("lock-badge").textContent, "Test lock");

  const origWS = panel._hass.callWS;
  panel._hass.callWS = async req => req.operation === "locks"
    ? { locks: [{ entry_id: "entry-1", name: "Front" }, { entry_id: "entry-2", name: "Back" }] }
    : origWS(req);
  await panel.load();
  assert.equal(panel.$("lock").hidden, false);
  assert.equal(panel.$("lock-badge").hidden, true);
});

test("live theme change propagates to management child without recreating or reloading it", async () => {
  const { panel } = await fixture();
  panel.style = {};
  panel.hass = { ...panel._hass, themes: { darkMode: true }, user: { ...panel._hass.user, is_admin: true } };
  await panel.load();
  const mgmt = panel.management;
  let synced = null;
  let loads = 0;
  mgmt.syncTheme = h => { synced = h.themes.darkMode; };
  mgmt.load = () => { loads++; };

  panel.hass = { ...panel._hass, themes: { darkMode: false } };
  assert.equal(panel.style.colorScheme, "light");
  assert.equal(panel.management, mgmt);
  assert.equal(synced, false);
  assert.equal(loads, 0);
});

test("registering or revoking a passkey invalidates management snapshot upon returning to accesses", async () => {
  const { panel } = await fixture();
  panel._hass.user.is_admin = true;
  await panel.load();
  let loads = 0;
  panel.management.load = () => { loads++; };

  panel.selectView("passkeys");
  await panel.refresh();
  await panel.ceremony(true);
  assert.equal(panel.managementDirty, true);
  assert.equal(loads, 0);

  panel.selectView("accesses");
  assert.equal(loads, 1);
  assert.equal(panel.managementDirty, false);

  panel.selectView("passkeys");
  await panel.revoke("a2V5");
  assert.equal(panel.managementDirty, true);
  panel.selectView("accesses");
  assert.equal(loads, 2);
});

test("deep link ?view=my-access&add=1 opens Mi acceso for admins with registration card first in DOM", async () => {
  const { panel } = await fixture({
    search: "?view=my-access&add=1",
    userAgent: "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
  });
  panel._hass.user.is_admin = true;
  await panel.load();
  assert.equal(panel.view, "passkeys");
  assert.equal(panel.$("add-drawer").hidden, false);
  assert.equal(panel.$("name").value, "Firefox Android");
  assert.equal(panel.$("passkey-view").children[0].key, "keys-card");
  assert.equal(panel.$("passkey-view").children[1].key, "hero-card");
});

test("high-entropy userAgentData model overrides generic fallback device name", async () => {
  const { panel } = await fixture({
    userAgent: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/133.0.0.0 Mobile Safari/537.36",
    userAgentData: { getHighEntropyValues: async () => ({ model: "Pixel 9 Pro", platform: "Android" }) },
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(panel.$("name").value, "Pixel 9 Pro");
});

test("supported browser hides unlock button until a passkey exists for the active origin", async () => {
  const { panel, info } = await fixture();
  assert.equal(panel.$("unlock").hidden, false);
  assert.equal(panel.$("add-toggle").hidden, false);

  info.credentials = [];
  await panel.refresh();
  assert.equal(panel.$("unlock").hidden, true);
  assert.equal(panel.$("content").hidden, true);
  assert.equal(panel.$("add-toggle").hidden, false);
});

test("biometric emblem runs init on entry, ok on unlock approval, and err with shake on rejection", async () => {
  const { panel } = await fixture();
  assert.equal(panel.$("emblem").attrs["data-fp-state"], "init");

  await panel.ceremony(false);
  assert.equal(panel.$("emblem").attrs["data-fp-state"], "ok");
  assert.equal(panel.$("emblem").attrs["data-tone"], "ok");

  const rejected = await fixture({ cancel: true });
  await rejected.panel.ceremony(false);
  assert.equal(rejected.panel.$("emblem").attrs["data-fp-state"], "err");
  assert.equal(rejected.panel.$("emblem").attrs["data-tone"], "danger");
  assert.equal(rejected.panel.$("emblem").attrs["data-shake"], "true");
});
