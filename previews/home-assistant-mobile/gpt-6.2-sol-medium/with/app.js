"use strict";

const entities = {
  climate: { name: "Thermostat", room: "Whole home", icon: "thermostat", mode: "Heat", target: 23, current: 22 },
  floor: { name: "Floor lamp", room: "Living room", icon: "lightbulb", kind: "light", on: true, brightness: 72, warmth: 3000 },
  kitchen: { name: "Kitchen lights", room: "Kitchen", icon: "lightbulb", kind: "light", on: true, brightness: 90, warmth: 4000 },
  fan: { name: "Ceiling fan", room: "Bedroom", icon: "mode_fan", kind: "fan", on: true, speed: "Low" },
  speaker: { name: "Speaker", room: "Living room", icon: "speaker", kind: "speaker", on: false, volume: 35 },
  lock: { name: "Front door", room: "Entryway", icon: "lock", kind: "lock", locked: true },
  porch: { name: "Porch light", room: "Outside", icon: "lightbulb", kind: "light", on: false, brightness: 50, warmth: 2700 }
};

const scenes = {
  morning: {
    name: "Good morning", icon: "coffee",
    states: { floor: { on: true, brightness: 65, warmth: 4000 }, kitchen: { on: true, brightness: 100, warmth: 4500 }, porch: { on: false }, climate: { mode: "Heat", target: 23 }, speaker: { on: true, volume: 25 } }
  },
  relax: {
    name: "Wind down", icon: "sunny",
    states: { floor: { on: true, brightness: 35, warmth: 2700 }, kitchen: { on: false }, porch: { on: true, brightness: 45 }, climate: { mode: "Heat", target: 22 }, speaker: { on: true, volume: 20 } }
  },
  night: {
    name: "Good night", icon: "bedtime",
    states: { floor: { on: false }, kitchen: { on: false }, porch: { on: false }, climate: { mode: "Heat", target: 19 }, fan: { on: false }, speaker: { on: false }, lock: { locked: true } }
  }
};

const symbols = {
  ac_unit: "❄", add: "+", bedtime: "☾", check: "✓", coffee: "☕", light_mode: "☀",
  lightbulb: "◉", lock: "▣", lock_open: "□", mode_fan: "✽", remove: "−", speaker: "▥",
  sunny: "☀", thermostat: "♨"
};

const themeButton = document.querySelector("#theme");
const sheet = document.querySelector("#entity-sheet");
const controls = document.querySelector("#entity-controls");
const overview = document.querySelector("#overview");
const announcement = document.querySelector("#announcement");
const sceneButtons = document.querySelector("#scenes");
const deviceCards = document.querySelector("#devices");
const root = document.documentElement;
let selectedScene = null;
let activeEntity = null;

function icon(name, className = "") {
  return '<span class="icon ' + className + '" data-fallback="' + symbols[name] + '" aria-hidden="true">' + name + '</span>';
}

function entityIcon(entity) {
  return entity.kind === "lock" && !entity.locked ? "lock_open" : entity.icon;
}

function status(entity) {
  if (entity.kind === "lock") return entity.locked ? "Locked" : "Unlocked";
  if (!entity.on) return "Off";
  if (entity.kind === "light") return entity.brightness + "% brightness";
  if (entity.kind === "fan") return entity.speed + " speed";
  return entity.volume + "% volume";
}

function setIcon(element, name) {
  element.textContent = name;
  element.dataset.fallback = symbols[name];
}

function setTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  themeButton.setAttribute("aria-pressed", String(dark));
  setIcon(themeButton.firstElementChild, dark ? "light_mode" : "bedtime");
}

try {
  setTheme(localStorage.getItem("fern-house-theme") === "dark" ? "dark" : "light");
} catch {
  setTheme("light");
}

themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  try {
    localStorage.setItem("fern-house-theme", theme);
  } catch {
    // Theme toggling also works when storage is unavailable.
  }
});

if (document.fonts) {
  document.fonts.load('24px "Material Symbols Rounded"').then((fonts) => {
    if (fonts.length) root.classList.add("symbols-ready");
  }).catch(() => {});
}

for (const [id, scene] of Object.entries(scenes)) {
  sceneButtons.insertAdjacentHTML("beforeend", '<button class="scene ' + id + '" type="button" data-scene="' + id +
    '" aria-pressed="false"><span class="scene-icon">' + icon(scene.icon) + icon("check", "scene-check") + '</span>' + scene.name + '</button>');
}

for (const [id, entity] of Object.entries(entities)) {
  if (id === "climate") continue;
  deviceCards.insertAdjacentHTML("beforeend", '<button class="device tile" type="button" data-entity="' + id +
    '" data-kind="' + entity.kind + '" aria-haspopup="dialog">' + icon(entity.icon, "device-icon") +
    '<strong>' + entity.name + '</strong><small></small></button>');
}

function updateDashboard() {
  const climate = entities.climate;
  const climateTile = document.querySelector(".climate");
  let climateStatus = "System off";
  if (climate.mode !== "Off") {
    const heating = climate.mode === "Heat" && climate.target > climate.current;
    const cooling = climate.mode === "Cool" && climate.target < climate.current;
    const action = heating ? "Heating" : cooling ? "Cooling" : climate.mode + " set";
    climateStatus = action + " to " + climate.target + " °C";
  }
  document.querySelector("#climate-status").textContent = climateStatus;
  document.querySelector("#temperature").firstChild.nodeValue = climate.current;
  climateTile.setAttribute("aria-label", "Thermostat, " + climate.current + " degrees Celsius, " + climateStatus);
  setIcon(climateTile.querySelector(".dial-sun"), { Heat: "sunny", Cool: "ac_unit", Off: "thermostat" }[climate.mode]);

  let lightsOn = 0;
  for (const card of deviceCards.children) {
    const entity = entities[card.dataset.entity];
    if (entity.kind === "light" && entity.on) lightsOn++;
    card.dataset.active = String(Boolean(entity.on ?? entity.locked));
    card.querySelector("small").textContent = status(entity);
    setIcon(card.firstElementChild, entityIcon(entity));
  }

  overview.textContent = lightsOn + (lightsOn === 1 ? " light on" : " lights on") +
    " · Front door " + status(entities.lock).toLowerCase();

  for (const button of sceneButtons.children) {
    button.setAttribute("aria-pressed", String(button.dataset.scene === selectedScene));
  }
}

