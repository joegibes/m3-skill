'use strict';

var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

var state = {
  bedtime: {
    id: 'bedtime',
    kind: 'bedtime',
    enabled: true,
    sleep: { h: 22, m: 30 },
    wake: { h: 6, m: 30 },
    days: [0, 1, 2, 3, 4, 5, 6],
    gentle: true,
    gentleMinutes: 15,
    volume: 40
  },
  alarms: [
    {
      id: 'a1',
      kind: 'alarm',
      enabled: true,
      time: { h: 7, m: 0 },
      label: 'Morning',
      days: [1, 2, 3, 4, 5],
      gentle: true,
      gentleMinutes: 10,
      volume: 70
    },
    {
      id: 'a2',
      kind: 'alarm',
      enabled: false,
      time: { h: 8, m: 30 },
      label: 'Weekend',
      days: [0, 6],
      gentle: true,
      gentleMinutes: 15,
      volume: 30
    },
    {
      id: 'a3',
      kind: 'alarm',
      enabled: true,
      time: { h: 5, m: 45 },
      label: 'Gym',
      days: [1, 3, 5],
      gentle: false,
      gentleMinutes: 5,
      volume: 85
    }
  ]
};

var draft = null;
var opener = null;

var sheet = document.getElementById('edit-sheet');
var panel = document.getElementById('sheet-panel');
var appRoot = document.querySelector('.app');
var themeBtn = document.getElementById('theme-toggle');
var bedtimeCard = document.getElementById('bedtime-card');
var alarmList = document.getElementById('alarm-list');
var enableInput = document.getElementById('edit-enabled');
var gentleInput = document.getElementById('gentle-toggle');
var volumeInput = document.getElementById('gentle-volume');
var labelInput = document.getElementById('alarm-label');

function clone(value) {
  return typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}

function addMinutes(time, delta) {
  var day = 24 * 60;
  var total = time.h * 60 + time.m + delta;
  total = ((total % day) + day) % day;
  return { h: Math.floor(total / 60), m: total % 60 };
}

function parts(time) {
  var ap = time.h >= 12 ? 'PM' : 'AM';
  var h = time.h % 12;
  if (h === 0) h = 12;
  return {
    h: String(h),
    m: String(time.m).padStart(2, '0'),
    ap: ap
  };
}

function clockText(time) {
  var p = parts(time);
  return p.h + ':' + p.m + ' ' + p.ap;
}

function daysLabel(days) {
  var key = days.slice().sort(function (a, b) { return a - b; }).join(',');
  if (key === '0,1,2,3,4,5,6') return 'Every day';
  if (key === '1,2,3,4,5') return 'Weekdays';
  if (key === '0,6') return 'Weekends';
  if (!days.length) return 'Never';
  return days.slice().sort(function (a, b) { return a - b; }).map(function (d) {
    return DAY_NAMES[d].slice(0, 3);
  }).join(', ');
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
  });
}

function applyTheme(theme) {
  var root = document.documentElement;
  var next = theme === 'dark' ? 'dark' : 'light';
  root.dataset.theme = next;
  root.classList.toggle('theme-dark', next === 'dark');
  root.classList.toggle('theme-light', next === 'light');
  document.body.dataset.theme = next;
  themeBtn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', next === 'dark' ? '#0f1218' : '#eef1f6');
}

function renderBedtime() {
  var item = state.bedtime;
  var sleep = parts(item.sleep);
  var wake = parts(item.wake);
  document.getElementById('bedtime-sleep').textContent = sleep.h + ':' + sleep.m;
  document.getElementById('bedtime-sleep-ap').textContent = sleep.ap;
  document.getElementById('bedtime-wake').textContent = wake.h + ':' + wake.m;
  document.getElementById('bedtime-wake-ap').textContent = wake.ap;
  document.getElementById('bedtime-status').textContent = item.enabled ? 'On' : 'Off';
  bedtimeCard.classList.toggle('is-off', !item.enabled);
  var gentle = item.gentle ? item.gentleMinutes + ' min gentle wake-up' : 'Gentle wake-up off';
  document.getElementById('bedtime-meta').textContent = daysLabel(item.days) + ' · ' + gentle;
  bedtimeCard.setAttribute(
    'aria-label',
    'Bedtime, sleep ' + clockText(item.sleep) + ', wake-up ' + clockText(item.wake) + ', ' + daysLabel(item.days) + '. Edit bedtime'
  );
}

