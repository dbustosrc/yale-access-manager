import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../custom_components/yale_access_manager/native-panel.js", import.meta.url), "utf8");
class Element {
  constructor() { this.children = []; this.value = ""; }
  replaceChildren(...nodes) { this.children = nodes; if (nodes[0]?.value) this.value = nodes[0].value; }
  append(...nodes) { this.children.push(...nodes); }
}
async function fixture({approved = false, owner = "user", intent = null, rejected = false} = {}) {
  let Panel;
  const nodes = new Map(), calls = [], navigations = [];
  const shadow = {getElementById(id) { if (!nodes.has(id)) nodes.set(id, new Element()); return nodes.get(id); }};
  const context = vm.createContext({HTMLElement: class {attachShadow() { this.shadowRoot = shadow; }},
    customElements: {define(name, cls) {assert.equal(name, "yale-native-panel"); Panel = cls;}},
    Option: class {constructor(text, value) {this.textContent = text; this.value = value;}},
    document: {createElement() {return new Element();}}, window: {confirm: () => true, prompt: () => "wrong-fingerprint",
      location: {assign: uri => navigations.push(uri)}}});
  vm.runInContext(source, context);
  const panel = new Panel();
  panel._hass = {user: {id: "user"}, callWS: async data => {
    calls.push(data);
    if (data.operation === "locks") return {locks: [{name: "Test lock", entry_id: "entry"}]};
    if (data.operation === "status") return {dry_run: true, users: [{name: "User", user_id: "user"}],
      devices: [{device_id: "d".repeat(32), user_id: owner, name: "<img onerror=alert(1)>", fingerprint: "approved-fingerprint", approved}]};
    if (data.operation === "open") {
      if (rejected) throw new Error("outside_schedule");
      return {status: "ready", dry_run: true, intent_uri: intent || `intent://approve?device=${"d".repeat(32)}&request=${"r".repeat(32)}#Intent;scheme=yaleaccess;package=com.dbustosrc.yaleaccess;end`};
    }
    throw Error("Unexpected operation");
  }};
  await panel.load();
  return {panel, calls, nodes, navigations};
}
test("native admin panel shows dry run and renders device names as text", async () => {
  const {nodes} = await fixture();
  assert.match(nodes.get("mode").textContent, /PRUEBA/);
  assert.equal(nodes.get("devices").children[0].children[0].textContent, "<img onerror=alert(1)>");
});
test("direct authorization navigates from the Companion panel without sending a notification", async () => {
  const {nodes, calls, navigations} = await fixture({approved: true});
  const button = nodes.get("devices").children[0].children.find(x => x.textContent === "Autorizar en este teléfono");
  await button.onclick();
  assert.equal(calls.filter(x => x.operation === "open").length, 1);
  assert.equal(calls.filter(x => x.operation === "request").length, 0);
  assert.equal(navigations.length, 1);
  assert.match(navigations[0], /^intent:\/\/approve\?/);
});
test("another account device has no direct authorization button", async () => {
  const {nodes} = await fixture({approved: true, owner: "other"});
  assert.equal(nodes.get("devices").children[0].children.some(x => x.textContent === "Autorizar en este teléfono"), false);
});
test("denied authorization or a substituted launch URI never opens an application", async () => {
  for (const options of [{rejected: true}, {intent: "https://attacker.test"}, {intent: "intent://approve#Intent;scheme=other;package=other;end"}]) {
    const {nodes, navigations} = await fixture({approved: true, ...options});
    await nodes.get("devices").children[0].children.find(x => x.textContent === "Autorizar en este teléfono").onclick();
    assert.equal(navigations.length, 0);
    assert.ok(nodes.get("notice").textContent);
  }
});
test("approval requires independently entered phone fingerprint", async () => {
  const {nodes, calls} = await fixture();
  const approve = nodes.get("devices").children[0].children[3];
  await approve.onclick();
  assert.equal(calls.filter(x => x.operation === "approve").length, 0);
});