function switchRow(key, label, value) {
  return '<div class="control-row"><span>' + label + '</span><button class="switch" type="button" role="switch" data-key="' +
    key + '" aria-label="' + label + '" aria-checked="' + value + '"></button></div>';
}

function rangeRow(key, label, min, max, step, value, unit) {
  const percent = (value - min) / (max - min) * 100;
  return '<div class="range-control"><div class="range-header"><label for="' + key + '">' + label +
    '</label><output for="' + key + '">' + value + unit + '</output></div><input type="range" id="' + key +
    '" data-key="' + key + '" data-unit="' + unit + '" min="' + min + '" max="' + max +
    '" step="' + step + '" value="' + value + '" style="--fill-percent:' + percent + '%"></div>';
}

function choiceRow(key, label, options, value) {
  const buttons = options.map((option) => '<button type="button" class="choice" data-key="' + key +
    '" data-value="' + option + '" aria-pressed="' + (option === value) + '">' + option + '</button>');
  return '<div class="control-row"><span id="' + key + '-label">' + label +
    '</span><div class="choices" role="group" aria-labelledby="' + key + '-label">' + buttons.join("") + '</div></div>';
}

function temperatureRow(value) {
  return '<div class="control-row"><span>Target temperature</span><div class="setpoint-group">' +
    '<button class="step" data-step="-1" type="button" aria-label="Lower target temperature"' +
    (value <= 15 ? " disabled" : "") + '>' + icon("remove") + '</button>' +
    '<output class="setpoint" id="setpoint" aria-label="Target temperature">' + value + ' °C</output>' +
    '<button class="step" data-step="1" type="button" aria-label="Raise target temperature"' +
    (value >= 30 ? " disabled" : "") + '>' + icon("add") + '</button></div></div>';
}

function openSheet(id) {
  activeEntity = entities[id];
  document.querySelector("#sheet-title").textContent = activeEntity.name;
  document.querySelector("#sheet-room").textContent = activeEntity.room;
  setIcon(document.querySelector("#sheet-symbol"), entityIcon(activeEntity));

  switch (activeEntity.kind) {
    case "light":
      controls.innerHTML = switchRow("on", "Power", activeEntity.on) +
        rangeRow("brightness", "Brightness", 1, 100, 1, activeEntity.brightness, "%") +
        rangeRow("warmth", "Warmth", 2200, 6500, 100, activeEntity.warmth, " K");
      break;
    case "fan":
      controls.innerHTML = switchRow("on", "Power", activeEntity.on) +
        choiceRow("speed", "Speed", ["Low", "Medium", "High"], activeEntity.speed);
      break;
    case "speaker":
      controls.innerHTML = switchRow("on", "Playback", activeEntity.on) +
        rangeRow("volume", "Volume", 0, 100, 1, activeEntity.volume, "%");
      break;
    case "lock":
      controls.innerHTML = switchRow("locked", "Locked", activeEntity.locked);
      break;
    default:
      controls.innerHTML = temperatureRow(activeEntity.target) +
        choiceRow("mode", "Mode", ["Heat", "Cool", "Off"], activeEntity.mode);
  }
  sheet.showModal();
}

function setEntityValue(key, value) {
  if (activeEntity[key] === value) return;
  activeEntity[key] = value;
  selectedScene = null;
  setIcon(document.querySelector("#sheet-symbol"), entityIcon(activeEntity));
  updateDashboard();
}

document.querySelector("main").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.entity) openSheet(button.dataset.entity);
  if (button.dataset.scene) {
    selectedScene = button.dataset.scene;
    const scene = scenes[selectedScene];
    for (const [id, updates] of Object.entries(scene.states)) Object.assign(entities[id], updates);
    updateDashboard();
    announcement.textContent = scene.name + " scene activated.";
  }
});

controls.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { key, step, value } = button.dataset;

  if (step) {
    const target = Math.max(15, Math.min(30, activeEntity.target + Number(step)));
    setEntityValue("target", target);
    controls.querySelector("#setpoint").textContent = target + " °C";
    controls.querySelector('[data-step="-1"]').disabled = target <= 15;
    controls.querySelector('[data-step="1"]').disabled = target >= 30;
    return;
  }

  if (button.getAttribute("role") === "switch") {
    const checked = !activeEntity[key];
    setEntityValue(key, checked);
    button.setAttribute("aria-checked", String(checked));
    return;
  }

  setEntityValue(key, value);
  for (const choice of button.parentElement.children) {
    choice.setAttribute("aria-pressed", String(choice === button));
  }
});

controls.addEventListener("input", (event) => {
  const input = event.target;
  if (input.type !== "range") return;
  const value = input.valueAsNumber;
  setEntityValue(input.dataset.key, value);
  input.parentElement.querySelector("output").textContent = value + input.dataset.unit;
  input.style.setProperty("--fill-percent", (value - input.min) / (input.max - input.min) * 100 + "%");
});

document.querySelector(".sheet-close").addEventListener("click", () => sheet.close());
sheet.addEventListener("click", (event) => {
  if (event.target !== sheet) return;
  const rect = sheet.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
    sheet.close();
  }
});

updateDashboard();
