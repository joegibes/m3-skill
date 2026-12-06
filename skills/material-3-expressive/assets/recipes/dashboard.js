const channels = [
  { id: "mic", name: "Microphone", icon: "mic", gain: -8, enabled: true },
  { id: "music", name: "Music", icon: "music_note", gain: -22, enabled: true },
  { id: "line", name: "Line input", icon: "cable", gain: -16, enabled: false },
  { id: "playback", name: "Playback", icon: "headphones", gain: -12, enabled: false },
];
// Each entry names the affected channels. A null gain mutes that channel.
const presets = {
  "Mute mic": { mic: null },
  Rehearsal: { mic: -12, music: -10, line: -8, playback: -16 },
  Silence: Object.fromEntries(channels.map(channel => [channel.id, null])),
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
    for (const channel of channels) {
      if (!Object.hasOwn(levels, channel.id)) continue;
      const level = levels[channel.id];
      channel.enabled = level !== null;
      if (channel.enabled) channel.gain = level;
    }
    render();
  });
  document.querySelector("#presets").append(button);
}

enabled.addEventListener("change", () => { editing.enabled = enabled.checked; render(); });
gain.addEventListener("input", () => { editing.gain = gain.valueAsNumber; render(); });
sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());

render();
