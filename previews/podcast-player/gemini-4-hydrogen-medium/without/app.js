(() => {
  const EPISODES = [
    {
      id: "ep-142",
      show: "Design Systems Weekly",
      title: "Expressive Motion & Tactile Interfaces in Modern Mobile Apps",
      meta: "Ep. 142 • Dec 4",
      duration: 2640, // 44:00
      position: 960,  // 16:00
      palette: ["#8e3b2e", "#f9e0a6", "#ffdad4", "#3a0904"],
      shape: "waves"
    },
    {
      id: "ep-88",
      show: "Sound & Silicon",
      title: "Spatial Audio Pipelines for Low-Power Wearables",
      meta: "Ep. 88 • Dec 2",
      duration: 2100, // 35:00
      position: 0,
      palette: ["#38598b", "#d6e3ff", "#f9e0a6", "#111c33"],
      shape: "rings"
    },
    {
      id: "ep-315",
      show: "The Changelog Hour",
      title: "Why Local-First Sync Engines Are Finally Clicking",
      meta: "Ep. 315 • Nov 29",
      duration: 3120, // 52:00
      position: 0,
      palette: ["#2e6b56", "#b8f1d9", "#ffdad4", "#082118"],
      shape: "blocks"
    },
    {
      id: "ep-54",
      show: "Typography Matters",
      title: "Variable Axes, Optical Sizes & Expressive Display Type",
      meta: "Ep. 54 • Nov 26",
      duration: 1740, // 29:00
      position: 0,
      palette: ["#6d4487", "#f0dbff", "#f9e0a6", "#270e38"],
      shape: "prism"
    }
  ];

  const state = {
    theme: "light",
    isPlaying: false,
    currentEpisode: { ...EPISODES[0] },
    queue: EPISODES.slice(1).map((ep) => ({ ...ep })),
    speed: 1.2,
    trimSilence: true,
    sleepMode: "off", // "off" | "15" | "30" | "45" | "episode"
    sleepSecondsRemaining: 0,
    sheetOpen: false
  };

  // DOM Elements
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");

  const artworkCard = document.getElementById("artwork-card");
  const artworkVisual = document.getElementById("artwork-visual");
  const playingBadgeText = document.getElementById("playing-badge-text");
  const currentShowEl = document.getElementById("current-show");
  const currentTitleEl = document.getElementById("current-title");
  const currentSubtitleEl = document.getElementById("current-subtitle");

  const progressSlider = document.getElementById("progress-slider");
  const elapsedTimeEl = document.getElementById("elapsed-time");
  const remainingTimeEl = document.getElementById("remaining-time");

  const playPauseBtn = document.getElementById("play-pause-btn");
  const replayBtn = document.getElementById("replay-btn");
  const forwardBtn = document.getElementById("forward-btn");

  const settingsTriggerBtn = document.getElementById("playback-settings-trigger");
  const triggerSpeedVal = document.getElementById("trigger-speed-value");
  const triggerTrimVal = document.getElementById("trigger-trim-value");
  const triggerSleepVal = document.getElementById("trigger-sleep-value");

  const queueListEl = document.getElementById("queue-list");
  const queueCountEl = document.getElementById("queue-count");

  const sheetScrim = document.getElementById("sheet-scrim");
  const settingsSheet = document.getElementById("playback-settings-sheet");
  const closeSheetBtn = document.getElementById("close-sheet-btn");

  const speedSlider = document.getElementById("speed-slider");
  const sheetSpeedReadout = document.getElementById("sheet-speed-readout");
  const speedPresetChips = Array.from(document.querySelectorAll(".speed-preset-chip"));

  const trimSilenceToggle = document.getElementById("trim-silence-toggle");

  const sheetSleepReadout = document.getElementById("sheet-sleep-readout");
  const sleepStatusDesc = document.getElementById("sleep-status-desc");
  const sleepPresetChips = Array.from(document.querySelectorAll(".sleep-preset-chip"));

  function formatTime(totalSeconds) {
    const clamped = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(clamped / 3600);
    const mins = Math.floor((clamped % 3600) / 60);
    const secs = clamped % 60;
    const mm = hrs > 0 ? String(mins).padStart(2, "0") : String(mins);
    const ss = String(secs).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function formatSpeed(val) {
    const rounded = Math.round(val * 100) / 100;
    return `${Number.isInteger(rounded) ? rounded.toFixed(1) : rounded}x`;
  }

  function buildArtworkSvg(ep) {
    const [c1, c2, c3, c4] = ep.palette;
    if (ep.shape === "rings") {
      return `
        <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
          <rect width="300" height="300" fill="${c1}"/>
          <circle cx="150" cy="150" r="118" fill="${c4}" opacity="0.35"/>
          <circle cx="150" cy="150" r="88" fill="none" stroke="${c2}" stroke-width="18"/>
          <circle cx="150" cy="150" r="46" fill="${c3}"/>
          <circle cx="236" cy="64" r="22" fill="${c2}"/>
        </svg>`;
    }
    if (ep.shape === "blocks") {
      return `
        <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
          <rect width="300" height="300" fill="${c1}"/>
          <rect x="28" y="34" width="128" height="128" rx="34" fill="${c2}"/>
          <rect x="122" y="114" width="144" height="144" rx="44" fill="${c3}" opacity="0.92"/>
          <circle cx="88" cy="222" r="38" fill="${c4}" opacity="0.45"/>
        </svg>`;
    }
    if (ep.shape === "prism") {
      return `
        <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
          <rect width="300" height="300" fill="${c1}"/>
          <polygon points="150,36 264,240 36,240" fill="${c2}" opacity="0.9"/>
          <circle cx="150" cy="170" r="52" fill="${c3}"/>
          <rect x="196" y="42" width="58" height="58" rx="18" fill="${c4}" opacity="0.4"/>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
        <rect width="300" height="300" fill="${c1}"/>
        <circle cx="220" cy="78" r="72" fill="${c2}" opacity="0.9"/>
        <path d="M0 190 Q75 130 150 185 T300 175 L300 300 L0 300 Z" fill="${c3}"/>
        <path d="M0 235 Q95 190 185 235 T300 225 L300 300 L0 300 Z" fill="${c4}" opacity="0.5"/>
      </svg>`;
  }

  function updateSliderFill(sliderEl) {
    const min = Number(sliderEl.min) || 0;
    const max = Number(sliderEl.max) || 100;
    const val = Number(sliderEl.value) || 0;
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    sliderEl.style.setProperty("--slider-pct", `${pct.toFixed(2)}%`);
  }

  function renderTheme() {
    rootEl.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  function renderEpisode() {
    const ep = state.currentEpisode;
    artworkVisual.innerHTML = buildArtworkSvg(ep);
    currentShowEl.textContent = ep.show;
    currentTitleEl.textContent = ep.title;
    progressSlider.max = String(ep.duration);
    progressSlider.value = String(Math.floor(ep.position));
    renderProgress();
  }

  function renderProgress() {
    const ep = state.currentEpisode;
    const remaining = Math.max(0, ep.duration - ep.position);
    const minsLeft = Math.max(1, Math.ceil(remaining / 60));

    progressSlider.value = String(Math.floor(ep.position));
    updateSliderFill(progressSlider);

    elapsedTimeEl.textContent = formatTime(ep.position);
    remainingTimeEl.textContent = `-${formatTime(remaining)}`;
    currentSubtitleEl.textContent = `${ep.meta} • ${minsLeft} min left`;
  }

  function renderPlaybackState() {
    playPauseBtn.classList.toggle("is-playing", state.isPlaying);
    playPauseBtn.setAttribute("aria-pressed", String(state.isPlaying));
    playPauseBtn.setAttribute(
      "aria-label",
      state.isPlaying ? "Pause episode" : "Play episode"
    );
    artworkCard.classList.toggle("is-playing", state.isPlaying);
    playingBadgeText.textContent = state.isPlaying ? "Playing" : "Paused";
  }

  function renderSettingsSummary() {
    const speedText = formatSpeed(state.speed);
    triggerSpeedVal.textContent = speedText;
    sheetSpeedReadout.textContent = speedText;
    speedSlider.value = String(state.speed);
    updateSliderFill(speedSlider);

    speedPresetChips.forEach((chip) => {
      const chipSpeed = Number(chip.dataset.speed);
      chip.classList.toggle("is-selected", Math.abs(chipSpeed - state.speed) < 0.01);
    });

    trimSilenceToggle.checked = state.trimSilence;
    triggerTrimVal.textContent = state.trimSilence ? "Trim On" : "Trim Off";

    if (state.sleepMode === "off") {
      triggerSleepVal.textContent = "Off";
      sheetSleepReadout.textContent = "Off";
      sleepStatusDesc.textContent = "Automatically pause playback";
    } else if (state.sleepMode === "episode") {
      const rem = Math.max(0, state.currentEpisode.duration - state.currentEpisode.position);
      const formatted = formatTime(rem);
      triggerSleepVal.textContent = formatted;
      sheetSleepReadout.textContent = "Episode end";
      sleepStatusDesc.textContent = `Pauses in ${formatted} when episode ends`;
    } else {
      const formatted = formatTime(state.sleepSecondsRemaining);
      triggerSleepVal.textContent = formatted;
      sheetSleepReadout.textContent = formatted;
      sleepStatusDesc.textContent = `Pausing playback in ${formatted}`;
    }

    sleepPresetChips.forEach((chip) => {
      chip.classList.toggle("is-selected", chip.dataset.sleep === state.sleepMode);
    });
  }

  function renderQueue() {
    queueCountEl.textContent = `${state.queue.length} ${
      state.queue.length === 1 ? "episode" : "episodes"
    }`;

    queueListEl.innerHTML = "";
    state.queue.forEach((ep, index) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "queue-item";
      btn.setAttribute("aria-label", `Play ${ep.title} from ${ep.show}`);
      btn.innerHTML = `
        <div class="queue-thumb" aria-hidden="true">${buildArtworkSvg(ep)}</div>
        <div class="queue-info">
          <p class="queue-ep-title">${ep.title}</p>
          <p class="queue-ep-meta">${ep.show} • ${Math.round(ep.duration / 60)} min</p>
        </div>
        <span class="queue-play-icon" aria-hidden="true">
          <svg class="icon" viewBox="0 0 24 24">
            <path d="M8 5.14v14l11-7-11-7Z" />
          </svg>
        </span>
      `;
      btn.addEventListener("click", () => selectQueuedEpisode(index));
      li.appendChild(btn);
      queueListEl.appendChild(li);
    });
  }

  function selectQueuedEpisode(index) {
    const chosen = state.queue.splice(index, 1)[0];
    if (!chosen) return;
    state.queue.push({ ...state.currentEpisode });
    state.currentEpisode = { ...chosen };
    state.isPlaying = true;
    renderEpisode();
    renderPlaybackState();
    renderQueue();
    renderSettingsSummary();
  }

  function openSettingsSheet() {
    state.sheetOpen = true;
    settingsSheet.classList.add("is-open");
    sheetScrim.classList.add("is-open");
    settingsSheet.setAttribute("aria-hidden", "false");
    sheetScrim.setAttribute("aria-hidden", "false");
    settingsTriggerBtn.setAttribute("aria-expanded", "true");
    closeSheetBtn.focus();
  }

  function closeSettingsSheet() {
    state.sheetOpen = false;
    settingsSheet.classList.remove("is-open");
    sheetScrim.classList.remove("is-open");
    settingsSheet.setAttribute("aria-hidden", "true");
    sheetScrim.setAttribute("aria-hidden", "true");
    settingsTriggerBtn.setAttribute("aria-expanded", "false");
    settingsTriggerBtn.focus();
  }

  function setSleepMode(mode) {
    state.sleepMode = mode;
    if (mode === "off" || mode === "episode") {
      state.sleepSecondsRemaining = 0;
    } else {
      state.sleepSecondsRemaining = Number(mode) * 60;
    }
    renderSettingsSummary();
  }

  // Event Listeners
  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    renderTheme();
  });

  playPauseBtn.addEventListener("click", () => {
    state.isPlaying = !state.isPlaying;
    renderPlaybackState();
  });

  replayBtn.addEventListener("click", () => {
    state.currentEpisode.position = Math.max(0, state.currentEpisode.position - 15);
    renderProgress();
    renderSettingsSummary();
  });

  forwardBtn.addEventListener("click", () => {
    state.currentEpisode.position = Math.min(
      state.currentEpisode.duration,
      state.currentEpisode.position + 30
    );
    renderProgress();
    renderSettingsSummary();
  });

  progressSlider.addEventListener("input", (e) => {
    state.currentEpisode.position = Number(e.target.value);
    renderProgress();
    renderSettingsSummary();
  });

  settingsTriggerBtn.addEventListener("click", openSettingsSheet);
  closeSheetBtn.addEventListener("click", closeSettingsSheet);
  sheetScrim.addEventListener("click", closeSettingsSheet);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.sheetOpen) {
      closeSettingsSheet();
    }
  });

  speedSlider.addEventListener("input", (e) => {
    state.speed = Number(e.target.value);
    renderSettingsSummary();
  });

  speedPresetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.speed = Number(chip.dataset.speed);
      renderSettingsSummary();
    });
  });

  trimSilenceToggle.addEventListener("change", (e) => {
    state.trimSilence = e.target.checked;
    renderSettingsSummary();
  });

  sleepPresetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      setSleepMode(chip.dataset.sleep);
    });
  });

  // Playback & Sleep Timer Tick (1s)
  window.setInterval(() => {
    let changed = false;

    if (state.isPlaying) {
      const trimBoost = state.trimSilence ? 1.05 : 1;
      state.currentEpisode.position += state.speed * trimBoost;

      if (state.currentEpisode.position >= state.currentEpisode.duration) {
        if (state.sleepMode === "episode") {
          state.currentEpisode.position = state.currentEpisode.duration;
          state.isPlaying = false;
          state.sleepMode = "off";
          renderPlaybackState();
        } else if (state.queue.length > 0) {
          selectQueuedEpisode(0);
          return;
        } else {
          state.currentEpisode.position = state.currentEpisode.duration;
          state.isPlaying = false;
          renderPlaybackState();
        }
      }
      renderProgress();
      changed = true;
    }

    if (state.sleepMode !== "off" && state.sleepMode !== "episode" && state.isPlaying) {
      state.sleepSecondsRemaining = Math.max(0, state.sleepSecondsRemaining - 1);
      if (state.sleepSecondsRemaining === 0) {
        state.isPlaying = false;
        state.sleepMode = "off";
        renderPlaybackState();
      }
      changed = true;
    }

    if (changed) {
      renderSettingsSummary();
    }
  }, 1000);

  // Initial Render
  renderTheme();
  renderEpisode();
  renderPlaybackState();
  renderQueue();
  renderSettingsSummary();
})();
