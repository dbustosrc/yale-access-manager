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
async function fixture() {
  let Panel;
  const nodes = new Map(), calls = [];
  const shadow = {getElementById(id) { if (!nodes.has(id)) nodes.set(id, new Element()); return nodes.get(id); }};
  const context = vm.createContext({HTMLElement: class {attachShadow() { this.shadowRoot = shadow; }},
    customElements: {define(name, cls) {assert.equal(name, "yale-native-panel"); Panel = cls;}},
    Option: class {constructor(text, value) {this.textContent = text; this.value = value;}},
    document: {createElement() {return new Element();}}, window: {confirm: () => true, prompt: () => "wrong-fingerprint"}});
  vm.runInContext(source, context);
  const panel = new Panel();
  panel._hass = {callWS: async data => {
    calls.push(data);
    if (data.operation === "locks") return {locks: [{name: "Test lock", entry_id: "entry"}]};
    if (data.operation === "status") return {dry_run: true, users: [{name: "User", user_id: "user"}],
      devices: [{device_id: "device", name: "<img onerror=alert(1)>", fingerprint: "approved-fingerprint", approved: false}]};
    throw Error("Unexpected operation");
  }};
  await panel.load();
  return {panel, calls, nodes};
}
test("native admin panel shows dry run and renders device names as text", async () => {
  const {nodes} = await fixture();
  assert.match(nodes.get("mode").textContent, /PRUEBA/);
  assert.equal(nodes.get("devices").children[0].children[0].textContent, "<img onerror=alert(1)>");
});
test("approval requires independently entered phone fingerprint", async () => {
  const {nodes, calls} = await fixture();
  const approve = nodes.get("devices").children[0].children[3];
  await approve.onclick();
  assert.equal(calls.filter(x => x.operation === "approve").length, 0);
});
