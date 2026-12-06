const storageKey = "ha-demo-theme";

const state = {
  livingLight: { on: true, brightness: 42, warmth: 62 },
  kitchenLight: { on: false, brightness: 80, warmth: 45 },
  bedroomLight: { on: true, brightness: 18, warmth: 78 },
  thermostat: { mode: "heat", target: 71, current: 71 },
  ceilingFan: { on: true, speed: 2 },
  frontLock: { locked: true },
  livingSpeaker: { playing: true, volume: 35 },
  activeScene: null,
};

const meta = {
  "living-light": {
    title: "Living room",
    subtitle: "Light",
    icon: "lightbulb",
    type: "light",
    key: "livingLight",
  },
  "kitchen-light": {
    title: "Kitchen",
    subtitle: "Light",
    icon: "kitchen",
    type: "light",
    key: "kitchenLight",
  },
  "bedroom-light": {
    title: "Bedroom",
    subtitle: "Light",
    icon: "bed",
    type: "light",
    key: "bedroomLight",
  },
  thermostat: {
    title: "Thermostat",
    subtitle: "Climate",
    icon: "device_thermostat",
    type: "thermostat",
    key: "thermostat",
  },
  "ceiling-fan": {
    title: "Ceiling fan",
    subtitle: "Fan",
    icon: "mode_fan",
    type: "fan",
    key: "ceilingFan",
  },
  "front-lock": {
    title: "Front door",
    subtitle: "Lock",
    icon: "lock",
    type: "lock",
    key: "frontLock",
  },
  "living-speaker": {
    title: "Living speaker",
    subtitle: "Media player",
    icon: "speaker",
    type: "speaker",
    key: "livingSpeaker",
  },
};

const sheet = document.getElementById("entitySheet");
const sheetBody = document.getElementById("sheetBody");
const sheetTitle = document.getElementById("sheetTitle");
const sheetSubtitle = document.getElementById("sheetSubtitle");
const sheetIcon = document.getElementById("sheetIcon");
const snackbar = document.getElementById("snackbar");

let activeEntityId = null;
let snackTimer;

function initTheme() {
  const stored = localStorage.getItem(storageKey);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = stored === "light" || stored === "dark" ? stored : prefersDark ? "dark" : "light";
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById("themeToggle");
  const icon = btn.querySelector(".ms");
  if (theme === "dark") {
    icon.textContent = "light_mode";
    btn.setAttribute("aria-label", "Switch to light mode");
  } else {
    icon.textContent = "dark_mode";
    btn.setAttribute("aria-label", "Switch to dark mode");
  }
  localStorage.setItem(storageKey, theme);
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
}

function showSnackbar(message) {
  snackbar.hidden = false;
  snackbar.textContent = message;
  snackbar.classList.add("is-visible");
  clearTimeout(snackTimer);
  snackTimer = setTimeout(() => {
    snackbar.classList.remove("is-visible");
    snackbar.hidden = true;
  }, 2400);
}

function formatLightState(key) {
  const l = state[key];
  return l.on ? `On · ${l.brightness}%` : "Off";
}

function formatThermostat() {
  const t = state.thermostat;
  const modeLabel = t.mode === "heat" ? "Heat" : t.mode === "cool" ? "Cool" : "Eco";
  return `${modeLabel} · ${t.target}°`;
}

function formatFan() {
  const f = state.ceilingFan;
  if (!f.on) return "Off";
  const speeds = ["Low", "Medium", "High"];
  return speeds[f.speed - 1] || "On";
}

function formatLock() {
  return state.frontLock.locked ? "Locked" : "Unlocked";
}

function formatSpeaker() {
  const s = state.livingSpeaker;
  return s.playing ? `Playing · ${s.volume}%` : `Paused · ${s.volume}%`;
}

function updateDashboardLabels() {
  const map = {
    "living-light": formatLightState("livingLight"),
    "kitchen-light": formatLightState("kitchenLight"),
    "bedroom-light": formatLightState("bedroomLight"),
    thermostat: formatThermostat(),
    "ceiling-fan": formatFan(),
    "front-lock": formatLock(),
    "living-speaker": formatSpeaker(),
  };
  Object.entries(map).forEach(([id, text]) => {
    const el = document.querySelector(`[data-state-for="${id}"]`);
    if (el) el.textContent = text;
  });

  const onCount = [
    state.livingLight.on,
    state.kitchenLight.on,
    state.bedroomLight.on,
    state.ceilingFan.on,
    state.livingSpeaker.playing,
  ].filter(Boolean).length;

  document.getElementById("statusLine").textContent = `${onCount} devices on · ${state.thermostat.current}° inside`;
}

