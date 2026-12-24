const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const icon = (name) => `<span class="md-icon" aria-hidden="true">${name}</span>`;

const PAGES = [
  { id: "home", title: "Home", icon: "home" },
  { id: "lights", title: "Lights", icon: "lightbulb" },
  { id: "climate", title: "Climate", icon: "thermostat" },
  { id: "security", title: "Security", icon: "shield" },
];

const ago = (minutes) => Date.now() - minutes * 60000;
const defaults = () => ({
  lights: [
    { id: "ceiling", room: "Living room", name: "Ceiling", on: true, level: 70 },
    { id: "floor", room: "Living room", name: "Floor lamp", on: true, level: 40 },
    { id: "tree", room: "Living room", name: "Tree lights", on: true, level: 100 },
    { id: "counter", room: "Kitchen", name: "Counter", on: false, level: 80 },
    { id: "table", room: "Kitchen", name: "Dining table", on: true, level: 55 },
    { id: "bedside", room: "Bedroom", name: "Bedside", on: false, level: 25 },
    { id: "wardrobe", room: "Bedroom", name: "Wardrobe", on: false, level: 60 },
    { id: "porch", room: "Outside", name: "Porch", on: true, level: 100 },
    { id: "path", room: "Outside", name: "Path", on: false, level: 50 },
  ],
  climate: { target: 21, inside: 19.5, mode: "heat", fan: "auto" },
  locks: [
    { id: "front", name: "Front door", locked: true },
    { id: "back", name: "Back door", locked: false },
    { id: "garage", name: "Garage door", locked: true },
  ],
  cameras: [
    { id: "porch", name: "Front porch", on: true, motion: true, last: "Motion 12 min ago" },
    { id: "garden", name: "Back garden", on: true, motion: false, last: "No motion today" },
    { id: "drive", name: "Driveway", on: true, motion: true, last: "Motion 1 h ago" },
  ],
  activity: [
    { text: "Back door unlocked", time: ago(8) },
    { text: "Motion at Front porch", time: ago(12) },
    { text: "Front door locked", time: ago(95) },
  ],
});

const KEY = "home-app-v1";
let state = defaults();
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.lights && saved.climate && saved.locks && saved.cameras && saved.activity) state = saved;
} catch { /* storage may be unavailable from disk; the app still works */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } };

const clock = (time) => new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const degrees = (value) => `${Number.isInteger(value) ? value : value.toFixed(1)}°`;
const rooms = () => [...new Set(state.lights.map((l) => l.room))];
const log = (text) => { state.activity.unshift({ text, time: Date.now() }); state.activity.length = Math.min(state.activity.length, 6); };
const snapshot = () => structuredClone(state);

/* Run a change, redraw, and offer to take it back. */
function change(mutate, message) {
  const before = snapshot();
  mutate();
  render();
  if (message) M3E.snackbar(message, { action: "Undo", onAction: () => { state = before; render(); } });
}

