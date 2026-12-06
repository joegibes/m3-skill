(() => {
  'use strict';

  const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // =========================================================================
  // Application State
  // =========================================================================

  const state = {
    theme: 'dark',
    bedtime: {
      enabled: true,
      bedtime: '22:30',
      wakeup: '06:30',
      days: [1, 2, 3, 4, 5],
      gentleEnabled: true,
      gentleDuration: 15,
      volume: 75,
      sound: 'Warm Dawn',
    },
    alarms: [
      {
        id: 'alarm-1',
        label: 'Morning run',
        time: '07:15',
        days: [1, 3, 5],
        enabled: true,
        gentleEnabled: true,
        gentleDuration: 10,
        volume: 80,
        sound: 'Morning Dew',
      },
      {
        id: 'alarm-2',
        label: 'Standup prep',
        time: '08:30',
        days: [1, 2, 3, 4, 5],
        enabled: false,
        gentleEnabled: true,
        gentleDuration: 5,
        volume: 65,
        sound: 'Soft Chimes',
      },
      {
        id: 'alarm-3',
        label: 'Weekend coffee',
        time: '09:00',
        days: [0, 6],
        enabled: false,
        gentleEnabled: false,
        gentleDuration: 15,
        volume: 70,
        sound: 'Warm Dawn',
      },
    ],
    editing: null, // { mode: 'bedtime' | 'alarm' | 'new', id?: string, draft: {...} }
  };

  // =========================================================================
  // DOM References
  // =========================================================================

  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleLabel = document.getElementById('theme-toggle-label');
  const nextAlarmBanner = document.getElementById('next-alarm-banner');

  // Bedtime card elements
  const bedtimeCard = document.getElementById('bedtime-card');
  const bedtimeSwitch = document.getElementById('bedtime-switch');
  const bedtimeDurationPill = document.getElementById('bedtime-duration-pill');
  const bedtimeSoundSummary = document.getElementById('bedtime-sound-summary');
  const bedtimeStartDisplay = document.getElementById('bedtime-start-display');
  const bedtimeWakeDisplay = document.getElementById('bedtime-wake-display');
  const bedtimeSunriseBar = document.getElementById('bedtime-sunrise-bar');
  const bedtimeDaysDisplay = document.getElementById('bedtime-days-display');
  const bedtimeGentleChip = document.getElementById('bedtime-gentle-chip');
  const bedtimeGentleText = document.getElementById('bedtime-gentle-text');

  // Alarm list elements
  const alarmListEl = document.getElementById('alarm-list');
  const activeAlarmsCountEl = document.getElementById('active-alarms-count');
  const addAlarmBtn = document.getElementById('add-alarm-btn');

  // Edit overlay / sheet elements
  const editOverlay = document.getElementById('edit-overlay');
  const sheetBackdrop = document.getElementById('sheet-backdrop');
  const sheetKicker = document.getElementById('sheet-kicker');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetEnabledToggle = document.getElementById('sheet-enabled-toggle');
  const sheetCloseBtn = document.getElementById('sheet-close-btn');
  const sheetLabelGroup = document.getElementById('sheet-label-group');
  const sheetLabelInput = document.getElementById('sheet-label-input');
  const bedtimeStartPickerBlock = document.getElementById('bedtime-start-picker-block');
  const bedtimeTimeDivider = document.getElementById('bedtime-time-divider');
  const sheetSleepDuration = document.getElementById('sheet-sleep-duration');
  const sheetBedtimeInput = document.getElementById('sheet-bedtime-input');
  const sheetBedtimeReadout = document.getElementById('sheet-bedtime-readout');
  const primaryTimeLabel = document.getElementById('primary-time-label');
  const sheetPrimaryTimeInput = document.getElementById('sheet-primary-time-input');
  const sheetPrimaryReadout = document.getElementById('sheet-primary-readout');
  const sheetRepeatSummary = document.getElementById('sheet-repeat-summary');
  const sheetDaySelector = document.getElementById('sheet-day-selector');
  const sheetGentleToggle = document.getElementById('sheet-gentle-toggle');
  const sheetGentleControls = document.getElementById('sheet-gentle-controls');
  const sheetGentleDuration = document.getElementById('sheet-gentle-duration');
  const sheetGentleDurationValue = document.getElementById('sheet-gentle-duration-value');
  const sheetVolumeSlider = document.getElementById('sheet-volume-slider');
  const sheetVolumeValue = document.getElementById('sheet-volume-value');
  const sheetSoundPills = document.getElementById('sheet-sound-pills');
  const sheetDeleteBtn = document.getElementById('sheet-delete-btn');
  const sheetCancelBtn = document.getElementById('sheet-cancel-btn');
  const sheetSaveBtn = document.getElementById('sheet-save-btn');

  let lastFocusedElement = null;

  // =========================================================================
  // Time & Formatting Helpers
  // =========================================================================

  function parseTimeToMinutes(timeStr) {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  function minutesToTimeStr(totalMinutes) {
    const normalized = ((totalMinutes % 1440) + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function format12HourParts(timeStr) {
    const [h24, m] = timeStr.split(':').map(Number);
    const meridiem = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return {
      digits: `${h12}:${String(m).padStart(2, '0')}`,
      meridiem,
      full: `${h12}:${String(m).padStart(2, '0')} ${meridiem}`,
    };
  }

  function computeSleepDuration(bedtimeStr, wakeupStr) {
    let diff = parseTimeToMinutes(wakeupStr) - parseTimeToMinutes(bedtimeStr);
    if (diff <= 0) diff += 1440;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return `${hours} hr ${String(mins).padStart(2, '0')} min`;
  }

  function formatDaysSummary(days) {
    if (!days || days.length === 0) return 'Once';
    const sorted = [...days].sort((a, b) => a - b);
    const key = sorted.join(',');
    if (key === '0,1,2,3,4,5,6') return 'Every day';
    if (key === '1,2,3,4,5') return 'Weekdays';
    if (key === '0,6') return 'Weekends';
    return sorted.map((d) => DAY_NAMES[d]).join(', ');
  }

  function minutesUntilNextOccurrence(timeStr, days) {
    const now = new Date();
    const nowDay = now.getDay();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const targetMins = parseTimeToMinutes(timeStr);

    if (!days || days.length === 0) {
      let delta = targetMins - nowMins;
      if (delta <= 0) delta += 1440;
      return delta;
    }

    let best = Infinity;
    for (let offset = 0; offset <= 7; offset += 1) {
      const candidateDay = (nowDay + offset) % 7;
      if (!days.includes(candidateDay)) continue;
      const delta = offset * 1440 + (targetMins - nowMins);
      if (delta > 0 && delta < best) {
        best = delta;
      }
    }
    return best;
  }

  function formatCountdown(totalMins) {
    if (!Number.isFinite(totalMins)) return 'No upcoming alarms';
    const days = Math.floor(totalMins / 1440);
    const rem = totalMins % 1440;
    const hrs = Math.floor(rem / 60);
    const mins = rem % 60;
    if (days >= 1) {
      return `Next alarm in ${days}d ${hrs} hr`;
    }
    if (hrs === 0) {
      return `Next alarm in ${mins} min`;
    }
    if (mins === 0) {
      return `Next alarm in ${hrs} hr`;
    }
    return `Next alarm in ${hrs} hr ${mins} min`;
  }

  function updateSliderVisual(slider, accentVar) {
    const min = Number(slider.min);
    const max = Number(slider.max);
    const val = Number(slider.value);
    const pct = ((val - min) / (max - min)) * 100;
    slider.style.background = `linear-gradient(to right, var(${accentVar}) 0%, var(${accentVar}) ${pct}%, var(--md-sys-color-surface-container-highest) ${pct}%, var(--md-sys-color-surface-container-highest) 100%)`;
  }

  // =========================================================================
  // Theme Management
  // =========================================================================

  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', state.theme);
    const isLight = state.theme === 'light';
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
    themeToggleBtn.setAttribute(
      'aria-label',
      isLight ? 'Switch to dark mode' : 'Switch to light mode'
    );
    themeToggleLabel.textContent = isLight ? 'Light' : 'Dark';

    try {
      localStorage.setItem('pixel-clock-theme', state.theme);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem('pixel-clock-theme');
    } catch (_) {
      saved = null;
    }
    applyTheme(saved === 'light' ? 'light' : 'dark');
  }

  // =========================================================================
  // Main Screen Rendering
  // =========================================================================

  function renderNextAlarmBanner() {
    const candidates = [];
    if (state.bedtime.enabled) {
      candidates.push(minutesUntilNextOccurrence(state.bedtime.wakeup, state.bedtime.days));
    }
    state.alarms.forEach((alarm) => {
      if (alarm.enabled) {
        candidates.push(minutesUntilNextOccurrence(alarm.time, alarm.days));
      }
    });

    if (candidates.length === 0) {
      nextAlarmBanner.textContent = 'All alarms paused';
      return;
    }

    const soonest = Math.min(...candidates);
    nextAlarmBanner.textContent = formatCountdown(soonest);
  }

  function renderBedtimeCard() {
    const b = state.bedtime;
    bedtimeCard.classList.toggle('is-disabled', !b.enabled);
    bedtimeSwitch.checked = b.enabled;

    bedtimeDurationPill.textContent = `${computeSleepDuration(b.bedtime, b.wakeup)} sleep`;
    bedtimeSoundSummary.textContent = b.gentleEnabled
      ? `${b.sound} · Gentle wake`
      : `${b.sound} · Standard wake`;

    const bedParts = format12HourParts(b.bedtime);
    const wakeParts = format12HourParts(b.wakeup);

    bedtimeStartDisplay.innerHTML = `<span class="time-digits">${bedParts.digits}</span><span class="time-meridiem">${bedParts.meridiem}</span>`;
    bedtimeWakeDisplay.innerHTML = `<span class="time-digits">${wakeParts.digits}</span><span class="time-meridiem">${wakeParts.meridiem}</span>`;

    // Sunrise bar scales smoothly with gentle wake duration (5..30 min)
    if (b.gentleEnabled) {
      const widthPct = Math.round(18 + ((b.gentleDuration - 5) / 25) * 44);
      bedtimeSunriseBar.style.width = `${widthPct}%`;
      bedtimeSunriseBar.style.opacity = '1';
      bedtimeGentleChip.classList.remove('is-off');
      bedtimeGentleText.textContent = `${b.gentleDuration} min · ${b.volume}%`;
    } else {
      bedtimeSunriseBar.style.width = '0%';
      bedtimeSunriseBar.style.opacity = '0';
      bedtimeGentleChip.classList.add('is-off');
      bedtimeGentleText.textContent = `Sunrise off · ${b.volume}%`;
    }

    // Day pills
    bedtimeDaysDisplay.innerHTML = DAY_LABELS.map((letter, idx) => {
      const active = b.days.includes(idx);
      return `<span class="day-pill${active ? ' day-pill--active' : ''}" aria-label="${DAY_NAMES[idx]}${active ? ' active' : ''}">${letter}</span>`;
    }).join('');
  }

  function renderAlarmList() {
    const enabledCount = state.alarms.filter((a) => a.enabled).length;
    activeAlarmsCountEl.textContent = `${enabledCount} active`;

    alarmListEl.innerHTML = state.alarms
      .map((alarm) => {
        const t = format12HourParts(alarm.time);
        const daysText = formatDaysSummary(alarm.days);
        const gentleBadge = alarm.gentleEnabled
          ? `<span class="alarm-card__gentle-tag">Sunrise ${alarm.gentleDuration}m</span>`
          : '';

        return `
          <article
            class="alarm-card${alarm.enabled ? ' is-enabled' : ''}"
            role="button"
            tabindex="0"
            data-alarm-id="${alarm.id}"
            aria-label="Edit alarm ${alarm.label || 'Alarm'} at ${t.full}"
          >
            <div class="alarm-card__top">
              <span class="alarm-card__label">${escapeHtml(alarm.label || 'Alarm')}</span>
              ${gentleBadge}
            </div>
            <div class="alarm-card__main">
              <div class="alarm-card__time">
                <span class="time-digits">${t.digits}</span><span class="time-meridiem">${t.meridiem}</span>
              </div>
              <label class="m3-switch" aria-label="Toggle ${escapeHtml(alarm.label || t.full)} alarm">
                <input type="checkbox" class="alarm-toggle-input" data-alarm-id="${alarm.id}" ${alarm.enabled ? 'checked' : ''} />
                <span class="m3-switch__track">
                  <span class="m3-switch__thumb">
                    <svg class="m3-switch__check" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M3.5 8.5L6.5 11.5L12.5 5"></path>
                    </svg>
                  </span>
                </span>
              </label>
            </div>
            <div class="alarm-card__meta">
              <span>${daysText}</span>
              <span>${escapeHtml(alarm.sound)} · ${alarm.volume}%</span>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAll() {
    renderBedtimeCard();
    renderAlarmList();
    renderNextAlarmBanner();
  }

  // =========================================================================
  // Interactive Edit Overlay / Sheet
  // =========================================================================

  function syncSheetUI() {
    if (!state.editing) return;
    const { mode, draft } = state.editing;
    const isBedtime = mode === 'bedtime';

    sheetKicker.textContent = isBedtime ? 'Bedtime Schedule' : mode === 'new' ? 'New Alarm' : 'Alarm';
    sheetTitle.textContent = isBedtime
      ? 'Bedtime & Wake-up'
      : mode === 'new'
        ? 'Add alarm'
        : draft.label || 'Edit alarm';

    sheetEnabledToggle.checked = draft.enabled;
    sheetLabelGroup.hidden = isBedtime;
    bedtimeStartPickerBlock.hidden = !isBedtime;
    bedtimeTimeDivider.hidden = !isBedtime;
    sheetDeleteBtn.hidden = mode !== 'alarm';

    if (isBedtime) {
      primaryTimeLabel.textContent = 'Wake-up time';
      sheetBedtimeInput.value = draft.bedtime;
      sheetBedtimeReadout.textContent = format12HourParts(draft.bedtime).full;
      sheetPrimaryTimeInput.value = draft.wakeup;
      sheetPrimaryReadout.textContent = format12HourParts(draft.wakeup).full;
      sheetSleepDuration.textContent = computeSleepDuration(draft.bedtime, draft.wakeup);
    } else {
      primaryTimeLabel.textContent = 'Alarm time';
      sheetLabelInput.value = draft.label;
      sheetPrimaryTimeInput.value = draft.time;
      sheetPrimaryReadout.textContent = format12HourParts(draft.time).full;
    }

    // Repeat days
    sheetRepeatSummary.textContent = formatDaysSummary(draft.days);
    sheetDaySelector.querySelectorAll('.day-chip').forEach((chip) => {
      const day = Number(chip.dataset.day);
      chip.setAttribute('aria-pressed', String(draft.days.includes(day)));
    });

    // Gentle wake-up controls
    sheetGentleToggle.checked = draft.gentleEnabled;
    sheetGentleControls.classList.toggle('is-disabled', !draft.gentleEnabled);

    sheetGentleDuration.value = String(draft.gentleDuration);
    sheetGentleDurationValue.textContent = `${draft.gentleDuration} min`;
    updateSliderVisual(sheetGentleDuration, '--md-sys-color-tertiary');

    sheetVolumeSlider.value = String(draft.volume);
    sheetVolumeValue.textContent = `${draft.volume}%`;
    updateSliderVisual(sheetVolumeSlider, '--md-sys-color-primary');

    sheetSoundPills.querySelectorAll('.sound-pill').forEach((pill) => {
      pill.setAttribute('aria-checked', String(pill.dataset.sound === draft.sound));
    });
  }

  function openEditOverlay(mode, alarmId = null) {
    lastFocusedElement = document.activeElement;

    if (mode === 'bedtime') {
      state.editing = {
        mode: 'bedtime',
        draft: {
          ...state.bedtime,
          days: [...state.bedtime.days],
        },
      };
    } else if (mode === 'alarm') {
      const found = state.alarms.find((a) => a.id === alarmId);
      if (!found) return;
      state.editing = {
        mode: 'alarm',
        id: found.id,
        draft: {
          ...found,
          days: [...found.days],
        },
      };
    } else {
      state.editing = {
        mode: 'new',
        draft: {
          id: `alarm-${Date.now()}`,
          label: 'New alarm',
          time: '07:30',
          days: [1, 2, 3, 4, 5],
          enabled: true,
          gentleEnabled: true,
          gentleDuration: 10,
          volume: 75,
          sound: 'Warm Dawn',
        },
      };
    }

    syncSheetUI();
    editOverlay.classList.add('is-open');
    editOverlay.setAttribute('aria-hidden', 'false');
    sheetCloseBtn.focus();
  }

  function closeEditOverlay() {
    editOverlay.classList.remove('is-open');
    editOverlay.setAttribute('aria-hidden', 'true');
    state.editing = null;
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function saveEditOverlay() {
    if (!state.editing) return;
    const { mode, id, draft } = state.editing;

    if (mode === 'bedtime') {
      state.bedtime = {
        ...draft,
        days: [...draft.days].sort((a, b) => a - b),
      };
    } else if (mode === 'alarm') {
      const idx = state.alarms.findIndex((a) => a.id === id);
      if (idx !== -1) {
        state.alarms[idx] = {
          ...draft,
          label: draft.label.trim() || 'Alarm',
          days: [...draft.days].sort((a, b) => a - b),
        };
      }
    } else if (mode === 'new') {
      state.alarms.push({
        ...draft,
        label: draft.label.trim() || 'Alarm',
        days: [...draft.days].sort((a, b) => a - b),
      });
    }

    renderAll();
    closeEditOverlay();
  }

  function deleteEditingAlarm() {
    if (!state.editing || state.editing.mode !== 'alarm') return;
    state.alarms = state.alarms.filter((a) => a.id !== state.editing.id);
    renderAll();
    closeEditOverlay();
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================

  themeToggleBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // Bedtime card click & switch toggle
  bedtimeSwitch.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  bedtimeSwitch.addEventListener('change', (e) => {
    state.bedtime.enabled = e.target.checked;
    renderAll();
  });

  bedtimeCard.addEventListener('click', (e) => {
    if (e.target.closest('.m3-switch')) return;
    openEditOverlay('bedtime');
  });

  bedtimeCard.addEventListener('keydown', (e) => {
    if (e.target.closest('.m3-switch')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEditOverlay('bedtime');
    }
  });

  // Alarm list delegation
  alarmListEl.addEventListener('click', (e) => {
    if (e.target.closest('.m3-switch')) return;
    const card = e.target.closest('.alarm-card');
    if (!card) return;
    openEditOverlay('alarm', card.dataset.alarmId);
  });

  alarmListEl.addEventListener('keydown', (e) => {
    if (e.target.closest('.m3-switch')) return;
    const card = e.target.closest('.alarm-card');
    if (!card) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEditOverlay('alarm', card.dataset.alarmId);
    }
  });

  alarmListEl.addEventListener('change', (e) => {
    const input = e.target.closest('.alarm-toggle-input');
    if (!input) return;
    const alarm = state.alarms.find((a) => a.id === input.dataset.alarmId);
    if (!alarm) return;
    alarm.enabled = input.checked;
    renderAll();
  });

  // Add Alarm FAB
  addAlarmBtn.addEventListener('click', () => {
    openEditOverlay('new');
  });

  // Sheet dismissal
  sheetBackdrop.addEventListener('click', closeEditOverlay);
  sheetCloseBtn.addEventListener('click', closeEditOverlay);
  sheetCancelBtn.addEventListener('click', closeEditOverlay);
  sheetSaveBtn.addEventListener('click', saveEditOverlay);
  sheetDeleteBtn.addEventListener('click', deleteEditingAlarm);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editOverlay.classList.contains('is-open')) {
      closeEditOverlay();
    }
  });

  // Sheet interactive controls
  sheetEnabledToggle.addEventListener('change', (e) => {
    if (!state.editing) return;
    state.editing.draft.enabled = e.target.checked;
  });

  sheetLabelInput.addEventListener('input', (e) => {
    if (!state.editing) return;
    state.editing.draft.label = e.target.value;
    if (state.editing.mode !== 'bedtime') {
      sheetTitle.textContent = e.target.value.trim() || (state.editing.mode === 'new' ? 'Add alarm' : 'Edit alarm');
    }
  });

  sheetBedtimeInput.addEventListener('input', (e) => {
    if (!state.editing || !e.target.value) return;
    state.editing.draft.bedtime = e.target.value;
    syncSheetUI();
  });

  sheetPrimaryTimeInput.addEventListener('input', (e) => {
    if (!state.editing || !e.target.value) return;
    if (state.editing.mode === 'bedtime') {
      state.editing.draft.wakeup = e.target.value;
    } else {
      state.editing.draft.time = e.target.value;
    }
    syncSheetUI();
  });

  // +/- 15 min steppers
  editOverlay.addEventListener('click', (e) => {
    const stepper = e.target.closest('.stepper-btn');
    if (!stepper || !state.editing) return;
    const delta = Number(stepper.dataset.delta);
    const target = stepper.dataset.target;

    if (target === 'bedtime' && state.editing.mode === 'bedtime') {
      const next = minutesToTimeStr(parseTimeToMinutes(state.editing.draft.bedtime) + delta);
      state.editing.draft.bedtime = next;
    } else if (target === 'primary') {
      const current = state.editing.mode === 'bedtime' ? state.editing.draft.wakeup : state.editing.draft.time;
      const next = minutesToTimeStr(parseTimeToMinutes(current) + delta);
      if (state.editing.mode === 'bedtime') {
        state.editing.draft.wakeup = next;
      } else {
        state.editing.draft.time = next;
      }
    }
    syncSheetUI();
  });

  // Repeat day toggles & presets
  sheetDaySelector.addEventListener('click', (e) => {
    const chip = e.target.closest('.day-chip');
    if (!chip || !state.editing) return;
    const day = Number(chip.dataset.day);
    const days = state.editing.draft.days;
    const idx = days.indexOf(day);
    if (idx === -1) {
      days.push(day);
    } else {
      days.splice(idx, 1);
    }
    syncSheetUI();
  });

  editOverlay.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('.preset-chip');
    if (!presetBtn || !state.editing) return;
    const preset = presetBtn.dataset.preset;
    if (preset === 'weekdays') state.editing.draft.days = [1, 2, 3, 4, 5];
    else if (preset === 'weekends') state.editing.draft.days = [0, 6];
    else if (preset === 'everyday') state.editing.draft.days = [0, 1, 2, 3, 4, 5, 6];
    syncSheetUI();
  });

  // Gentle wake-up controls
  sheetGentleToggle.addEventListener('change', (e) => {
    if (!state.editing) return;
    state.editing.draft.gentleEnabled = e.target.checked;
    syncSheetUI();
  });

  sheetGentleDuration.addEventListener('input', (e) => {
    if (!state.editing) return;
    state.editing.draft.gentleDuration = Number(e.target.value);
    sheetGentleDurationValue.textContent = `${state.editing.draft.gentleDuration} min`;
    updateSliderVisual(sheetGentleDuration, '--md-sys-color-tertiary');
  });

  sheetVolumeSlider.addEventListener('input', (e) => {
    if (!state.editing) return;
    state.editing.draft.volume = Number(e.target.value);
    sheetVolumeValue.textContent = `${state.editing.draft.volume}%`;
    updateSliderVisual(sheetVolumeSlider, '--md-sys-color-primary');
  });

  sheetSoundPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.sound-pill');
    if (!pill || !state.editing) return;
    state.editing.draft.sound = pill.dataset.sound;
    syncSheetUI();
  });

  // =========================================================================
  // Init
  // =========================================================================

  initTheme();
  renderAll();
})();
