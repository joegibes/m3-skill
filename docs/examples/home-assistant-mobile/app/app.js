const state = {
  activeScene: "Relax",
  climate: {
    inside: 19.5,
    target: 21.0,
    mode: "Heat",
    eco: false,
  },
  lights: [
    { id: "living", name: "Living room", icon: "lightbulb", on: true, brightness: 80, warmth: 3000 },
    { id: "kitchen", name: "Kitchen", icon: "light", on: true, brightness: 65, warmth: 4000 },
    { id: "bedroom", name: "Bedroom", icon: "bedtime", on: false, brightness: 35, warmth: 2700 },
    { id: "desk", name: "Desk lamp", icon: "wb_incandescent", on: true, brightness: 90, warmth: 4500 },
  ],
  devices: [
    {
      id: "lock",
      name: "Front door",
      iconOn: "lock",
      iconOff: "lock_open",
      active: true,
      powerLabel: "Locked",
      activeText: "Locked",
      inactiveText: "Unlocked",
      optionLabel: "Auto-lock",
      options: ["Off", "1 min", "5 min"],
      optionIndex: 1,
    },
    {
      id: "fan",
      name: "Ceiling fan",
      iconOn: "mode_fan",
      iconOff: "mode_fan",
      active: true,
      powerLabel: "Power",
      activeText: "Running",
      inactiveText: "Off",
      optionLabel: "Speed",
      options: ["Low", "Medium", "High"],
      optionIndex: 1,
    },
    {
      id: "tv",
      name: "Living room TV",
      iconOn: "tv",
      iconOff: "tv",
      active: false,
      powerLabel: "Power",
      activeText: "Playing",
      inactiveText: "Standby",
      levelLabel: "Volume",
      level: 34,
      unit: "%",
    },
    {
      id: "coffee",
      name: "Coffee maker",
      iconOn: "coffee",
      iconOff: "coffee",
      active: false,
      powerLabel: "Keep warm",
      activeText: "Warming",
      inactiveText: "Ready",
      optionLabel: "Strength",
      options: ["Mild", "Regular", "Strong"],
      optionIndex: 1,
    },
  ],
};

const scenes = {
  Morning: {
    climate: { mode: "Heat", target: 21.5, eco: false },
    lights: { living: [true, 90, 4200], kitchen: [true, 100, 4800], bedroom: [true, 55, 3400], desk: [false, 80, 4500] },
    devices: { lock: true, fan: false, tv: false, coffee: true },
  },
  Relax: {
    climate: { mode: "Heat", target: 21.0, eco: false },
    lights: { living: [true, 80, 3000], kitchen: [true, 65, 4000], bedroom: [false, 35, 2700], desk: [true, 90, 4500] },
    devices: { lock: true, fan: true, tv: false, coffee: false },
  },
  Movie: {
    climate: { mode: "Auto", target: 20.5, eco: false },
    lights: { living: [true, 20, 2400], kitchen: [false, 40, 3000], bedroom: [false, 25, 2400], desk: [false, 40, 3000] },
    devices: { lock: true, fan: false, tv: true, coffee: false },
  },
  Away: {
    climate: { mode: "Heat", target: 17.0, eco: true },
    lights: { living: [false, 80, 3000], kitchen: [false, 65, 4000], bedroom: [false, 35, 2700], desk: [false, 90, 4500] },
    devices: { lock: true, fan: false, tv: false, coffee: false },
  },
};

const warmthPresets = [
  { label: "Candle", value: 2400 },
  { label: "Warm", value: 3000 },
  { label: "Neutral", value: 4200 },
  { label: "Cool", value: 5800 },
];

const climateModes = ["Heat", "Cool", "Auto", "Off"];

let editingLight = state.lights[0];
let editingDevice = state.devices[0];

const lightSheet = document.querySelector("#light-sheet");
const climateSheet = document.querySelector("#climate-sheet");
const deviceSheet = document.querySelector("#device-sheet");

const lightPowerInput = document.querySelector("#light-power");
const lightBrightnessInput = document.querySelector("#light-brightness");
const lightWarmthInput = document.querySelector("#light-warmth");
const climateTargetInput = document.querySelector("#climate-target");
const climateEcoInput = document.querySelector("#climate-eco");
const devicePowerInput = document.querySelector("#device-power");
const deviceLevelInput = document.querySelector("#device-level");

function syncSlider(input) {
  const slider = input.closest(".m3e-slider");
  if (!slider) return;
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
  slider.style.setProperty("--m3e-position", `${Math.max(0, Math.min(100, pct))}%`);
}

function formatTemp(value) {
  return Number.isInteger(value) ? `${value}.0` : String(value);
}

function warmthLabel(kelvin) {
  if (kelvin <= 2700) return "Candle";
  if (kelvin <= 3500) return "Warm";
  if (kelvin <= 4800) return "Neutral";
  return "Cool";
}

