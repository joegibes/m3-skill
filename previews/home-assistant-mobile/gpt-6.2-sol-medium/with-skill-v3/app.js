const $ = selector => document.querySelector(selector);

const entities = {
  climate: { name: "Thermostat", icon: "thermostat", kind: "climate", current: 70, target: 72, mode: "heat" },
  living: { name: "Living room", icon: "floor_lamp", kind: "light", on: true, brightness: 65, warmth: 2700 },
  kitchen: { name: "Kitchen", icon: "lightbulb", kind: "light", on: false, brightness: 75, warmth: 3500 },
  door: { name: "Front door", icon: "lock", kind: "lock", on: true },
  fan: { name: "Bedroom fan", icon: "mode_fan", kind: "fan", on: false, speed: "Low" },
};

const scenes = {
  morning: {
    name: "Morning", icon: "wb_twilight",
    settings: {
      living: { on: true, brightness: 80, warmth: 3500 },
      kitchen: { on: true, brightness: 90, warmth: 4200 },
      climate: { mode: "heat", target: 72 },
      fan: { on: false },
    },
  },
  unwind: {
    name: "Unwind", icon: "weekend",
    settings: {
      living: { on: true, brightness: 35, warmth: 2400 },
      kitchen: { on: false },
      climate: { mode: "heat", target: 71 },
      fan: { on: false },
    },
  },
  goodnight: {
    name: "Goodnight", icon: "bedtime",
    settings: {
      living: { on: false },
      kitchen: { on: false },
      climate: { mode: "heat", target: 66 },
      fan: { on: true, speed: "Low" },
    },
  },
};

const lightIds = ["living", "kitchen"];
const householdIds = ["door", "fan"];
const sheet = $("#entity-sheet");
const power = $("#power");
const powerControl = $("#power-control");
const sections = {
  light: $("#light-controls"),
  climate: $("#climate-controls"),
  fan: $("#fan-controls"),
  scene: $("#scene-controls"),
};
const ranges = {
  brightness: $("#brightness"),
  warmth: $("#warmth"),
  target: $("#target"),
};
const cards = new Map();
let editingId;

function makeCard(id, template, container) {
  const card = $(template).content.firstElementChild.cloneNode(true);
  card.dataset.entity = id;
  card.querySelector(".m3e-card-title").textContent = entities[id].name;
  $(container).append(card);
  cards.set(id, card);
}

lightIds.forEach(id => makeCard(id, "#light-card", "#lights"));
householdIds.forEach(id => makeCard(id, "#household-row", "#household"));

function deviceIcon(entity) {
  return entity.kind === "lock" && !entity.on ? "lock_open" : entity.icon;
}

function deviceStatus(entity) {
  switch (entity.kind) {
    case "light": return entity.on ? entity.brightness + "%" : "Off";
    case "lock": return entity.on ? "Locked" : "Unlocked";
    case "fan": return entity.on ? entity.speed : "Off";
    default: return entity.mode === "off" ? "Off" : entity.target + " °F target";
  }
}

function matchesScene(scene) {
  return Object.entries(scene.settings).every(([id, settings]) =>
    Object.entries(settings).every(([key, value]) => entities[id][key] === value)
  );
}

function renderDashboard() {
  const { current, target, mode } = entities.climate;
  const heating = mode === "heat" && current < target;
  const cooling = mode === "cool" && current > target;
  $("#temperature").textContent = current;
  $("#climate-target").textContent = "Target " + target + " °F";
  $("#climate-status").textContent = mode === "off" ? "Off" : heating ? "Heating" : cooling ? "Cooling" : "Idle";
  const dial = $(".dial");
  dial.style.setProperty("--dial-progress", ((current - 55) / 30 * 270) + "deg");
  dial.style.setProperty("--dial-angle", ((target - 55) / 30 * 270 - 135) + "deg");
  dial.dataset.targetVisible = String(mode !== "off");

  $("#light-count").textContent = lightIds.filter(id => entities[id].on).length + " of " + lightIds.length + " on";

  cards.forEach((card, id) => {
    const entity = entities[id];
    card.querySelector(".device-icon .m3e-symbol").dataset.icon = deviceIcon(entity);
    card.querySelector(".m3e-card-supporting").textContent = deviceStatus(entity);
    card.dataset[entity.kind === "light" ? "active" : "engaged"] = String(entity.on);
  });

  for (const [id, scene] of Object.entries(scenes)) {
    const card = $('[data-entity="' + id + '"]');
    const active = matchesScene(scene);
    card.dataset.active = String(active);
    card.setAttribute("aria-label", active ? scene.name + ", active scene" : scene.name);
  }
}

