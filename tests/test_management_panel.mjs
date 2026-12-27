// Exercise the shipped administration component; no server or physical lock IO.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../custom_components/yale_access_manager/management-panel.js", import.meta.url), "utf8");
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.value = ""; this.checked = false; this.hidden = false; }
  setAttribute(key, value) { this.attrs[key] = String(value); if (key === "id") this.id = value; if (key === "name") this.name = value; if (key === "type") this.type = value; }
  append(...children) { this.children.push(...children); if (this.tag === "select" && !this.value) this.value = this.children[0]?.value || ""; }
  replaceChildren(...children) { this.children = []; this.value = ""; this.append(...children); }
  focus() {} reportValidity() { return true; }
  querySelectorAll(selector) { return this.children.flatMap(c => [...(selector.split(",").includes(c.tag) ? [c] : []), ...c.querySelectorAll(selector)]); }
}
class Shadow extends Element {
  constructor() { super("shadow"); for (const id of ["tabs", "notice", "body", "editor"]) { const e = new Element("div"); e.id = id; this.append(e); } }
  getElementById(id) { return this.querySelectorAll("div,input,select,form,button").find(e => e.id === id); }
}
const snapshot = () => ({
  accesses: [{ access_id: "external:one", name: "<img onerror=alert(1)>", state: "loaded", managed: false, operation: "read_only", identity_valid: true },
    { access_id: "owned", name: "Synthetic Guest", state: "disabled", managed: true, operation: "ready", identity_valid: true,
      form: { name: "Synthetic Guest", access_type: "temporary", starts_at: "2026-12-27T18:00:00Z", ends_at: "2026-12-27T19:00:00Z" } }],
  people: [{ value: "person.one", label: "Same name" }, { value: "person.two", label: "Same name" }],
  phones: [{ value: "phone-one", label: "One", user_id: "user-one" }, { value: "phone-two", label: "Two", user_id: "user-two" }],
  bluetooth_locks: [{ value: "lock.synthetic", label: "Bluetooth" }],
  settings: { show_sidebar: false, passkey_enabled: true, passkey_origin: "https://ha.example.test", bluetooth_entity_id: "lock.synthetic" },
});
async function fixture({ admin = true, language = "es", handler } = {}) {
  let Panel;
  const calls = [];
  const context = vm.createContext({
    HTMLElement: class { attachShadow() { this.shadowRoot = new Shadow(); } },
    customElements: { define(name, component) { assert.equal(name, "yale-management-panel"); Panel = component; } },
    document: { createElement: tag => new Element(tag) },
    Option: class extends Element { constructor(label, value) { super("option"); this.textContent = label; this.value = value; } },
    Intl, Date, window: { confirm: () => true },
  });
  vm.runInContext(source + "\nglobalThis.rules = { actionsFor, localDate };", context);
  const panel = new Panel();
  const hass = { language, user: { id: "admin", is_admin: admin }, config: { time_zone: "America/Guayaquil" },
    states: { "person.one": { attributes: { user_id: "user-one" } }, "person.two": { attributes: { user_id: "user-two" } } },
    callWS: async call => { calls.push(call); if (handler) return handler(call); return call.operation === "snapshot" ? snapshot() : { status: "completed" }; } };
  panel.context = { hass, entryId: "one" };
  await new Promise(resolve => setImmediate(resolve));
  const field = key => panel.shadowRoot.querySelectorAll("input,select").find(e => e.name === key);
  const form = () => panel.shadowRoot.querySelectorAll("form").at(-1);
  return { panel, calls, hass, rules: context.rules, field, form };
}

