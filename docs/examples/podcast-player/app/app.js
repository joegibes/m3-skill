const episodes = [
  {
    id: "ep-1",
    title: "Designing Tactile Soundscapes",
    show: "Material Notes",
    duration: 2555,
    elapsed: 860,
    icon: "graphic_eq",
    art: "rings",
  },
  {
    id: "ep-2",
    title: "Why Cities Hum at 3 AM",
    show: "Field Recordings",
    duration: 1940,
    elapsed: 310,
    icon: "headphones",
    art: "waves",
  },
  {
    id: "ep-3",
    title: "Analog Tape in Digital Studios",
    show: "Signal Path",
    duration: 2890,
    elapsed: 0,
    icon: "album",
    art: "grid",
  },
  {
    id: "ep-4",
    title: "Small Teams, Calm Software",
    show: "Craft & Cadence",
    duration: 2210,
    elapsed: 0,
    icon: "podcasts",
    art: "orbit",
  },
];

const sleepOptions = [
  { id: "off", label: "Off", seconds: 0 },
  { id: "15m", label: "15 min", seconds: 15 * 60 },
  { id: "30m", label: "30 min", seconds: 30 * 60 },
  { id: "end", label: "End of ep", seconds: null },
];

const state = {
  currentId: "ep-1",
  playing: false,
  speed: 1.2,
  trimSilence: true,
  sleepId: "off",
  sleepRemaining: 0,
};

const episodeArt = document.querySelector("#episode-art");
const episodeTitle = document.querySelector("#episode-title");
const episodeShow = document.querySelector("#episode-show");
const scrubber = document.querySelector("#scrubber");
const elapsedTime = document.querySelector("#elapsed-time");
const remainingTime = document.querySelector("#remaining-time");
const playBtn = document.querySelector("#play-btn");
const playLabel = document.querySelector("#play-label");
const rewindBtn = document.querySelector("#rewind-btn");
const forwardBtn = document.querySelector("#forward-btn");
const settingsBtn = document.querySelector("#playback-settings-btn");
const playbackSummary = document.querySelector("#playback-summary");
const queueList = document.querySelector("#queue-list");
const sheet = document.querySelector("#playback-sheet");
const speedSlider = document.querySelector("#speed-slider");
const speedValue = document.querySelector("#speed-value");
const trimSilenceSwitch = document.querySelector("#trim-silence");
const sleepValue = document.querySelector("#sleep-value");
const sleepPresets = document.querySelector("#sleep-presets");

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function artworkSvg(kind) {
  const shapes = {
    rings: `
      <svg viewBox="0 0 80 80" fill="none">
        <rect width="80" height="80" fill="var(--md-sys-color-primary-container)"/>
        <circle cx="40" cy="40" r="28" fill="var(--md-sys-color-tertiary-container)"/>
        <circle cx="40" cy="40" r="16" fill="var(--md-sys-color-primary)"/>
        <circle cx="40" cy="40" r="6" fill="var(--md-sys-color-on-primary)"/>
      </svg>`,
    waves: `
      <svg viewBox="0 0 80 80" fill="none">
        <rect width="80" height="80" fill="var(--md-sys-color-secondary-container)"/>
        <path d="M0 48 Q20 28 40 48 T80 48 L80 80 L0 80 Z" fill="var(--md-sys-color-primary)"/>
        <circle cx="56" cy="24" r="10" fill="var(--md-sys-color-tertiary)"/>
      </svg>`,
    grid: `
      <svg viewBox="0 0 80 80" fill="none">
        <rect width="80" height="80" fill="var(--md-sys-color-tertiary-container)"/>
        <rect x="14" y="14" width="22" height="22" rx="6" fill="var(--md-sys-color-tertiary)"/>
        <rect x="44" y="14" width="22" height="22" rx="11" fill="var(--md-sys-color-primary)"/>
        <rect x="14" y="44" width="52" height="22" rx="11" fill="var(--md-sys-color-on-tertiary-container)"/>
      </svg>`,
    orbit: `
      <svg viewBox="0 0 80 80" fill="none">
        <rect width="80" height="80" fill="var(--md-sys-color-primary-container)"/>
        <ellipse cx="40" cy="40" rx="28" ry="14" transform="rotate(-28 40 40)" fill="var(--md-sys-color-secondary)"/>
        <circle cx="40" cy="40" r="11" fill="var(--md-sys-color-primary)"/>
      </svg>`,
  };
  return shapes[kind] || shapes.rings;
}

function currentEpisode() {
  return episodes.find(ep => ep.id === state.currentId) || episodes[0];
}

function syncSliderPosition(input) {
  const slider = input.closest(".m3e-slider");
  if (!slider) return;
  const min = input.min === "" ? 0 : Number(input.min);
  const max = input.max === "" ? 100 : Number(input.max);
  const pos = max > min ? ((input.valueAsNumber - min) / (max - min)) * 100 : 0;
  slider.style.setProperty("--m3e-position", Math.max(0, Math.min(100, pos)) + "%");
}