function bindRange(input, onInput) {
  const sync = () => {
    const min = Number(input.min);
    const max = Number(input.max);
    const val = Number(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty("--_pct", `${pct}%`);
    input.style.setProperty("--_warm", `${pct}%`);
    input.setAttribute("aria-valuenow", String(val));
    onInput(val);
    updateDashboardLabels();
  };
  input.addEventListener("input", sync);
  sync();
}

function wireSegGroup(container, options, getCurrent, onPick) {
  container.innerHTML = "";

  const syncSelection = () => {
    const current = getCurrent();
    container.querySelectorAll("button").forEach((b, i) => {
      const selected = options[i].value === current;
      b.setAttribute("aria-checked", selected ? "true" : "false");
      b.tabIndex = selected ? 0 : -1;
    });
  };

  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = opt.label;
    btn.setAttribute("role", "radio");
    btn.addEventListener("click", () => {
      onPick(opt.value);
      syncSelection();
      updateDashboardLabels();
    });
    btn.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const current = getCurrent();
      let idx = options.findIndex((o) => o.value === current);
      if (e.key === "ArrowLeft") idx = Math.max(0, idx - 1);
      if (e.key === "ArrowRight") idx = Math.min(options.length - 1, idx + 1);
      if (e.key === "Home") idx = 0;
      if (e.key === "End") idx = options.length - 1;
      onPick(options[idx].value);
      syncSelection();
      updateDashboardLabels();
      container.querySelectorAll("button")[idx]?.focus();
    });
    container.appendChild(btn);
  });

  syncSelection();
}

function renderLightControls(key) {
  const data = state[key];
  const block = document.createElement("div");
  block.className = "control-block";
  block.innerHTML = `
    <div class="control-row">
      <span class="title-small">Power</span>
      <label class="m3-switch">
        <input type="checkbox" data-power>
        <span class="m3-switch__track"></span>
        <span class="m3-switch__handle"></span>
      </label>
    </div>
    <div class="control-block">
      <div class="control-block__label">
        <span class="label-large">Brightness</span>
        <span class="label-large" data-bright-label></span>
      </div>
      <div class="range-field">
        <input type="range" min="1" max="100" data-bright aria-label="Brightness">
      </div>
    </div>
    <div class="control-block">
      <div class="control-block__label">
        <span class="label-large">Color warmth</span>
        <span class="label-large" data-warm-label></span>
      </div>
      <div class="range-field range-field--warm">
        <input type="range" min="0" max="100" data-warm aria-label="Color warmth">
      </div>
      <div class="color-preview" data-preview></div>
    </div>
  `;

  const power = block.querySelector("[data-power]");
  const bright = block.querySelector("[data-bright]");
  const warm = block.querySelector("[data-warm]");
  const preview = block.querySelector("[data-preview]");

  const updatePreview = () => {
    const w = data.warmth / 100;
    const c1 = `color-mix(in srgb, #ffb86a ${Math.round(40 + w * 60)}%, #fff8f0)`;
    const c2 = `color-mix(in srgb, #fff8f0 ${Math.round(30 + (1 - w) * 50)}%, #cce8ff)`;
    preview.style.background = `linear-gradient(90deg, ${c1}, ${c2})`;
  };

  power.checked = data.on;
  power.addEventListener("change", () => {
    data.on = power.checked;
    updateDashboardLabels();
  });

  bright.value = data.brightness;
  warm.value = data.warmth;
  block.querySelector("[data-bright-label]").textContent = `${data.brightness}%`;
  block.querySelector("[data-warm-label]").textContent = `${data.warmth}%`;

  bindRange(bright, (val) => {
    data.brightness = val;
    block.querySelector("[data-bright-label]").textContent = `${val}%`;
    if (val > 0 && !data.on) {
      data.on = true;
      power.checked = true;
    }
  });

  bindRange(warm, (val) => {
    data.warmth = val;
    block.querySelector("[data-warm-label]").textContent = `${val}%`;
    updatePreview();
  });

  updatePreview();
  return block;
}