function setRange(name, value, unit, disabled = false) {
  const input = ranges[name];
  input.value = value;
  input.disabled = disabled;
  input.closest(".m3e-slider").style.setProperty("--m3e-position",
    (value - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100 + "%");
  $("#" + name + "-value").value = value + unit;
  input.setAttribute("aria-valuetext", value + unit);
}

function syncChoices(name, value, disabled = false) {
  for (const input of document.querySelectorAll('input[name="' + name + '"]')) {
    input.checked = input.value === value;
    input.disabled = disabled;
  }
}

function renderScene(scene) {
  const items = Object.entries(scene.settings).map(([id, settings]) => {
    const entity = { ...entities[id], ...settings };
    let status = deviceStatus(entity);
    if (entity.kind === "light" && entity.on) status += " · " + entity.warmth + " K";
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = entity.name;
    detail.textContent = status;
    row.append(term, detail);
    return row;
  });
  $("#scene-summary").replaceChildren(...items);
  $("#apply-scene").textContent = matchesScene(scene) ? "Scene active" : "Activate scene";
  $("#apply-scene").disabled = matchesScene(scene);
}

function renderSheet() {
  const scene = scenes[editingId];
  const entity = entities[editingId];
  const subject = scene ?? entity;
  const kind = scene ? "scene" : entity.kind;
  $("#entity-title").textContent = subject.name;
  $("#entity-icon").dataset.icon = deviceIcon(subject);
  for (const [name, section] of Object.entries(sections)) section.hidden = name !== kind;
  powerControl.hidden = kind === "scene" || kind === "climate";

  if (!powerControl.hidden) {
    $("#power-label").textContent = kind === "lock" ? "Locked" : "Power";
    power.checked = entity.on;
  }

  switch (kind) {
    case "light":
      setRange("brightness", entity.brightness, "%", !entity.on);
      setRange("warmth", entity.warmth, " K", !entity.on);
      break;
    case "climate":
      $("#current-reading").textContent = entity.current + " °F indoors";
      setRange("target", entity.target, " °F", entity.mode === "off");
      syncChoices("mode", entity.mode);
      break;
    case "fan":
      syncChoices("speed", entity.speed, !entity.on);
      break;
    case "scene":
      renderScene(scene);
      break;
  }
}

function updateEntity(key, value) {
  entities[editingId][key] = value;
  renderDashboard();
  renderSheet();
}

for (const card of document.querySelectorAll("[data-entity]")) {
  card.addEventListener("click", () => {
    editingId = card.dataset.entity;
    renderSheet();
    sheet.showModal();
  });
}

power.addEventListener("change", () => updateEntity("on", power.checked));

for (const [name, input] of Object.entries(ranges)) {
  input.addEventListener("input", () => updateEntity(name, input.valueAsNumber));
}

for (const input of sheet.querySelectorAll('input[type="radio"]')) {
  input.addEventListener("change", () => updateEntity(input.name, input.value));
}

$("#apply-scene").addEventListener("click", () => {
  const scene = scenes[editingId];
  for (const [id, settings] of Object.entries(scene.settings)) Object.assign(entities[id], settings);
  renderDashboard();
  sheet.close();
  $("#announcement").textContent = scene.name + " scene activated";
});

$("#close-sheet").addEventListener("click", () => sheet.close());

function onScrim(event) {
  if (event.target !== sheet) return false;
  const bounds = sheet.getBoundingClientRect();
  return event.clientX < bounds.left || event.clientX >= bounds.right ||
    event.clientY < bounds.top || event.clientY >= bounds.bottom;
}

let pressedScrim = false;
sheet.addEventListener("pointerdown", event => { pressedScrim = onScrim(event); });
sheet.addEventListener("click", event => {
  if (pressedScrim && onScrim(event)) sheet.close();
  pressedScrim = false;
});
sheet.addEventListener("pointercancel", () => { pressedScrim = false; });
sheet.addEventListener("close", () => {
  pressedScrim = false;
  sheet.scrollTop = 0;
});

renderDashboard();
