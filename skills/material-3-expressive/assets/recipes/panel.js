const slider = document.querySelector("#level");
const reading = document.querySelector("#reading");
const levels = { Stereo: 60, Left: 60, Right: 60 };
const group = document.querySelector(".m3e-connected-group");
function channel() { return group.querySelector(":checked").value; }
function renderLevel() {
  slider.value = levels[channel()];
  reading.value = slider.value + "%";
  slider.parentElement.style.setProperty("--m3e-position", reading.value);
}
slider.addEventListener("input", () => {
  levels[channel()] = slider.valueAsNumber;
  renderLevel();
});
group.addEventListener("change", renderLevel);
renderLevel();
