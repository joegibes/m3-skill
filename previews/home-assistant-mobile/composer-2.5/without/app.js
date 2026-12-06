(function () {
  const ENTITIES = {
    "light-living": {
      type: "light",
      title: "Floor lamp",
      subtitle: "Living room",
      on: true,
      brightness: 72,
      warmth: 65,
      color: "warm",
    },
    "light-bedroom": {
      type: "light",
      title: "Bedside",
      subtitle: "Bedroom",
      on: false,
      brightness: 40,
      warmth: 80,
      color: "warm",
    },
    "light-kitchen": {
      type: "light",
      title: "Kitchen",
      subtitle: "Kitchen",
      on: true,
      brightness: 45,
      warmth: 50,
      color: "neutral",
    },
    thermostat: {
      type: "thermostat",
      title: "Thermostat",
      subtitle: "Whole home",
      mode: "heat",
      target: 70,
      current: 68,
    },
    fan: {
      type: "fan",
      title: "Ceiling fan",
      subtitle: "Living room",
      on: true,
      speed: "medium",
    },
    speaker: {
      type: "speaker",
      title: "Sonos",
      subtitle: "Living room",
      playing: true,
      volume: 35,
    },
    lock: {
      type: "lock",
      title: "Front door",
      subtitle: "Entry",
      locked: true,
    },
  };

  const LIGHT_COLORS = [
    { id: "warm", label: "Warm", css: "#ffb74d" },
    { id: "neutral", label: "Neutral", css: "#fff8e1" },
    { id: "cool", label: "Cool", css: "#b3e5fc" },
    { id: "violet", label: "Accent", css: "#ce93d8" },
  ];

  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const greeting = document.getElementById("greeting");
  const scrim = document.getElementById("scrim");
  const sheet = document.getElementById("controlSheet");
  const sheetTitle = document.getElementById("sheetTitle");
  const sheetSubtitle = document.getElementById("sheetSubtitle");
  const sheetBody = document.getElementById("sheetBody");
  const sheetClose = document.getElementById("sheetClose");
  const toast = document.getElementById("toast");

  let toastTimer = null;
  let activeEntityId = null;

  function setGreeting() {
    const h = new Date().getHours();
    let text = "Good evening";
    if (h < 12) text = "Good morning";
    else if (h < 17) text = "Good afternoon";
    greeting.textContent = text;
  }

  function loadTheme() {
    const saved = localStorage.getItem("ha-demo-theme");
    const theme = saved === "dark" ? "dark" : "light";
    applyTheme(theme);
  }

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "light_mode" : "dark_mode";
    localStorage.setItem("ha-demo-theme", theme);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
      setTimeout(() => {
        toast.hidden = true;
      }, 250);
    }, 2200);
  }

  function formatLightState(e) {
    return e.on ? `On · ${e.brightness}%` : "Off";
  }

  function formatThermostatState(e) {
    const modeLabel = e.mode.charAt(0).toUpperCase() + e.mode.slice(1);
    return `${modeLabel} · ${e.target}°`;
  }

  function formatFanState(e) {
    if (!e.on) return "Off";
    return e.speed.charAt(0).toUpperCase() + e.speed.slice(1);
  }

  function formatSpeakerState(e) {
    return e.playing ? "Playing" : "Paused";
  }

  function formatLockState(e) {
    return e.locked ? "Locked" : "Unlocked";
  }

  function refreshEntityCards() {
    Object.keys(ENTITIES).forEach((id) => {
      const el = document.querySelector(`[data-state-for="${id}"]`);
      const card = document.querySelector(`[data-entity="${id}"]`);
      if (!el) return;
      const e = ENTITIES[id];
      switch (e.type) {
        case "light":
          el.textContent = formatLightState(e);
          if (card) card.dataset.off = e.on ? "false" : "true";
          break;
        case "thermostat":
          el.textContent = formatThermostatState(e);
          break;
        case "fan":
          el.textContent = formatFanState(e);
          if (card) card.dataset.off = e.on ? "false" : "true";
          break;
        case "speaker":
          el.textContent = formatSpeakerState(e);
          break;
        case "lock":
          el.textContent = formatLockState(e);
          break;
        default:
          break;
      }
    });
  }

  function bindToggle(container, key, entity, onChange) {
    const btn = container.querySelector(".toggle");
    if (!btn) return;
    btn.setAttribute("aria-checked", entity[key] ? "true" : "false");
    btn.addEventListener("click", () => {
      entity[key] = !entity[key];
      btn.setAttribute("aria-checked", entity[key] ? "true" : "false");
      refreshEntityCards();
      if (onChange) onChange();
    });
  }

  function renderLightControls(entity) {
    sheetBody.innerHTML = `
      <div class="control-block">
        <div class="power-row">
          <span class="power-row__text">Power</span>
          <button type="button" class="toggle" role="switch" aria-checked="${entity.on}">
            <span class="toggle__knob"></span>
          </button>
        </div>
      </div>
      <div class="control-block">
        <span class="control-block__label">Brightness</span>
        <div class="slider-value" data-brightness-val>${entity.brightness}%</div>
        <div class="slider-row">
          <input type="range" min="1" max="100" value="${entity.brightness}" data-brightness />
        </div>
      </div>
      <div class="control-block">
        <span class="control-block__label">Warmth</span>
        <div class="slider-value" data-warmth-val>${entity.warmth}%</div>
        <div class="slider-row">
          <input type="range" min="0" max="100" value="${entity.warmth}" data-warmth />
        </div>
      </div>
      <div class="control-block">
        <span class="control-block__label">Color</span>
        <div class="color-swatches" data-colors></div>
      </div>
    `;

    bindToggle(sheetBody, "on", entity, () => {
      if (!entity.on) showToast(`${entity.title} turned off`);
    });

    const brightSlider = sheetBody.querySelector("[data-brightness]");
    const brightVal = sheetBody.querySelector("[data-brightness-val]");
    brightSlider.addEventListener("input", () => {
      entity.brightness = Number(brightSlider.value);
      brightVal.textContent = `${entity.brightness}%`;
      if (!entity.on) {
        entity.on = true;
        sheetBody.querySelector(".toggle").setAttribute("aria-checked", "true");
      }
      refreshEntityCards();
    });

    const warmthSlider = sheetBody.querySelector("[data-warmth]");
    const warmthVal = sheetBody.querySelector("[data-warmth-val]");
    warmthSlider.addEventListener("input", () => {
      entity.warmth = Number(warmthSlider.value);
      warmthVal.textContent = `${entity.warmth}%`;
    });

    const swatchWrap = sheetBody.querySelector("[data-colors]");
    LIGHT_COLORS.forEach((c) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "swatch";
      sw.style.background = c.css;
      sw.setAttribute("aria-label", c.label);
      sw.setAttribute("aria-pressed", entity.color === c.id ? "true" : "false");
      sw.addEventListener("click", () => {
        entity.color = c.id;
        swatchWrap.querySelectorAll(".swatch").forEach((s) => s.setAttribute("aria-pressed", "false"));
        sw.setAttribute("aria-pressed", "true");
      });
      swatchWrap.appendChild(sw);
    });
  }

  function renderThermostatControls(entity) {
    sheetBody.innerHTML = `
      <div class="control-block">
        <div class="slider-value">${entity.current}° <span style="font-size:14px;font-weight:500;color:var(--on-surface-variant)">now</span></div>
        <div class="slider-value" data-target-val>Target ${entity.target}°</div>
        <div class="slider-row">
          <input type="range" min="60" max="80" value="${entity.target}" data-target />
        </div>
      </div>
      <div class="control-block">
        <span class="control-block__label">Mode</span>
        <div class="chip-group" data-modes>
          <button type="button" class="chip" data-mode="heat">Heat</button>
          <button type="button" class="chip" data-mode="cool">Cool</button>
          <button type="button" class="chip" data-mode="eco">Eco</button>
        </div>
      </div>
    `;

    const targetSlider = sheetBody.querySelector("[data-target]");
    const targetVal = sheetBody.querySelector("[data-target-val]");
    targetSlider.addEventListener("input", () => {
      entity.target = Number(targetSlider.value);
      targetVal.textContent = `Target ${entity.target}°`;
      refreshEntityCards();
    });

    sheetBody.querySelectorAll("[data-mode]").forEach((chip) => {
      chip.setAttribute("aria-pressed", entity.mode === chip.dataset.mode ? "true" : "false");
      chip.addEventListener("click", () => {
        entity.mode = chip.dataset.mode;
        sheetBody.querySelectorAll("[data-mode]").forEach((c) => c.setAttribute("aria-pressed", "false"));
        chip.setAttribute("aria-pressed", "true");
        refreshEntityCards();
        showToast(`Thermostat set to ${chip.textContent}`);
      });
    });
  }

  function renderFanControls(entity) {
    sheetBody.innerHTML = `
      <div class="control-block">
        <div class="power-row">
          <span class="power-row__text">Fan</span>
          <button type="button" class="toggle" role="switch" aria-checked="${entity.on}">
            <span class="toggle__knob"></span>
          </button>
        </div>
      </div>
      <div class="control-block">
        <span class="control-block__label">Speed</span>
        <div class="chip-group" data-speeds>
          <button type="button" class="chip" data-speed="low">Low</button>
          <button type="button" class="chip" data-speed="medium">Medium</button>
          <button type="button" class="chip" data-speed="high">High</button>
        </div>
      </div>
    `;

    bindToggle(sheetBody, "on", entity, () => refreshEntityCards());

    sheetBody.querySelectorAll("[data-speed]").forEach((chip) => {
      chip.setAttribute("aria-pressed", entity.speed === chip.dataset.speed ? "true" : "false");
      chip.addEventListener("click", () => {
        entity.speed = chip.dataset.speed;
        entity.on = true;
        sheetBody.querySelector(".toggle").setAttribute("aria-checked", "true");
        sheetBody.querySelectorAll("[data-speed]").forEach((c) => c.setAttribute("aria-pressed", "false"));
        chip.setAttribute("aria-pressed", "true");
        refreshEntityCards();
      });
    });
  }

  function renderSpeakerControls(entity) {
    sheetBody.innerHTML = `
      <div class="control-block">
        <div class="power-row">
          <span class="power-row__text">${entity.playing ? "Now playing" : "Paused"}</span>
          <button type="button" class="toggle" role="switch" aria-checked="${entity.playing}">
            <span class="toggle__knob"></span>
          </button>
        </div>
      </div>
      <div class="control-block">
        <span class="control-block__label">Volume</span>
        <div class="slider-value" data-vol-val>${entity.volume}%</div>
        <div class="slider-row">
          <input type="range" min="0" max="100" value="${entity.volume}" data-volume />
        </div>
      </div>
    `;

    const playKey = "playing";
    const btn = sheetBody.querySelector(".toggle");
    btn.addEventListener("click", () => {
      entity[playKey] = !entity[playKey];
      btn.setAttribute("aria-checked", entity[playKey] ? "true" : "false");
      sheetBody.querySelector(".power-row__text").textContent = entity.playing ? "Now playing" : "Paused";
      refreshEntityCards();
    });

    const volSlider = sheetBody.querySelector("[data-volume]");
    const volVal = sheetBody.querySelector("[data-vol-val]");
    volSlider.addEventListener("input", () => {
      entity.volume = Number(volSlider.value);
      volVal.textContent = `${entity.volume}%`;
    });
  }

  function renderLockControls(entity) {
    sheetBody.innerHTML = `
      <div class="control-block">
        <div class="power-row">
          <span class="power-row__text">${entity.locked ? "Locked" : "Unlocked"}</span>
          <button type="button" class="toggle" role="switch" aria-checked="${entity.locked}">
            <span class="toggle__knob"></span>
          </button>
        </div>
      </div>
      <button type="button" class="primary-btn" data-unlock>${entity.locked ? "Unlock door" : "Lock door"}</button>
    `;

    function syncLockUi() {
      sheetBody.querySelector(".power-row__text").textContent = entity.locked ? "Locked" : "Unlocked";
      sheetBody.querySelector(".toggle").setAttribute("aria-checked", entity.locked ? "true" : "false");
      sheetBody.querySelector("[data-unlock]").textContent = entity.locked ? "Unlock door" : "Lock door";
      refreshEntityCards();
    }

    bindToggle(sheetBody, "locked", entity, syncLockUi);
    sheetBody.querySelector("[data-unlock]").addEventListener("click", () => {
      entity.locked = !entity.locked;
      syncLockUi();
      showToast(entity.locked ? "Door locked" : "Door unlocked");
    });
  }

  function openSheet(entityId) {
    const entity = ENTITIES[entityId];
    if (!entity) return;
    activeEntityId = entityId;
    sheetTitle.textContent = entity.title;
    sheetSubtitle.textContent = entity.subtitle;

    switch (entity.type) {
      case "light":
        renderLightControls(entity);
        break;
      case "thermostat":
        renderThermostatControls(entity);
        break;
      case "fan":
        renderFanControls(entity);
        break;
      case "speaker":
        renderSpeakerControls(entity);
        break;
      case "lock":
        renderLockControls(entity);
        break;
      default:
        sheetBody.innerHTML = "<p>Controls not available.</p>";
    }

    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add("is-visible"));
    sheet.showModal();
  }

  function closeSheet() {
    sheet.close();
    scrim.classList.remove("is-visible");
    setTimeout(() => {
      scrim.hidden = true;
    }, 250);
    activeEntityId = null;
  }

  themeToggle.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  document.querySelectorAll(".entity-card[data-entity]").forEach((card) => {
    card.addEventListener("click", () => openSheet(card.dataset.entity));
  });

  document.querySelectorAll(".scene-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const name = pill.textContent.trim();
      showToast(`Scene “${name}” activated`);
    });
  });

  sheetClose.addEventListener("click", closeSheet);
  scrim.addEventListener("click", closeSheet);

  sheet.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeSheet();
  });

  setGreeting();
  loadTheme();
  refreshEntityCards();
})();