function renderThermostatControls() {
  const t = state.thermostat;
  const block = document.createElement("div");
  block.className = "control-block";
  block.innerHTML = `
    <div class="control-row">
      <span class="title-small">Current</span>
      <span class="headline-small-em" style="font-variant-numeric: tabular-nums" data-current>${t.current}°</span>
    </div>
    <div class="control-block">
      <span class="label-large">Mode</span>
      <div class="seg-group" role="radiogroup" aria-label="Thermostat mode" data-mode-group></div>
    </div>
    <div class="control-block">
      <div class="control-block__label">
        <span class="label-large">Target temperature</span>
        <span class="label-large" data-target-label>${t.target}°</span>
      </div>
      <div class="range-field">
        <input type="range" min="60" max="85" value="${t.target}" data-target aria-label="Target temperature">
      </div>
    </div>
  `;

  const modeGroup = block.querySelector("[data-mode-group]");
  wireSegGroup(
    modeGroup,
    [
      { label: "Heat", value: "heat" },
      { label: "Cool", value: "cool" },
      { label: "Eco", value: "eco" },
    ],
    () => t.mode,
    (val) => {
      t.mode = val;
    },
  );

  bindRange(block.querySelector("[data-target]"), (val) => {
    t.target = val;
    t.current = Math.round(t.current + (val - t.current) * 0.15);
    block.querySelector("[data-target-label]").textContent = `${val}°`;
    block.querySelector("[data-current]").textContent = `${t.current}°`;
  });

  return block;
}

function renderFanControls() {
  const f = state.ceilingFan;
  const block = document.createElement("div");
  block.className = "control-block";
  block.innerHTML = `
    <div class="control-row">
      <span class="title-small">Power</span>
      <label class="m3-switch">
        <input type="checkbox" data-power>
        <span class="m3-switch__track"></span>
        <span class="m3-switch__handle"></span>
      </label>
    </div>
    <div class="control-block">
      <span class="label-large">Speed</span>
      <div class="seg-group" role="radiogroup" aria-label="Fan speed" data-speed-group></div>
    </div>
  `;

  const power = block.querySelector("[data-power]");
  power.checked = f.on;
  power.addEventListener("change", () => {
    f.on = power.checked;
    updateDashboardLabels();
  });

  wireSegGroup(
    block.querySelector("[data-speed-group]"),
    [
      { label: "Low", value: 1 },
      { label: "Medium", value: 2 },
      { label: "High", value: 3 },
    ],
    () => f.speed,
    (val) => {
      f.speed = val;
      f.on = true;
      power.checked = true;
    },
  );

  return block;
}

function renderLockControls() {
  const l = state.frontLock;
  const block = document.createElement("div");
  block.className = "control-block";
  block.innerHTML = `
    <div class="control-row">
      <span class="title-small">Door lock</span>
      <label class="m3-switch">
        <input type="checkbox" data-lock>
        <span class="m3-switch__track"></span>
        <span class="m3-switch__handle"></span>
      </label>
    </div>
    <p class="body-medium on-surface-variant">Toggle to lock or unlock the front door remotely.</p>
    <button type="button" class="btn filled" data-pin>Enter PIN to confirm</button>
  `;

  const lockInput = block.querySelector("[data-lock]");
  lockInput.checked = l.locked;
  lockInput.addEventListener("change", () => {
    l.locked = lockInput.checked;
    updateDashboardLabels();
    showSnackbar(l.locked ? "Front door locked" : "Front door unlocked");
  });

  block.querySelector("[data-pin]").addEventListener("click", () => {
    l.locked = true;
    lockInput.checked = true;
    updateDashboardLabels();
    showSnackbar("PIN accepted · door locked");
  });

  return block;
}