function climateDemandText() {
  const { mode, inside, target } = state.climate;
  if (mode === "Off") return "Off";
  if (mode === "Heat") return inside < target ? "Heating" : "Idle";
  if (mode === "Cool") return inside > target ? "Cooling" : "Idle";
  if (inside < target - 0.5) return "Heating";
  if (inside > target + 0.5) return "Cooling";
  return "Maintaining";
}

// Mount scene buttons
const sceneButtons = Object.entries(scenes).map(([name, preset]) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "m3e-button";
  button.textContent = name;
  button.addEventListener("click", () => {
    state.activeScene = name;
    Object.assign(state.climate, preset.climate);
    for (const light of state.lights) {
      const [on, brightness, warmth] = preset.lights[light.id];
      light.on = on;
      light.brightness = brightness;
      light.warmth = warmth;
    }
    for (const device of state.devices) {
      device.active = preset.devices[device.id];
    }
    render();
  });
  document.querySelector("#scenes").append(button);
  return { name, button };
});

// Mount light cards
const lightTemplate = document.querySelector("#light-card-template");
const lightCards = state.lights.map(light => {
  const card = lightTemplate.content.firstElementChild.cloneNode(true);
  card.dataset.entityId = light.id;
  card.querySelector(".m3e-symbol").dataset.icon = light.icon;
  card.querySelector(".m3e-card-title").textContent = light.name;
  card.addEventListener("click", () => {
    editingLight = light;
    renderLightSheet();
    lightSheet.showModal();
  });
  document.querySelector("#lights-grid").append(card);
  return { light, card };
});

// Mount household rows
const deviceTemplate = document.querySelector("#household-row-template");
const deviceRows = state.devices.map(device => {
  const row = deviceTemplate.content.firstElementChild.cloneNode(true);
  row.dataset.entityId = device.id;
  row.querySelector(".m3e-card-title").textContent = device.name;
  const glyph = document.createElement("span");
  glyph.className = "m3e-symbol";
  glyph.dataset.icon = device.iconOn;
  row.querySelector(".entity-icon").replaceChildren(glyph);
  row.addEventListener("click", () => {
    editingDevice = device;
    renderDeviceSheet();
    deviceSheet.showModal();
  });
  document.querySelector("#household-list").append(row);
  return { device, row, glyph };
});

// Mount light warmth presets
const warmthButtons = warmthPresets.map(preset => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "m3e-button";
  button.textContent = preset.label;
  button.addEventListener("click", () => {
    state.activeScene = null;
    editingLight.on = true;
    editingLight.warmth = preset.value;
    render();
    renderLightSheet();
  });
  document.querySelector("#light-presets").append(button);
  return { ...preset, button };
});

// Mount climate mode buttons
const climateModeButtons = climateModes.map(mode => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "m3e-button";
  button.textContent = mode;
  button.addEventListener("click", () => {
    state.activeScene = null;
    state.climate.mode = mode;
    render();
    renderClimateSheet();
  });
  document.querySelector("#climate-modes").append(button);
  return { mode, button };
});

function renderDashboard() {
  const { inside, target, mode, eco } = state.climate;
  const climateCard = document.querySelector("#climate-card");
  climateCard.dataset.mode = mode.toLowerCase();
  document.querySelector("#climate-inside").textContent = formatTemp(inside);
  document.querySelector("#climate-state").textContent = climateDemandText();
  const meter = document.querySelector("#climate-meter");
  meter.value = inside;
  document.querySelector("#climate-target-label").textContent = mode === "Off"
    ? "Inside · System off"
    : `Inside · Set to ${formatTemp(target)}°C${eco ? " · Eco" : ""}`;

  for (const { name, button } of sceneButtons) {
    button.setAttribute("aria-pressed", String(state.activeScene === name));
  }

  let lightsOn = 0;
  for (const { light, card } of lightCards) {
    if (light.on) lightsOn += 1;
    card.dataset.active = String(light.on);
    card.querySelector(".light-level-pill").textContent = light.on ? `${light.brightness}%` : "";
    card.querySelector(".m3e-card-supporting").textContent = light.on
      ? `${warmthLabel(light.warmth)} · ${light.warmth} K`
      : "Off";
  }
  document.querySelector("#lights-summary").textContent = `${lightsOn} of ${state.lights.length} on`;

  for (const { device, row, glyph } of deviceRows) {
    row.dataset.active = String(device.active);
    glyph.dataset.icon = device.active ? device.iconOn : device.iconOff;
    let detail = device.active ? device.activeText : device.inactiveText;
    if (device.active && device.options) {
      detail = `${detail} · ${device.options[device.optionIndex]}`;
    } else if (device.active && typeof device.level === "number") {
      detail = `${detail} · ${device.level}${device.unit}`;
    }
    row.querySelector(".m3e-card-supporting").textContent = detail;
  }
}

