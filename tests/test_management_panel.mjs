// Exercise the shipped administration component; no server or physical lock IO.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../custom_components/yale_access_manager/management-panel.js", import.meta.url), "utf8");
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.listeners = {}; this.value = ""; this.checked = false; this.hidden = false; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type, event = {}) { for (const fn of this.listeners[type] || []) fn({ preventDefault() {}, stopPropagation() {}, ...event }); }
  setAttribute(key, value) { this.attrs[key] = String(value); if (key === "id") this.id = value; if (key === "name") this.name = value; if (key === "type") this.type = value; }
  removeAttribute(key) { delete this.attrs[key]; }
  hasAttribute(key) { return key in this.attrs; }
  append(...children) { for (const child of children) child.parentElement = this; this.children.push(...children); if (this.tag === "select" && !this.value) this.value = this.children[0]?.value || ""; }
  replaceChildren(...children) { for (const child of this.children) child.parentElement = null; this.children = []; this.value = ""; this.append(...children); }
  focus() {
    let root = this; let dialog;
    while (root.parentElement) { if (root.tag === "dialog") dialog = root; root = root.parentElement; }
    if (root.tag === "shadow" && (!dialog || dialog.open)) root.activeElement = this;
  }
  reportValidity() { return true; }
  querySelectorAll(selector) { return this.children.flatMap(c => [...(selector === "*" || selector.split(",").includes(c.tag) ? [c] : []), ...c.querySelectorAll(selector)]); }
}
class Dialog extends Element {
  constructor() { super("dialog"); this.open = false; }
  showModal() { this.open = true; }
  close() { this.open = false; }
}
class Shadow extends Element {
  constructor() { super("shadow"); for (const id of ["tabs", "notice", "body", "editor", "picker"]) { const e = (id === "editor" || id === "picker") ? new Dialog() : new Element("div"); e.id = id; this.append(e); } }
  getElementById(id) { return this.querySelectorAll("*").find(e => e.id === id); }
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
async function fixture({ admin = true, language = "es", handler, nowIso = null } = {}) {
  let Panel;
  const calls = [];
  const FixedDate = nowIso ? class extends Date {
    constructor(...args) { super(...(args.length ? args : [nowIso])); }
    static now() { return Date.parse(nowIso); }
  } : Date;
  const context = vm.createContext({
    HTMLElement: class { attachShadow() { this.shadowRoot = new Shadow(); } },
    customElements: { define(name, component) { assert.equal(name, "yale-management-panel"); Panel = component; } },
    document: { createElement: tag => new Element(tag) },
    Option: class extends Element { constructor(label, value) { super("option"); this.textContent = label; this.value = value; } },
    Intl, Date: FixedDate, window: { confirm: () => true },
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

test("consecutive settings saves compare against latest saved state", async () => {
  const { panel, field, calls, form } = await fixture({ language: "es" });
  panel.tab = "settings"; panel.render();
  field("passkey_enabled").checked = false;
  field("passkey_enabled").onchange();
  await form().onsubmit({ preventDefault() {} });
  field("passkey_enabled").checked = true;
  field("passkey_enabled").onchange();
  await form().onsubmit({ preventDefault() {} });
  const saves = calls.filter(c => c.operation === "settings").map(c => c.data);
  assert.equal(saves.length, 2);
  assert.equal(saves[0].passkey_enabled, false);
  assert.equal(saves[1].passkey_enabled, true);
});

test("waiting and original Yale rejection are announced inside the open dialog", async () => {
  let reject;
  const { panel, field, form } = await fixture({ handler: call => call.operation === "snapshot" ? snapshot() : new Promise((resolve, failure) => { reject = failure; }) });
  panel.edit("create_access"); field("name").value = "Synthetic"; field("pin").value = "234567";
  field("access_type").value = "always"; field("access_type").onchange();
  form().onsubmit({ preventDefault() {} });
  const dialog = panel.$("editor"); const notice = panel.$("editor-notice");
  assert.equal(dialog.open, true);
  assert.equal(notice.textContent, "Actualizando…");
  assert.equal(notice.attrs.role, "status");
  assert.equal(field("pin").value, "");
  reject({ code: "yale_error", message: "Original sanitized Yale rejection" });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(dialog.open, true);
  assert.equal(notice.textContent, "Original sanitized Yale rejection");
  assert.equal(notice.attrs.role, "alert");
  assert.equal(notice.attrs["aria-live"], "assertive");
  assert.equal(field("pin").value, "");
  assert.equal(field("pin").disabled, false);
});

test("details preserve both weekly time window and recurrence for external access", async () => {
  const { panel } = await fixture();
  panel.showDetails({ access_id: "external:weekly", name: "External weekly guest", operation: "read_only",
    schedule: "STARTSEC=32400;ENDSEC=61200", recurrence: "FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE,FR" });
  const values = panel.$("editor").querySelectorAll("dd").map(el => el.textContent);
  assert.ok(values.includes("STARTSEC=32400;ENDSEC=61200"));
  assert.ok(values.includes("FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE,FR"));
});

test("focus is placed after connection on first input or safe destructive action", async () => {
  const { panel, field } = await fixture();
  panel.edit("create_access");
  assert.equal(panel.$("editor").open, true);
  assert.equal(panel.shadowRoot.activeElement, field("name"));
  panel.edit("bind_person", snapshot().accesses[0]);
  assert.equal(panel.shadowRoot.activeElement, field("person_entity_id"));
  panel.edit("cancel_pending_access", { access_id: "pending" });
  assert.equal(panel.shadowRoot.activeElement, field("pin"));
  panel.edit("delete_access", snapshot().accesses[1]);
  assert.equal(panel.shadowRoot.activeElement.textContent, "Cancelar");
  assert.equal(panel.shadowRoot.activeElement.tag, "button");
});

test("validation blocks invalid time order, shakes offending fields, and keypad builds PIN", async () => {
  const { panel, field, calls, form } = await fixture();
  panel.edit("create_access");
  const keypadKeys = panel.$("editor").querySelectorAll("button").filter(b => b.attrs.class?.includes("keypad-key"));
  const press = label => keypadKeys.find(b => b.textContent === label).onclick();
  press("4"); press("2"); press("9"); press("1"); press("5"); press("⌫");
  assert.equal(field("pin").value, "4291");
  field("name").value = "Guest";
  const radioBtns = panel.$("editor").querySelectorAll("button").filter(b => b.attrs.role === "radio");
  radioBtns.find(b => b.textContent === "Semanal").onclick();
  assert.equal(field("access_type").value, "recurring");
  field("MO").checked = true;
  field("start_time").value = "18:00";
  field("end_time").value = "09:00";
  form().onsubmit({ preventDefault() {} });
  assert.equal(calls.some(c => c.operation === "create_access"), false);
  assert.equal(field("end_time").attrs["aria-invalid"], "true");
  assert.equal(field("end_time").attrs["data-shake"], "true");
});

test("unified name/person combobox links selected HA person and drops link when manually edited", async () => {
  const { panel, field, calls, form, hass } = await fixture({
    handler: call => call.operation === "snapshot" ? snapshot()
      : call.operation === "create_access" ? { access_id: "new-1", state: "loaded" }
      : { status: "completed" },
  });
  hass.states["person.two"].attributes.friendly_name = "Carlos Perez";
  panel.edit("create_access");
  const listBox = panel.$("editor").querySelectorAll("div").find(d => d.attrs.role === "listbox");
  assert.equal(listBox.hidden, true);
  const toggleBtn = panel.$("editor").querySelectorAll("button").find(b => b.attrs.class === "combo-btn");
  toggleBtn.onclick();
  assert.equal(listBox.hidden, false);
  const opt = panel.$("editor").querySelectorAll("button").find(b => b.attrs["data-person"] === "person.two");
  opt.onclick();
  assert.equal(field("name").value, "Carlos Perez");
  field("prefill_phone").value = "phone-two";
  field("pin").value = "5678";
  field("access_type").value = "always"; field("access_type").onchange();
  form().onsubmit({ preventDefault() {} });
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.find(c => c.operation === "create_access").data.name, "Carlos Perez");
  const bindCall = calls.find(c => c.operation === "bind_person");
  assert.equal(bindCall.data.access_id, "new-1");
  assert.equal(bindCall.data.person_entity_id, "person.two");
  assert.equal(bindCall.data.notification_entry_id, "phone-two");

  calls.length = 0;
  panel.edit("create_access");
  panel.$("editor").querySelectorAll("button").find(b => b.attrs.class === "combo-btn").onclick();
  panel.$("editor").querySelectorAll("button").find(b => b.attrs["data-person"] === "person.two").onclick();
  field("name").value = "Carlos Solo Yale";
  field("name").oninput();
  field("pin").value = "6789";
  field("access_type").value = "always"; field("access_type").onchange();
  form().onsubmit({ preventDefault() {} });
  await new Promise(resolve => setImmediate(resolve));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.find(c => c.operation === "create_access").data.name, "Carlos Solo Yale");
  assert.equal(calls.some(c => c.operation === "bind_person"), false);
});

test("card avatars use safe HA entity_picture and ignore external URLs", async () => {
  const { panel, hass } = await fixture({
    handler: call => {
      if (call.operation !== "snapshot") return { status: "completed" };
      const data = snapshot();
      data.accesses[0].person_entity_id = "person.one";
      data.accesses[1].person_entity_id = "person.two";
      return data;
    },
  });
  hass.states["person.one"].attributes.entity_picture = "/api/image/serve/avatar-1/512x512";
  hass.states["person.two"].attributes.entity_picture = "https://untrusted.example/evil.png";
  await panel.load();
  const imgs = panel.$("body").querySelectorAll("img");
  assert.equal(imgs.length, 1);
  assert.equal(imgs[0].attrs.src, "/api/image/serve/avatar-1/512x512");
});

test("custom date/time and time-only pickers update hidden inputs via calendar and presets", async () => {
  const { panel, field } = await fixture();
  panel.edit("create_access");
  const dateTriggerBtn = panel.$("editor").querySelectorAll("button").find(b => b.attrs.class === "dt-part");
  dateTriggerBtn.onclick();
  assert.equal(panel.$("picker").open, true);
  const day15 = panel.$("picker").querySelectorAll("button").find(b => b.attrs.class === "pk-day" && b.textContent === "15");
  day15.onclick();
  const preset4pm = panel.$("picker").querySelectorAll("button").find(b => b.attrs.class === "pk-preset" && b.textContent.includes("4:00"));
  preset4pm.onclick();
  const applyBtn = panel.$("picker").querySelectorAll("button").find(b => b.attrs.class?.includes("pk-apply"));
  applyBtn.onclick();
  assert.equal(panel.$("picker").open, false);
  assert.match(field("starts_at").value, /^\d{4}-\d{2}-15T16:00$/);

  const radioBtns = panel.$("editor").querySelectorAll("button").filter(b => b.attrs.role === "radio");
  radioBtns.find(b => b.textContent === "Semanal").onclick();
  const timeTriggerBtn = panel.$("editor").querySelectorAll("button").find(b => b.attrs.class?.includes("full-time"));
  timeTriggerBtn.onclick();
  assert.equal(panel.$("picker").open, true);
  const preset9am = panel.$("picker").querySelectorAll("button").find(b => b.attrs.class === "pk-preset" && b.textContent.includes("9:00"));
  preset9am.onclick();
  panel.$("picker").querySelectorAll("button").find(b => b.attrs.class?.includes("pk-apply")).onclick();
  assert.equal(field("start_time").value, "09:00");
});

test("details modal localizes raw operation values and applies mono only to technical fields", async () => {
  const { panel } = await fixture();
  const loadingAccess = { ...snapshot().accesses[1], state: "pending", operation: "loading" };
  panel.showDetails(loadingAccess);
  const dds = panel.$("editor").querySelectorAll("dd");
  const values = dds.map(el => el.textContent);
  assert.ok(values.includes("Cargando"));
  assert.equal(values.includes("loading"), false);
  const opDd = dds.find(el => el.textContent === "Cargando");
  const idDd = dds.find(el => el.textContent === "owned");
  assert.equal(opDd.attrs.class, undefined);
  assert.equal(idDd.attrs.class, "mono");
});

test("managed ready cards use header switch for enable/disable and normalized uniform footer actions", async () => {
  const { panel } = await fixture({
    handler: call => {
      if (call.operation !== "snapshot") return { status: "completed" };
      const data = snapshot();
      data.accesses.push({
        access_id: "pending-1", name: "Pending Guest", state: "loaded", managed: true,
        operation: "loading", identity_valid: true,
      });
      return data;
    },
  });
  const cards = panel.$("body").querySelectorAll("article");
  assert.equal(cards.length, 3);

  // External read-only card: no switch, single primary button
  assert.equal(cards[0].querySelectorAll("input").length, 0);
  const extPrimary = cards[0].querySelectorAll("div").find(d => d.attrs.class === "primary-actions");
  assert.equal(extPrimary.attrs["data-count"], "1");
  assert.deepEqual(extPrimary.querySelectorAll("button").map(b => b.textContent), ["Vincular persona"]);

  // Managed disabled ready card: header switch opens enable_access confirmation and stays reverted until confirmed
  const toggle = cards[1].querySelectorAll("input").find(i => i.attrs.role === "switch");
  assert.ok(toggle);
  assert.equal(toggle.checked, false);
  const managedPrimary = cards[1].querySelectorAll("div").find(d => d.attrs.class === "primary-actions");
  assert.equal(managedPrimary.attrs["data-count"], "2");
  assert.deepEqual(managedPrimary.querySelectorAll("button").map(b => b.textContent), ["Editar", "Vincular"]);
  toggle.checked = true;
  toggle.onchange();
  assert.equal(toggle.checked, false);
  assert.equal(panel.$("editor").open, true);
  assert.equal(panel.$("editor-title").textContent, "Activar");

  // Pending card: no switch, 2 recovery buttons (Verificar / Cancelar)
  assert.equal(cards[2].querySelectorAll("input").length, 0);
  const pendingPrimary = cards[2].querySelectorAll("div").find(d => d.attrs.class === "primary-actions");
  assert.equal(pendingPrimary.attrs["data-count"], "2");
  assert.deepEqual(pendingPrimary.querySelectorAll("button").map(b => b.textContent), ["Verificar", "Cancelar"]);
});

test("cards display read-only passkey counts for others and clickable shortcut for own access", async () => {
  const opened = [];
  const { panel, hass } = await fixture({
    handler: call => {
      if (call.operation !== "snapshot") return { status: "completed" };
      const data = snapshot();
      data.accesses[0].person_entity_id = "person.one";
      data.accesses[0].passkeys = [{ name: "Admin Phone", device_type: "phone", origin: "https://ha.example.test" }];
      data.accesses[1].person_entity_id = "person.two";
      data.accesses[1].passkeys = [{ name: "Guest Phone", device_type: "phone", origin: "https://ha.example.test" }];
      return data;
    },
  });
  hass.states["person.one"].attributes.user_id = "admin";
  panel.context = { hass, entryId: "one", tab: "accesses", externalTabs: true, onOpenPasskeys: opts => opened.push(opts) };
  panel.render();
  const cards = panel.$("body").querySelectorAll("article");
  const ownBtn = cards[0].querySelectorAll("button").find(b => b.attrs.class?.includes("chip-own"));
  assert.ok(ownBtn);
  ownBtn.onclick();
  assert.equal(opened.length, 1);
  assert.equal(opened[0].openAdd, false);

  const otherOwnBtn = cards[1].querySelectorAll("button").find(b => b.attrs.class?.includes("chip-own"));
  assert.equal(otherOwnBtn, undefined);
  const otherInspectBtn = cards[1].querySelectorAll("button").find(b => b.attrs.class?.includes("chip-inspect"));
  assert.ok(otherInspectBtn);
  assert.equal(otherInspectBtn.attrs["data-has-keys"], "true");
  otherInspectBtn.onclick();
  assert.equal(panel.$("editor").open, true);
  const detailItems = panel.$("editor").querySelectorAll("div").filter(d => d.attrs.class === "detail-key-item");
  assert.equal(detailItems.length, 1);
  assert.equal(detailItems[0].querySelectorAll("span")[0].textContent, "Guest Phone");
});

test("switching tabs clears stale notice banner so messages never bleed across views", async () => {
  const { panel, hass } = await fixture();
  panel.setNotice("Operación completada.", "ok");
  assert.equal(panel.$("notice").textContent, "Operación completada.");
  panel.context = { hass, entryId: "one", tab: "settings", externalTabs: true };
  assert.equal(panel.$("notice").textContent, "");
  assert.equal(panel.$("notice").attrs["data-tone"], undefined);
});

test("temporary expiry validation evaluates ends_at in Home Assistant timezone, not browser timezone", async () => {
  // 2026-12-27T15:00:00Z is 10:00 in America/Guayaquil (UTC-5).
  // A 10:00-10:30 HA access expires at 15:30Z (future), even if browser is in UTC.
  const { panel, field, calls, form } = await fixture({ nowIso: "2026-12-27T15:00:00Z" });
  panel.edit("create_access");
  field("name").value = "Cross TZ Guest";
  field("pin").value = "4291";
  field("starts_at").value = "2026-12-27T10:00";
  field("ends_at").value = "2026-12-27T10:30";
  form().onsubmit({ preventDefault() {} });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls.filter(c => c.operation === "create_access").length, 1);

  // A 09:00-09:59 HA access is in the past in America/Guayaquil and must be rejected.
  calls.length = 0;
  panel.edit("create_access");
  field("name").value = "Past Guest";
  field("pin").value = "4291";
  field("starts_at").value = "2026-12-27T09:00";
  field("ends_at").value = "2026-12-27T09:59";
  form().onsubmit({ preventDefault() {} });
  assert.equal(calls.filter(c => c.operation === "create_access").length, 0);
  assert.equal(field("ends_at").attrs["aria-invalid"], "true");
});

test("time wheel columns expose spinbutton semantics and allow selecting arbitrary times like 10:37 via keyboard", async () => {
  const { panel, field } = await fixture();
  panel.edit("create_access");
  const radioBtns = panel.$("editor").querySelectorAll("button").filter(b => b.attrs.role === "radio");
  radioBtns.find(b => b.textContent === "Semanal").onclick();
  panel.$("editor").querySelectorAll("button").find(b => b.attrs.class?.includes("full-time")).onclick();
  assert.equal(panel.$("picker").open, true);

  const wheels = panel.$("picker").querySelectorAll("div").filter(d => d.attrs.role === "spinbutton");
  assert.equal(wheels.length, 3);
  assert.deepEqual(wheels.map(w => w.attrs["aria-label"]), ["Hora", "Minuto", "Periodo"]);
  for (const w of wheels) {
    assert.equal(w.attrs.tabindex, "0");
    const track = w.querySelectorAll("div").find(d => d.attrs.class === "wheel-track");
    assert.equal(track.attrs["aria-hidden"], "true");
  }

  // Select 10:37 AM purely by keyboard (digits + arrows + 'a')
  wheels[0].dispatch("keydown", { key: "1" });
  wheels[0].dispatch("keydown", { key: "0" });
  wheels[1].dispatch("keydown", { key: "3" });
  wheels[1].dispatch("keydown", { key: "7" });
  wheels[2].dispatch("keydown", { key: "a" });
  assert.equal(wheels[0].attrs["aria-valuenow"], "10");
  assert.equal(wheels[1].attrs["aria-valuenow"], "37");
  assert.equal(wheels[1].attrs["aria-valuetext"], "37");

  panel.$("picker").querySelectorAll("button").find(b => b.attrs.class?.includes("pk-apply")).onclick();
  assert.equal(field("start_time").value, "10:37");
});
