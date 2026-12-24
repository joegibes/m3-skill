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
const $ = selector => document.querySelector(selector);
const sheet = $("#channel-sheet"), gain = $("#gain"), enabled = $("#enabled");
let editing = channels[0];
const db = value => String(value).replace("-", "\u2212");

const rows = channels.map(channel => {
  const item = $("#channel-row").content.firstElementChild.cloneNode(true);
  item.querySelector(".channel-icon").textContent = channel.icon;
  item.querySelector(".list-item-content").textContent = channel.name;
  item.firstElementChild.addEventListener("click", () => {
    editing = channel;
    render();
    sheet.showModal();
  });
  $("#channels").append(item);
  return item;
});

function render() {
  const live = channels.filter(channel => channel.enabled);
  const highest = live.length ? Math.max(...live.map(channel => channel.gain)) : null;
  $("#peak").textContent = highest === null ? "Muted" : db(highest);
  $("#unit").hidden = highest === null;
  $("#peak-source").textContent = live.filter(channel => channel.gain === highest).map(channel => channel.name).join(" + ");
  channels.forEach((channel, i) => {
    rows[i].dataset.enabled = channel.enabled;
    rows[i].querySelector(".list-item-trailing-text").textContent = channel.enabled ? db(channel.gain) + " dB" : "Muted";
  });
  $("#channel-name").textContent = editing.name;
  enabled.checked = editing.enabled;
  gain.disabled = !editing.enabled;
  gain.value = editing.gain; // The kit repaints the track when the value is set from code.
  gain.setAttribute("aria-valuetext", db(editing.gain) + " dB");
  $("#gain-value").value = db(editing.gain) + " dB";
}

for (const [name, levels] of Object.entries(presets)) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-tonal btn-sm";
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
  $("#presets").append(button);
}
enabled.addEventListener("change", () => { editing.enabled = enabled.checked; render(); });
gain.addEventListener("input", () => { editing.gain = gain.valueAsNumber; render(); });
render();
