const state = {
  activeScene: null,
  selectedEntity: null,
  thermostat: {
    current: 71,
    target: 72,
    humidity: 44,
    mode: "heat",
    eco: false,
  },
  lights: {
    "light-living": { name: "Living Room", icon: "lightbulb", on: true, brightness: 75, warmth: 2900 },
    "light-kitchen": { name: "Kitchen", icon: "lightbulb", on: true, brightness: 100, warmth: 4000 },
    "light-bedroom": { name: "Bedroom", icon: "bedtime", on: false, brightness: 35, warmth: 2700 },
    "light-desk": { name: "Desk Lamp", icon: "desk", on: true, brightness: 60, warmth: 4800 },
  },
  lock: {
    locked: true,
    autolock: true,
  },
  speaker: {
    playing: true,
    volume: 45,
    muted: false,
  },
  blinds: {
    open: true,
    position: 65,
  },
  purifier: {
    on: true,
    speed: "auto",
    pm25: 8,
  },
};

const scenes = {
  morning: () => {
    Object.assign(state.lights["light-living"], { on: true, brightness: 85, warmth: 4200 });
    Object.assign(state.lights["light-kitchen"], { on: true, brightness: 100, warmth: 4500 });
    Object.assign(state.lights["light-bedroom"], { on: true, brightness: 40, warmth: 3500 });
    Object.assign(state.lights["light-desk"], { on: true, brightness: 70, warmth: 4800 });
    Object.assign(state.thermostat, { mode: "heat", target: 71, eco: false });
    Object.assign(state.blinds, { open: true, position: 100 });
    Object.assign(state.purifier, { on: true, speed: "auto" });
    state.lock.locked = true;
  },
  evening: () => {
    Object.assign(state.lights["light-living"], { on: true, brightness: 55, warmth: 2700 });
    Object.assign(state.lights["light-kitchen"], { on: true, brightness: 40, warmth: 3000 });
    Object.assign(state.lights["light-bedroom"], { on: true, brightness: 25, warmth: 2400 });
    Object.assign(state.lights["light-desk"], { on: false });
    Object.assign(state.thermostat, { mode: "heat", target: 70, eco: false });
    Object.assign(state.blinds, { open: false, position: 0 });
    Object.assign(state.speaker, { playing: true, volume: 35, muted: false });
    Object.assign(state.purifier, { on: true, speed: "low" });
    state.lock.locked = true;
  },
  away: () => {
    for (const light of Object.values(state.lights)) {
      light.on = false;
    }
    Object.assign(state.thermostat, { mode: "auto", target: 65, eco: true });
    Object.assign(state.blinds, { open: false, position: 0 });
    Object.assign(state.speaker, { playing: false });
    Object.assign(state.purifier, { on: true, speed: "auto" });
    state.lock.locked = true;
  },
};

const sheet = document.querySelector("#entity-sheet");
const sheetTitle = document.querySelector("#sheet-title");
const sheetIcon = document.querySelector("#sheet-icon");
const sheetGrip = document.querySelector("#sheet-grip");
const sheetClose = document.querySelector("#sheet-close");
const panels = Array.from(document.querySelectorAll(".sheet-panel"));

const sceneButtons = Array.from(document.querySelectorAll(".scene-button"));
const entityTiles = Array.from(document.querySelectorAll("[data-entity]"));

// Light controls
const lightPower = document.querySelector("#light-power");
const lightBrightness = document.querySelector("#light-brightness");
const lightBrightnessOut = document.querySelector("#light-brightness-out");
const lightWarmth = document.querySelector("#light-warmth");
const lightWarmthOut = document.querySelector("#light-warmth-out");

// Thermostat controls
const thermoDown = document.querySelector("#thermo-down");
const thermoUp = document.querySelector("#thermo-up");
const thermoTargetOut = document.querySelector("#thermo-target-out");
const thermoAmbientReadout = document.querySelector("#thermo-ambient-readout");
const thermoTarget = document.querySelector("#thermo-target");
const thermoSliderOut = document.querySelector("#thermo-slider-out");
const thermoModeRadios = Array.from(document.querySelectorAll('input[name="thermo-mode"]'));
const thermoEco = document.querySelector("#thermo-eco");

