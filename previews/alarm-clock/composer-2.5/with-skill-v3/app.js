const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const state = {
  bedtime: {
    id: "bedtime",
    kind: "bedtime",
    sleep: "22:30",
    wake: "07:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    gentleMinutes: 15,
    gentleVolume: 40,
    label: "Bedtime",
  },
  alarms: [
    {
      id: "alarm-morning",
      kind: "alarm",
      time: "07:00",
      label: "Morning",
      days: [1, 2, 3, 4, 5],
      enabled: true,
      gentleMinutes: 15,
      gentleVolume: 35,
    },
    {
      id: "alarm-weekend",
      kind: "alarm",
      time: "09:30",
      label: "Weekend",
      days: [0, 6],
      enabled: true,
      gentleMinutes: 20,
      gentleVolume: 50,
    },
  ],
};

let editingId = null;

const sheet = document.querySelector("#alarm-editor");
const editorTitle = document.querySelector("#editor-title");
const editorEnabled = document.querySelector("#editor-enabled");
const editorEnabledLabel = document.querySelector("#editor-enabled-label");
const editorTime = document.querySelector("#editor-time");
const editorWake = document.querySelector("#editor-wake");
const wakeField = document.querySelector("#wake-field");
const dayPicker = document.querySelector("#day-picker");
const gentleDuration = document.querySelector("#gentle-duration");
const gentleDurationValue = document.querySelector("#gentle-duration-value");
const gentleVolume = document.querySelector("#gentle-volume");
const gentleVolumeValue = document.querySelector("#gentle-volume-value");
const alarmList = document.querySelector("#alarm-list");
const alarmTemplate = document.querySelector("#alarm-row");
const bedtimeCard = document.querySelector("#bedtime-card");
const bedtimeTitle = document.querySelector("#bedtime-title");
const bedtimeStatus = document.querySelector("#bedtime-status");
const nextTime = document.querySelector("#next-time");
const nextMeta = document.querySelector("#next-meta");

function parseTime(value) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function formatTime12(value) {
  const [hRaw, mRaw] = value.split(":").map(Number);
  const period = hRaw >= 12 ? "PM" : "AM";
  const h = hRaw % 12 || 12;
  const m = String(mRaw).padStart(2, "0");
  return `${h}:${m} ${period}`;
}

function formatTimeDisplay(value) {
  const [hRaw, mRaw] = value.split(":").map(Number);
  const h = hRaw % 12 || 12;
  const m = String(mRaw).padStart(2, "0");
  return `${h}:${m}`;
}

function summarizeDays(days) {
  if (days.length === 7) return "Every day";
  if (days.length === 5 && days.every((d, i) => d === i + 1)) return "Weekdays";
  if (days.length === 2 && days[0] === 0 && days[1] === 6) return "Weekends";
  return days.map((d) => DAY_NAMES[d]).join(", ");
}

function statusLine(item) {
  const repeat = summarizeDays(item.days);
  if (!item.enabled) return `Off · ${repeat}`;
  return `On · ${repeat}`;
}

function syncSlider(input) {
  const fraction = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
  input.closest(".m3e-slider").style.setProperty("--m3e-position", `${fraction * 100}%`);
}

function getRecord(id) {
  if (id === state.bedtime.id) return state.bedtime;
  return state.alarms.find((a) => a.id === id);
}

function nextEnabledAlarm() {
  const candidates = state.alarms.filter((a) => a.enabled);
  if (!candidates.length) return null;
  return candidates.sort((a, b) => parseTime(a.time) - parseTime(b.time))[0];
}

function renderHero() {
  const next = nextEnabledAlarm();
  if (!next) {
    nextTime.textContent = "—";
    nextMeta.textContent = "No alarms on";
    return;
  }
  const [hRaw] = next.time.split(":").map(Number);
  nextTime.innerHTML = `${formatTimeDisplay(next.time)} <small class="hero-period">${hRaw >= 12 ? "PM" : "AM"}</small>`;
  nextMeta.textContent = `${next.label} · ${summarizeDays(next.days)}`;
}

function renderBedtime() {
  const b = state.bedtime;
  bedtimeTitle.textContent = `${formatTime12(b.sleep)} – ${formatTime12(b.wake)}`;
  bedtimeStatus.textContent = statusLine(b);
  bedtimeCard.dataset.active = String(b.enabled);
}

