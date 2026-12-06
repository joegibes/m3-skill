const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const bedtime = {
  id: "bedtime",
  kind: "bedtime",
  label: "Bedtime",
  sleepMinutes: 22 * 60 + 30,
  minutes: 6 * 60 + 45,
  days: [0, 1, 2, 3, 4, 5, 6],
  gentle: 20,
  enabled: true,
};

const alarms = [
  { id: "practice", kind: "alarm", label: "Early practice", minutes: 5 * 60 + 45, days: [1, 3, 5], gentle: 5, enabled: false },
  { id: "weekday", kind: "alarm", label: "Weekday", minutes: 6 * 60 + 30, days: [1, 2, 3, 4, 5], gentle: 10, enabled: true },
  { id: "weekend", kind: "alarm", label: "Weekend", minutes: 9 * 60, days: [0, 6], gentle: 15, enabled: true },
];

const sheet = document.querySelector("#editor");
const enabled = document.querySelector("#enabled");
const gentle = document.querySelector("#gentle");
const gentleValue = document.querySelector("#gentle-value");
const alarmTime = document.querySelector("#alarm-time");
const sleepTime = document.querySelector("#sleep-time");
const sleepRow = document.querySelector("#sleep-row");
const timeLabel = document.querySelector("#time-label");
const enabledLabel = document.querySelector("#enabled-label");
const dayButtons = [...document.querySelectorAll("#days [data-day]")];
const armWeekday = document.querySelector("#arm-weekday");
let editing = alarms[1];

function clockParts(minutes) {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const hour = h24 % 12 || 12;
  const mm = String(minute).padStart(2, "0");
  return {
    period,
    compact: `${hour}:${mm}`,
    label: `${hour}:${mm} ${period}`,
    hhmm: `${String(h24).padStart(2, "0")}:${mm}`,
  };
}

function dayPhrase(days) {
  const set = new Set(days);
  if (set.size === 0) return "Once";
  if (set.size === 7) return "Every day";
  const weekdays = [1, 2, 3, 4, 5];
  const weekend = [0, 6];
  if (weekdays.every(day => set.has(day)) && set.size === 5) return "Weekdays";
  if (weekend.every(day => set.has(day)) && set.size === 2) return "Weekends";
  return days.slice().sort((a, b) => a - b).map(day => DAY_NAMES[day].slice(0, 3)).join(", ");
}

function nextInstant(minutes, days, now) {
  const cursor = new Date(now);
  cursor.setSeconds(0, 0);
  for (let offset = 0; offset < 8; offset += 1) {
    const candidate = new Date(cursor);
    candidate.setDate(cursor.getDate() + offset);
    candidate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    if (candidate <= now) continue;
    if (days.length === 0 || days.includes(candidate.getDay())) return candidate;
  }
  return null;
}

function leadText(when, now, verb) {
  const total = Math.ceil((when - now) / 60000);
  if (total <= 1) return "Ringing";
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const mins = total % 60;
  if (days > 0) return `${verb} in ${days} d ${hours} hr`;
  if (hours > 0) return `${verb} in ${hours} hr ${mins} min`;
  return `${verb} in ${mins} min`;
}

function bedtimeLine() {
  const sleep = clockParts(bedtime.sleepMinutes).label;
  const wake = clockParts(bedtime.minutes).label;
  const range = `${sleep} – ${wake}`;
  if (!bedtime.enabled) return `Off · ${range}`;
  return bedtime.days.length === 7 ? range : `${range} · ${dayPhrase(bedtime.days)}`;
}

function upcoming(now) {
  const events = [];
  for (const alarm of alarms) {
    if (!alarm.enabled) continue;
    const when = nextInstant(alarm.minutes, alarm.days, now);
    if (when) events.push({ record: alarm, when, verb: "Rings" });
  }
  if (bedtime.enabled) {
    const when = nextInstant(bedtime.minutes, bedtime.days, now);
    if (when) events.push({ record: bedtime, when, verb: "Wakes" });
  }
  events.sort((a, b) => a.when - b.when);
  return events;
}

function syncSlider(value) {
  gentle.value = String(value);
  const min = Number(gentle.min);
  const max = Number(gentle.max);
  const fraction = max > min ? (value - min) / (max - min) : 0;
  gentle.closest(".m3e-slider").style.setProperty("--m3e-position", fraction * 100 + "%");
  gentleValue.value = value === 0 ? "Full volume" : `${value} min`;
}

function openEditor(record) {
  editing = record;
  render();
  if (!sheet.open) sheet.showModal();
}