test("non-admin component never requests guest metadata", async () => {
  const { panel, calls } = await fixture({ admin: false });
  assert.equal(calls.length, 0); assert.match(panel.$("notice").textContent, /administradora/);
});
test("external access has identity-link actions without edit/delete controls", async () => {
  const { panel, rules } = await fixture();
  assert.deepEqual([...rules.actionsFor(snapshot().accesses[0])], ["bind_person"]);
  const heading = panel.shadowRoot.querySelectorAll("h3")[0];
  assert.equal(heading.textContent, "<img onerror=alert(1)>");
  assert.equal(panel.shadowRoot.querySelectorAll("img").length, 0);
  assert.deepEqual([...rules.actionsFor({ managed: true, operation: "unknown" })], ["bind_person", "reconcile_access", "cancel_pending_access"]);
});
test("create clears PIN before awaiting server and blocks duplicate submission", async () => {
  let release;
  const { panel, calls, field, form } = await fixture({ handler: call => call.operation === "snapshot" ? snapshot() : new Promise(resolve => { release = resolve; }) });
  panel.edit("create_access"); field("name").value = "Synthetic"; field("pin").value = "234567";
  field("access_type").value = "always"; field("access_type").onchange();
  const submit = form().onsubmit;
  submit({ preventDefault() {} }); submit({ preventDefault() {} });
  assert.equal(field("pin").value, "");
  const commands = calls.filter(c => c.operation === "create_access"); assert.equal(commands.length, 1);
  assert.equal(commands[0].data.access_type, "always"); assert.equal("starts_at" in commands[0].data, false);
  release({ status: "completed" }); await new Promise(resolve => setImmediate(resolve));
  assert.equal(panel.$("editor").hidden, true);
});
test("recurring editor submits weekdays and same-day times through shared API", async () => {
  const { panel, calls, field, form } = await fixture();
  panel.edit("create_access"); field("name").value = "Synthetic"; field("pin").value = "234567";
  field("access_type").value = "recurring"; field("access_type").onchange();
  field("MO").checked = true; field("start_time").value = "09:00"; field("end_time").value = "17:00";
  form().onsubmit({ preventDefault() {} }); await new Promise(resolve => setImmediate(resolve));
  const data = calls.find(c => c.operation === "create_access").data;
  assert.deepEqual([...data.weekdays], ["MO"]); assert.equal(data.start_time, "09:00"); assert.equal("starts_at" in data, false);
});
test("linking uses person and phone identifiers even when names are identical", async () => {
  const { panel, field, calls, form } = await fixture();
  panel.edit("bind_person", snapshot().accesses[0]);
  field("person_entity_id").value = "person.two"; field("person_entity_id").onchange();
  assert.deepEqual(field("notification_entry_id").children.map(e => e.value), ["", "phone-two"]);
  field("notification_entry_id").value = "phone-two"; form().onsubmit({ preventDefault() {} });
  await new Promise(resolve => setImmediate(resolve));
  const data = calls.find(c => c.operation === "bind_person").data;
  assert.equal(data.person_entity_id, "person.two"); assert.equal(data.notification_entry_id, "phone-two");
});
test("settings accept arbitrary trusted origin and explicit hidden sidebar", async () => {
  const { panel, field, calls, form } = await fixture({ language: "en" });
  panel.tab = "settings"; panel.render();
  field("passkey_origin").value = "https://another.example.org:8443"; field("show_sidebar").checked = false;
  await form().onsubmit({ preventDefault() {} });
  const data = calls.find(c => c.operation === "settings").data;
  assert.equal(data.passkey_origin, "https://another.example.org:8443"); assert.equal(data.show_sidebar, false);
  assert.equal(panel.$("notice").textContent, "Changes saved.");
});
test("temporary defaults use HA timezone and stale snapshot cannot cross lock selection", async () => {
  const { rules } = await fixture();
  assert.equal(rules.localDate("2026-12-27T18:00:00Z", "America/Guayaquil"), "2026-12-27T13:00:00");
  let resolveFirst;
  const first = snapshot(); first.accesses[0].name = "Old lock";
  const { panel, hass } = await fixture({ handler: call => call.entry_id === "one" ? new Promise(resolve => { resolveFirst = resolve; }) : snapshot() });
  panel.context = { hass, entryId: "two" }; await new Promise(resolve => setImmediate(resolve));
  resolveFirst(first); await new Promise(resolve => setImmediate(resolve));
  assert.notEqual(panel.info.accesses[0].name, "Old lock");
});
