(() => {
  "use strict";

  const LIGHT_SWATCHES = [
    { name: "Warm White", hex: "#FFD79A", kelvin: 2700 },
    { name: "Soft Ivory", hex: "#FFF0D1", kelvin: 3500 },
    { name: "Daylight", hex: "#E4F1FF", kelvin: 5400 },
    { name: "Sunset", hex: "#FF9F7A", kelvin: 2400 },
    { name: "Lavender", hex: "#D5BFFF", kelvin: 4200 },
    { name: "Mint", hex: "#A8F0D1", kelvin: 4800 }
  ];

  const state = {
    theme: "light",
    activeScene: "morning",
    climate: {
      id: "climate-main",
      name: "Main Thermostat",
      room: "Hallway",
      currentTemp: 71,
      targetTemp: 72,
      humidity: 44,
      mode: "heat",
      fanMode: "Auto"
    },
    lights: [
      {
        id: "light-living-room",
        name: "Living Room",
        room: "Main Floor",
        on: true,
        brightness: 82,
        kelvin: 2900,
        color: "#FFD79A"
      },
      {
        id: "light-kitchen",
        name: "Kitchen Island",
        room: "Main Floor",
        on: true,
        brightness: 95,
        kelvin: 3800,
        color: "#FFF0D1"
      },
      {
        id: "light-bedroom",
        name: "Bedroom",
        room: "Upstairs",
        on: false,
        brightness: 45,
        kelvin: 2700,
        color: "#FF9F7A"
      },
      {
        id: "light-studio",
        name: "Studio Desk",
        room: "Office",
        on: true,
        brightness: 68,
        kelvin: 4600,
        color: "#E4F1FF"
      }
    ],
    household: [
      {
        id: "lock-front-door",
        type: "lock",
        name: "Front Door",
        icon: "🔒",
        locked: true,
        battery: 88
      },
      {
        id: "cover-blinds",
        type: "cover",
        name: "Living Blinds",
        icon: "🪟",
        position: 65
      },
      {
        id: "fan-purifier",
        type: "purifier",
        name: "Air Purifier",
        icon: "🌬️",
        on: true,
        speed: "Auto",
        aqi: 12
      },
      {
        id: "sensor-energy",
        type: "energy",
        name: "Home Energy",
        icon: "⚡",
        kw: 1.42,
        solarKw: 0.65
      }
    ],
    openEntity: null
  };

  const els = {
    html: document.documentElement,
    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    homeSummary: document.getElementById("home-summary"),
    lightsCountLabel: document.getElementById("lights-count-label"),
    lightsGrid: document.getElementById("lights-grid"),
    householdGrid: document.getElementById("household-grid"),
    climateCard: document.querySelector(".climate-card"),
    climateModePill: document.getElementById("climate-mode-pill"),
    climateTargetDisplay: document.getElementById("climate-target-display"),
    sheetBackdrop: document.getElementById("sheet-backdrop"),
    controlSheet: document.getElementById("entity-control-sheet"),
    sheetEyebrow: document.getElementById("sheet-eyebrow"),
    sheetTitle: document.getElementById("sheet-title"),
    sheetBody: document.getElementById("sheet-body"),
    sheetCloseBtn: document.getElementById("sheet-close-btn"),
    snackbar: document.getElementById("snackbar")
  };

  let snackbarTimer = null;

  function showSnackbar(message) {
    els.snackbar.textContent = message;
    els.snackbar.classList.add("is-visible");
    window.clearTimeout(snackbarTimer);
    snackbarTimer = window.setTimeout(() => {
      els.snackbar.classList.remove("is-visible");
    }, 2200);
  }

  function applyTheme(theme) {
    state.theme = theme;
    els.html.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    els.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    els.themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  function formatClimateMode(mode) {
    if (mode === "off") return "Off";
    return mode.charAt(0).toUpperCase() + mode.slice(1) + " · " + state.climate.fanMode;
  }

  function renderSummaryAndClimate() {
    const onCount = state.lights.filter((l) => l.on).length;
    const lock = state.household.find((h) => h.id === "lock-front-door");
    const lockLabel = lock && lock.locked ? "Secured" : "Unlocked";

    els.lightsCountLabel.textContent = `${onCount} of ${state.lights.length} on`;
    els.homeSummary.textContent = `${onCount} lights on · ${state.climate.targetTemp}°F · ${lockLabel}`;

    els.climateTargetDisplay.textContent = `${state.climate.targetTemp}°`;
    els.climateModePill.textContent = formatClimateMode(state.climate.mode);
    els.climateCard.setAttribute("data-mode", state.climate.mode);
    els.climateCard.setAttribute(
      "aria-label",
      `Thermostat control, ${state.climate.targetTemp} degrees target, ${state.climate.mode}`
    );
  }

  function renderLights() {
    els.lightsGrid.innerHTML = state.lights
      .map((light) => {
        const statusText = light.on ? `${light.brightness}% · ${light.kelvin}K` : "Off";
        const barWidth = light.on ? light.brightness : 0;
        return `
          <article
            class="light-card ${light.on ? "is-on" : ""}"
            data-entity-type="light"
            data-entity-id="${light.id}"
            tabindex="0"
            role="button"
            aria-label="${light.name} light, ${light.on ? `on at ${light.brightness}%` : "off"}"
          >
            <div class="light-card-top">
              <button
                type="button"
                class="light-icon-btn"
                data-quick-toggle="${light.id}"
                aria-label="Toggle ${light.name} power"
                aria-pressed="${light.on}"
              >
                💡
              </button>
              <span
                class="light-color-dot"
                style="background: ${light.on ? light.color : "transparent"}; opacity: ${light.on ? 1 : 0.3}"
                aria-hidden="true"
              ></span>
            </div>
            <div class="light-card-body">
              <h3 class="light-name">${light.name}</h3>
              <span class="light-state-text">${statusText}</span>
              <div class="light-brightness-track" aria-hidden="true">
                <div class="light-brightness-fill" style="width: ${barWidth}%"></div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderHousehold() {
    els.householdGrid.innerHTML = state.household
      .map((item) => {
        let pill = "";
        let status = "";
        let extraClass = "";

        if (item.type === "lock") {
          pill = item.locked ? "Locked" : "Open";
          status = `Battery ${item.battery}%`;
          extraClass = item.locked ? "is-secured" : "is-highlighted";
        } else if (item.type === "cover") {
          pill = `${item.position}%`;
          status = item.position === 0 ? "Closed" : item.position === 100 ? "Fully open" : "Partially open";
          extraClass = item.position > 0 ? "is-highlighted" : "";
        } else if (item.type === "purifier") {
          pill = item.on ? item.speed : "Off";
          status = `AQI ${item.aqi} · Clean`;
          extraClass = item.on ? "is-highlighted" : "";
        } else if (item.type === "energy") {
          pill = `${item.kw.toFixed(2)} kW`;
          status = `Solar +${item.solarKw.toFixed(2)} kW`;
        }

        return `
          <article
            class="household-card ${extraClass}"
            data-entity-type="${item.type}"
            data-entity-id="${item.id}"
            tabindex="0"
            role="button"
            aria-label="${item.name}, ${pill}, ${status}"
          >
            <div class="household-top">
              <span class="household-icon" aria-hidden="true">${item.icon}</span>
              <span class="household-pill">${pill}</span>
            </div>
            <div>
              <h3 class="household-name">${item.name}</h3>
              <span class="household-status">${status}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderDashboard() {
    renderSummaryAndClimate();
    renderLights();
    renderHousehold();
  }

  function renderSheetContent() {
    if (!state.openEntity) return;
    const { type, id } = state.openEntity;

    if (type === "light") {
      const light = state.lights.find((l) => l.id === id);
      if (!light) return;

      els.sheetEyebrow.textContent = `Light · ${light.room}`;
      els.sheetTitle.textContent = light.name;

      els.sheetBody.innerHTML = `
        <div class="sheet-hero-row">
          <div>
            <div class="sheet-big-value" id="sheet-light-pct">${light.on ? `${light.brightness}%` : "Off"}</div>
            <div class="sheet-sublabel" id="sheet-light-kelvin">${light.kelvin}K · ${light.on ? "Active" : "Standby"}</div>
          </div>
          <button
            type="button"
            class="power-pill-btn ${light.on ? "is-on" : ""}"
            id="sheet-light-power"
          >
            ${light.on ? "Turn Off" : "Turn On"}
          </button>
        </div>

        <div class="control-group">
          <div class="control-label-row">
            <label for="sheet-brightness-slider">Brightness</label>
            <span id="sheet-brightness-val">${light.brightness}%</span>
          </div>
          <input
            id="sheet-brightness-slider"
            class="m3-slider"
            type="range"
            min="1"
            max="100"
            value="${light.brightness}"
          />
        </div>

        <div class="control-group">
          <div class="control-label-row">
            <label for="sheet-warmth-slider">Color Warmth</label>
            <span id="sheet-warmth-val">${light.kelvin}K</span>
          </div>
          <input
            id="sheet-warmth-slider"
            class="m3-slider warmth-slider"
            type="range"
            min="2200"
            max="6500"
            step="100"
            value="${light.kelvin}"
          />
        </div>

        <div class="control-group">
          <div class="control-label-row">
            <span>Color Presets</span>
          </div>
          <div class="swatch-row">
            ${LIGHT_SWATCHES.map(
              (s) => `
                <button
                  type="button"
                  class="color-swatch-btn ${light.color === s.hex ? "is-selected" : ""}"
                  data-swatch-hex="${s.hex}"
                  data-swatch-kelvin="${s.kelvin}"
                  style="background: ${s.hex}"
                  aria-label="${s.name}"
                  title="${s.name}"
                ></button>
              `
            ).join("")}
          </div>
        </div>
      `;

      document.getElementById("sheet-light-power").addEventListener("click", () => {
        light.on = !light.on;
        renderDashboard();
        renderSheetContent();
      });

      const bSlider = document.getElementById("sheet-brightness-slider");
      bSlider.addEventListener("input", (e) => {
        light.brightness = Number(e.target.value);
        if (!light.on) light.on = true;
        document.getElementById("sheet-brightness-val").textContent = `${light.brightness}%`;
        document.getElementById("sheet-light-pct").textContent = `${light.brightness}%`;
        document.getElementById("sheet-light-kelvin").textContent = `${light.kelvin}K · Active`;
        const pBtn = document.getElementById("sheet-light-power");
        pBtn.classList.add("is-on");
        pBtn.textContent = "Turn Off";
        renderDashboard();
      });

      const wSlider = document.getElementById("sheet-warmth-slider");
      wSlider.addEventListener("input", (e) => {
        light.kelvin = Number(e.target.value);
        if (!light.on) light.on = true;
        document.getElementById("sheet-warmth-val").textContent = `${light.kelvin}K`;
        document.getElementById("sheet-light-kelvin").textContent = `${light.kelvin}K · Active`;
        renderDashboard();
      });

      els.sheetBody.querySelectorAll("[data-swatch-hex]").forEach((btn) => {
        btn.addEventListener("click", () => {
          light.color = btn.dataset.swatchHex;
          light.kelvin = Number(btn.dataset.swatchKelvin);
          light.on = true;
          renderDashboard();
          renderSheetContent();
        });
      });
      return;
    }

    if (type === "thermostat") {
      const c = state.climate;
      els.sheetEyebrow.textContent = `Climate · ${c.room}`;
      els.sheetTitle.textContent = c.name;

      els.sheetBody.innerHTML = `
        <div class="sheet-hero-row">
          <div>
            <div class="sheet-big-value" id="sheet-climate-val">${c.targetTemp}°F</div>
            <div class="sheet-sublabel">Inside ${c.currentTemp}°F · ${c.humidity}% RH</div>
          </div>
          <div class="climate-quick-actions">
            <button type="button" class="stepper-btn" data-sheet-temp="-1" aria-label="Decrease target temperature">−</button>
            <button type="button" class="stepper-btn" data-sheet-temp="1" aria-label="Increase target temperature">+</button>
          </div>
        </div>

        <div class="control-group">
          <div class="control-label-row">
            <label for="sheet-temp-slider">Target Temperature</label>
            <span id="sheet-temp-readout">${c.targetTemp}°F</span>
          </div>
          <input
            id="sheet-temp-slider"
            class="m3-slider"
            type="range"
            min="60"
            max="85"
            value="${c.targetTemp}"
          />
        </div>

        <div class="control-group">
          <div class="control-label-row"><span>HVAC Mode</span></div>
          <div class="segmented-row">
            ${["heat", "cool", "auto", "off"]
              .map(
                (m) => `
                  <button
                    type="button"
                    class="segmented-btn ${c.mode === m ? "is-selected" : ""}"
                    data-climate-mode="${m}"
                  >
                    ${m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                `
              )
              .join("")}
          </div>
        </div>
      `;

      els.sheetBody.querySelectorAll("[data-sheet-temp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const delta = Number(btn.dataset.sheetTemp);
          c.targetTemp = Math.min(85, Math.max(60, c.targetTemp + delta));
          renderDashboard();
          renderSheetContent();
        });
      });

      document.getElementById("sheet-temp-slider").addEventListener("input", (e) => {
        c.targetTemp = Number(e.target.value);
        document.getElementById("sheet-climate-val").textContent = `${c.targetTemp}°F`;
        document.getElementById("sheet-temp-readout").textContent = `${c.targetTemp}°F`;
        renderDashboard();
      });

      els.sheetBody.querySelectorAll("[data-climate-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          c.mode = btn.dataset.climateMode;
          renderDashboard();
          renderSheetContent();
        });
      });
      return;
    }

    const item = state.household.find((h) => h.id === id);
    if (!item) return;

    if (item.type === "lock") {
      els.sheetEyebrow.textContent = "Security · Entry";
      els.sheetTitle.textContent = item.name;
      els.sheetBody.innerHTML = `
        <div class="sheet-hero-row">
          <div>
            <div class="sheet-big-value">${item.locked ? "Locked" : "Unlocked"}</div>
            <div class="sheet-sublabel">Smart Deadbolt · ${item.battery}% battery</div>
          </div>
          <button type="button" class="power-pill-btn ${item.locked ? "is-on" : ""}" id="sheet-lock-btn">
            ${item.locked ? "Unlock" : "Lock"}
          </button>
        </div>
      `;
      document.getElementById("sheet-lock-btn").addEventListener("click", () => {
        item.locked = !item.locked;
        renderDashboard();
        renderSheetContent();
        showSnackbar(`${item.name} ${item.locked ? "locked" : "unlocked"}`);
      });
    } else if (item.type === "cover") {
      els.sheetEyebrow.textContent = "Cover · Shade";
      els.sheetTitle.textContent = item.name;
      els.sheetBody.innerHTML = `
        <div class="sheet-hero-row">
          <div>
            <div class="sheet-big-value" id="sheet-cover-pct">${item.position}%</div>
            <div class="sheet-sublabel">Open position</div>
          </div>
        </div>
        <div class="control-group">
          <div class="control-label-row">
            <label for="sheet-cover-slider">Position</label>
            <span id="sheet-cover-val">${item.position}%</span>
          </div>
          <input id="sheet-cover-slider" class="m3-slider" type="range" min="0" max="100" value="${item.position}" />
        </div>
        <div class="segmented-row">
          ${[0, 50, 100]
            .map(
              (pos) => `
                <button type="button" class="segmented-btn ${item.position === pos ? "is-selected" : ""}" data-cover-pos="${pos}">
                  ${pos === 0 ? "Close" : pos === 50 ? "Half" : "Open"}
                </button>
              `
            )
            .join("")}
        </div>
      `;
      document.getElementById("sheet-cover-slider").addEventListener("input", (e) => {
        item.position = Number(e.target.value);
        document.getElementById("sheet-cover-pct").textContent = `${item.position}%`;
        document.getElementById("sheet-cover-val").textContent = `${item.position}%`;
        renderDashboard();
      });
      els.sheetBody.querySelectorAll("[data-cover-pos]").forEach((btn) => {
        btn.addEventListener("click", () => {
          item.position = Number(btn.dataset.coverPos);
          renderDashboard();
          renderSheetContent();
        });
      });
    } else if (item.type === "purifier") {
      els.sheetEyebrow.textContent = "Air Quality";
      els.sheetTitle.textContent = item.name;
      els.sheetBody.innerHTML = `
        <div class="sheet-hero-row">
          <div>
            <div class="sheet-big-value">AQI ${item.aqi}</div>
            <div class="sheet-sublabel">${item.on ? `Running · ${item.speed}` : "Standby"}</div>
          </div>
          <button type="button" class="power-pill-btn ${item.on ? "is-on" : ""}" id="sheet-purifier-power">
            ${item.on ? "Turn Off" : "Turn On"}
          </button>
        </div>
        <div class="segmented-row">
          ${["Sleep", "Auto", "Turbo"]
            .map(
              (spd) => `
                <button type="button" class="segmented-btn ${item.speed === spd && item.on ? "is-selected" : ""}" data-fan-speed="${spd}">
                  ${spd}
                </button>
              `
            )
            .join("")}
        </div>
      `;
      document.getElementById("sheet-purifier-power").addEventListener("click", () => {
        item.on = !item.on;
        renderDashboard();
        renderSheetContent();
      });
      els.sheetBody.querySelectorAll("[data-fan-speed]").forEach((btn) => {
        btn.addEventListener("click", () => {
          item.speed = btn.dataset.fanSpeed;
          item.on = true;
          renderDashboard();
          renderSheetContent();
        });
      });
    } else if (item.type === "energy") {
      els.sheetEyebrow.textContent = "Energy Monitor";
      els.sheetTitle.textContent = item.name;
      els.sheetBody.innerHTML = `
        <div class="sheet-hero-row">
          <div>
            <div class="sheet-big-value">${item.kw.toFixed(2)} kW</div>
            <div class="sheet-sublabel">Net home draw</div>
          </div>
        </div>
        <div class="energy-list">
          <div class="energy-row"><span>HVAC System</span><span>0.78 kW</span></div>
          <div class="energy-row"><span>Lighting &amp; Outlets</span><span>0.42 kW</span></div>
          <div class="energy-row"><span>Solar Generation</span><span>−${item.solarKw.toFixed(2)} kW</span></div>
        </div>
      `;
    }
  }

  function openSheet(type, id) {
    state.openEntity = { type, id };
    renderSheetContent();
    els.sheetBackdrop.classList.add("is-open");
    els.sheetBackdrop.setAttribute("aria-hidden", "false");
    els.sheetCloseBtn.focus();
  }

  function closeSheet() {
    state.openEntity = null;
    els.sheetBackdrop.classList.remove("is-open");
    els.sheetBackdrop.setAttribute("aria-hidden", "true");
  }

  function applyScene(sceneKey) {
    state.activeScene = sceneKey;
    document.querySelectorAll(".scene-chip").forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.scene === sceneKey);
    });

    if (sceneKey === "morning") {
      state.lights[0].on = true;
      state.lights[0].brightness = 82;
      state.lights[0].kelvin = 3200;
      state.lights[1].on = true;
      state.lights[1].brightness = 95;
      state.lights[2].on = false;
      state.lights[3].on = true;
      state.lights[3].brightness = 68;
      state.climate.targetTemp = 72;
      state.climate.mode = "heat";
      showSnackbar("Morning scene activated");
    } else if (sceneKey === "focus") {
      state.lights[0].on = false;
      state.lights[1].on = true;
      state.lights[1].brightness = 75;
      state.lights[2].on = false;
      state.lights[3].on = true;
      state.lights[3].brightness = 100;
      state.lights[3].kelvin = 5200;
      state.lights[3].color = "#E4F1FF";
      state.climate.targetTemp = 70;
      showSnackbar("Focus scene activated");
    } else if (sceneKey === "movie") {
      state.lights[0].on = true;
      state.lights[0].brightness = 22;
      state.lights[0].color = "#FF9F7A";
      state.lights[0].kelvin = 2400;
      state.lights[1].on = false;
      state.lights[2].on = false;
      state.lights[3].on = false;
      state.climate.targetTemp = 71;
      showSnackbar("Movie Night scene activated");
    } else if (sceneKey === "goodnight") {
      state.lights.forEach((l) => {
        l.on = false;
      });
      const lock = state.household.find((h) => h.id === "lock-front-door");
      if (lock) lock.locked = true;
      state.climate.targetTemp = 67;
      showSnackbar("Goodnight scene activated");
    }

    renderDashboard();
  }

  // Event Listeners
  els.themeToggleBtn.addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  document.querySelectorAll(".scene-chip").forEach((chip) => {
    chip.addEventListener("click", () => applyScene(chip.dataset.scene));
  });

  els.climateCard.addEventListener("click", (e) => {
    const stepBtn = e.target.closest("[data-climate-step]");
    if (stepBtn) {
      e.stopPropagation();
      const delta = Number(stepBtn.dataset.climateStep);
      state.climate.targetTemp = Math.min(85, Math.max(60, state.climate.targetTemp + delta));
      renderDashboard();
      return;
    }
    openSheet("thermostat", state.climate.id);
  });

  els.lightsGrid.addEventListener("click", (e) => {
    const quickBtn = e.target.closest("[data-quick-toggle]");
    if (quickBtn) {
      e.stopPropagation();
      const light = state.lights.find((l) => l.id === quickBtn.dataset.quickToggle);
      if (light) {
        light.on = !light.on;
        renderDashboard();
      }
      return;
    }

    const card = e.target.closest(".light-card");
    if (card) {
      openSheet("light", card.dataset.entityId);
    }
  });

  els.householdGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".household-card");
    if (card) {
      openSheet(card.dataset.entityType, card.dataset.entityId);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.openEntity) {
      closeSheet();
      return;
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-entity-id][role='button']")) {
      e.preventDefault();
      openSheet(e.target.dataset.entityType, e.target.dataset.entityId);
    }
  });

  els.sheetCloseBtn.addEventListener("click", closeSheet);
  els.sheetBackdrop.addEventListener("click", (e) => {
    if (e.target === els.sheetBackdrop) {
      closeSheet();
    }
  });

  applyTheme("light");
  renderDashboard();
})();
