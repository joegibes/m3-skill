const COLOR_PRESETS = {
  warm: { label: "Warm", warmth: 2700, colorMode: "temp", hex: "#FFC880" },
  daylight: { label: "Daylight", warmth: 4000, colorMode: "temp", hex: "#FFF1DC" },
  cool: { label: "Cool", warmth: 5600, colorMode: "temp", hex: "#DCEEFF" },
  amber: { label: "Amber", warmth: 2400, colorMode: "color", hex: "#FF9E64" },
  rose: { label: "Rose", warmth: 2700, colorMode: "color", hex: "#FF8DA1" },
  lavender: { label: "Lavender", warmth: 3200, colorMode: "color", hex: "#B388FF" },
};

const state = {
  thermostat: {
    id: "thermostat",
    name: "Living Room",
    currentTemp: 69,
    targetTemp: 71,
    mode: "heat",
    eco: false,
    humidity: 48,
  },
  lights: {
    living_room: {
      id: "living_room",
      name: "Living Room",
      icon: "lightbulb",
      on: true,
      brightness: 80,
      warmth: 3000,
      colorMode: "temp",
      preset: null,
      hex: "#FFD9A0",
    },
    kitchen: {
      id: "kitchen",
      name: "Kitchen",
      icon: "kitchen",
      on: true,
      brightness: 65,
      warmth: 4000,
      colorMode: "temp",
      preset: "daylight",
      hex: "#FFF1DC",
    },
    bedroom: {
      id: "bedroom",
      name: "Bedroom",
      icon: "bedtime",
      on: false,
      brightness: 30,
      warmth: 2700,
      colorMode: "temp",
      preset: "warm",
      hex: "#FFC880",
    },
    desk_lamp: {
      id: "desk_lamp",
      name: "Desk Lamp",
      icon: "desk",
      on: true,
      brightness: 45,
      warmth: 2400,
      colorMode: "color",
      preset: "amber",
      hex: "#FF9E64",
    },
  },
  household: {
    front_door: {
      id: "front_door",
      type: "lock",
      name: "Front Door",
      locked: true,
      autoLock: true,
    },
    blinds: {
      id: "blinds",
      type: "cover",
      name: "Living Room Blinds",
      icon: "blinds",
      position: 75,
    },
    bedroom_fan: {
      id: "bedroom_fan",
      type: "mode",
      name: "Bedroom Fan",
      icon: "mode_fan",
      on: true,
      value: "Low",
      label: "Speed",
      options: ["Low", "Medium", "High"],
    },
    air_purifier: {
      id: "air_purifier",
      type: "mode",
      name: "Air Purifier",
      icon: "air",
      on: true,
      value: "Auto",
      label: "Mode",
      options: ["Auto", "Sleep", "Turbo"],
    },
  },
};

const SCENES = {
  morning: {
    thermostat: { mode: "heat", targetTemp: 70, eco: false },
    lights: {
      living_room: { on: true, brightness: 85, warmth: 4000, colorMode: "temp", preset: "daylight", hex: "#FFF1DC" },
      kitchen: { on: true, brightness: 100, warmth: 4500, colorMode: "temp", preset: null, hex: "#F5F7FF" },
      bedroom: { on: false },
      desk_lamp: { on: false },
    },
    household: {
      blinds: { position: 100 },
      bedroom_fan: { on: false },
      air_purifier: { on: true, value: "Auto" },
    },
  },
  relax: {
    thermostat: { mode: "heat", targetTemp: 71, eco: false },
    lights: {
      living_room: { on: true, brightness: 50, warmth: 2700, colorMode: "temp", preset: "warm", hex: "#FFC880" },
      kitchen: { on: true, brightness: 30, warmth: 2700, colorMode: "temp", preset: "warm", hex: "#FFC880" },
      bedroom: { on: true, brightness: 25, warmth: 2400, colorMode: "temp", preset: null, hex: "#FFB668" },
      desk_lamp: { on: true, brightness: 40, warmth: 2400, colorMode: "color", preset: "amber", hex: "#FF9E64" },
    },
    household: {
      blinds: { position: 40 },
      air_purifier: { on: true, value: "Sleep" },
    },
  },
  movie: {
    thermostat: { mode: "cool", targetTemp: 69, eco: false },
    lights: {
      living_room: { on: true, brightness: 15, warmth: 3200, colorMode: "color", preset: "lavender", hex: "#B388FF" },
      kitchen: { on: false },
      bedroom: { on: false },
      desk_lamp: { on: true, brightness: 15, warmth: 2400, colorMode: "color", preset: "amber", hex: "#FF9E64" },
    },
    household: {
      blinds: { position: 0 },
    },
  },
  away: {
    thermostat: { mode: "auto", targetTemp: 64, eco: true },
    lights: {
      living_room: { on: false },
      kitchen: { on: false },
      bedroom: { on: false },
      desk_lamp: { on: false },
    },
    household: {
      front_door: { locked: true },
      blinds: { position: 0 },
      bedroom_fan: { on: false },
      air_purifier: { on: true, value: "Auto" },
    },
  },
};