function renderAlarms() {
  alarmList.replaceChildren();
  state.alarms.forEach(function (alarm, index) {
    var p = parts(alarm.time);
    var shell = document.createElement('article');
    shell.className = 'alarm-shell' + (alarm.enabled ? '' : ' is-off');
    shell.dataset.id = alarm.id;

    var days = DAY_LETTERS.map(function (letter, day) {
      var on = alarm.days.indexOf(day) !== -1;
      return '<span class="day-letter' + (on ? ' is-on' : '') + '">' + letter + '</span>';
    }).join('');

    var gentle = alarm.gentle
      ? '<p class="alarm-gentle">Gentle · ' + alarm.gentleMinutes + ' min</p>'
      : '';

    shell.innerHTML =
      '<div class="alarm-card" role="button" tabindex="0" data-id="' + alarm.id + '"' +
        (index === 0 ? ' id="alarm-card"' : '') +
        ' aria-label="' + esc(alarm.label) + ', ' + p.h + ':' + p.m + ' ' + p.ap + ', ' + esc(daysLabel(alarm.days)) + '. Edit alarm">' +
        '<p class="alarm-time"><span class="hm">' + p.h + ':' + p.m + '</span><span class="ap">' + p.ap + '</span></p>' +
        '<p class="alarm-label">' + esc(alarm.label) + '</p>' +
        gentle +
        '<div class="day-row" aria-hidden="true">' + days + '</div>' +
      '</div>' +
      '<label class="switch">' +
        '<input class="alarm-switch switch-input" type="checkbox" role="switch" aria-label="Toggle ' + esc(alarm.label) + '"' +
          (alarm.enabled ? ' checked' : '') + '>' +
        '<span class="track" aria-hidden="true"><span class="knob"></span></span>' +
      '</label>';

    alarmList.appendChild(shell);
  });
}

function render() {
  renderBedtime();
  renderAlarms();
}

function timeKey() {
  return draft && draft.kind === 'bedtime' ? 'wake' : 'time';
}

function setPressed(button, on) {
  button.setAttribute('aria-pressed', on ? 'true' : 'false');
}

function paintSlider() {
  volumeInput.value = String(draft.volume);
  volumeInput.style.setProperty('--fill', draft.volume + '%');
  document.getElementById('volume-value').textContent = draft.volume + '%';
}

function syncTime() {
  var p = parts(draft[timeKey()]);
  document.getElementById('edit-hour').textContent = p.h;
  document.getElementById('edit-minute').textContent = p.m;
  setPressed(document.getElementById('period-am'), p.ap === 'AM');
  setPressed(document.getElementById('period-pm'), p.ap === 'PM');
  if (draft.kind === 'bedtime') {
    document.getElementById('sleep-readout').textContent = clockText(draft.sleep);
  }
}

function syncDays() {
  var buttons = document.querySelectorAll('#edit-days [data-day]');
  buttons.forEach(function (button) {
    setPressed(button, draft.days.indexOf(Number(button.dataset.day)) !== -1);
  });
}

function syncDuration() {
  document.querySelectorAll('#gentle-duration [data-duration]').forEach(function (button) {
    setPressed(button, Number(button.dataset.duration) === draft.gentleMinutes);
  });
}

function fillSheet() {
  var bedtime = draft.kind === 'bedtime';
  document.getElementById('edit-title').textContent = bedtime ? 'Bedtime' : 'Edit alarm';
  document.getElementById('enable-label').textContent = bedtime ? 'Bedtime schedule' : 'Alarm';
  document.getElementById('time-label').textContent = bedtime ? 'Wake-up' : 'Time';
  enableInput.checked = !!draft.enabled;
  enableInput.setAttribute('aria-label', bedtime ? 'Toggle bedtime' : 'Toggle alarm');
  gentleInput.checked = !!draft.gentle;
  document.getElementById('sleep-section').hidden = !bedtime;
  document.getElementById('label-section').hidden = bedtime;
  labelInput.value = draft.label || '';
  syncTime();
  syncDays();
  syncDuration();
  paintSlider();
}

function openSheet(item, source) {
  draft = clone(item);
  opener = source || null;
  fillSheet();
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
  appRoot.inert = true;
  void sheet.offsetWidth;
  sheet.classList.add('is-open');
  sheet.dataset.open = 'true';
  panel.classList.add('is-open');
  panel.focus();
}