// Lock controls
const lockLocked = document.querySelector("#lock-locked");
const lockStateLabel = document.querySelector("#lock-state-label");
const lockAutolock = document.querySelector("#lock-autolock");

// Speaker controls
const speakerPlay = document.querySelector("#speaker-play");
const speakerPlayIcon = document.querySelector("#speaker-play-icon");
const speakerPlayText = document.querySelector("#speaker-play-text");
const speakerVolume = document.querySelector("#speaker-volume");
const speakerVolumeOut = document.querySelector("#speaker-volume-out");
const speakerMute = document.querySelector("#speaker-mute");

// Blinds controls
const blindsOpen = document.querySelector("#blinds-open");
const blindsStateLabel = document.querySelector("#blinds-state-label");
const blindsPosition = document.querySelector("#blinds-position");
const blindsPositionOut = document.querySelector("#blinds-position-out");

// Purifier controls
const purifierPower = document.querySelector("#purifier-power");
const purifierSpeedRadios = Array.from(document.querySelectorAll('input[name="purifier-speed"]'));
const purifierPm25 = document.querySelector("#purifier-pm25");

function syncSlider(input, value, disabled = false) {
  input.value = String(value);
  input.disabled = disabled;
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const fraction = max > min ? (input.valueAsNumber - min) / (max - min) : 0;
  const clamped = Math.max(0, Math.min(100, fraction * 100));
  input.closest(".m3e-slider")?.style.setProperty("--m3e-position", `${clamped}%`);
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function renderDashboard() {
  for (const btn of sceneButtons) {
    btn.setAttribute("aria-pressed", String(btn.dataset.scene === state.activeScene));
  }

  // Thermostat card
  const thermoTile = document.querySelector("#tile-thermostat");
  const thermoActive = state.thermostat.mode !== "off";
  thermoTile.dataset.active = String(thermoActive);
  document.querySelector("#climate-mode-pill").textContent =
    state.thermostat.eco && thermoActive ? `${capitalize(state.thermostat.mode)} · Eco` : capitalize(state.thermostat.mode);
  document.querySelector("#climate-current").textContent = `${state.thermostat.current}°F`;
  document.querySelector("#climate-target").textContent = thermoActive ? `${state.thermostat.target}°F` : "Off";
  document.querySelector("#climate-humidity").textContent = `${state.thermostat.humidity}%`;

  // Lights
  for (const [id, light] of Object.entries(state.lights)) {
    const tile = document.querySelector(`#tile-${id}`);
    const status = document.querySelector(`#status-${id}`);
    tile.dataset.active = String(light.on);
    status.textContent = light.on ? `On · ${light.brightness}%` : "Off";
  }

  // Front Door Lock
  const lockTile = document.querySelector("#tile-lock-front");
  lockTile.dataset.active = String(state.lock.locked);
  document.querySelector("#icon-lock-front").dataset.icon = state.lock.locked ? "lock" : "lock_open";
  document.querySelector("#status-lock-front").textContent = state.lock.locked ? "Locked" : "Unlocked";

  // Speaker
  const speakerTile = document.querySelector("#tile-speaker-living");
  speakerTile.dataset.active = String(state.speaker.playing && !state.speaker.muted);
  document.querySelector("#icon-speaker-living").dataset.icon = state.speaker.muted ? "volume_off" : "volume_up";
  if (state.speaker.muted) {
    document.querySelector("#status-speaker-living").textContent = "Muted";
  } else {
    document.querySelector("#status-speaker-living").textContent = state.speaker.playing
      ? `Playing · ${state.speaker.volume}%`
      : "Paused";
  }

  // Blinds
  const blindsTile = document.querySelector("#tile-blinds-living");
  blindsTile.dataset.active = String(state.blinds.open);
  document.querySelector("#status-blinds-living").textContent = state.blinds.open
    ? `Open · ${state.blinds.position}%`
    : "Closed";

  // Air Purifier
  const purifierTile = document.querySelector("#tile-purifier-living");
  purifierTile.dataset.active = String(state.purifier.on);
  document.querySelector("#status-purifier-living").textContent = state.purifier.on
    ? `${capitalize(state.purifier.speed)} · ${state.purifier.pm25} µg/m³`
    : "Off";
}

function renderSheet() {
  const id = state.selectedEntity;
  if (!id) return;

  let panelKey = id;
  if (id.startsWith("light-")) panelKey = "light";
  else if (id === "lock-front") panelKey = "lock";
  else if (id === "speaker-living") panelKey = "speaker";
  else if (id === "blinds-living") panelKey = "blinds";
  else if (id === "purifier-living") panelKey = "purifier";

  for (const panel of panels) {
    panel.hidden = panel.dataset.panel !== panelKey;
  }

  if (panelKey === "light") {
    const light = state.lights[id];
    sheetTitle.textContent = light.name;
    sheetIcon.dataset.icon = light.icon;
    lightPower.checked = light.on;
    syncSlider(lightBrightness, light.brightness, !light.on);
    syncSlider(lightWarmth, light.warmth, !light.on);
    lightBrightnessOut.value = `${light.brightness}%`;
    lightWarmthOut.value = `${light.warmth}K`;
  } else if (panelKey === "thermostat") {
    sheetTitle.textContent = "Thermostat";
    sheetIcon.dataset.icon = "thermostat";
    const off = state.thermostat.mode === "off";
    thermoTargetOut.value = off ? "Off" : `${state.thermostat.target}°F`;
    thermoSliderOut.value = `${state.thermostat.target}°F`;
    thermoAmbientReadout.textContent = `Indoor ${state.thermostat.current}°F · ${state.thermostat.humidity}%`;
    syncSlider(thermoTarget, state.thermostat.target, off);
    thermoDown.disabled = off || state.thermostat.target <= Number(thermoTarget.min);
    thermoUp.disabled = off || state.thermostat.target >= Number(thermoTarget.max);
    for (const radio of thermoModeRadios) {
      radio.checked = radio.value === state.thermostat.mode;
    }
    thermoEco.checked = state.thermostat.eco;
    thermoEco.disabled = off;
  } else if (panelKey === "lock") {
    sheetTitle.textContent = "Front Door";
    sheetIcon.dataset.icon = state.lock.locked ? "lock" : "lock_open";
    lockLocked.checked = state.lock.locked;
    lockStateLabel.textContent = state.lock.locked ? "Locked" : "Unlocked";
    lockAutolock.checked = state.lock.autolock;
  } else if (panelKey === "speaker") {
    sheetTitle.textContent = "Speaker";
    sheetIcon.dataset.icon = state.speaker.muted ? "volume_off" : "volume_up";
    speakerPlayIcon.dataset.icon = state.speaker.playing ? "pause" : "play_arrow";
    speakerPlayText.textContent = state.speaker.playing ? "Pause" : "Play";
    syncSlider(speakerVolume, state.speaker.volume, state.speaker.muted);
    speakerVolumeOut.value = state.speaker.muted ? "Muted" : `${state.speaker.volume}%`;
    speakerMute.checked = state.speaker.muted;
  } else if (panelKey === "blinds") {
    sheetTitle.textContent = "Blinds";
    sheetIcon.dataset.icon = "blinds";
    blindsOpen.checked = state.blinds.open;
    blindsStateLabel.textContent = state.blinds.open ? "Open" : "Closed";
    syncSlider(blindsPosition, state.blinds.position, !state.blinds.open);
    blindsPositionOut.value = `${state.blinds.position}%`;
  } else if (panelKey === "purifier") {
    sheetTitle.textContent = "Air Purifier";
    sheetIcon.dataset.icon = "air";
    purifierPower.checked = state.purifier.on;
    for (const radio of purifierSpeedRadios) {
      radio.checked = radio.value === state.purifier.speed;
      radio.disabled = !state.purifier.on;
    }
    purifierPm25.textContent = `${state.purifier.pm25} µg/m³`;
  }
}

function render() {
  renderDashboard();
  renderSheet();
}

function markCustom() {
  state.activeScene = null;
}

// Open entity sheet
for (const tile of entityTiles) {
  tile.addEventListener("click", () => {
    state.selectedEntity = tile.dataset.entity;
    renderSheet();
    sheet.showModal();
  });
}

// Close sheet
sheetGrip.addEventListener("click", () => sheet.close());
sheetClose.addEventListener("click", () => sheet.close());
sheet.addEventListener("click", (event) => {
  if (event.target === sheet) {
    sheet.close();
  }
});

// Scenes
for (const btn of sceneButtons) {
  btn.addEventListener("click", () => {
    const key = btn.dataset.scene;
    if (scenes[key]) {
      scenes[key]();
      state.activeScene = key;
      render();
    }
  });
}

// Light listeners
lightPower.addEventListener("change", () => {
  const light = state.lights[state.selectedEntity];
  if (!light) return;
  light.on = lightPower.checked;
  markCustom();
  render();
});

lightBrightness.addEventListener("input", () => {
  const light = state.lights[state.selectedEntity];
  if (!light) return;
  light.brightness = lightBrightness.valueAsNumber;
  markCustom();
  render();
});

lightWarmth.addEventListener("input", () => {
  const light = state.lights[state.selectedEntity];
  if (!light) return;
  light.warmth = lightWarmth.valueAsNumber;
  markCustom();
  render();
});

// Thermostat listeners
thermoTarget.addEventListener("input", () => {
  state.thermostat.target = thermoTarget.valueAsNumber;
  markCustom();
  render();
});

thermoDown.addEventListener("click", () => {
  state.thermostat.target = Math.max(Number(thermoTarget.min), state.thermostat.target - 1);
  markCustom();
  render();
});

thermoUp.addEventListener("click", () => {
  state.thermostat.target = Math.min(Number(thermoTarget.max), state.thermostat.target + 1);
  markCustom();
  render();
});

for (const radio of thermoModeRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      state.thermostat.mode = radio.value;
      markCustom();
      render();
    }
  });
}

