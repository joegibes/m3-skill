const $ = selector => document.querySelector(selector);
const enabled = $("#enabled"), level = $("#level"), reset = $("#reset");
const defaults = { enabled: false, level: level.valueAsNumber };
const preview = { ...defaults };

function render() {
  const reading = preview.level + "%";
  enabled.checked = preview.enabled;
  level.disabled = !preview.enabled;
  level.value = preview.level; // The kit repaints the track when the value is set from code.
  $("#level-value").value = reading;
  $("#current-intensity").textContent = reading;
  $("#status").textContent = !preview.enabled ? "Off" : preview.level === 0 ? "No output" : "On, " + reading;
  reset.disabled = preview.enabled === defaults.enabled && preview.level === defaults.level;
}
for (const button of document.querySelectorAll("[data-level]")) {
  button.addEventListener("click", () => { preview.level = Number(button.dataset.level); render(); });
}
reset.addEventListener("click", () => {
  const before = { ...preview };
  Object.assign(preview, defaults);
  render();
  M3E.snackbar("Defaults restored", { action: "Undo", onAction: () => { Object.assign(preview, before); render(); } });
});
$("#open").addEventListener("click", () => $("#settings").showModal());
enabled.addEventListener("change", () => { preview.enabled = enabled.checked; render(); });
level.addEventListener("input", () => { preview.level = level.valueAsNumber; render(); });
render();