function closeSheet() {
  if (sheet.hidden && !sheet.classList.contains('is-open')) return;
  sheet.classList.remove('is-open');
  panel.classList.remove('is-open');
  sheet.dataset.open = 'false';
  sheet.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('sheet-open');
  appRoot.inert = false;
  draft = null;
  var returnTo = opener;
  opener = null;
  if (returnTo && typeof returnTo.focus === 'function') returnTo.focus();
  window.setTimeout(function () {
    if (!sheet.classList.contains('is-open')) sheet.hidden = true;
  }, 340);
}

function saveSheet() {
  if (!draft) return;
  if (draft.kind === 'alarm') {
    draft.label = labelInput.value.trim() || 'Alarm';
    var index = state.alarms.findIndex(function (alarm) { return alarm.id === draft.id; });
    if (index !== -1) state.alarms[index] = clone(draft);
  } else {
    state.bedtime = clone(draft);
  }
  render();
  closeSheet();
}

themeBtn.addEventListener('click', function () {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

bedtimeCard.addEventListener('click', function () {
  openSheet(state.bedtime, bedtimeCard);
});

alarmList.addEventListener('click', function (event) {
  if (event.target.closest('.switch')) return;
  var card = event.target.closest('.alarm-card');
  if (!card) return;
  var alarm = state.alarms.find(function (item) { return item.id === card.dataset.id; });
  if (alarm) openSheet(alarm, card);
});

alarmList.addEventListener('keydown', function (event) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  var card = event.target.closest('.alarm-card');
  if (!card) return;
  event.preventDefault();
  var alarm = state.alarms.find(function (item) { return item.id === card.dataset.id; });
  if (alarm) openSheet(alarm, card);
});

alarmList.addEventListener('change', function (event) {
  var input = event.target.closest('.alarm-switch');
  if (!input) return;
  var shell = input.closest('.alarm-shell');
  var alarm = state.alarms.find(function (item) { return item.id === shell.dataset.id; });
  if (!alarm) return;
  alarm.enabled = input.checked;
  shell.classList.toggle('is-off', !alarm.enabled);
});

document.getElementById('time-controls').addEventListener('click', function (event) {
  if (!draft) return;
  var step = event.target.closest('[data-delta]');
  var period = event.target.closest('[data-period]');
  var key = timeKey();
  if (step) {
    draft[key] = addMinutes(draft[key], Number(step.dataset.delta));
    syncTime();
    return;
  }
  if (period) {
    var wantPM = period.dataset.period === 'PM';
    var isPM = draft[key].h >= 12;
    if (wantPM !== isPM) draft[key] = addMinutes(draft[key], 12 * 60);
    syncTime();
  }
});

document.getElementById('sleep-section').addEventListener('click', function (event) {
  if (!draft || draft.kind !== 'bedtime') return;
  var step = event.target.closest('[data-sleep-delta]');
  if (!step) return;
  draft.sleep = addMinutes(draft.sleep, Number(step.dataset.sleepDelta));
  syncTime();
});

document.getElementById('edit-days').addEventListener('click', function (event) {
  if (!draft) return;
  var button = event.target.closest('[data-day]');
  if (!button) return;
  var day = Number(button.dataset.day);
  if (draft.days.indexOf(day) === -1) draft.days.push(day);
  else draft.days = draft.days.filter(function (value) { return value !== day; });
  draft.days.sort(function (a, b) { return a - b; });
  syncDays();
});

document.getElementById('gentle-duration').addEventListener('click', function (event) {
  if (!draft) return;
  var button = event.target.closest('[data-duration]');
  if (!button) return;
  draft.gentleMinutes = Number(button.dataset.duration);
  syncDuration();
});

enableInput.addEventListener('change', function () {
  if (draft) draft.enabled = enableInput.checked;
});

gentleInput.addEventListener('change', function () {
  if (draft) draft.gentle = gentleInput.checked;
});

labelInput.addEventListener('input', function () {
  if (draft && draft.kind === 'alarm') draft.label = labelInput.value;
});

volumeInput.addEventListener('input', function () {
  if (!draft) return;
  draft.volume = Number(volumeInput.value);
  paintSlider();
});

document.getElementById('sheet-close').addEventListener('click', closeSheet);
document.getElementById('sheet-scrim').addEventListener('click', closeSheet);
document.getElementById('sheet-save').addEventListener('click', saveSheet);

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && sheet.classList.contains('is-open')) closeSheet();
});

applyTheme('light');
render();
