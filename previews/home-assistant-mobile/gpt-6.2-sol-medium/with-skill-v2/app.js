const entities = {
  climate: { name: "Thermostat", icon: "device_thermostat", type: "climate", indoor: 71, target: 72, mode: "Auto" },
  living: { name: "Living room light", icon: "floor_lamp", type: "light", enabled: true, brightness: 65, warmth: 3000 },
  kitchen: { name: "Kitchen light", icon: "lightbulb", type: "light", enabled: false, brightness: 80, warmth: 4000 },
  fan: { name: "Bedroom fan", icon: "mode_fan", type: "fan", enabled: true, speed: "Low" },
  plug: { name: "Smart plug", icon: "power", type: "plug", enabled: false }
};

const scenes = {
  morning: {
    name: "Morning", icon: "light_mode", type: "scene",
    changes: {
      living: { enabled: true, brightness: 75, warmth: 3600 },
      kitchen: { enabled: true, brightness: 90, warmth: 4200 },
      fan: { enabled: false },
      plug: { enabled: true },
      climate: { target: 72, mode: "Auto" }
    }
  },
  movie: {
    name: "Movie", icon: "movie", type: "scene",
    changes: {
      living: { enabled: true, brightness: 20, warmth: 2400 },
      kitchen: { enabled: false },
      fan: { enabled: true, speed: "Low" },
      climate: { target: 70, mode: "Auto" }
    }
  },
  away: {
    name: "Away", icon: "door_open", type: "scene",
    changes: {
      living: { enabled: false },
      kitchen: { enabled: false },
      fan: { enabled: false },
      plug: { enabled: false },
      climate: { target: 78, mode: "Auto" }
    }
  }
};

const byId = (id) => document.getElementById(id);
const tiles = document.querySelectorAll("[data-entity]");
const sheet = byId("entity-sheet");
const grip = sheet.querySelector(".m3e-sheet-grip");
const sheetTitle = byId("sheet-title");
const sheetSummary = byId("sheet-summary");
const sheetIcon = sheet.querySelector(".sheet-icon .m3e-symbol");
const scenePreview = sheet.querySelector(".scene-preview");
const activate = sheet.querySelector(".apply-scene");
const announcement = byId("announcement");
const enabled = byId("enabled");
const climateModes = [...sheet.querySelectorAll('input[name="mode"]')];
const fanSpeeds = [...sheet.querySelectorAll('input[name="speed"]')];
const panels = ["power", "light", "fan", "climate", "scene"].map((name) => ({
  name, element: byId(name + "-panel")
}));
const ranges = {
  brightness: { input: byId("brightness"), output: byId("brightness-value"), unit: "%" },
  warmth: { input: byId("warmth"), output: byId("warmth-value"), unit: " K" },
  target: { input: byId("target"), output: byId("target-value"), unit: "°F" }
};

let currentKey;
let lastApplied;
let backdropPointerDown = false;

function matchesScene(key) {
  return key === lastApplied && Object.entries(scenes[key].changes).every(([entity, values]) =>
    Object.entries(values).every(([property, value]) => entities[entity][property] === value)
  );
}

function status(entity) {
  if (entity.type === "climate") return entity.mode === "Off" ? "Off" : entity.mode + " · " + entity.target + "°F target";
  if (!entity.enabled) return "Off";
  if (entity.type === "light") return "On · " + entity.brightness + "%";
  if (entity.type === "fan") return "On · " + entity.speed;
  return "On";
}

function renderDashboard() {
  for (const tile of tiles) {
    const key = tile.dataset.entity;
    const entity = entities[key];
    const label = tile.querySelector("[data-status]");
    if (!entity) {
      const active = matchesScene(key);
      tile.dataset.active = String(active);
      label.textContent = active ? "Active" : "";
      continue;
    }

    label.textContent = status(entity);
    if (entity.type === "climate") {
      const fraction = (entity.indoor - Number(ranges.target.input.min)) /
        (Number(ranges.target.input.max) - Number(ranges.target.input.min));
      byId("indoor-temp").textContent = entity.indoor;
      tile.dataset.off = String(entity.mode === "Off");
      tile.style.setProperty("--dial-progress", fraction * 270 + "deg");
    } else {
      tile.dataset.active = String(entity.enabled);
    }
  }
  const on = Object.values(entities).filter((entity) => entity.enabled).length;
  byId("device-count").textContent = on + " on";
}