function renderSpeakerControls() {
  const s = state.livingSpeaker;
  const block = document.createElement("div");
  block.className = "control-block";
  block.innerHTML = `
    <div class="control-row">
      <span class="title-small">Playback</span>
      <label class="m3-switch">
        <input type="checkbox" data-play>
        <span class="m3-switch__track"></span>
        <span class="m3-switch__handle"></span>
      </label>
    </div>
    <div class="control-block">
      <div class="control-block__label">
        <span class="label-large">Volume</span>
        <span class="label-large" data-vol-label>${s.volume}%</span>
      </div>
      <div class="range-field">
        <input type="range" min="0" max="100" value="${s.volume}" data-vol aria-label="Volume">
      </div>
    </div>
  `;

  const play = block.querySelector("[data-play]");
  play.checked = s.playing;
  play.addEventListener("change", () => {
    s.playing = play.checked;
    updateDashboardLabels();
  });

  bindRange(block.querySelector("[data-vol]"), (val) => {
    s.volume = val;
    block.querySelector("[data-vol-label]").textContent = `${val}%`;
    if (val > 0) {
      s.playing = true;
      play.checked = true;
    }
  });

  return block;
}

function openEntitySheet(entityId) {
  const info = meta[entityId];
  if (!info) return;

  activeEntityId = entityId;
  sheetTitle.textContent = info.title;
  sheetSubtitle.textContent = info.subtitle;
  sheetIcon.textContent = info.icon;

  sheetBody.replaceChildren();
  if (info.type === "light") {
    sheetBody.appendChild(renderLightControls(info.key));
  } else if (info.type === "thermostat") {
    sheetBody.appendChild(renderThermostatControls());
  } else if (info.type === "fan") {
    sheetBody.appendChild(renderFanControls());
  } else if (info.type === "lock") {
    sheetBody.appendChild(renderLockControls());
  } else if (info.type === "speaker") {
    sheetBody.appendChild(renderSpeakerControls());
  }

  if (typeof sheet.showModal === "function") {
    sheet.showModal();
  } else {
    sheet.setAttribute("open", "");
  }
}

function closeEntitySheet() {
  if (sheet.open) {
    sheet.close();
  } else {
    sheet.removeAttribute("open");
  }
  activeEntityId = null;
}

function applyScene(sceneId) {
  state.activeScene = sceneId;
  document.querySelectorAll(".scene-chip").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.scene === sceneId);
  });

  if (sceneId === "movie") {
    Object.assign(state.livingLight, { on: true, brightness: 22, warmth: 85 });
    Object.assign(state.kitchenLight, { on: false, brightness: 80, warmth: 45 });
    Object.assign(state.bedroomLight, { on: false, brightness: 18, warmth: 78 });
    state.livingSpeaker.playing = true;
    state.livingSpeaker.volume = 28;
    state.ceilingFan.on = false;
    showSnackbar("Movie night scene activated");
  } else if (sceneId === "morning") {
    Object.assign(state.livingLight, { on: true, brightness: 88, warmth: 35 });
    Object.assign(state.kitchenLight, { on: true, brightness: 100, warmth: 40 });
    Object.assign(state.bedroomLight, { on: false, brightness: 18, warmth: 78 });
    state.thermostat.mode = "heat";
    state.thermostat.target = 70;
    showSnackbar("Good morning scene activated");
  } else if (sceneId === "away") {
    state.livingLight.on = false;
    state.kitchenLight.on = false;
    state.bedroomLight.on = false;
    state.ceilingFan.on = false;
    state.livingSpeaker.playing = false;
    state.frontLock.locked = true;
    state.thermostat.mode = "eco";
    state.thermostat.target = 65;
    showSnackbar("Away scene activated");
  }

  updateDashboardLabels();
  if (activeEntityId && sheet.open) {
    openEntitySheet(activeEntityId);
  }
}

function bindEvents() {
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);

  document.querySelectorAll(".entity-card").forEach((card) => {
    card.addEventListener("click", () => openEntitySheet(card.dataset.entity));
  });

  document.querySelectorAll(".scene-chip").forEach((chip) => {
    chip.addEventListener("click", () => applyScene(chip.dataset.scene));
  });

  document.querySelectorAll(".room-row").forEach((row) => {
    row.addEventListener("click", () => {
      const room = row.dataset.room;
      if (room === "living") openEntitySheet("living-light");
      if (room === "kitchen") openEntitySheet("kitchen-light");
    });
  });

  document.getElementById("sheetDone").addEventListener("click", closeEntitySheet);
  document.getElementById("sheetDrag").addEventListener("click", closeEntitySheet);

  sheet.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeEntitySheet();
  });

  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) closeEntitySheet();
  });
}

initTheme();
bindEvents();
updateDashboardLabels();