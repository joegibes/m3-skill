const brightnessInput = document.querySelector("#brightness");
const brightnessReading = document.querySelector("#brightness-reading");
const volumeInput = document.querySelector("#volume");
const volumeReading = document.querySelector("#volume-reading");
const volumeIcon = document.querySelector("#volume-icon");

const tileWifi = document.querySelector("#tile-wifi");
const tileBluetooth = document.querySelector("#tile-bluetooth");
const tileSound = document.querySelector("#tile-sound");
const tileBedtime = document.querySelector("#tile-bedtime");
const tileFlashlight = document.querySelector("#tile-flashlight");
const tileAirplane = document.querySelector("#tile-airplane");

const audioOutputLabel = document.querySelector("#audio-output-label");
const audioSheet = document.querySelector("#audio-sheet");
const openAudioSheetBtn = document.querySelector("#open-audio-sheet");
const eventSheet = document.querySelector("#event-sheet");
const viewEventBtn = document.querySelector("#view-event-btn");
const snoozeEventBtn = document.querySelector("#snooze-event-btn");

const playPauseBtn = document.querySelector("#play-pause");
const playPauseIcon = document.querySelector("#play-pause-icon");
const playPauseLabel = document.querySelector("#play-pause-label");
const prevTrackBtn = document.querySelector("#prev-track");
const nextTrackBtn = document.querySelector("#next-track");
const trackTitle = document.querySelector("#track-title");
const trackArtist = document.querySelector("#track-artist");

const notifStack = document.querySelector("#notif-stack");
const notifCount = document.querySelector("#notif-count");
const clearNotifsBtn = document.querySelector("#clear-notifications");
const restoreNotifsBtn = document.querySelector("#restore-notifications");
const notifEmpty = document.querySelector("#notif-empty");

const replyBtn = document.querySelector("#reply-btn");
const readBtn = document.querySelector("#read-btn");
const composer = document.querySelector("#composer");
const sentReplies = document.querySelector("#sent-replies");
const notifMessage = document.querySelector("#notif-message");
const toggleUpdateBtn = document.querySelector("#toggle-update-btn");
const updateStatus = document.querySelector("#update-status");
const toggleTimerBtn = document.querySelector("#toggle-timer-btn");
const addMinuteBtn = document.querySelector("#add-minute-btn");
const timerReading = document.querySelector("#timer-reading");
const timerState = document.querySelector("#timer-state");

const tracks = [
  { title: "Midnight City", artist: "M83" },
  { title: "Genesis", artist: "Grimes" },
  { title: "Holocene", artist: "Bon Iver" }
];
let trackIndex = 0;
let isPlaying = true;
let selectedAudioDevice = "Pixel Buds";
let radioRestore = { wifi: true, bluetooth: true };
let updatePaused = false;
let timerSeconds = 4 * 60 + 12;
let timerRunning = true;

function setTileState(tile, pressed, stateText) {
  tile.ariaPressed = String(pressed);
  tile.querySelector(".m3e-tile-state").textContent = stateText;
}

function renderBrightness() {
  brightnessReading.value = `${brightnessInput.value}%`;
}

function renderSound() {
  const level = volumeInput.valueAsNumber;
  const soundOn = tileSound.ariaPressed === "true";
  const state = !soundOn ? "Off" : level === 0 ? "Muted" : "On";
  tileSound.querySelector(".m3e-tile-state").textContent = state;
  volumeReading.value = `${level}%`;
  volumeIcon.dataset.icon = !soundOn || level === 0 ? "volume_off" : "volume_up";
}

function renderMedia() {
  const current = tracks[trackIndex];
  trackTitle.textContent = current.title;
  trackArtist.textContent = current.artist;
  playPauseBtn.ariaPressed = String(isPlaying);
  playPauseBtn.ariaLabel = isPlaying ? "Pause playback" : "Play";
  playPauseIcon.dataset.icon = isPlaying ? "pause" : "play_arrow";
  playPauseLabel.textContent = isPlaying ? "Pause" : "Play";
}

function renderNotificationsMeta() {
  const cards = [...notifStack.querySelectorAll(".notif-card")];
  const visible = cards.filter(card => !card.hidden);
  const unread = visible.filter(card => card.dataset.unread === "true").length;
  notifCount.textContent = String(unread);
  notifCount.hidden = unread === 0;
  clearNotifsBtn.hidden = visible.length === 0;
  notifEmpty.hidden = visible.length > 0;
}

brightnessInput.addEventListener("input", renderBrightness);
volumeInput.addEventListener("input", renderSound);

tileWifi.addEventListener("click", () => {
  const next = tileWifi.ariaPressed !== "true";
  setTileState(tileWifi, next, next ? "Home 5G" : "Off");
});

tileBluetooth.addEventListener("click", () => {
  const next = tileBluetooth.ariaPressed !== "true";
  setTileState(tileBluetooth, next, next ? selectedAudioDevice : "Off");
});

tileSound.addEventListener("click", () => {
  tileSound.ariaPressed = String(tileSound.ariaPressed !== "true");
  renderSound();
});

tileBedtime.addEventListener("click", () => {
  const next = tileBedtime.ariaPressed !== "true";
  setTileState(tileBedtime, next, next ? "On" : "Off");
});

