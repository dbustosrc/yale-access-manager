// Exercise the shipped panel with a small DOM fixture; no browser, phone or lock IO.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../custom_components/yale_access_manager/passkey-panel.js", import.meta.url), "utf8");
const origin = "https://ha.example.test";

class Element {
  constructor(key = "") { this.key = key; this.value = ""; this.children = []; }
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

async function fixture({ eligible = true, supported = true, cancel = false, account = "user-1" } = {}) {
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
    location: { origin }, navigator: { credentials: { create: options => prompt("create", options), get: options => prompt("get", options) } },
    AbortController, Uint8Array, atob, btoa,
  });
  vm.runInContext(source.replace(/^import "\.\/management-panel.js";$/m, ""), context);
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
  const { panel, prompts } = await fixture({ supported: false });
  assert.equal(panel.$("unlock").disabled, true);
  assert.equal(panel.$("secure").href, origin + "/yale-access");
  assert.equal(panel.$("secure").hidden, false);
  await panel.ceremony(false);
  assert.equal(prompts.length, 0);
});

test("credential names are rendered as text, not HTML", async () => {
  const { panel } = await fixture();
  const row = panel.$("credentials").children[0];
  assert.equal(row.children[0].textContent, "<img onerror=alert(1)>");
  assert.equal(row.children[0].innerHTML, undefined);
});
