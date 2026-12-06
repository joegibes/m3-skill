const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const state = {
  theme: "dark",
  bedtime: {
    id: "bedtime",
    type: "bedtime",
    hour: 10,
    minute: 30,
    ampm: "PM",
    wakeHour: 6,
    wakeMinute: 45,
    wakeAmpm: "AM",
    gentleDuration: 30,
    gentleVolume: 25,
    enabled: true,
    days: [0, 1, 2, 3, 4, 5, 6],
  },
  alarms: [
    {
      id: "alarm-1",
      type: "alarm",
      label: "Weekday rise",
      hour: 6,
      minute: 45,
      ampm: "AM",
      gentleDuration: 30,
      gentleVolume: 25,
      enabled: true,
      days: [1, 2, 3, 4, 5],
    },
    {
      id: "alarm-2",
      type: "alarm",
      label: "Weekend slow",
      hour: 8,
      minute: 30,
      ampm: "AM",
      gentleDuration: 15,
      gentleVolume: 35,
      enabled: false,
      days: [0, 6],
    },
  ],
  editing: null,
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatTime(h, m, ampm) {
  return `${h}:${pad2(m)} ${ampm}`;
}

function formatDays(days) {
  if (days.length === 7) return "Every day";
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) return "Weekdays";
  if (days.length === 2 && days.includes(0) && days.includes(6)) return "Weekends";
  return days
    .slice()
    .sort((a, b) => a - b)
    .map((d) => DAY_NAMES[d])
    .join(", ");
}

function sleepMinutes(bedtime, wake) {
  let bed = bedtime.hour % 12 + (bedtime.ampm === "PM" && bedtime.hour !== 12 ? 12 : bedtime.ampm === "AM" && bedtime.hour === 12 ? -12 : 0);
  bed = bed * 60 + bedtime.minute;
  let wak = wake.hour % 12 + (wake.ampm === "PM" && wake.hour !== 12 ? 12 : wake.ampm === "AM" && wake.hour === 12 ? -12 : 0);
  wak = wak * 60 + wake.minute;
  if (wak <= bed) wak += 24 * 60;
  const diff = wak - bed;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return `${h}h ${m}m`;
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const btn = $("#theme-toggle");
  if (btn) {
    const light = theme === "light";
    btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    btn.setAttribute("aria-pressed", String(light));
  }
  try {
    localStorage.setItem("pixel-clock-theme", theme);
  } catch (_) {
    /* ignore */
  }
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("pixel-clock-theme");
  } catch (_) {
    /* ignore */
  }
  if (saved === "light" || saved === "dark") {
    applyTheme(saved);
  } else {
    applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
  }
}

function updateLiveClock() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const hour12 = h % 12 || 12;
  const el = $("#live-clock");
  if (el) el.textContent = `${hour12}:${pad2(m)}`;

  const greeting = $("#greeting");
  if (greeting) {
    if (h < 12) greeting.textContent = "Good morning";
    else if (h < 17) greeting.textContent = "Good afternoon";
    else greeting.textContent = "Good evening";
  }
}

function renderBedtimeMeta() {
  const b = state.bedtime;
  $("#bedtime-meta").textContent = `${formatTime(b.hour, b.minute, b.ampm)} · Wake ${formatTime(b.wakeHour, b.wakeMinute, b.wakeAmpm)}`;
  $("#bedtime-hours-pill").textContent = `${sleepMinutes(
    { hour: b.hour, minute: b.minute, ampm: b.ampm },
    { hour: b.wakeHour, minute: b.wakeMinute, ampm: b.wakeAmpm }
  )} sleep goal`;
  $("#bedtime-gentle-pill").textContent = `Gentle wake ${b.gentleDuration} min`;
  $("#bedtime-enabled").checked = b.enabled;
}

function renderAlarms() {
  const list = $("#alarm-list");
  list.innerHTML = "";
  state.alarms.forEach((alarm) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `alarm-card alarm-card--primary ${alarm.enabled ? "alarm-card--on" : "alarm-card--off"}`;
    btn.dataset.editType = "alarm";
    btn.dataset.alarmId = alarm.id;
    btn.setAttribute("aria-haspopup", "dialog");
    btn.innerHTML = `
      <div class="alarm-card__inner">
        <span class="alarm-card__time">${formatTime(alarm.hour, alarm.minute, alarm.ampm)}</span>
        <div class="alarm-card__details">
          <span class="alarm-card__label">${alarm.label}</span>
          <span class="alarm-card__days">${formatDays(alarm.days)}</span>
          ${alarm.enabled ? `<span class="alarm-card__gentle">Gentle · ${alarm.gentleDuration} min · ${alarm.gentleVolume}% start</span>` : ""}
        </div>
        <span class="schedule-card__chevron" aria-hidden="true">›</span>
      </div>
    `;
    btn.addEventListener("click", () => openEditor(alarm.id));
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function clampHour12(v) {
  let n = parseInt(v, 10);
  if (Number.isNaN(n)) n = 12;
  if (n < 1) n = 1;
  if (n > 12) n = 12;
  return n;
}

function clampMinute(v) {
  let n = parseInt(v, 10);
  if (Number.isNaN(n)) n = 0;
  if (n < 0) n = 0;
  if (n > 59) n = 59;
  return n;
}

function getEditingItem() {
  if (!state.editing) return null;
  if (state.editing.type === "bedtime") return state.bedtime;
  return state.alarms.find((a) => a.id === state.editing.id) || null;
}

function setAmpmChips(groupSel, ampm, attr) {
  $$(`${groupSel} [data-${attr}]`).forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset[attr] === ampm);
  });
}