let activeOverlay = null;

const sheet = document.querySelector("#entity-sheet");
const sheetIcon = document.querySelector("#sheet-icon");
const sheetTitle = document.querySelector("#sheet-title");
const sheetClose = document.querySelector("#sheet-close");
const sheetGrip = document.querySelector(".m3e-sheet-grip");
const panels = document.querySelectorAll(".sheet-panel");

const thermostatCard = document.querySelector("#thermostat-card");
const thermostatReading = document.querySelector("#thermostat-reading");
const thermostatStatus = document.querySelector("#thermostat-status");

const sceneButtons = document.querySelectorAll("button[data-scene]");
const lightTiles = document.querySelectorAll("button[data-entity-kind='light']");
const householdRows = document.querySelectorAll("button[data-entity-kind='household']");

// Light sheet controls
const lightPower = document.querySelector("#light-power");
const lightBrightness = document.querySelector("#light-brightness");
const lightBrightnessValue = document.querySelector("#light-brightness-value");
const lightWarmth = document.querySelector("#light-warmth");
const lightWarmthValue = document.querySelector("#light-warmth-value");
const lightPresetChips = document.querySelectorAll("#light-presets button[data-color-preset]");

// Thermostat sheet controls
const sheetTempValue = document.querySelector("#sheet-temp-value");
const tempDown = document.querySelector("#temp-down");
const tempUp = document.querySelector("#temp-up");
const thermostatSlider = document.querySelector("#thermostat-slider");
const thermostatAmbient = document.querySelector("#thermostat-ambient");
const hvacRadios = document.querySelectorAll("input[name='hvac-mode']");
const thermostatEco = document.querySelector("#thermostat-eco");

// Lock sheet controls
const lockStateText = document.querySelector("#lock-state-text");
const lockToggleBtn = document.querySelector("#lock-toggle-btn");
const lockAutolock = document.querySelector("#lock-autolock");

// Cover sheet controls
const coverPosition = document.querySelector("#cover-position");
const coverPositionValue = document.querySelector("#cover-position-value");
const coverPresets = document.querySelectorAll("button[data-cover-preset]");

// Mode (Fan / Appliance) sheet controls
const modePower = document.querySelector("#mode-power");
const modeGroupLabel = document.querySelector("#mode-group-label");
const modeConnectedGroup = document.querySelector("#mode-connected-group");

function kelvinToHex(kelvin) {
  if (kelvin <= 2500) return "#FFB668";
  if (kelvin <= 3200) return "#FFD9A0";
  if (kelvin <= 4300) return "#FFF1DC";
  return "#DCEEFF";
}

function setSliderPosition(input) {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const val = Number(input.value);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.closest(".m3e-slider")?.style.setProperty("--m3e-position", Math.max(0, Math.min(100, pct)) + "%");
}

function matchesObject(target, expected) {
  return Object.entries(expected).every(([key, val]) => {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      return matchesObject(target[key], val);
    }
    return target[key] === val;
  });
}

function matchesScene(sceneId) {
  return matchesObject(state, SCENES[sceneId]);
}

function applyScene(sceneId) {
  const recipe = SCENES[sceneId];
  if (!recipe) return;
  if (recipe.thermostat) Object.assign(state.thermostat, recipe.thermostat);
  if (recipe.lights) {
    for (const [id, patch] of Object.entries(recipe.lights)) {
      Object.assign(state.lights[id], patch);
    }
  }
  if (recipe.household) {
    for (const [id, patch] of Object.entries(recipe.household)) {
      Object.assign(state.household[id], patch);
    }
  }
  render();
}

function formatLightSupporting(light) {
  if (!light.on) return "Off";
  const colorLabel =
    light.colorMode === "color" && light.preset && COLOR_PRESETS[light.preset]
      ? COLOR_PRESETS[light.preset].label
      : `${light.warmth}K`;
  return `${light.brightness}% · ${colorLabel}`;
}

function formatThermostatSummary(t) {
  if (t.mode === "off") return `Off · Inside ${t.currentTemp}°F · ${t.humidity}% humidity`;
  const ecoTag = t.eco ? " · Eco" : "";
  const verb =
    t.mode === "heat"
      ? t.targetTemp > t.currentTemp ? "Heating" : "Heat set"
      : t.mode === "cool"
        ? t.targetTemp < t.currentTemp ? "Cooling" : "Cool set"
        : "Auto";
  return `${verb} · Inside ${t.currentTemp}°F · ${t.humidity}% humidity${ecoTag}`;
}

