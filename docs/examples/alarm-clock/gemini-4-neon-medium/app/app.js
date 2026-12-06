const DAY_LABELS = [
  { short: "S", name: "Sunday" },
  { short: "M", name: "Monday" },
  { short: "T", name: "Tuesday" },
  { short: "W", name: "Wednesday" },
  { short: "T", name: "Thursday" },
  { short: "F", name: "Friday" },
  { short: "S", name: "Saturday" },
];

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const bedtime = {
  id: "bedtime",
  name: "Bedtime",
  isBedtime: true,
  bedtime: "22:45",
  time: "06:45",
  days: [1, 2, 3, 4, 5],
  sunrise: 15,
  lastSunrise: 15,
  volume: 65,
  enabled: true,
};

const alarms = [
  {
    id: "run",
    name: "Morning run",
    time: "07:30",
    days: [1, 3, 5],
    sunrise: 10,
    volume: 75,
    enabled: true,
  },
  {
    id: "standup",
    name: "Stand-up prep",
    time: "08:45",
    days: [1, 2, 3, 4, 5],
    sunrise: 5,
    volume: 60,
    enabled: true,
  },
  {
    id: "coffee",
    name: "Weekend coffee",
    time: "09:15",
    days: [0, 6],
    sunrise: 20,
    volume: 50,
    enabled: false,
  },
  {
    id: "stretch",
    name: "Afternoon break",
    time: "14:00",
    days: [1, 2, 3, 4, 5],
    sunrise: 0,
    volume: 45,
    enabled: false,
  },
];

const presets = {
  Weekdays() {
    bedtime.enabled = true;
    bedtime.time = "06:45";
    bedtime.bedtime = "22:45";
    alarms[0].enabled = true;
    alarms[1].enabled = true;
    alarms[2].enabled = false;
  },
  Weekend() {
    bedtime.enabled = true;
    bedtime.time = "08:00";
    bedtime.bedtime = "23:30";
    alarms[0].enabled = false;
    alarms[1].enabled = false;
    alarms[2].enabled = true;
  },
  "All off"() {
    bedtime.enabled = false;
    for (const alarm of alarms) alarm.enabled = false;
  },
};

const sheet = document.querySelector("#alarm-sheet");
const bedtimeCard = document.querySelector("#bedtime-card");
const gentleCard = document.querySelector("#gentle-card");
const gentleTrigger = document.querySelector("#gentle-trigger");
const gentleToggle = document.querySelector("#gentle-toggle");
const gentleSummary = document.querySelector("#gentle-summary");
const editEnabled = document.querySelector("#edit-enabled");
const editTime = document.querySelector("#edit-time");
const editBedtime = document.querySelector("#edit-bedtime");
const bedtimeField = document.querySelector("#bedtime-field");
const wakeFieldLabel = document.querySelector("#wake-field-label");
const editDuration = document.querySelector("#edit-duration");
const editDaysContainer = document.querySelector("#edit-days");
const editDaysSummary = document.querySelector("#edit-days-summary");
const editSunrise = document.querySelector("#edit-sunrise");
const editSunriseValue = document.querySelector("#edit-sunrise-value");
const editVolume = document.querySelector("#edit-volume");
const editVolumeValue = document.querySelector("#edit-volume-value");

let editing = bedtime;

function parseMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function format12Hour(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const meridiem = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return {
    clock: `${hour12}:${String(m).padStart(2, "0")}`,
    meridiem,
  };
}

function formatSleepDuration(startHHMM, endHHMM) {
  let diff = parseMinutes(endHHMM) - parseMinutes(startHHMM);
  if (diff <= 0) diff += 24 * 60;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return mins === 0 ? `${hours}h` : `${hours}h ${String(mins).padStart(2, "0")}m`;
}

function formatDays(days) {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 0) return "Once";
  if (sorted.length === 7) return "Every day";
  if (sorted.join(",") === "1,2,3,4,5") return "Mon–Fri";
  if (sorted.join(",") === "0,6") return "Sat, Sun";
  return sorted.map(d => SHORT_DAYS[d]).join(", ");
}

function formatSunrise(mins) {
  return mins === 0 ? "Off" : `${mins} min`;
}

function syncSlider(input, value) {
  input.value = String(value);
  const slider = input.closest(".m3e-slider");
  if (!slider) return;
  const min = Number(input.min);
  const max = Number(input.max);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  slider.style.setProperty("--m3e-position", `${pct}%`);
}

// Build repeat day buttons once and update aria-pressed in place
const dayButtons = DAY_LABELS.map((day, index) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "day-pill";
  btn.textContent = day.short;
  btn.setAttribute("aria-label", day.name);
  btn.setAttribute("aria-pressed", "false");
  btn.addEventListener("click", () => {
    const pos = editing.days.indexOf(index);
    if (pos >= 0) editing.days.splice(pos, 1);
    else editing.days.push(index);
    render();
  });
  editDaysContainer.append(btn);
  return btn;
});