const rows = alarms.map(alarm => {
  const row = document.querySelector("#alarm-row").content.firstElementChild.cloneNode(true);
  row.addEventListener("click", () => openEditor(alarm));
  document.querySelector("#alarms").append(row);
  return row;
});

function render() {
  const now = new Date();
  const next = upcoming(now)[0] ?? null;
  const nextName = document.querySelector("#next-name");
  const nextClock = document.querySelector("#next-clock");
  const nextWhen = document.querySelector("#next-when");
  const nextGentle = document.querySelector("#next-gentle");
  if (next) {
    const parts = clockParts(next.record.minutes);
    nextName.textContent = next.record.label;
    document.querySelector("#next-time").textContent = parts.compact;
    document.querySelector("#next-period").textContent = parts.period;
    nextClock.hidden = false;
    nextWhen.textContent = leadText(next.when, now, next.verb);
    nextGentle.hidden = next.record.gentle === 0;
    nextGentle.textContent = next.record.gentle === 0 ? "" : `Rises over ${next.record.gentle} min`;
    armWeekday.hidden = true;
  } else {
    nextName.textContent = "No alarm";
    nextClock.hidden = true;
    nextWhen.textContent = "Alarms and bedtime are off";
    nextGentle.hidden = true;
    nextGentle.textContent = "";
    armWeekday.hidden = false;
  }

  const onCount = alarms.filter(alarm => alarm.enabled).length;
  document.querySelector("#alarm-count").textContent = onCount === 0 ? "None on" : `${onCount} on`;

  const bedtimeButton = document.querySelector("#bedtime");
  bedtimeButton.dataset.active = String(bedtime.enabled);
  document.querySelector("#bedtime-span").textContent = bedtimeLine();
  bedtimeButton.setAttribute("aria-label", `Bedtime, ${bedtimeLine()}`);

  alarms.forEach((alarm, index) => {
    const row = rows[index];
    const parts = clockParts(alarm.minutes);
    row.dataset.enabled = String(alarm.enabled);
    row.querySelector(".alarm-time").textContent = parts.compact;
    row.querySelector(".alarm-period").textContent = parts.period;
    row.querySelector(".m3e-card-title").textContent = alarm.label;
    const note = row.querySelector(".m3e-card-supporting");
    const once = alarm.days.length === 0;
    note.hidden = !once;
    note.textContent = once ? "Once" : "";
    row.querySelectorAll(".week span").forEach((letter, day) => {
      letter.dataset.on = String(alarm.days.includes(day));
    });
    const state = alarm.enabled ? "on" : "off";
    row.setAttribute("aria-label", `${alarm.label}, ${parts.label}, ${dayPhrase(alarm.days)}, ${state}`);
  });

  document.querySelector("#editor-title").textContent = editing.label;
  const wake = clockParts(editing.minutes);
  if (document.activeElement !== alarmTime) alarmTime.value = wake.hhmm;
  const isBedtime = editing.kind === "bedtime";
  sleepRow.hidden = !isBedtime;
  timeLabel.textContent = isBedtime ? "Wake-up" : "Time";
  if (isBedtime && document.activeElement !== sleepTime) sleepTime.value = clockParts(editing.sleepMinutes).hhmm;
  enabledLabel.textContent = isBedtime ? "Bedtime on" : "Alarm on";
  enabled.checked = editing.enabled;
  dayButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(editing.days.includes(Number(button.dataset.day))));
  });
  syncSlider(editing.gentle);
}

document.querySelector("#bedtime").addEventListener("click", () => openEditor(bedtime));

armWeekday.addEventListener("click", () => {
  alarms.find(alarm => alarm.id === "weekday").enabled = true;
  render();
});

enabled.addEventListener("change", () => {
  editing.enabled = enabled.checked;
  render();
});

gentle.addEventListener("input", () => {
  editing.gentle = gentle.valueAsNumber;
  render();
});

alarmTime.addEventListener("change", () => {
  const [hour, minute] = alarmTime.value.split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
  editing.minutes = hour * 60 + minute;
  render();
});

sleepTime.addEventListener("change", () => {
  const [hour, minute] = sleepTime.value.split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
  editing.sleepMinutes = hour * 60 + minute;
  render();
});

for (const button of dayButtons) {
  button.addEventListener("click", () => {
    const day = Number(button.dataset.day);
    const days = new Set(editing.days);
    if (days.has(day)) days.delete(day);
    else days.add(day);
    editing.days = [...days].sort((a, b) => a - b);
    render();
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") render();
});
setInterval(render, 30000);
render();