thermoEco.addEventListener("change", () => {
  state.thermostat.eco = thermoEco.checked;
  markCustom();
  render();
});

// Lock listeners
lockLocked.addEventListener("change", () => {
  state.lock.locked = lockLocked.checked;
  markCustom();
  render();
});

lockAutolock.addEventListener("change", () => {
  state.lock.autolock = lockAutolock.checked;
  render();
});

// Speaker listeners
speakerPlay.addEventListener("click", () => {
  state.speaker.playing = !state.speaker.playing;
  markCustom();
  render();
});

speakerVolume.addEventListener("input", () => {
  state.speaker.volume = speakerVolume.valueAsNumber;
  markCustom();
  render();
});

speakerMute.addEventListener("change", () => {
  state.speaker.muted = speakerMute.checked;
  markCustom();
  render();
});

// Blinds listeners
blindsOpen.addEventListener("change", () => {
  state.blinds.open = blindsOpen.checked;
  if (state.blinds.open && state.blinds.position === 0) {
    state.blinds.position = 50;
  }
  markCustom();
  render();
});

blindsPosition.addEventListener("input", () => {
  state.blinds.position = blindsPosition.valueAsNumber;
  if (state.blinds.position === 0) {
    state.blinds.open = false;
  }
  markCustom();
  render();
});

// Purifier listeners
purifierPower.addEventListener("change", () => {
  state.purifier.on = purifierPower.checked;
  markCustom();
  render();
});

for (const radio of purifierSpeedRadios) {
  radio.addEventListener("change", () => {
    if (radio.checked) {
      state.purifier.speed = radio.value;
      markCustom();
      render();
    }
  });
}

renderDashboard();