function renderRange(key, value, disabled) {
  const { input, output, unit } = ranges[key];
  input.value = value;
  input.disabled = disabled;
  const fraction = (value - Number(input.min)) / (Number(input.max) - Number(input.min));
  input.closest(".m3e-slider").style.setProperty("--m3e-position", fraction * 100 + "%");
  const formatted = value + unit;
  input.setAttribute("aria-valuetext", formatted);
  output.value = formatted;
}

function sceneRows(scene) {
  return Object.entries(scene.changes).map(([key, changes]) => {
    const entity = { ...entities[key], ...changes };
    const row = document.createElement("div");
    const label = document.createElement("dt");
    const value = document.createElement("dd");
    label.textContent = entity.name;
    value.textContent = status(entity);
    if (entity.type === "light" && entity.enabled) value.textContent += " · " + entity.warmth + " K";
    row.append(label, value);
    return row;
  });
}

function renderControls() {
  const entity = entities[currentKey] ?? scenes[currentKey];
  sheetTitle.textContent = entity.name;
  sheetIcon.dataset.icon = entity.icon;

  for (const { name, element } of panels) {
    element.hidden = name === "power" ? !("enabled" in entity) : name !== entity.type;
  }

  if (entity.type === "scene") {
    sheetSummary.textContent = matchesScene(currentKey) ? "Scene active" : "Scene settings";
    scenePreview.replaceChildren(...sceneRows(entity));
    return;
  }

  sheetSummary.textContent = entity.type === "climate" ? entity.indoor + "°F indoors" : status(entity);
  if ("enabled" in entity) enabled.checked = entity.enabled;

  if (entity.type === "light") {
    renderRange("brightness", entity.brightness, !entity.enabled);
    renderRange("warmth", entity.warmth, !entity.enabled);
  } else if (entity.type === "climate") {
    renderRange("target", entity.target, entity.mode === "Off");
    for (const input of climateModes) input.checked = input.value === entity.mode;
  } else if (entity.type === "fan") {
    for (const input of fanSpeeds) {
      input.checked = input.value === entity.speed;
      input.disabled = !entity.enabled;
    }
  }
}

function render() {
  renderDashboard();
  renderControls();
}

for (const tile of tiles) {
  tile.addEventListener("click", () => {
    currentKey = tile.dataset.entity;
    renderControls();
    sheet.showModal();
    sheet.scrollTop = 0;
  });
}

function isOutside(event) {
  const bounds = sheet.getBoundingClientRect();
  return event.target === sheet && (event.clientY < bounds.top || event.clientY > bounds.bottom ||
    event.clientX < bounds.left || event.clientX > bounds.right);
}

grip.addEventListener("click", () => sheet.close());
sheet.addEventListener("pointerdown", (event) => { backdropPointerDown = isOutside(event); });
sheet.addEventListener("click", (event) => {
  if (backdropPointerDown && isOutside(event)) sheet.close();
  backdropPointerDown = false;
});
sheet.addEventListener("close", () => { backdropPointerDown = false; });

enabled.addEventListener("change", () => {
  entities[currentKey].enabled = enabled.checked;
  render();
});

for (const [key, { input }] of Object.entries(ranges)) {
  input.addEventListener("input", () => {
    entities[currentKey][key] = input.valueAsNumber;
    render();
  });
}

for (const input of [...climateModes, ...fanSpeeds]) {
  input.addEventListener("change", () => {
    entities[currentKey][input.name] = input.value;
    render();
  });
}

activate.addEventListener("click", () => {
  const scene = scenes[currentKey];
  for (const [key, changes] of Object.entries(scene.changes)) Object.assign(entities[key], changes);
  lastApplied = currentKey;
  renderDashboard();
  sheet.close();
  announcement.textContent = scene.name + " scene activated";
});

renderDashboard();