function formatCoverText(pos) {
  if (pos === 0) return "Closed";
  if (pos === 100) return "Open";
  return `${pos}% open`;
}

function renderDashboard() {
  const t = state.thermostat;
  thermostatReading.textContent = t.mode === "off" ? `${t.currentTemp}°F` : `${t.targetTemp}°F`;
  thermostatStatus.textContent = formatThermostatSummary(t);
  thermostatCard.dataset.active = String(t.mode !== "off");

  for (const btn of sceneButtons) {
    btn.setAttribute("aria-pressed", String(matchesScene(btn.dataset.scene)));
  }

  for (const tile of lightTiles) {
    const light = state.lights[tile.dataset.entityId];
    tile.dataset.active = String(light.on);
    tile.querySelector(".m3e-card-supporting").textContent = formatLightSupporting(light);
    tile.style.setProperty("--light-swatch-color", light.hex);
  }

  for (const row of householdRows) {
    const entity = state.household[row.dataset.entityId];
    const iconEl = row.querySelector(".m3e-symbol");
    const supportingEl = row.querySelector(".m3e-card-supporting");

    if (entity.type === "lock") {
      row.dataset.active = String(entity.locked);
      iconEl.dataset.icon = entity.locked ? "lock" : "lock_open";
      supportingEl.textContent = entity.locked ? "Locked" : "Unlocked";
    } else if (entity.type === "cover") {
      row.dataset.active = String(entity.position > 0);
      supportingEl.textContent = formatCoverText(entity.position);
    } else if (entity.type === "mode") {
      row.dataset.active = String(entity.on);
      supportingEl.textContent = entity.on ? entity.value : "Off";
    }
  }
}

function renderSheet() {
  if (!activeOverlay) return;

  for (const panel of panels) {
    panel.hidden = panel.dataset.panel !== activeOverlay.panel;
  }

  if (activeOverlay.panel === "light") {
    const light = state.lights[activeOverlay.id];
    sheetIcon.dataset.icon = light.icon;
    sheetTitle.textContent = light.name;
    lightPower.checked = light.on;
    lightBrightness.value = light.brightness;
    lightBrightness.disabled = !light.on;
    lightBrightnessValue.value = light.on ? `${light.brightness}%` : "Off";
    setSliderPosition(lightBrightness);

    lightWarmth.value = light.warmth;
    lightWarmth.disabled = !light.on;
    lightWarmthValue.value = `${light.warmth}K`;
    setSliderPosition(lightWarmth);

    for (const chip of lightPresetChips) {
      chip.disabled = !light.on;
      chip.setAttribute("aria-pressed", String(light.on && light.preset === chip.dataset.colorPreset));
    }
  } else if (activeOverlay.panel === "thermostat") {
    const t = state.thermostat;
    sheetIcon.dataset.icon = "thermostat";
    sheetTitle.textContent = `${t.name} Thermostat`;
    sheetTempValue.textContent = `${t.targetTemp}°F`;
    thermostatSlider.value = t.targetTemp;
    thermostatSlider.disabled = t.mode === "off";
    tempDown.disabled = t.mode === "off" || t.targetTemp <= Number(thermostatSlider.min);
    tempUp.disabled = t.mode === "off" || t.targetTemp >= Number(thermostatSlider.max);
    thermostatAmbient.value = `Inside ${t.currentTemp}°F · ${t.humidity}% humidity`;
    setSliderPosition(thermostatSlider);

    for (const radio of hvacRadios) {
      radio.checked = radio.value === t.mode;
    }
    thermostatEco.checked = t.eco;
    thermostatEco.disabled = t.mode === "off";
  } else if (activeOverlay.panel === "lock") {
    const entity = state.household[activeOverlay.id];
    sheetIcon.dataset.icon = entity.locked ? "lock" : "lock_open";
    sheetTitle.textContent = entity.name;
    lockStateText.textContent = entity.locked ? "Door is locked" : "Door is unlocked";
    lockToggleBtn.textContent = entity.locked ? "Unlock" : "Lock";
    lockAutolock.checked = entity.autoLock;
  } else if (activeOverlay.panel === "cover") {
    const entity = state.household[activeOverlay.id];
    sheetIcon.dataset.icon = entity.icon;
    sheetTitle.textContent = entity.name;
    coverPosition.value = entity.position;
    coverPositionValue.value = formatCoverText(entity.position);
    setSliderPosition(coverPosition);
    for (const btn of coverPresets) {
      btn.setAttribute("aria-pressed", String(entity.position === Number(btn.dataset.coverPreset)));
    }
  } else if (activeOverlay.panel === "mode") {
    const entity = state.household[activeOverlay.id];
    sheetIcon.dataset.icon = entity.icon;
    sheetTitle.textContent = entity.name;
    modePower.checked = entity.on;
    modeGroupLabel.textContent = entity.label;

    const choices = modeConnectedGroup.querySelectorAll(".m3e-choice");
    entity.options.forEach((opt, idx) => {
      const choice = choices[idx];
      const input = choice.querySelector("input");
      const span = choice.querySelector("span");
      input.value = opt;
      input.checked = entity.value === opt;
      input.disabled = !entity.on;
      span.textContent = opt;
    });
  }
}