function renderLightSheet() {
  document.querySelector("#light-sheet-title").textContent = editingLight.name;
  document.querySelector("#light-sheet-state").textContent = editingLight.on ? "On" : "Off";
  lightPowerInput.checked = editingLight.on;
  lightBrightnessInput.disabled = !editingLight.on;
  lightBrightnessInput.value = editingLight.brightness;
  syncSlider(lightBrightnessInput);
  document.querySelector("#light-brightness-value").value = `${editingLight.brightness}%`;
  lightWarmthInput.disabled = !editingLight.on;
  lightWarmthInput.value = editingLight.warmth;
  syncSlider(lightWarmthInput);
  document.querySelector("#light-warmth-value").value = `${warmthLabel(editingLight.warmth)} · ${editingLight.warmth} K`;
  for (const { value, button } of warmthButtons) {
    const active = editingLight.on && Math.abs(editingLight.warmth - value) <= 250;
    button.setAttribute("aria-pressed", String(active));
  }
}

function renderClimateSheet() {
  const { inside, target, mode, eco } = state.climate;
  document.querySelector("#climate-sheet-reading").textContent = `Inside ${formatTemp(inside)}°C · ${climateDemandText()}`;
  for (const { mode: m, button } of climateModeButtons) {
    button.setAttribute("aria-pressed", String(mode === m));
  }
  climateTargetInput.disabled = mode === "Off";
  climateTargetInput.value = target;
  syncSlider(climateTargetInput);
  document.querySelector("#climate-target-value").value = mode === "Off" ? "Off" : `${formatTemp(target)}°C`;
  climateEcoInput.checked = eco;
  climateEcoInput.disabled = mode === "Off";
}

function renderDeviceSheet() {
  const d = editingDevice;
  document.querySelector("#device-sheet-title").textContent = d.name;
  document.querySelector("#device-sheet-state").textContent = d.active ? d.activeText : d.inactiveText;
  document.querySelector("#device-power-label").textContent = d.powerLabel;
  devicePowerInput.checked = d.active;

  const levelBlock = document.querySelector("#device-level-block");
  if (typeof d.level === "number") {
    levelBlock.hidden = false;
    document.querySelector("#device-level-label").textContent = d.levelLabel;
    deviceLevelInput.disabled = !d.active;
    deviceLevelInput.value = d.level;
    syncSlider(deviceLevelInput);
    document.querySelector("#device-level-value").value = `${d.level}${d.unit}`;
  } else {
    levelBlock.hidden = true;
  }

  const optionsBlock = document.querySelector("#device-options-block");
  const optionsGroup = document.querySelector("#device-options");
  if (d.options) {
    optionsBlock.hidden = false;
    document.querySelector("#device-options-label").textContent = d.optionLabel;
    optionsGroup.replaceChildren(...d.options.map((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m3e-button";
      btn.textContent = opt;
      btn.setAttribute("aria-pressed", String(d.optionIndex === idx));
      btn.addEventListener("click", () => {
        state.activeScene = null;
        d.optionIndex = idx;
        render();
        renderDeviceSheet();
      });
      return btn;
    }));
  } else {
    optionsBlock.hidden = true;
    optionsGroup.replaceChildren();
  }
}

function render() {
  renderDashboard();
  if (lightSheet.open) renderLightSheet();
  if (climateSheet.open) renderClimateSheet();
  if (deviceSheet.open) renderDeviceSheet();
}

document.querySelector("#climate-card").addEventListener("click", () => {
  renderClimateSheet();
  climateSheet.showModal();
});

lightPowerInput.addEventListener("change", () => {
  state.activeScene = null;
  editingLight.on = lightPowerInput.checked;
  render();
});

lightBrightnessInput.addEventListener("input", () => {
  state.activeScene = null;
  editingLight.brightness = lightBrightnessInput.valueAsNumber;
  render();
});

lightWarmthInput.addEventListener("input", () => {
  state.activeScene = null;
  editingLight.warmth = lightWarmthInput.valueAsNumber;
  render();
});

climateTargetInput.addEventListener("input", () => {
  state.activeScene = null;
  state.climate.target = climateTargetInput.valueAsNumber;
  render();
});

climateEcoInput.addEventListener("change", () => {
  state.activeScene = null;
  state.climate.eco = climateEcoInput.checked;
  render();
});

devicePowerInput.addEventListener("change", () => {
  state.activeScene = null;
  editingDevice.active = devicePowerInput.checked;
  render();
});

deviceLevelInput.addEventListener("input", () => {
  state.activeScene = null;
  editingDevice.level = deviceLevelInput.valueAsNumber;
  render();
});

render();