function renderAlarms() {
  alarmList.replaceChildren();
  for (const alarm of state.alarms) {
    const row = alarmTemplate.content.firstElementChild.cloneNode(true);
    row.id = alarm.id;
    row.querySelector(".alarm-time").textContent = `${formatTimeDisplay(alarm.time)} · ${alarm.label}`;
    row.querySelector(".alarm-status").textContent = statusLine(alarm);
    row.dataset.active = String(alarm.enabled);
    row.addEventListener("click", () => openEditor(alarm.id));
    alarmList.append(row);
  }
}

function renderDayPicker(record) {
  dayPicker.replaceChildren();
  for (let day = 0; day < 7; day += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "m3e-chip day-chip";
    button.textContent = DAY_LABELS[day];
    button.setAttribute("aria-pressed", String(record.days.includes(day)));
    button.dataset.day = String(day);
    button.addEventListener("click", () => {
      const record = getRecord(editingId);
      if (!record) return;
      if (record.days.includes(day)) {
        record.days = record.days.filter((d) => d !== day);
        if (record.days.length === 0) record.days = [day];
      } else {
        record.days = [...record.days, day].sort((a, b) => a - b);
      }
      renderDayPicker(record);
      renderAll();
      hydrateEditorControls(record);
    });
    dayPicker.append(button);
  }
}

function hydrateEditorControls(record) {
  editorEnabled.checked = record.enabled;
  editorEnabledLabel.textContent = record.kind === "bedtime" ? "Bedtime on" : "Alarm on";
  editorTime.value = record.kind === "bedtime" ? record.sleep : record.time;
  editorWake.value = record.kind === "bedtime" ? record.wake : record.time;
  const showWake = record.kind === "bedtime";
  wakeField.hidden = !showWake;
  wakeField.style.display = showWake ? "" : "none";
  gentleDuration.value = record.gentleMinutes;
  gentleDurationValue.value = `${record.gentleMinutes} min`;
  gentleVolume.value = record.gentleVolume;
  gentleVolumeValue.value = `${record.gentleVolume}%`;
  syncSlider(gentleDuration);
  syncSlider(gentleVolume);
  editorEnabled.disabled = false;
  editorTime.disabled = !record.enabled;
  editorWake.disabled = !record.enabled || record.kind !== "bedtime";
  gentleDuration.disabled = !record.enabled;
  gentleVolume.disabled = !record.enabled;
  for (const chip of dayPicker.querySelectorAll(".day-chip")) {
    chip.disabled = !record.enabled;
  }
}

function openEditor(id) {
  const record = getRecord(id);
  if (!record) return;
  editingId = id;
  editorTitle.textContent = record.kind === "bedtime" ? "Bedtime" : record.label;
  renderDayPicker(record);
  hydrateEditorControls(record);
  sheet.showModal();
}

function commitEditor() {
  const record = getRecord(editingId);
  if (!record) return;
  record.enabled = editorEnabled.checked;
  if (record.kind === "bedtime") {
    record.sleep = editorTime.value;
    record.wake = editorWake.value;
  } else {
    record.time = editorTime.value;
  }
  record.gentleMinutes = gentleDuration.valueAsNumber;
  record.gentleVolume = gentleVolume.valueAsNumber;
}

function renderAll() {
  renderHero();
  renderBedtime();
  renderAlarms();
}

bedtimeCard.addEventListener("click", () => openEditor(state.bedtime.id));

editorEnabled.addEventListener("change", () => {
  const record = getRecord(editingId);
  if (!record) return;
  record.enabled = editorEnabled.checked;
  hydrateEditorControls(record);
  renderAll();
});

editorTime.addEventListener("change", () => {
  const record = getRecord(editingId);
  if (!record) return;
  if (record.kind === "bedtime") record.sleep = editorTime.value;
  else record.time = editorTime.value;
  renderAll();
});

editorWake.addEventListener("change", () => {
  const record = getRecord(editingId);
  if (!record || record.kind !== "bedtime") return;
  record.wake = editorWake.value;
  renderAll();
});

gentleDuration.addEventListener("input", () => {
  const record = getRecord(editingId);
  if (!record) return;
  record.gentleMinutes = gentleDuration.valueAsNumber;
  gentleDurationValue.value = `${record.gentleMinutes} min`;
  syncSlider(gentleDuration);
});

gentleVolume.addEventListener("input", () => {
  const record = getRecord(editingId);
  if (!record) return;
  record.gentleVolume = gentleVolume.valueAsNumber;
  gentleVolumeValue.value = `${record.gentleVolume}%`;
  syncSlider(gentleVolume);
});

sheet.addEventListener("close", () => {
  commitEditor();
  editingId = null;
  renderAll();
});

renderAll();