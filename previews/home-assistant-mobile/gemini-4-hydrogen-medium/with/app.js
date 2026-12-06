(() => {
  "use strict";

  const LIGHT_SWATCHES = [
    { id: "warm", label: "Warm 2700K", hex: "#FFD28A", kelvin: 2700 },
    { id: "soft", label: "Soft 3400K", hex: "#FFE7B8", kelvin: 3400 },
    { id: "daylight", label: "Daylight 5000K", hex: "#F4F8FF", kelvin: 5000 },
    { id: "sunset", label: "Sunset", hex: "#FF9F7A", kelvin: 2400 },
    { id: "ocean", label: "Ocean", hex: "#7AD7FF", kelvin: 6000 },
    { id: "lavender", label: "Lavender", hex: "#C8B6FF", kelvin: 5400 },
  ];

  const TRACKS = [
    { title: "Lo-fi Rain", artist: "Ambient Radio" },
    { title: "Cedar Morning", artist: "Acoustic Waves" },
    { title: "Nightfall Synth", artist: "Calm Collective" },
  ];

  const state = {
    theme: "light",
    room: "all",
    activeScene: null,
    activeEntityId: null,
    previousSnapshot: null,
    thermostat: {
      id: "thermostat-main",
      name: "Living Room Thermostat",
      room: "living",
      currentTemp: 71,
      targetTemp: 72,
      humidity: 42,
      mode: "heat",
      fanAuto: true,
    },
    entities: [
      {
        id: "living-lamp",
        type: "light",
        name: "Living Room Lamp",
        room: "living",
        roomLabel: "Living Room",
        icon: "floor_lamp",
        on: true,
        brightness: 78,
        kelvin: 2700,
        colorHex: "#FFD28A",
      },
      {
        id: "kitchen-pendant",
        type: "light",
        name: "Kitchen Pendant",
        room: "kitchen",
        roomLabel: "Kitchen",
        icon: "light",
        on: true,
        brightness: 100,
        kelvin: 4500,
        colorHex: "#F4F8FF",
      },
      {
        id: "bedroom-sconce",
        type: "light",
        name: "Bedroom Sconce",
        room: "bedroom",
        roomLabel: "Bedroom",
        icon: "wall_lamp",
        on: false,
        brightness: 40,
        kelvin: 2700,
        colorHex: "#FFD28A",
      },
      {
        id: "desk-strip",
        type: "light",
        name: "Desk Light Strip",
        room: "living",
        roomLabel: "Living Room",
        icon: "lightbulb",
        on: true,
        brightness: 65,
        kelvin: 5400,
        colorHex: "#C8B6FF",
      },
      {
        id: "bedroom-fan",
        type: "fan",
        name: "Bedroom Fan",
        room: "bedroom",
        roomLabel: "Bedroom",
        icon: "mode_fan",
        on: true,
        speed: "med",
        oscillate: true,
      },
      {
        id: "studio-speaker",
        type: "speaker",
        name: "Kitchen Speaker",
        room: "kitchen",
        roomLabel: "Kitchen",
        icon: "speaker",
        playing: true,
        volume: 45,
        eq: "balanced",
        trackIndex: 0,
      },
      {
        id: "front-lock",
        type: "lock",
        name: "Front Door Lock",
        room: "living",
        roomLabel: "Entryway",
        icon: "lock",
        locked: true,
        autoLock: true,
        battery: 94,
        wide: true,
      },
    ],
  };

  // DOM References
  const rootEl = document.documentElement;
  const topAppBar = document.getElementById("top-app-bar");
  const dashboardScroll = document.getElementById("dashboard-scroll");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeToggleIcon = document.getElementById("theme-toggle-icon");
  const homeSummaryEl = document.getElementById("home-summary");
  const roomFilterEl = document.getElementById("room-filter");
  const scenesGroupEl = document.getElementById("scenes-group");
  const climateHeroBtn = document.getElementById("climate-hero-btn");
  const heroModeEl = document.getElementById("hero-thermostat-mode");
  const heroHumidityEl = document.getElementById("hero-thermostat-humidity");
  const heroCurrentEl = document.getElementById("hero-thermostat-current");
  const heroTargetEl = document.getElementById("hero-thermostat-target");
  const heroBarEl = document.getElementById("hero-thermostat-bar");
  const entitiesGridEl = document.getElementById("entities-grid");
  const entitiesCountEl = document.getElementById("entities-count");
  const snackbarEl = document.getElementById("snackbar");
  const snackbarTextEl = document.getElementById("snackbar-text");
  const snackbarUndoBtn = document.getElementById("snackbar-undo");

  const sheetEl = document.getElementById("entity-sheet");
  const sheetDragClose = document.getElementById("sheet-drag-close");
  const sheetCloseBtn = document.getElementById("sheet-close-btn");
  const sheetIconWrap = document.getElementById("sheet-icon-wrap");
  const sheetIcon = document.getElementById("sheet-icon");
  const sheetTitle = document.getElementById("sheet-title");
  const sheetSubtitle = document.getElementById("sheet-subtitle");
  const sheetBody = document.getElementById("sheet-body");

  let snackbarTimer = null;

  function cloneSnapshot() {
    return JSON.stringify({
      activeScene: state.activeScene,
      thermostat: state.thermostat,
      entities: state.entities,
    });
  }

  function restoreSnapshot(raw) {
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state.activeScene = parsed.activeScene;
    state.thermostat = parsed.thermostat;
    state.entities = parsed.entities;
    renderAll();
  }

  // Theme Toggle
  function applyTheme(nextTheme) {
    state.theme = nextTheme;
    rootEl.setAttribute("data-theme", nextTheme);
    const isDark = nextTheme === "dark";
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    themeToggleIcon.textContent = isDark ? "light_mode" : "dark_mode";
  }

  themeToggleBtn.addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  // Scroll-aware Top App Bar
  dashboardScroll.addEventListener("scroll", () => {
    topAppBar.classList.toggle("is-scrolled", dashboardScroll.scrollTop > 8);
  });

  // Room Filter (Connected Button Group)
  const roomButtons = Array.from(roomFilterEl.querySelectorAll(".connected-group__btn"));

  function selectRoom(room) {
    state.room = room;
    roomButtons.forEach((btn) => {
      const selected = btn.dataset.room === room;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", String(selected));
    });
    renderEntities();
  }

  roomButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectRoom(btn.dataset.room));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = roomButtons[(idx + dir + roomButtons.length) % roomButtons.length];
        next.focus();
        selectRoom(next.dataset.room);
      }
    });
  });

  // Scenes (Standard Button Group with +15% neighbor push)
  const sceneButtons = Array.from(scenesGroupEl.querySelectorAll(".scene-btn"));

  function clearScenePush() {
    sceneButtons.forEach((b) => {
      b.classList.remove("is-pushing", "is-squeezed");
    });
  }

  sceneButtons.forEach((btn, idx) => {
    const startPush = () => {
      clearScenePush();
      btn.classList.add("is-pushing");
      if (sceneButtons[idx - 1]) sceneButtons[idx - 1].classList.add("is-squeezed");
      if (sceneButtons[idx + 1]) sceneButtons[idx + 1].classList.add("is-squeezed");
    };
    btn.addEventListener("pointerdown", startPush);
    btn.addEventListener("pointerup", clearScenePush);
    btn.addEventListener("pointercancel", clearScenePush);
    btn.addEventListener("pointerleave", clearScenePush);
    btn.addEventListener("blur", clearScenePush);
    btn.addEventListener("click", () => applyScene(btn.dataset.scene));
  });

  function applyScene(sceneKey) {
    state.previousSnapshot = cloneSnapshot();
    state.activeScene = sceneKey;

    const byId = (id) => state.entities.find((e) => e.id === id);
    if (sceneKey === "morning") {
      Object.assign(byId("living-lamp"), { on: true, brightness: 85, kelvin: 4500, colorHex: "#FFE7B8" });
      Object.assign(byId("kitchen-pendant"), { on: true, brightness: 100, kelvin: 5000, colorHex: "#F4F8FF" });
      Object.assign(byId("bedroom-sconce"), { on: true, brightness: 60, kelvin: 3400, colorHex: "#FFE7B8" });
      Object.assign(byId("desk-strip"), { on: false });
      Object.assign(byId("bedroom-fan"), { on: false });
      Object.assign(byId("studio-speaker"), { playing: true, volume: 40, trackIndex: 1 });
      state.thermostat.mode = "heat";
      state.thermostat.targetTemp = 72;
      showSnackbar("Morning scene activated", true);
    } else if (sceneKey === "focus") {
      Object.assign(byId("living-lamp"), { on: true, brightness: 70, kelvin: 5000, colorHex: "#F4F8FF" });
      Object.assign(byId("kitchen-pendant"), { on: true, brightness: 85, kelvin: 5000, colorHex: "#F4F8FF" });
      Object.assign(byId("bedroom-sconce"), { on: false });
      Object.assign(byId("desk-strip"), { on: true, brightness: 95, kelvin: 6000, colorHex: "#7AD7FF" });
      Object.assign(byId("studio-speaker"), { playing: true, volume: 30, trackIndex: 0 });
      state.thermostat.mode = "auto";
      state.thermostat.targetTemp = 70;
      showSnackbar("Focus scene activated", true);
    } else if (sceneKey === "movie") {
      Object.assign(byId("living-lamp"), { on: true, brightness: 20, kelvin: 2400, colorHex: "#FF9F7A" });
      Object.assign(byId("kitchen-pendant"), { on: false });
      Object.assign(byId("bedroom-sconce"), { on: false });
      Object.assign(byId("desk-strip"), { on: true, brightness: 35, kelvin: 5400, colorHex: "#C8B6FF" });
      Object.assign(byId("studio-speaker"), { playing: false });
      state.thermostat.mode = "heat";
      state.thermostat.targetTemp = 71;
      showSnackbar("Movie scene activated", true);
    } else if (sceneKey === "night") {
      state.entities.forEach((e) => {
        if (e.type === "light") e.on = false;
      });
      Object.assign(byId("bedroom-sconce"), { on: true, brightness: 18, kelvin: 2400, colorHex: "#FFD28A" });
      Object.assign(byId("bedroom-fan"), { on: true, speed: "low" });
      Object.assign(byId("studio-speaker"), { playing: false });
      Object.assign(byId("front-lock"), { locked: true });
      state.thermostat.mode = "heat";
      state.thermostat.targetTemp = 67;
      showSnackbar("Night scene activated", true);
    }

    renderAll();
  }

  // Snackbar
  function showSnackbar(message, allowUndo = false) {
    clearTimeout(snackbarTimer);
    snackbarTextEl.textContent = message;
    snackbarUndoBtn.hidden = !allowUndo;
    snackbarEl.hidden = false;
    snackbarTimer = setTimeout(() => {
      snackbarEl.hidden = true;
    }, 3600);
  }

  snackbarUndoBtn.addEventListener("click", () => {
    clearTimeout(snackbarTimer);
    snackbarEl.hidden = true;
    restoreSnapshot(state.previousSnapshot);
    state.previousSnapshot = null;
  });

  // Render Functions
  function renderSummary() {
    const lightsOn = state.entities.filter((e) => e.type === "light" && e.on).length;
    const lock = state.entities.find((e) => e.type === "lock");
    const lockText = lock && lock.locked ? "Locked" : "Unlocked";
    homeSummaryEl.textContent = `${lightsOn} light${lightsOn === 1 ? "" : "s"} on · ${state.thermostat.currentTemp}°F · ${lockText}`;
  }

  function renderScenes() {
    sceneButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.scene === state.activeScene));
    });
  }

  function renderThermostatHero() {
    const t = state.thermostat;
    const isOff = t.mode === "off";
    climateHeroBtn.classList.toggle("is-off", isOff);
    const modeMap = {
      off: "System off",
      heat: `Heating to ${t.targetTemp}°`,
      cool: `Cooling to ${t.targetTemp}°`,
      auto: `Auto · ${t.targetTemp}°`,
    };
    heroModeEl.textContent = modeMap[t.mode];
    heroHumidityEl.textContent = `${t.humidity}% RH`;
    heroCurrentEl.textContent = `${t.currentTemp}°`;
    heroTargetEl.textContent = isOff ? "Off" : `${t.targetTemp}°`;
    const pct = Math.max(8, Math.min(100, ((t.targetTemp - 58) / (82 - 58)) * 100));
    heroBarEl.style.width = `${isOff ? 0 : pct}%`;
  }

  function getEntitySummary(entity) {
    if (entity.type === "light") {
      return entity.on ? `On · ${entity.brightness}%` : "Off";
    }
    if (entity.type === "fan") {
      const speedNames = { low: "Low", med: "Medium", high: "High", turbo: "Turbo" };
      return entity.on ? `On · ${speedNames[entity.speed]}` : "Off";
    }
    if (entity.type === "speaker") {
      const track = TRACKS[entity.trackIndex];
      return entity.playing ? `${track.title} · ${entity.volume}%` : `Paused · ${entity.volume}%`;
    }
    if (entity.type === "lock") {
      return entity.locked ? `Locked · ${entity.battery}% battery` : `Unlocked · ${entity.battery}% battery`;
    }
    return "";
  }

  function isEntityActive(entity) {
    if (entity.type === "light") return entity.on;
    if (entity.type === "fan") return entity.on;
    if (entity.type === "speaker") return entity.playing;
    if (entity.type === "lock") return !entity.locked;
    return false;
  }

  function renderEntities() {
    const filtered = state.entities.filter(
      (e) => state.room === "all" || e.room === state.room
    );
    entitiesCountEl.textContent = `${filtered.length} device${filtered.length === 1 ? "" : "s"}`;

    entitiesGridEl.innerHTML = "";
    filtered.forEach((entity) => {
      const active = isEntityActive(entity);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `entity-card${active ? " is-active" : ""}${entity.wide ? " is-wide" : ""}`;
      card.dataset.entityId = entity.id;

      const iconName =
        entity.type === "lock"
          ? entity.locked
            ? "lock"
            : "lock_open"
          : entity.icon;

      const swatchHtml =
        entity.type === "light" && entity.on
          ? `<span class="entity-card__swatch" style="background-color: ${entity.colorHex};" aria-hidden="true"></span>`
          : "";

      card.innerHTML = `
        <div class="entity-card__top">
          <div class="entity-card__icon-badge">
            <span class="material-symbols-rounded${active || (entity.type === "lock" && entity.locked) ? " is-filled" : ""}" aria-hidden="true">${iconName}</span>
          </div>
          ${swatchHtml}
        </div>
        <div class="entity-card__meta">
          <span class="entity-card__name">${entity.name}</span>
          <span class="entity-card__state">${getEntitySummary(entity)}</span>
        </div>
      `;

      card.addEventListener("click", () => openEntitySheet(entity.id));
      entitiesGridEl.appendChild(card);
    });
  }

  function renderAll() {
    renderSummary();
    renderScenes();
    renderThermostatHero();
    renderEntities();
  }

  // ==========================================================================
  // Interactive Entity Control Overlay (<dialog> Bottom Sheet)
  // ==========================================================================
  climateHeroBtn.addEventListener("click", () => openEntitySheet(state.thermostat.id));
  sheetCloseBtn.addEventListener("click", () => sheetEl.close());
  sheetDragClose.addEventListener("click", () => sheetEl.close());
  sheetEl.addEventListener("click", (e) => {
    if (e.target === sheetEl) sheetEl.close();
  });
  sheetEl.addEventListener("close", () => {
    state.activeEntityId = null;
  });

  function openEntitySheet(entityId) {
    state.activeEntityId = entityId;
    renderSheetContent();
    if (!sheetEl.open) {
      sheetEl.showModal();
    }
  }

  function createSlider({ label, valueText, min, max, step = 1, value, trackColor, onInput }) {
    const pct = ((value - min) / (max - min)) * 100;
    const block = document.createElement("div");
    block.className = "slider-block";
    block.innerHTML = `
      <div class="slider-block__header">
        <span>${label}</span>
        <span class="slider-block__val">${valueText}</span>
      </div>
      <div class="m3e-slider" style="--slider-pct: ${pct}%;${trackColor ? ` --track-fill: ${trackColor};` : ""}">
        <input class="m3e-slider__input" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}" />
        <div class="m3e-slider__track">
          <div class="m3e-slider__active"></div>
          <div class="m3e-slider__inactive"></div>
        </div>
        <div class="m3e-slider__handle"></div>
      </div>
    `;

    const input = block.querySelector(".m3e-slider__input");
    const sliderEl = block.querySelector(".m3e-slider");
    const valEl = block.querySelector(".slider-block__val");

    input.addEventListener("input", () => {
      const next = Number(input.value);
      const nextPct = ((next - min) / (max - min)) * 100;
      sliderEl.style.setProperty("--slider-pct", `${nextPct}%`);
      const formatted = onInput(next, sliderEl);
      if (formatted !== undefined) valEl.textContent = formatted;
    });

    return block;
  }

  function createSwitchRow({ title, desc, checked, onToggle }) {
    const row = document.createElement("div");
    row.className = "control-row";
    row.innerHTML = `
      <div class="control-row__label">
        <span class="control-row__title">${title}</span>
        <span class="control-row__desc">${desc}</span>
      </div>
      <button type="button" class="m3e-switch" role="switch" aria-checked="${checked}" aria-label="${title}">
        <span class="m3e-switch__thumb">
          <span class="material-symbols-rounded" aria-hidden="true">check</span>
        </span>
      </button>
    `;
    const sw = row.querySelector(".m3e-switch");
    const descEl = row.querySelector(".control-row__desc");
    sw.addEventListener("click", () => {
      const next = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(next));
      const newDesc = onToggle(next);
      if (newDesc !== undefined) descEl.textContent = newDesc;
    });
    return row;
  }

  function createConnectedGroup({ label, options, selectedValue, onSelect }) {
    const wrap = document.createElement("div");
    wrap.className = "slider-block";
    wrap.innerHTML = `
      <div class="slider-block__header"><span>${label}</span></div>
      <div class="connected-group" role="radiogroup" aria-label="${label}"></div>
    `;
    const group = wrap.querySelector(".connected-group");

    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = opt.value === selectedValue;
      btn.className = `connected-group__btn${isSelected ? " is-selected" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(isSelected));
      btn.innerHTML = `
        <span class="connected-group__check" aria-hidden="true">
          <span class="material-symbols-rounded">check</span>
        </span>
        <span>${opt.label}</span>
      `;
      btn.addEventListener("click", () => {
        group.querySelectorAll(".connected-group__btn").forEach((b) => {
          b.classList.remove("is-selected");
          b.setAttribute("aria-checked", "false");
        });
        btn.classList.add("is-selected");
        btn.setAttribute("aria-checked", "true");
        onSelect(opt.value);
      });
      group.appendChild(btn);
    });

    return wrap;
  }

  function renderSheetContent() {
    sheetBody.innerHTML = "";

    if (state.activeEntityId === state.thermostat.id) {
      const t = state.thermostat;
      sheetIcon.textContent = "thermostat";
      sheetIconWrap.style.backgroundColor = "var(--md-sys-color-primary-container)";
      sheetIconWrap.style.color = "var(--md-sys-color-on-primary-container)";
      sheetTitle.textContent = t.name;
      sheetSubtitle.textContent = `Living Room · ${t.currentTemp}°F inside · ${t.humidity}% RH`;

      // Mode selector
      sheetBody.appendChild(
        createConnectedGroup({
          label: "Mode",
          selectedValue: t.mode,
          options: [
            { value: "off", label: "Off" },
            { value: "heat", label: "Heat" },
            { value: "cool", label: "Cool" },
            { value: "auto", label: "Auto" },
          ],
          onSelect: (mode) => {
            t.mode = mode;
            state.activeScene = null;
            renderAll();
          },
        })
      );

      // Stepper
      const stepper = document.createElement("div");
      stepper.className = "thermostat-stepper";
      stepper.innerHTML = `
        <button type="button" class="stepper-btn" id="temp-down" aria-label="Decrease target temperature">
          <span class="material-symbols-rounded" aria-hidden="true">remove</span>
        </button>
        <div class="thermostat-readout">
          <span class="thermostat-readout__target" id="sheet-temp-target">${t.targetTemp}°F</span>
          <span class="thermostat-readout__sub">Target temperature</span>
        </div>
        <button type="button" class="stepper-btn" id="temp-up" aria-label="Increase target temperature">
          <span class="material-symbols-rounded" aria-hidden="true">add</span>
        </button>
      `;
      sheetBody.appendChild(stepper);

      const targetReadout = stepper.querySelector("#sheet-temp-target");
      const updateTarget = (next) => {
        t.targetTemp = Math.max(58, Math.min(82, next));
        targetReadout.textContent = `${t.targetTemp}°F`;
        state.activeScene = null;
        renderAll();
      };
      stepper.querySelector("#temp-down").addEventListener("click", () => updateTarget(t.targetTemp - 1));
      stepper.querySelector("#temp-up").addEventListener("click", () => updateTarget(t.targetTemp + 1));

      // Fan Auto switch
      sheetBody.appendChild(
        createSwitchRow({
          title: "Circulation fan",
          desc: t.fanAuto ? "Auto · 15 min/hr" : "Off",
          checked: t.fanAuto,
          onToggle: (next) => {
            t.fanAuto = next;
            return next ? "Auto · 15 min/hr" : "Off";
          },
        })
      );
      return;
    }

    const entity = state.entities.find((e) => e.id === state.activeEntityId);
    if (!entity) return;

    sheetIcon.textContent = entity.icon;
    sheetTitle.textContent = entity.name;
    sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;

    if (entity.type === "light") {
      sheetIconWrap.style.backgroundColor = entity.on ? entity.colorHex : "var(--md-sys-color-secondary-container)";
      sheetIconWrap.style.color = entity.on ? "#1f1f1f" : "var(--md-sys-color-on-secondary-container)";

      // Power switch
      sheetBody.appendChild(
        createSwitchRow({
          title: "Power",
          desc: entity.on ? `On · ${entity.brightness}% brightness` : "Light is off",
          checked: entity.on,
          onToggle: (next) => {
            entity.on = next;
            state.activeScene = null;
            sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
            sheetIconWrap.style.backgroundColor = entity.on ? entity.colorHex : "var(--md-sys-color-secondary-container)";
            sheetIconWrap.style.color = entity.on ? "#1f1f1f" : "var(--md-sys-color-on-secondary-container)";
            renderAll();
            return entity.on ? `On · ${entity.brightness}% brightness` : "Light is off";
          },
        })
      );

      // Brightness slider
      sheetBody.appendChild(
        createSlider({
          label: "Brightness",
          valueText: `${entity.brightness}%`,
          min: 1,
          max: 100,
          value: entity.brightness,
          onInput: (val) => {
            entity.brightness = val;
            if (!entity.on) entity.on = true;
            state.activeScene = null;
            renderSheetHeaderOnly(entity);
            renderAll();
            return `${val}%`;
          },
        })
      );

      // Color & Warmth Swatches
      const swatchBlock = document.createElement("div");
      swatchBlock.className = "slider-block";
      swatchBlock.innerHTML = `
        <div class="slider-block__header">
          <span>Color &amp; warmth</span>
          <span class="slider-block__val">${entity.kelvin}K</span>
        </div>
        <div class="swatch-row" role="radiogroup" aria-label="Light color presets"></div>
      `;
      const swatchRow = swatchBlock.querySelector(".swatch-row");
      const kelvinLabel = swatchBlock.querySelector(".slider-block__val");

      LIGHT_SWATCHES.forEach((sw) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "color-swatch-btn";
        btn.style.backgroundColor = sw.hex;
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-label", sw.label);
        btn.setAttribute("aria-checked", String(entity.colorHex === sw.hex));
        btn.innerHTML = `<span class="material-symbols-rounded color-swatch-btn__check" aria-hidden="true">check</span>`;
        btn.addEventListener("click", () => {
          entity.colorHex = sw.hex;
          entity.kelvin = sw.kelvin;
          entity.on = true;
          state.activeScene = null;
          swatchRow.querySelectorAll(".color-swatch-btn").forEach((b) => b.setAttribute("aria-checked", "false"));
          btn.setAttribute("aria-checked", "true");
          kelvinLabel.textContent = `${sw.kelvin}K`;
          renderSheetHeaderOnly(entity);
          renderAll();
        });
        swatchRow.appendChild(btn);
      });
      sheetBody.appendChild(swatchBlock);
    } else if (entity.type === "fan") {
      sheetIconWrap.style.backgroundColor = "var(--md-sys-color-secondary-container)";
      sheetIconWrap.style.color = "var(--md-sys-color-on-secondary-container)";

      sheetBody.appendChild(
        createSwitchRow({
          title: "Power",
          desc: entity.on ? "Running" : "Off",
          checked: entity.on,
          onToggle: (next) => {
            entity.on = next;
            state.activeScene = null;
            sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
            renderAll();
            return next ? "Running" : "Off";
          },
        })
      );

      sheetBody.appendChild(
        createConnectedGroup({
          label: "Fan speed",
          selectedValue: entity.speed,
          options: [
            { value: "low", label: "Low" },
            { value: "med", label: "Med" },
            { value: "high", label: "High" },
            { value: "turbo", label: "Turbo" },
          ],
          onSelect: (speed) => {
            entity.speed = speed;
            entity.on = true;
            state.activeScene = null;
            sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
            renderAll();
          },
        })
      );

      sheetBody.appendChild(
        createSwitchRow({
          title: "Oscillation",
          desc: entity.oscillate ? "90° sweep active" : "Fixed direction",
          checked: entity.oscillate,
          onToggle: (next) => {
            entity.oscillate = next;
            return next ? "90° sweep active" : "Fixed direction";
          },
        })
      );
    } else if (entity.type === "speaker") {
      sheetIconWrap.style.backgroundColor = "var(--md-sys-color-tertiary-container)";
      sheetIconWrap.style.color = "var(--md-sys-color-on-tertiary-container)";

      const track = TRACKS[entity.trackIndex];
      const transport = document.createElement("div");
      transport.className = "media-transport";
      transport.innerHTML = `
        <button type="button" class="icon-btn icon-btn--tonal" id="spk-prev" aria-label="Previous track">
          <span class="material-symbols-rounded" aria-hidden="true">skip_previous</span>
        </button>
        <button type="button" class="transport-play-btn" id="spk-play" aria-label="${entity.playing ? "Pause" : "Play"}">
          <span class="material-symbols-rounded is-filled" aria-hidden="true">${entity.playing ? "pause" : "play_arrow"}</span>
        </button>
        <button type="button" class="icon-btn icon-btn--tonal" id="spk-next" aria-label="Next track">
          <span class="material-symbols-rounded" aria-hidden="true">skip_next</span>
        </button>
      `;
      sheetBody.appendChild(transport);

      const playBtn = transport.querySelector("#spk-play");
      const playIcon = playBtn.querySelector(".material-symbols-rounded");
      playBtn.addEventListener("click", () => {
        entity.playing = !entity.playing;
        playIcon.textContent = entity.playing ? "pause" : "play_arrow";
        playBtn.setAttribute("aria-label", entity.playing ? "Pause" : "Play");
        sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
        renderAll();
      });
      transport.querySelector("#spk-prev").addEventListener("click", () => {
        entity.trackIndex = (entity.trackIndex - 1 + TRACKS.length) % TRACKS.length;
        entity.playing = true;
        playIcon.textContent = "pause";
        sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
        renderAll();
      });
      transport.querySelector("#spk-next").addEventListener("click", () => {
        entity.trackIndex = (entity.trackIndex + 1) % TRACKS.length;
        entity.playing = true;
        playIcon.textContent = "pause";
        sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
        renderAll();
      });

      sheetBody.appendChild(
        createSlider({
          label: `Volume · ${track.artist}`,
          valueText: `${entity.volume}%`,
          min: 0,
          max: 100,
          value: entity.volume,
          onInput: (val) => {
            entity.volume = val;
            sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
            renderAll();
            return `${val}%`;
          },
        })
      );

      sheetBody.appendChild(
        createConnectedGroup({
          label: "Sound profile",
          selectedValue: entity.eq,
          options: [
            { value: "balanced", label: "Balanced" },
            { value: "bass", label: "Bass+" },
            { value: "vocal", label: "Vocal" },
          ],
          onSelect: (eq) => {
            entity.eq = eq;
          },
        })
      );
    } else if (entity.type === "lock") {
      sheetIcon.textContent = entity.locked ? "lock" : "lock_open";
      sheetIconWrap.style.backgroundColor = entity.locked
        ? "var(--md-sys-color-secondary-container)"
        : "var(--md-sys-color-error-container)";
      sheetIconWrap.style.color = entity.locked
        ? "var(--md-sys-color-on-secondary-container)"
        : "var(--md-sys-color-on-error-container)";

      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = `sheet-primary-btn${entity.locked ? " is-tonal" : ""}`;
      const syncLockBtn = () => {
        actionBtn.className = `sheet-primary-btn${entity.locked ? " is-tonal" : ""}`;
        actionBtn.innerHTML = `
          <span class="material-symbols-rounded is-filled" aria-hidden="true">${entity.locked ? "lock_open" : "lock"}</span>
          <span>${entity.locked ? "Unlock front door" : "Lock front door"}</span>
        `;
      };
      syncLockBtn();
      actionBtn.addEventListener("click", () => {
        entity.locked = !entity.locked;
        sheetIcon.textContent = entity.locked ? "lock" : "lock_open";
        sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
        syncLockBtn();
        renderAll();
      });
      sheetBody.appendChild(actionBtn);

      sheetBody.appendChild(
        createSwitchRow({
          title: "Auto-lock after 2 min",
          desc: entity.autoLock ? "Enabled when door closed" : "Manual lock only",
          checked: entity.autoLock,
          onToggle: (next) => {
            entity.autoLock = next;
            return next ? "Enabled when door closed" : "Manual lock only";
          },
        })
      );
    }
  }

  function renderSheetHeaderOnly(entity) {
    sheetSubtitle.textContent = `${entity.roomLabel} · ${getEntitySummary(entity)}`;
    if (entity.type === "light") {
      sheetIconWrap.style.backgroundColor = entity.on ? entity.colorHex : "var(--md-sys-color-secondary-container)";
      sheetIconWrap.style.color = entity.on ? "#1f1f1f" : "var(--md-sys-color-on-secondary-container)";
    }
  }

  // Initial render
  applyTheme("light");
  renderAll();
})();