function render() {
  renderDashboard();
  renderSheet();
}

function openOverlay(panel, id) {
  activeOverlay = { panel, id };
  renderSheet();
  if (!sheet.open) sheet.showModal();
}

// Dashboard listeners
thermostatCard.addEventListener("click", () => openOverlay("thermostat", "thermostat"));

for (const btn of sceneButtons) {
  btn.addEventListener("click", () => applyScene(btn.dataset.scene));
}

for (const tile of lightTiles) {
  tile.addEventListener("click", () => openOverlay("light", tile.dataset.entityId));
}

for (const row of householdRows) {
  row.addEventListener("click", () => {
    const entity = state.household[row.dataset.entityId];
    openOverlay(entity.type, entity.id);
  });
}

// Sheet dismissal (grip, close button, scrim-only tap)
sheetGrip.addEventListener("click", () => sheet.close());
sheetClose.addEventListener("click", () => sheet.close());

function onScrim(event) {
  const { left, right, top, bottom } = sheet.getBoundingClientRect();
  return (
    event.target === sheet &&
    (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom)
  );
}

let pressedScrim = false;
sheet.addEventListener("pointerdown", (event) => {
  pressedScrim = onScrim(event);
});
sheet.addEventListener("click", (event) => {
  if (pressedScrim && onScrim(event)) sheet.close();
  pressedScrim = false;
});
sheet.addEventListener("pointercancel", () => {
  pressedScrim = false;
});
sheet.addEventListener("close", () => {
  pressedScrim = false;
  activeOverlay = null;
});

// Light controls
lightPower.addEventListener("change", () => {
  const light = state.lights[activeOverlay.id];
  light.on = lightPower.checked;
  render();
});

lightBrightness.addEventListener("input", () => {
  const light = state.lights[activeOverlay.id];
  light.brightness = lightBrightness.valueAsNumber;
  render();
});

lightWarmth.addEventListener("input", () => {
  const light = state.lights[activeOverlay.id];
  light.warmth = lightWarmth.valueAsNumber;
  light.colorMode = "temp";
  light.preset = null;
  light.hex = kelvinToHex(light.warmth);
  render();
});

for (const chip of lightPresetChips) {
  chip.addEventListener("click", () => {
    const light = state.lights[activeOverlay.id];
    const presetKey = chip.dataset.colorPreset;
    const preset = COLOR_PRESETS[presetKey];
    light.warmth = preset.warmth;
    light.colorMode = preset.colorMode;
    light.preset = presetKey;
    light.hex = preset.hex;
    render();
  });
}

// Thermostat controls
function setTargetTemp(nextTemp) {
  const min = Number(thermostatSlider.min);
  const max = Number(thermostatSlider.max);
  state.thermostat.targetTemp = Math.max(min, Math.min(max, nextTemp));
  render();
}

tempDown.addEventListener("click", () => setTargetTemp(state.thermostat.targetTemp - 1));
tempUp.addEventListener("click", () => setTargetTemp(state.thermostat.targetTemp + 1));
thermostatSlider.addEventListener("input", () => setTargetTemp(thermostatSlider.valueAsNumber));

for (const radio of hvacRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      state.thermostat.mode = radio.value;
      render();
    }
  });
}

thermostatEco.addEventListener("change", () => {
  state.thermostat.eco = thermostatEco.checked;
  render();
});

// Lock controls
lockToggleBtn.addEventListener("click", () => {
  const lock = state.household[activeOverlay.id];
  lock.locked = !lock.locked;
  render();
});

lockAutolock.addEventListener("change", () => {
  const lock = state.household[activeOverlay.id];
  lock.autoLock = lockAutolock.checked;
  render();
});

// Cover controls
coverPosition.addEventListener("input", () => {
  const cover = state.household[activeOverlay.id];
  cover.position = coverPosition.valueAsNumber;
  render();
});

for (const btn of coverPresets) {
  btn.addEventListener("click", () => {
    const cover = state.household[activeOverlay.id];
    cover.position = Number(btn.dataset.coverPreset);
    render();
  });
}

// Fan / Appliance mode controls
modePower.addEventListener("change", () => {
  const entity = state.household[activeOverlay.id];
  entity.on = modePower.checked;
  render();
});

modeConnectedGroup.addEventListener("change", (event) => {
  if (event.target.matches("input[name='entity-mode']") && event.target.checked) {
    const entity = state.household[activeOverlay.id];
    entity.value = event.target.value;
    render();
  }
});

render();