function formatSleepLabel() {
  if (state.sleepId === "off") return "Off";
  if (state.sleepId === "end") return `End (${formatTime(Math.max(0, currentEpisode().duration - currentEpisode().elapsed))})`;
  return formatTime(state.sleepRemaining);
}

const queueRows = episodes.map(ep => {
  const row = document.querySelector("#queue-row-template").content.firstElementChild.cloneNode(true);
  row.querySelector(".m3e-card-title").textContent = ep.title;
  const glyph = document.createElement("span");
  glyph.className = "m3e-glyph";
  glyph.textContent = ep.icon;
  row.querySelector(".queue-badge").replaceChildren(glyph);
  row.addEventListener("click", () => {
    state.currentId = ep.id;
    state.playing = true;
    render();
  });
  queueList.append(row);
  return { ep, row };
});

const sleepButtons = sleepOptions.map(option => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "m3e-button";
  button.textContent = option.label;
  button.addEventListener("click", () => {
    state.sleepId = option.id;
    state.sleepRemaining = option.seconds ?? Math.max(0, currentEpisode().duration - currentEpisode().elapsed);
    render();
  });
  sleepPresets.append(button);
  return { option, button };
});

function render() {
  const ep = currentEpisode();
  episodeArt.innerHTML = artworkSvg(ep.art);
  episodeTitle.textContent = ep.title;
  episodeShow.textContent = ep.show;

  scrubber.max = String(ep.duration);
  scrubber.value = String(ep.elapsed);
  syncSliderPosition(scrubber);
  elapsedTime.textContent = formatTime(ep.elapsed);
  remainingTime.textContent = "−" + formatTime(ep.duration - ep.elapsed);

  playBtn.setAttribute("aria-pressed", String(state.playing));
  playBtn.querySelector(".m3e-symbol").dataset.icon = state.playing ? "pause" : "play_arrow";
  playLabel.textContent = state.playing ? "Pause" : "Play";

  const trimText = state.trimSilence ? "Trim on" : "Trim off";
  const sleepShort = state.sleepId === "off"
    ? "Sleep off"
    : state.sleepId === "end"
      ? "Sleep at end"
      : `Sleep ${Math.ceil(state.sleepRemaining / 60)}m`;
  playbackSummary.textContent = `${state.speed.toFixed(1)}× · ${trimText} · ${sleepShort}`;

  queueRows.forEach(({ ep: item, row }) => {
    const active = item.id === ep.id;
    row.dataset.active = String(active);
    const rem = Math.max(0, item.duration - item.elapsed);
    row.querySelector(".m3e-card-supporting").textContent = active ? `${item.show} · Playing` : item.show;
    row.querySelector(".queue-duration").textContent = active && state.playing ? "Live" : `${Math.ceil(rem / 60)}m left`;
  });

  speedSlider.value = String(state.speed);
  syncSliderPosition(speedSlider);
  speedValue.value = `${state.speed.toFixed(1)}×`;
  trimSilenceSwitch.checked = state.trimSilence;
  sleepValue.value = formatSleepLabel();

  sleepButtons.forEach(({ option, button }) => {
    button.setAttribute("aria-pressed", String(option.id === state.sleepId));
  });
}

playBtn.addEventListener("click", () => {
  state.playing = !state.playing;
  render();
});

rewindBtn.addEventListener("click", () => {
  const ep = currentEpisode();
  ep.elapsed = Math.max(0, ep.elapsed - 15);
  render();
});

forwardBtn.addEventListener("click", () => {
  const ep = currentEpisode();
  ep.elapsed = Math.min(ep.duration, ep.elapsed + 30);
  render();
});

scrubber.addEventListener("input", () => {
  currentEpisode().elapsed = scrubber.valueAsNumber;
  render();
});

settingsBtn.addEventListener("click", () => {
  render();
  sheet.showModal();
});

speedSlider.addEventListener("input", () => {
  state.speed = Number(speedSlider.valueAsNumber.toFixed(1));
  render();
});

trimSilenceSwitch.addEventListener("change", () => {
  state.trimSilence = trimSilenceSwitch.checked;
  render();
});

setInterval(() => {
  if (!state.playing) return;
  const ep = currentEpisode();
  const step = state.speed * (state.trimSilence ? 1.05 : 1);
  ep.elapsed = Math.min(ep.duration, ep.elapsed + step);
  if (state.sleepId === "15m" || state.sleepId === "30m") {
    state.sleepRemaining = Math.max(0, state.sleepRemaining - 1);
    if (state.sleepRemaining === 0) {
      state.playing = false;
      state.sleepId = "off";
    }
  }
  if (ep.elapsed >= ep.duration) {
    state.playing = false;
    if (state.sleepId === "end") state.sleepId = "off";
  }
  render();
}, 1000);

render();
