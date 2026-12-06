const eqPresets = {
  balanced: { label: "Balanced", bass: 0, treble: 0 },
  bass: { label: "Bass boost", bass: 4, treble: 1 },
  vocal: { label: "Vocal", bass: -1, treble: 3 },
  custom: { label: "Custom", bass: null, treble: null },
};

const state = {
  ancMode: "anc",
  transparency: 70,
  eqPreset: "balanced",
  bass: 0,
  treble: 0,
  spatial: true,
  earDetect: true,
};

const sheet = document.querySelector("#sound-sheet");
const soundCard = document.querySelector("#sound-card");
const soundSummary = document.querySelector("#sound-summary");
const ancState = document.querySelector("#anc-state");

const mainSpatial = document.querySelector("#main-spatial");
const sheetSpatial = document.querySelector("#sheet-spatial");
const earDetect = document.querySelector("#ear-detect");
const spatialIcon = document.querySelector("#spatial-icon");
const earDetectIcon = document.querySelector("#ear-detect-icon");

const bassSlider = document.querySelector("#bass-slider");
const trebleSlider = document.querySelector("#treble-slider");
const transparencySlider = document.querySelector("#transparency-slider");

const bassValue = document.querySelector("#bass-value");
const trebleValue = document.querySelector("#treble-value");
const transparencyValue = document.querySelector("#transparency-value");

const formatDb = (val) => {
  if (val > 0) return `+${val} dB`;
  if (val < 0) return `−${Math.abs(val)} dB`;
  return "0 dB";
};

function syncSliderPosition(input) {
  const slider = input.closest(".m3e-slider");
  if (!slider) return;
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = max > min ? ((input.valueAsNumber - min) / (max - min)) * 100 : 0;
  slider.style.setProperty("--m3e-position", `${Math.max(0, Math.min(100, pct))}%`);
}

function render() {
  const ancLabels = {
    off: "Off",
    transparency: `Transparency · ${state.transparency}%`,
    anc: "Noise canceling",
  };
  ancState.textContent = ancLabels[state.ancMode];

  const ancRadio = document.querySelector(`input[name="anc-mode"][value="${state.ancMode}"]`);
  if (ancRadio) ancRadio.checked = true;

  const eqRadio = document.querySelector(`input[name="eq-preset"][value="${state.eqPreset}"]`);
  if (eqRadio) eqRadio.checked = true;

  const presetLabel = eqPresets[state.eqPreset].label;
  soundSummary.textContent = `${presetLabel} · Spatial ${state.spatial ? "on" : "off"}`;

  mainSpatial.checked = state.spatial;
  sheetSpatial.checked = state.spatial;
  earDetect.checked = state.earDetect;

  spatialIcon.dataset.role = state.spatial ? "active" : "idle";
  earDetectIcon.dataset.role = state.earDetect ? "active" : "idle";

  bassSlider.value = state.bass;
  trebleSlider.value = state.treble;
  transparencySlider.value = state.transparency;

  syncSliderPosition(bassSlider);
  syncSliderPosition(trebleSlider);
  syncSliderPosition(transparencySlider);

  bassValue.value = formatDb(state.bass);
  trebleValue.value = formatDb(state.treble);
  transparencyValue.value = `${state.transparency}%`;
}

soundCard.addEventListener("click", () => {
  render();
  sheet.showModal();
});

document.querySelector("#anc-modes").addEventListener("change", (event) => {
  if (event.target.name === "anc-mode") {
    state.ancMode = event.target.value;
    render();
  }
});

document.querySelector("#eq-presets").addEventListener("change", (event) => {
  if (event.target.name !== "eq-preset") return;
  const presetKey = event.target.value;
  state.eqPreset = presetKey;
  const preset = eqPresets[presetKey];
  if (preset.bass !== null) state.bass = preset.bass;
  if (preset.treble !== null) state.treble = preset.treble;
  render();
});

function matchPreset() {
  for (const [key, preset] of Object.entries(eqPresets)) {
    if (preset.bass === state.bass && preset.treble === state.treble) {
      return key;
    }
  }
  return "custom";
}

bassSlider.addEventListener("input", () => {
  state.bass = bassSlider.valueAsNumber;
  state.eqPreset = matchPreset();
  render();
});

trebleSlider.addEventListener("input", () => {
  state.treble = trebleSlider.valueAsNumber;
  state.eqPreset = matchPreset();
  render();
});

transparencySlider.addEventListener("input", () => {
  state.transparency = transparencySlider.valueAsNumber;
  render();
});

mainSpatial.addEventListener("change", () => {
  state.spatial = mainSpatial.checked;
  render();
});

sheetSpatial.addEventListener("change", () => {
  state.spatial = sheetSpatial.checked;
  render();
});

earDetect.addEventListener("change", () => {
  state.earDetect = earDetect.checked;
  render();
});

render();
