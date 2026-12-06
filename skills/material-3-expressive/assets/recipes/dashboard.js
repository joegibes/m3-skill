const channels = [
  { id: "mic", name: "Microphone", icon: "mic", gain: -8, enabled: true },
  { id: "music", name: "Music", icon: "music_note", gain: -22, enabled: true },
  { id: "line", name: "Line input", icon: "cable", gain: -16, enabled: false },
  { id: "playback", name: "Playback", icon: "headphones", gain: -12, enabled: false },
];
// Omitted channels mute and retain their gain for the next edit.
const presets = {
  Interview: { mic: -8, music: -22 },
  Rehearsal: { mic: -12, music: -10, line: -8, playback: -16 },
  Silence: {},
};
const sheet = document.querySelector("#channel-sheet");
const gain = document.querySelector("#gain");
const enabled = document.querySelector("#enabled");
const meter = document.querySelector("#gain-meter");
let editing = channels[0];
const db = value => String(value).replace("-", "−");

const rows = channels.map(channel => {
  const row = document.querySelector("#channel-row").content.firstElementChild.cloneNode(true);
  row.querySelector(".m3e-card-title").textContent = channel.name;
  const glyph = document.createElement("span");
  glyph.className = "m3e-symbol";
  glyph.dataset.icon = channel.icon;
  row.querySelector(".channel-icon").replaceChildren(glyph);
  row.addEventListener("click", () => {
    editing = channel;
    render();
    sheet.showModal();
  });
  document.querySelector("#channels").append(row);
  return row;
});

function render() {
  const live = channels.filter(channel => channel.enabled);
  const highest = live.length ? Math.max(...live.map(channel => channel.gain)) : null;
  document.querySelector("#peak").textContent = highest === null ? "Muted" : db(highest);
  document.querySelector("#unit").hidden = highest === null;
  meter.value = highest ?? meter.min;
  meter.hidden = highest === null;
  document.querySelector("#peak-source").textContent = highest === null ? ""
    : live.filter(channel => channel.gain === highest).map(channel => channel.name).join(" + ")
      + (highest === 0 ? " · Unity gain" : "");
  channels.forEach((channel, i) => {
    rows[i].dataset.enabled = String(channel.enabled);
    rows[i].querySelector(".m3e-card-supporting").textContent = channel.enabled ? db(channel.gain) + " dB" : "Muted";
  });
  document.querySelector("#channel-name").textContent = editing.name;
  enabled.checked = editing.enabled;
  gain.disabled = !editing.enabled;
  gain.value = editing.gain;
  gain.closest(".m3e-slider").style.setProperty("--m3e-position", (editing.gain - Number(gain.min)) / (Number(gain.max) - Number(gain.min)) * 100 + "%");
  document.querySelector("#gain-value").value = db(editing.gain) + " dB";
}

for (const [name, levels] of Object.entries(presets)) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "m3e-button";
  button.textContent = name;
  button.addEventListener("click", () => {
    channels.forEach(channel => {
      channel.enabled = Object.hasOwn(levels, channel.id);
      if (channel.enabled) channel.gain = levels[channel.id];
    });
    render();
  });
  document.querySelector("#presets").append(button);
}

enabled.addEventListener("change", () => { editing.enabled = enabled.checked; render(); });
gain.addEventListener("input", () => { editing.gain = gain.valueAsNumber; render(); });
sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());

function onScrim(event) {
  const bounds = sheet.getBoundingClientRect();
  return event.target === sheet && (event.clientX < bounds.left || event.clientX >= bounds.right ||
    event.clientY < bounds.top || event.clientY >= bounds.bottom);
}
let pressedScrim = false;
sheet.addEventListener("pointerdown", event => { pressedScrim = onScrim(event); });
sheet.addEventListener("click", event => {
  if (pressedScrim && onScrim(event)) sheet.close();
  pressedScrim = false;
});
sheet.addEventListener("pointercancel", () => { pressedScrim = false; });
sheet.addEventListener("close", () => { pressedScrim = false; });
render();
