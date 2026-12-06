const tile = document.querySelector("#tile");
const sheet = document.querySelector("#settings");
const enabled = document.querySelector("#enabled");
const level = document.querySelector("#level");
const valueLabel = document.querySelector("#level-value");
const statusLabel = document.querySelector("#status");
const presets = document.querySelectorAll("button[data-level]");
const currentIntensity = document.querySelector("#current-intensity");
const defaults = { enabled: false, level: level.valueAsNumber };
const preview = { ...defaults };
const reset = document.querySelector("#reset-preview");

function render() {
  enabled.checked = preview.enabled;
  level.value = preview.level;
  level.disabled = !preview.enabled;
  const fraction = (level.valueAsNumber - Number(level.min)) / (Number(level.max) - Number(level.min));
  level.closest(".m3e-slider").style.setProperty("--m3e-position", fraction * 100 + "%");
  valueLabel.value = preview.level + "%";
  currentIntensity.textContent = valueLabel.value;
  reset.disabled = preview.enabled === defaults.enabled && preview.level === defaults.level;
  tile.dataset.active = String(preview.enabled);
  if (!preview.enabled) statusLabel.textContent = "Off";
  else if (preview.level === 0) statusLabel.textContent = "No output";
  else statusLabel.textContent = "On · " + valueLabel.value;
}

for (const preset of presets) {
  preset.addEventListener("click", () => {
    preview.level = Number(preset.dataset.level);
    render();
  });
}

reset.addEventListener("click", () => {
  Object.assign(preview, defaults);
  render();
});

tile.addEventListener("click", () => sheet.showModal());
sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());

function onScrim(event) {
  const { left, right, top, bottom } = sheet.getBoundingClientRect();
  return event.target === sheet && (event.clientX < left || event.clientX >= right ||
    event.clientY < top || event.clientY >= bottom);
}

let pressedScrim = false;
sheet.addEventListener("pointerdown", event => { pressedScrim = onScrim(event); });
sheet.addEventListener("click", event => {
  if (pressedScrim && onScrim(event)) sheet.close();
  pressedScrim = false;
});
sheet.addEventListener("pointercancel", () => { pressedScrim = false; });
sheet.addEventListener("close", () => { pressedScrim = false; });
enabled.addEventListener("change", () => {
  preview.enabled = enabled.checked;
  render();
});
level.addEventListener("input", () => {
  preview.level = level.valueAsNumber;
  render();
});
render();