function buildDayRow() {
  const row = $("#day-row");
  row.innerHTML = "";
  DAYS.forEach((label, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-btn";
    btn.textContent = label;
    btn.dataset.day = String(i);
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      const item = getEditingItem();
      if (!item) return;
      const idx = item.days.indexOf(i);
      if (idx >= 0) item.days.splice(idx, 1);
      else item.days.push(i);
      syncDayButtons();
    });
    row.appendChild(btn);
  });
}

function syncDayButtons() {
  const item = getEditingItem();
  if (!item) return;
  $$("#day-row .day-btn").forEach((btn) => {
    const d = parseInt(btn.dataset.day, 10);
    const on = item.days.includes(d);
    btn.classList.toggle("is-selected", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}

function populateEditor() {
  const item = getEditingItem();
  if (!item) return;

  const isBedtime = item.type === "bedtime";
  $("#edit-sheet-heading").textContent = isBedtime ? "Edit bedtime" : "Edit alarm";
  $("#edit-enabled-label").textContent = isBedtime ? "Bedtime reminder" : "Alarm enabled";
  $("#field-wake-time").hidden = !isBedtime;
  $("#field-repeat").hidden = isBedtime;

  $("#edit-hour").value = item.hour;
  $("#edit-minute").value = pad2(item.minute);
  setAmpmChips(".time-wheel__ampm", item.ampm, "ampm");

  if (isBedtime) {
    $("#edit-wake-hour").value = item.wakeHour;
    $("#edit-wake-minute").value = pad2(item.wakeMinute);
    $$("#field-wake-time [data-wake-ampm]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.wakeAmpm === item.wakeAmpm);
    });
  } else {
    syncDayButtons();
  }

  $("#gentle-duration").value = item.gentleDuration;
  $("#gentle-volume").value = item.gentleVolume;
  $("#gentle-duration-label").textContent = `${item.gentleDuration} min`;
  $("#gentle-volume-label").textContent = `${item.gentleVolume}%`;
  $("#edit-enabled").checked = item.enabled;
}

function readEditorIntoState() {
  const item = getEditingItem();
  if (!item) return;

  item.hour = clampHour12($("#edit-hour").value);
  item.minute = clampMinute($("#edit-minute").value);
  const ampmBtn = $(".time-wheel__ampm .chip.is-selected");
  item.ampm = ampmBtn ? ampmBtn.dataset.ampm : item.ampm;

  if (item.type === "bedtime") {
    item.wakeHour = clampHour12($("#edit-wake-hour").value);
    item.wakeMinute = clampMinute($("#edit-wake-minute").value);
    const wakeAmpm = $("#field-wake-time .chip.is-selected");
    item.wakeAmpm = wakeAmpm ? wakeAmpm.dataset.wakeAmpm : item.wakeAmpm;
  }

  item.gentleDuration = parseInt($("#gentle-duration").value, 10);
  item.gentleVolume = parseInt($("#gentle-volume").value, 10);
  item.enabled = $("#edit-enabled").checked;
}

function openEditor(idOrType) {
  if (idOrType === "bedtime" || idOrType === state.bedtime.id) {
    state.editing = { type: "bedtime", id: state.bedtime.id };
  } else {
    state.editing = { type: "alarm", id: idOrType };
  }
  populateEditor();

  const scrim = $("#edit-scrim");
  const sheet = $("#edit-sheet");
  scrim.hidden = false;
  sheet.hidden = false;
  requestAnimationFrame(() => {
    scrim.classList.add("is-open");
    sheet.classList.add("is-open");
  });
  $("#edit-hour").focus();
}

function closeEditor(save) {
  if (save) readEditorIntoState();

  const scrim = $("#edit-scrim");
  const sheet = $("#edit-sheet");
  scrim.classList.remove("is-open");
  sheet.classList.remove("is-open");

  const done = () => {
    scrim.hidden = true;
    sheet.hidden = true;
    state.editing = null;
    if (save) {
      renderBedtimeMeta();
      renderAlarms();
      const bedToggle = $("#bedtime-enabled");
      if (bedToggle) state.bedtime.enabled = bedToggle.checked;
    }
  };

  sheet.addEventListener("transitionend", done, { once: true });
  setTimeout(done, 450);
}

function bindEvents() {
  $("#theme-toggle").addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  $("#bedtime-card").addEventListener("click", () => openEditor("bedtime"));

  $("#bedtime-enabled").addEventListener("change", (e) => {
    state.bedtime.enabled = e.target.checked;
  });

  $("#edit-close").addEventListener("click", () => closeEditor(false));
  $("#edit-save").addEventListener("click", () => closeEditor(true));

  $("#edit-scrim").addEventListener("click", () => closeEditor(false));

  $$(".time-wheel__ampm [data-ampm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".time-wheel__ampm [data-ampm]").forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
    });
  });

  $$("#field-wake-time [data-wake-ampm]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#field-wake-time [data-wake-ampm]").forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
    });
  });

  $("#gentle-duration").addEventListener("input", (e) => {
    $("#gentle-duration-label").textContent = `${e.target.value} min`;
  });
  $("#gentle-volume").addEventListener("input", (e) => {
    $("#gentle-volume-label").textContent = `${e.target.value}%`;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.editing) closeEditor(false);
  });
}

function init() {
  initTheme();
  buildDayRow();
  renderBedtimeMeta();
  renderAlarms();
  bindEvents();
  updateLiveClock();
  setInterval(updateLiveClock, 15000);
}

init();