tileFlashlight.addEventListener("click", () => {
  const next = tileFlashlight.ariaPressed !== "true";
  setTileState(tileFlashlight, next, next ? "On" : "Off");
});

tileAirplane.addEventListener("click", () => {
  const next = tileAirplane.ariaPressed !== "true";
  setTileState(tileAirplane, next, next ? "On" : "Off");
  if (next) {
    radioRestore = {
      wifi: tileWifi.ariaPressed === "true",
      bluetooth: tileBluetooth.ariaPressed === "true"
    };
    setTileState(tileWifi, false, "Off");
    setTileState(tileBluetooth, false, "Off");
  } else {
    setTileState(tileWifi, radioRestore.wifi, radioRestore.wifi ? "Home 5G" : "Off");
    setTileState(tileBluetooth, radioRestore.bluetooth, radioRestore.bluetooth ? selectedAudioDevice : "Off");
  }
});

playPauseBtn.addEventListener("click", () => {
  isPlaying = !isPlaying;
  renderMedia();
});

prevTrackBtn.addEventListener("click", () => {
  trackIndex = (trackIndex - 1 + tracks.length) % tracks.length;
  isPlaying = true;
  renderMedia();
});

nextTrackBtn.addEventListener("click", () => {
  trackIndex = (trackIndex + 1) % tracks.length;
  isPlaying = true;
  renderMedia();
});

openAudioSheetBtn.addEventListener("click", () => {
  audioSheet.showModal();
});

viewEventBtn.addEventListener("click", () => {
  eventSheet.showModal();
});

document.querySelectorAll("[data-close-sheet]").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.closeSheet);
    if (target?.open) target.close();
  });
});

document.querySelectorAll('input[name="audio-device"]').forEach(radio => {
  radio.addEventListener("change", () => {
    if (!radio.checked) return;
    selectedAudioDevice = radio.value;
    audioOutputLabel.textContent = selectedAudioDevice;
    if (tileBluetooth.ariaPressed === "true") {
      setTileState(tileBluetooth, true, selectedAudioDevice);
    }
  });
});

snoozeEventBtn.addEventListener("click", () => {
  document.querySelector("#calendar-time").textContent = "1:40 PM";
  document.querySelector("#event-sheet-time").textContent = "1:40 PM – 2:25 PM (Snoozed 10 min)";
  document.querySelector("#notif-calendar").dataset.unread = "false";
  renderNotificationsMeta();
  eventSheet.close();
});

replyBtn.addEventListener("click", () => {
  composer.hidden = !composer.hidden;
  replyBtn.ariaExpanded = String(!composer.hidden);
  if (!composer.hidden) composer.elements.reply.focus();
});

readBtn.addEventListener("click", () => {
  notifMessage.dataset.unread = "false";
  readBtn.hidden = true;
  renderNotificationsMeta();
  replyBtn.focus();
});

composer.addEventListener("submit", event => {
  event.preventDefault();
  const message = composer.elements.reply.value.trim();
  if (!message) {
    composer.elements.reply.focus();
    return;
  }
  const item = document.createElement("div");
  item.className = "notif-reply-item";
  item.textContent = `You: ${message}`;
  sentReplies.append(item);
  notifMessage.dataset.unread = "false";
  readBtn.hidden = true;
  composer.reset();
  composer.hidden = true;
  replyBtn.ariaExpanded = "false";
  renderNotificationsMeta();
  replyBtn.focus();
});

function renderTimer() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");
  timerReading.textContent = timerRunning ? `${mins}:${secs} remaining` : `${mins}:${secs} paused`;
  timerState.textContent = timerRunning ? "Running" : "Paused";
  toggleTimerBtn.textContent = timerRunning ? "Pause" : "Resume";
}

toggleTimerBtn.addEventListener("click", () => {
  timerRunning = !timerRunning;
  renderTimer();
});

addMinuteBtn.addEventListener("click", () => {
  timerSeconds += 60;
  renderTimer();
});

toggleUpdateBtn.addEventListener("click", () => {
  updatePaused = !updatePaused;
  toggleUpdateBtn.textContent = updatePaused ? "Resume" : "Pause";
  updateStatus.textContent = updatePaused
    ? "OS 16.2 · Paused at 412 MB"
    : "OS 16.2 · 412 MB ready";
});

document.querySelectorAll("[data-dismiss]").forEach(btn => {
  btn.addEventListener("click", () => {
    const card = document.getElementById(btn.dataset.dismiss);
    if (card) card.hidden = true;
    renderNotificationsMeta();
  });
});

clearNotifsBtn.addEventListener("click", () => {
  notifStack.querySelectorAll(".notif-card").forEach(card => {
    card.hidden = true;
  });
  renderNotificationsMeta();
});

restoreNotifsBtn.addEventListener("click", () => {
  notifStack.querySelectorAll(".notif-card").forEach(card => {
    card.hidden = false;
  });
  notifMessage.dataset.unread = "true";
  document.querySelector("#notif-calendar").dataset.unread = "true";
  readBtn.hidden = false;
  renderNotificationsMeta();
});

renderBrightness();
renderSound();
renderMedia();
renderTimer();
renderNotificationsMeta();