/* Camera pictures: flat shapes in theme colors, standing in for real video. */
const SCENES = {
  porch: '<rect class="sky" width="320" height="180"/><rect class="wall" x="40" width="240" height="140"/><rect class="solid" x="128" y="44" width="64" height="96" rx="32"/><circle class="glow" cx="220" cy="62" r="12"/><rect class="ground" y="140" width="320" height="40"/><circle class="leaf" cx="86" cy="132" r="22"/>',
  garden: '<rect class="sky" width="320" height="180"/><circle class="glow" cx="260" cy="42" r="20"/><rect class="ground" y="112" width="320" height="68"/><circle class="leaf" cx="62" cy="92" r="42"/><circle class="leaf" cx="108" cy="112" r="28"/><rect class="wall" x="180" y="92" width="110" height="38" rx="8"/>',
  drive: '<rect class="sky" width="320" height="180"/><rect class="wall" x="16" y="30" width="130" height="94"/><rect class="ground" y="124" width="320" height="56"/><rect class="solid" x="158" y="100" width="128" height="40" rx="18"/><circle class="wall" cx="186" cy="142" r="14"/><circle class="wall" cx="258" cy="142" r="14"/><circle class="leaf" cx="296" cy="74" r="24"/>',
};
function paintFeed(node, cam) {
  const key = `${cam.id}:${cam.on}`;
  if (node.dataset.key !== key) {
    node.dataset.key = key;
    node.innerHTML = cam.on
      ? `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of the ${cam.name} view">${SCENES[cam.id]}</svg><span class="stamp"></span>`
      : `<span class="feed-off">${icon("videocam_off")}Off</span>`;
  }
  const stamp = $(".stamp", node);
  if (stamp) stamp.textContent = `Demo view ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
}

/* ---------- Build once ---------- */

for (const page of PAGES) {
  $("#rail").append(el(`<a class="nav-rail-item nav-rail-item-vertical" href="#${page.id}"><span class="nav-rail-item-content"><span class="nav-rail-item-indicator"><span class="nav-rail-item-icon">${icon(page.icon)}</span></span><span class="nav-rail-item-label">${page.title}</span></span></a>`));
  $("#bar").append(el(`<a class="nav-bar-item" href="#${page.id}"><span class="nav-bar-item-content"><span class="nav-bar-item-icon-container"><span class="nav-bar-item-icon">${icon(page.icon)}</span>${page.id === "security" ? '<span class="nav-bar-item-badge" hidden></span>' : ""}</span><span class="nav-bar-item-label">${page.title}</span></span></a>`));
}
$("#rail a[href='#security'] .nav-rail-item-icon").append(el('<span class="nav-rail-item-badge" hidden></span>'));

for (const room of rooms()) {
  const tile = el(`<button type="button" class="m3e-tile" aria-pressed="false" data-room="${room}"><b>${room}</b><span></span></button>`);
  tile.addEventListener("change", () => {
    const on = tile.getAttribute("aria-pressed") === "true";
    for (const light of state.lights) if (light.room === room) light.on = on;
    render();
  });
  $("#room-tiles").append(tile);

  const section = el(`<section aria-label="${room}"><h2>${room}</h2><ul class="lamps"></ul></section>`);
  for (const light of state.lights.filter((l) => l.room === room)) {
    const id = light.id;
    const item = el(`<li class="lamp" data-light="${id}"><label class="row"><span class="name">${light.name}<small></small></span><input type="checkbox" role="switch" class="switch" aria-label="${room} ${light.name}"></label><input type="range" min="1" max="100" aria-label="${light.name} brightness"></li>`);
    const current = () => state.lights.find((l) => l.id === id);
    $(".switch", item).addEventListener("change", (e) => { current().on = e.target.checked; render(); });
    $("input[type=range]", item).addEventListener("input", (e) => {
      current().level = Number(e.target.value);
      current().on = true;
      render();
    });
    $("ul", section).append(item);
  }
  $("#rooms").append(section);
}

for (const lock of state.locks) {
  const item = el(`<li data-lock="${lock.id}"><div class="list-item list-item-static"><span class="list-item-leading">${icon("lock")}</span><span class="list-item-content">${lock.name}<span class="list-item-supporting-text"></span></span><span class="list-item-trailing"><button type="button" class="btn btn-sm"></button></span></div></li>`);
  $("button", item).addEventListener("click", () => toggleLock(lock.id));
  $("#locks").append(item);
}

for (const cam of state.cameras) {
  for (const host of ["#home-cameras", "#cameras"]) {
    const card = el(`<button type="button" class="cam" data-cam="${cam.id}"><span class="feed"></span><span>${cam.name}</span><small></small></button>`);
    card.addEventListener("click", () => openCamera(cam.id));
    $(host).append(card);
  }
}

/* ---------- Actions ---------- */

function toggleLock(id) {
  const lock = state.locks.find((l) => l.id === id);
  if (!lock.locked) {
    change(() => { lock.locked = true; log(`${lock.name} locked`); });
    M3E.snackbar(`${lock.name} locked`);
    return;
  }
  const dialog = $("#confirm");
  $("#confirm-title").textContent = `Unlock ${lock.name.toLowerCase()}?`;
  $("#confirm-text").textContent = "Anyone outside will be able to open it.";
  dialog.returnValue = "";
  dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "unlock") return;
    const target = state.locks.find((l) => l.id === id);
    target.locked = false;
    log(`${target.name} unlocked`);
    render();
    M3E.snackbar(`${target.name} unlocked`);
  }, { once: true });
  dialog.showModal();
}

function lockEverything() {
  for (const lock of state.locks) {
    if (!lock.locked) { lock.locked = true; log(`${lock.name} locked`); }
  }
}
$("#lock-all").addEventListener("click", () => { lockEverything(); render(); M3E.snackbar("All doors locked"); $("#leave").focus(); });
$("#leave").addEventListener("click", () => change(() => {
  lockEverything();
  for (const light of state.lights) light.on = light.room === "Outside" && light.id === "porch";
  state.climate.target = 16;
  log("Left home");
}, "Doors locked, porch light on, heat set to 16°"));

const SCENE_LEVELS = {
  bright: { message: "Bright scene on", level: () => 100 },
  relax: { message: "Relax scene on", level: (l) => ({ floor: 40, tree: 80, table: 30, porch: 60 })[l.id] ?? 0 },
  night: { message: "Night scene on", level: (l) => ({ bedside: 10, path: 20 })[l.id] ?? 0 },
  off: { message: "All lights off", level: () => 0 },
};
for (const button of $$("[data-scene]")) {
  button.addEventListener("click", () => {
    const scene = SCENE_LEVELS[button.dataset.scene];
    change(() => {
      for (const light of state.lights) {
        const level = scene.level(light);
        light.on = level > 0;
        if (level > 0) light.level = level;
      }
    }, scene.message);
  });
}

for (const button of $$("[data-step]")) {
  button.addEventListener("click", () => {
    state.climate.target = Math.min(28, Math.max(10, state.climate.target + Number(button.dataset.step)));
    render();
  });
}
for (const radio of $$("input[name=mode], input[name=fan]")) {
  radio.addEventListener("change", () => { state.climate[radio.name] = radio.value; render(); });
}

let openCam = null;
function openCamera(id) {
  openCam = id;
  const sheet = $("#camera-sheet");
  const wide = matchMedia("(min-width: 840px)").matches;
  sheet.classList.toggle("m3e-side-sheet", wide);
  sheet.classList.toggle("m3e-sheet", !wide);
  renderSheet();
  sheet.showModal();
}
$("#camera-sheet").addEventListener("close", () => { openCam = null; });
$("#camera-on").addEventListener("change", (e) => {
  const cam = state.cameras.find((c) => c.id === openCam);
  cam.on = e.target.checked;
  log(`${cam.name} camera turned ${cam.on ? "on" : "off"}`);
  render();
});
$("#camera-motion").addEventListener("change", (e) => {
  state.cameras.find((c) => c.id === openCam).motion = e.target.checked;
  render();
});

/* ---------- Draw from state ---------- */

function activity() {
  const { mode, target, inside } = state.climate;
  if (mode === "off") return "off";
  if ((mode === "heat" || mode === "auto") && inside < target) return "heating";
  if ((mode === "cool" || mode === "auto") && inside > target) return "cooling";
  return "idle";
}

function renderSheet() {
  const cam = state.cameras.find((c) => c.id === openCam);
  if (!cam) return;
  $("#camera-title").textContent = cam.name;
  paintFeed($("#camera-feed"), cam);
  $("#camera-on").checked = cam.on;
  $("#camera-motion").checked = cam.motion;
}

function render() {
  // Locks
  const open = state.locks.filter((l) => !l.locked);
  const hero = $("#hero");
  hero.toggleAttribute("data-open", open.length > 0);
  $("#hero-icon").textContent = open.length ? "lock_open_right" : "lock";
  $("#hero-title").textContent = open.length === 0 ? "All doors are locked" : open.length === 1 ? `${open[0].name} is unlocked` : `${open.length} doors are unlocked`;
  $("#hero-detail").textContent = open.length === 0 ? "Front, back and garage" : open.length === 1 ? "The other doors are locked" : open.map((l) => l.name).join(", ");
  $("#lock-all").hidden = !open.length;
  for (const lock of state.locks) {
    const row = $(`[data-lock="${lock.id}"]`);
    $(".list-item-leading .md-icon", row).textContent = lock.locked ? "lock" : "lock_open_right";
    $(".list-item-supporting-text", row).textContent = lock.locked ? "Locked" : "Unlocked";
    const button = $("button", row);
    button.textContent = lock.locked ? "Unlock" : "Lock";
    button.classList.toggle("btn-filled", !lock.locked);
    button.classList.toggle("btn-tonal", lock.locked);
    button.setAttribute("aria-label", `${button.textContent} ${lock.name.toLowerCase()}`);
  }
  for (const badge of $$(".nav-bar-item-badge, .nav-rail-item-badge")) {
    badge.hidden = !open.length;
    badge.textContent = open.length;
    badge.setAttribute("aria-label", `${open.length} unlocked`);
  }

  // Lights
  const onCount = state.lights.filter((l) => l.on).length;
  $("#lights-summary").textContent = onCount ? `${onCount} of ${state.lights.length} lights on` : "All lights are off";
  for (const light of state.lights) {
    const item = $(`[data-light="${light.id}"]`);
    $("small", item).textContent = light.on ? `${light.level}%` : "Off";
    $(".switch", item).checked = light.on;
    item.toggleAttribute("data-off", !light.on);
    const range = $("input[type=range]", item);
    if (Number(range.value) !== light.level) range.value = light.level;
    range.setAttribute("aria-valuetext", `${light.level}%`);
  }
  for (const tile of $$("[data-room]")) {
    const inRoom = state.lights.filter((l) => l.room === tile.dataset.room);
    const on = inRoom.filter((l) => l.on).length;
    tile.setAttribute("aria-pressed", String(on > 0));
    $("span", tile).textContent = on ? `${on} of ${inRoom.length} on` : "Off";
  }

  // Climate
  const { target, inside, mode, fan } = state.climate;
  const doing = activity();
  const status = doing === "off" ? `Off, inside ${degrees(inside)}` : `${{ heating: "Heating", cooling: "Cooling", idle: "Idle" }[doing]}, inside ${degrees(inside)}`;
  for (const node of $$('[data-climate="target"]')) node.textContent = degrees(target);
  for (const node of $$('[data-climate="status"]')) node.textContent = status;
  $("#dial").dataset.activity = doing;
  $("#inside").textContent = degrees(inside);
  for (const button of $$("[data-step]")) {
    const next = target + Number(button.dataset.step);
    button.disabled = next < 10 || next > 28;
  }
  $(`input[name=mode][value=${mode}]`).checked = true;
  $(`input[name=fan][value=${fan}]`).checked = true;

  // Cameras and activity
  for (const card of $$("[data-cam]")) {
    const cam = state.cameras.find((c) => c.id === card.dataset.cam);
    paintFeed($(".feed", card), cam);
    $("small", card).textContent = !cam.on ? "Camera off" : cam.last;
  }
  renderSheet();
  $("#activity").replaceChildren(...state.activity.map((entry) =>
    el(`<li><div class="list-item list-item-static"><span class="list-item-content">${entry.text}</span><span class="list-item-trailing"><span class="list-item-trailing-text">${clock(entry.time)}</span></span></div></li>`)));
  save();
}

/* ---------- Navigation ---------- */

const pageFromHash = () => PAGES.find((p) => `#${p.id}` === location.hash) ?? PAGES[0];
function showPage() {
  const page = pageFromHash();
  $("#title").textContent = page.title;
  document.title = page.id === "home" ? "Home" : `${page.title} · Home`;
  for (const view of $$("[data-view]")) view.hidden = view.dataset.view !== page.id;
  for (const link of $$(".nav-bar-item, .nav-rail-item")) {
    const active = link.hash === `#${page.id}`;
    link.classList.toggle(link.matches(".nav-bar-item") ? "nav-bar-item-active" : "nav-rail-item-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $("main").scrollTop = 0;
}
addEventListener("hashchange", async () => {
  await M3E.transition("top", showPage);
  if (document.activeElement === document.body || !document.activeElement.offsetParent) $("#title").focus({ preventScroll: true });
});

render();
showPage();
setInterval(() => { for (const node of $$(".feed[data-key$=':true']")) paintFeed(node, state.cameras.find((c) => node.dataset.key.startsWith(`${c.id}:`))); }, 1000);
