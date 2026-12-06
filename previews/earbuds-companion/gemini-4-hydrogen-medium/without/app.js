(() => {
  const EQ_PRESETS = {
    Balanced: { bass: 0, mid: 0, treble: 0 },
    "Bass Boost": { bass: 4, mid: -1, treble: 1 },
    Clarity: { bass: -1, mid: 3, treble: 4 },
    "Deep Sub": { bass: 6, mid: 0, treble: 2 },
  };

  const state = {
    theme: "light",
    ancMode: "anc",
    ancDepth: "Adaptive",
    eqPreset: "Balanced",
    bass: 0,
    mid: 0,
    treble: 0,
    spatialAudio: true,
    inEarDetect: true,
    transparencyLevel: 70,
    sheetOpen: false,
  };

  const root = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  const heroVisual = document.querySelector(".hero-visual");
  const ancSubtitle = document.getElementById("anc-subtitle");
  const ancBadge = document.getElementById("anc-badge");
  const ancOptions = document.querySelectorAll(".anc-option");
  const ancDepthRow = document.getElementById("anc-depth-row");
  const depthChips = document.querySelectorAll(".depth-chip");

  const soundEqCard = document.getElementById("sound-eq-card");
  const cardEqPreset = document.getElementById("card-eq-preset");
  const cardEqSummary = document.getElementById("card-eq-summary");
  const miniEqLine = document.getElementById("mini-eq-line");
  const miniEqArea = document.getElementById("mini-eq-area");

  const quickSpatialBtn = document.getElementById("quick-spatial-btn");
  const quickSpatialState = document.getElementById("quick-spatial-state");
  const quickInearBtn = document.getElementById("quick-inear-btn");
  const quickInearState = document.getElementById("quick-inear-state");

  const eqSheetOverlay = document.getElementById("eq-sheet-overlay");
  const eqSheetScrim = document.getElementById("eq-sheet-scrim");
  const eqSheetClose = document.getElementById("eq-sheet-close");
  const eqResetBtn = document.getElementById("eq-reset-btn");
  const presetChips = document.querySelectorAll(".preset-chip");

  const bassSlider = document.getElementById("bass-slider");
  const midSlider = document.getElementById("mid-slider");
  const trebleSlider = document.getElementById("treble-slider");
  const bassValue = document.getElementById("bass-value");
  const midValue = document.getElementById("mid-value");
  const trebleValue = document.getElementById("treble-value");

  const sheetEqLine = document.getElementById("sheet-eq-line");
  const sheetEqArea = document.getElementById("sheet-eq-area");
  const sheetSpatialToggle = document.getElementById("sheet-spatial-toggle");
  const transparencySlider = document.getElementById("transparency-slider");
  const transparencyValue = document.getElementById("transparency-value");

  function formatDb(val) {
    return `${val > 0 ? "+" : ""}${val} dB`;
  }

  function applyTheme(theme) {
    state.theme = theme;
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  function buildCurvePaths(width, height, paddingY, bass, mid, treble) {
    const midY = height / 2;
    const maxOffset = height / 2 - paddingY;
    const toY = (db) => midY - (db / 6) * maxOffset;

    const p0 = { x: 0, y: toY(bass * 0.92) };
    const p1 = { x: width * 0.2, y: toY(bass) };
    const p2 = { x: width * 0.5, y: toY(mid) };
    const p3 = { x: width * 0.8, y: toY(treble) };
    const p4 = { x: width, y: toY(treble * 0.9) };

    const pts = [p0, p1, p2, p3, p4];
    let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const curr = pts[i];
      const next = pts[i + 1];
      const cx = ((curr.x + next.x) / 2).toFixed(1);
      line += ` C ${cx} ${curr.y.toFixed(1)}, ${cx} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
    }
    const area = `${line} L ${width} ${height} L 0 ${height} Z`;
    return { line, area };
  }

  function renderAnc() {
    heroVisual.setAttribute("data-anc", state.ancMode);
    ancOptions.forEach((btn) => {
      const active = btn.dataset.ancMode === state.ancMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", String(active));
    });

    ancDepthRow.classList.toggle("is-hidden", state.ancMode !== "anc");
    depthChips.forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.depth === state.ancDepth);
    });

    if (state.ancMode === "anc") {
      ancSubtitle.textContent = `${state.ancDepth} ANC • Blocking ambient hum`;
      ancBadge.textContent = "ANC On";
    } else if (state.ancMode === "transparency") {
      ancSubtitle.textContent = `Hear-through at ${state.transparencyLevel}%`;
      ancBadge.textContent = "Transparent";
    } else {
      ancSubtitle.textContent = "Passive seal • Battery saver";
      ancBadge.textContent = "Off";
    }
  }

  function renderEq() {
    cardEqPreset.textContent = state.eqPreset;
    cardEqSummary.textContent = `Bass ${formatDb(state.bass)} • Treble ${formatDb(
      state.treble
    )} • Spatial ${state.spatialAudio ? "On" : "Off"}`;

    bassSlider.value = String(state.bass);
    midSlider.value = String(state.mid);
    trebleSlider.value = String(state.treble);
    bassValue.textContent = formatDb(state.bass);
    midValue.textContent = formatDb(state.mid);
    trebleValue.textContent = formatDb(state.treble);

    presetChips.forEach((chip) => {
      chip.classList.toggle("is-active", chip.dataset.preset === state.eqPreset);
    });

    const mini = buildCurvePaths(260, 44, 7, state.bass, state.mid, state.treble);
    miniEqLine.setAttribute("d", mini.line);
    miniEqArea.setAttribute("d", mini.area);

    const sheet = buildCurvePaths(300, 84, 12, state.bass, state.mid, state.treble);
    sheetEqLine.setAttribute("d", sheet.line);
    sheetEqArea.setAttribute("d", sheet.area);
  }

  function renderQuickToggles() {
    quickSpatialBtn.classList.toggle("is-active", state.spatialAudio);
    quickSpatialBtn.setAttribute("aria-pressed", String(state.spatialAudio));
    quickSpatialState.textContent = state.spatialAudio ? "On" : "Off";

    sheetSpatialToggle.classList.toggle("is-on", state.spatialAudio);
    sheetSpatialToggle.setAttribute("aria-checked", String(state.spatialAudio));

    quickInearBtn.classList.toggle("is-active", state.inEarDetect);
    quickInearBtn.setAttribute("aria-pressed", String(state.inEarDetect));
    quickInearState.textContent = state.inEarDetect ? "On" : "Off";

    transparencySlider.value = String(state.transparencyLevel);
    transparencyValue.textContent = `${state.transparencyLevel}%`;
  }

  function setSheetOpen(open) {
    state.sheetOpen = open;
    eqSheetOverlay.classList.toggle("is-open", open);
    eqSheetOverlay.setAttribute("aria-hidden", String(!open));
    soundEqCard.setAttribute("aria-expanded", String(open));
    if (open) {
      eqSheetClose.focus();
    } else {
      soundEqCard.focus();
    }
  }

  // Event Listeners
  themeToggleBtn.addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  ancOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ancMode = btn.dataset.ancMode;
      renderAnc();
    });
  });

  depthChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.ancDepth = chip.dataset.depth;
      renderAnc();
    });
  });

  soundEqCard.addEventListener("click", () => {
    setSheetOpen(true);
  });

  eqSheetClose.addEventListener("click", () => {
    setSheetOpen(false);
  });

  eqSheetScrim.addEventListener("click", () => {
    setSheetOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.sheetOpen) {
      setSheetOpen(false);
    }
  });

  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const preset = chip.dataset.preset;
      state.eqPreset = preset;
      if (EQ_PRESETS[preset]) {
        state.bass = EQ_PRESETS[preset].bass;
        state.mid = EQ_PRESETS[preset].mid;
        state.treble = EQ_PRESETS[preset].treble;
      }
      renderEq();
    });
  });

  function handleSliderChange() {
    state.bass = Number(bassSlider.value);
    state.mid = Number(midSlider.value);
    state.treble = Number(trebleSlider.value);

    const matched = Object.entries(EQ_PRESETS).find(
      ([, vals]) =>
        vals.bass === state.bass &&
        vals.mid === state.mid &&
        vals.treble === state.treble
    );
    state.eqPreset = matched ? matched[0] : "Custom";
    renderEq();
  }

  bassSlider.addEventListener("input", handleSliderChange);
  midSlider.addEventListener("input", handleSliderChange);
  trebleSlider.addEventListener("input", handleSliderChange);

  eqResetBtn.addEventListener("click", () => {
    state.eqPreset = "Balanced";
    state.bass = 0;
    state.mid = 0;
    state.treble = 0;
    renderEq();
  });

  function toggleSpatialAudio() {
    state.spatialAudio = !state.spatialAudio;
    renderQuickToggles();
    renderEq();
  }

  quickSpatialBtn.addEventListener("click", toggleSpatialAudio);
  sheetSpatialToggle.addEventListener("click", toggleSpatialAudio);

  quickInearBtn.addEventListener("click", () => {
    state.inEarDetect = !state.inEarDetect;
    renderQuickToggles();
  });

  transparencySlider.addEventListener("input", () => {
    state.transparencyLevel = Number(transparencySlider.value);
    renderQuickToggles();
    renderAnc();
  });

  // Initial render
  applyTheme("light");
  renderAnc();
  renderQuickToggles();
  renderEq();
})();