// Build alarm rows once and update in place
const alarmNodes = alarms.map(alarm => {
  const row = document.querySelector("#alarm-row-template").content.firstElementChild.cloneNode(true);
  const trigger = row.querySelector(".alarm-trigger");
  const toggle = row.querySelector('input[type="checkbox"]');
  toggle.setAttribute("aria-label", `Enable ${alarm.name}`);
  row.querySelector(".alarm-name").textContent = alarm.name;

  trigger.addEventListener("click", () => {
    editing = alarm;
    render();
    sheet.showModal();
  });

  toggle.addEventListener("change", () => {
    alarm.enabled = toggle.checked;
    render();
  });

  document.querySelector("#alarms").append(row);
  return {
    row,
    time: row.querySelector(".alarm-time"),
    meridiem: row.querySelector(".alarm-meridiem"),
    summary: row.querySelector(".alarm-summary"),
    toggle,
  };
});

// Build schedule preset buttons
for (const [label, apply] of Object.entries(presets)) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "m3e-button";
  button.textContent = label;
  button.addEventListener("click", () => {
    apply();
    render();
  });
  document.querySelector("#presets").append(button);
}

function render() {
  // Bedtime focal card
  const wakeFormatted = format12Hour(bedtime.time);
  const bedFormatted = format12Hour(bedtime.bedtime);
  const sleepSpan = formatSleepDuration(bedtime.bedtime, bedtime.time);
  bedtimeCard.dataset.enabled = String(bedtime.enabled);
  document.querySelector("#bedtime-wake").textContent = wakeFormatted.clock;
  document.querySelector("#bedtime-meridiem").textContent = wakeFormatted.meridiem;
  document.querySelector("#bedtime-sleep").textContent = `${bedFormatted.clock} ${bedFormatted.meridiem}`;
  document.querySelector("#bedtime-duration").textContent = sleepSpan;
  document.querySelector("#bedtime-meta").textContent = bedtime.enabled
    ? formatDays(bedtime.days)
    : "Paused";

  // Gentle wake-up quick card
  const gentleActive = bedtime.enabled && bedtime.sunrise > 0;
  gentleCard.dataset.enabled = String(gentleActive);
  gentleToggle.checked = bedtime.sunrise > 0;
  gentleSummary.textContent = bedtime.sunrise > 0
    ? `${bedtime.sunrise} min sunrise · ${bedtime.volume}%`
    : `Off · ${bedtime.volume}%`;

  // Alarms list
  const activeCount = alarms.filter(a => a.enabled).length;
  document.querySelector("#alarms-count").textContent = activeCount ? `${activeCount} on` : "All off";

  alarms.forEach((alarm, i) => {
    const node = alarmNodes[i];
    const formatted = format12Hour(alarm.time);
    node.row.dataset.enabled = String(alarm.enabled);
    node.time.textContent = formatted.clock;
    node.meridiem.textContent = formatted.meridiem;
    const gentlePart = alarm.sunrise > 0 ? ` · Sunrise ${alarm.sunrise} min` : "";
    node.summary.textContent = `${formatDays(alarm.days)}${gentlePart}`;
    node.toggle.checked = alarm.enabled;
  });

  // Shared edit sheet
  document.querySelector("#sheet-title").textContent = editing.name;
  editEnabled.checked = editing.enabled;
  editEnabled.setAttribute("aria-label", `Enable ${editing.name}`);
  editTime.value = editing.time;

  const isBedtime = Boolean(editing.isBedtime);
  bedtimeField.hidden = !isBedtime;
  editDuration.hidden = !isBedtime;
  wakeFieldLabel.textContent = isBedtime ? "Wake-up" : "Alarm time";
  if (isBedtime) {
    editBedtime.value = editing.bedtime;
    editDuration.textContent = `${sleepSpan} sleep`;
  }

  dayButtons.forEach((btn, idx) => {
    btn.setAttribute("aria-pressed", String(editing.days.includes(idx)));
  });
  editDaysSummary.textContent = formatDays(editing.days);

  syncSlider(editSunrise, editing.sunrise);
  editSunriseValue.value = formatSunrise(editing.sunrise);
  syncSlider(editVolume, editing.volume);
  editVolumeValue.value = `${editing.volume}%`;
}

function openBedtimeSheet() {
  editing = bedtime;
  render();
  sheet.showModal();
}

bedtimeCard.addEventListener("click", openBedtimeSheet);
gentleTrigger.addEventListener("click", openBedtimeSheet);

gentleToggle.addEventListener("change", () => {
  if (gentleToggle.checked) {
    bedtime.sunrise = bedtime.lastSunrise > 0 ? bedtime.lastSunrise : 15;
  } else {
    if (bedtime.sunrise > 0) bedtime.lastSunrise = bedtime.sunrise;
    bedtime.sunrise = 0;
  }
  render();
});

editEnabled.addEventListener("change", () => {
  editing.enabled = editEnabled.checked;
  render();
});

editTime.addEventListener("input", () => {
  if (!editTime.value) return;
  editing.time = editTime.value;
  render();
});

editBedtime.addEventListener("input", () => {
  if (!editBedtime.value || !editing.isBedtime) return;
  editing.bedtime = editBedtime.value;
  render();
});

editSunrise.addEventListener("input", () => {
  editing.sunrise = editSunrise.valueAsNumber;
  if (editing.isBedtime && editing.sunrise > 0) bedtime.lastSunrise = editing.sunrise;
  render();
});

editVolume.addEventListener("input", () => {
  editing.volume = editVolume.valueAsNumber;
  render();
});

render();
