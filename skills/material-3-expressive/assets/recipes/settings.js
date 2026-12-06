const tile = document.querySelector("#tile");
const sheet = document.querySelector("#settings");
const enabled = document.querySelector("#enabled");
const level = document.querySelector("#level");
const valueLabel = document.querySelector("#level-value");
const statusLabel = document.querySelector("#status");
const preview = { enabled: false, level: level.valueAsNumber };

function render() {
  enabled.checked = preview.enabled;
  level.value = preview.level;
  level.disabled = !preview.enabled;
  const fraction = (level.valueAsNumber - Number(level.min)) / (Number(level.max) - Number(level.min));
  level.closest(".m3e-slider").style.setProperty("--m3e-position", fraction * 100 + "%");
  valueLabel.value = preview.level + "%";
  tile.dataset.active = String(preview.enabled);
  statusLabel.textContent = preview.enabled ? "On · " + valueLabel.value : "Off";
}

tile.addEventListener("click", () => sheet.showModal());
sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());
enabled.addEventListener("change", () => {
  preview.enabled = enabled.checked;
  render();
});
level.addEventListener("input", () => {
  preview.level = level.valueAsNumber;
  render();
});
render();
