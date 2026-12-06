(() => {
  'use strict';

  const RING_CIRCUMFERENCE = 2 * Math.PI * 48; // 301.59

  const state = {
    theme: 'light',
    currentSteps: 7420,
    stepGoal: 10000,
    currentActiveMinutes: 42,
    activeGoal: 45,
    activityFocus: 'Walking',
    reminderEnabled: true,
  };

  let draft = { ...state };

  const focusIcons = {
    Walking: 'directions_walk',
    Running: 'directions_run',
    Cycling: 'directions_bike',
    Yoga: 'self_improvement',
  };

  // DOM Elements
  const rootEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = themeToggleBtn.querySelector('.theme-icon');

  const stepsGoalCard = document.getElementById('steps-goal-card');
  const stepsTargetDisplay = document.getElementById('steps-target-display');
  const stepsRemainingDisplay = document.getElementById('steps-remaining-display');
  const stepsProgressbar = document.getElementById('steps-progressbar');
  const stepsBarFill = document.getElementById('steps-bar-fill');
  const stepsPctDisplay = document.getElementById('steps-pct-display');
  const stepsRingArc = document.getElementById('steps-ring-arc');
  const focusBadgeLabel = document.getElementById('focus-badge-label');
  const focusBadgeIcon = document.querySelector('.hero-card__badge .material-symbols-rounded');
  const reminderDot = document.getElementById('reminder-dot');
  const reminderText = document.getElementById('reminder-text');

  const activeGoalTag = document.getElementById('active-goal-tag');
  const activeMeterFill = document.getElementById('active-meter-fill');
  const activeHint = document.getElementById('active-hint');

  const sheetBackdrop = document.getElementById('sheet-backdrop');
  const goalEditSheet = document.getElementById('goal-edit-sheet');
  const sheetCloseBtn = document.getElementById('sheet-close-btn');
  const sheetCancelBtn = document.getElementById('sheet-cancel-btn');
  const sheetSaveBtn = document.getElementById('sheet-save-btn');

  const stepTargetSlider = document.getElementById('step-target-slider');
  const sliderValueBadge = document.getElementById('slider-value-badge');
  const activeMinusBtn = document.getElementById('active-minus-btn');
  const activePlusBtn = document.getElementById('active-plus-btn');
  const activeGoalInputDisplay = document.getElementById('active-goal-input-display');
  const focusChips = Array.from(document.querySelectorAll('#activity-focus-group .filter-chip'));
  const reminderSwitch = document.getElementById('reminder-switch');

  function formatNumber(num) {
    return num.toLocaleString('en-US');
  }

  // Theme Management
  function applyTheme(theme) {
    state.theme = theme;
    rootEl.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    themeIcon.textContent = isDark ? 'light_mode' : 'dark_mode';
  }

  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });

  // Render Today Overview
  function renderOverview() {
    const pctRaw = (state.currentSteps / state.stepGoal) * 100;
    const pctClamped = Math.min(100, Math.max(0, pctRaw));
    const pctRounded = Math.round(pctClamped);
    const remaining = Math.max(0, state.stepGoal - state.currentSteps);

    stepsTargetDisplay.textContent = formatNumber(state.stepGoal);
    stepsRemainingDisplay.textContent = remaining === 0 ? 'Goal reached!' : `${formatNumber(remaining)} left`;
    stepsBarFill.style.width = `${pctClamped.toFixed(1)}%`;
    stepsPctDisplay.textContent = `${pctRounded}%`;
    stepsProgressbar.setAttribute('aria-valuenow', String(pctRounded));

    const offset = RING_CIRCUMFERENCE * (1 - pctClamped / 100);
    stepsRingArc.style.strokeDashoffset = offset.toFixed(2);

    focusBadgeLabel.textContent = `${state.activityFocus} Focus`;
    focusBadgeIcon.textContent = focusIcons[state.activityFocus] || 'directions_walk';

    reminderDot.classList.toggle('is-on', state.reminderEnabled);
    reminderText.textContent = state.reminderEnabled ? '7:30 PM' : 'Off';

    // Active Minutes
    const activePct = Math.min(100, (state.currentActiveMinutes / state.activeGoal) * 100);
    const activeRemaining = Math.max(0, state.activeGoal - state.currentActiveMinutes);
    activeGoalTag.textContent = `${state.currentActiveMinutes} / ${state.activeGoal}m`;
    activeMeterFill.style.width = `${activePct.toFixed(1)}%`;
    activeHint.textContent =
      activeRemaining === 0 ? 'Daily target complete!' : `${activeRemaining} min to daily target`;
  }

  // Sync Draft Controls in Sheet
  function syncSheetControls() {
    stepTargetSlider.value = String(draft.stepGoal);
    sliderValueBadge.textContent = formatNumber(draft.stepGoal);
    activeGoalInputDisplay.textContent = `${draft.activeGoal} min`;

    focusChips.forEach((chip) => {
      const selected = chip.dataset.focus === draft.activityFocus;
      chip.classList.toggle('is-selected', selected);
      chip.setAttribute('aria-checked', String(selected));
    });

    reminderSwitch.classList.toggle('is-checked', draft.reminderEnabled);
    reminderSwitch.setAttribute('aria-checked', String(draft.reminderEnabled));
  }

  // Open / Close Edit Sheet
  function openSheet() {
    draft = { ...state };
    syncSheetControls();
    sheetBackdrop.classList.add('is-open');
    goalEditSheet.classList.add('is-open');
    sheetBackdrop.setAttribute('aria-hidden', 'false');
    goalEditSheet.setAttribute('aria-hidden', 'false');
    stepsGoalCard.setAttribute('aria-expanded', 'true');
  }

  function closeSheet() {
    sheetBackdrop.classList.remove('is-open');
    goalEditSheet.classList.remove('is-open');
    sheetBackdrop.setAttribute('aria-hidden', 'true');
    goalEditSheet.setAttribute('aria-hidden', 'true');
    stepsGoalCard.setAttribute('aria-expanded', 'false');
  }

  stepsGoalCard.addEventListener('click', openSheet);
  sheetCloseBtn.addEventListener('click', closeSheet);
  sheetCancelBtn.addEventListener('click', closeSheet);
  sheetBackdrop.addEventListener('click', closeSheet);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && goalEditSheet.classList.contains('is-open')) {
      closeSheet();
    }
  });

  // Draft Control Listeners
  stepTargetSlider.addEventListener('input', () => {
    draft.stepGoal = Number(stepTargetSlider.value);
    sliderValueBadge.textContent = formatNumber(draft.stepGoal);
  });

  activeMinusBtn.addEventListener('click', () => {
    draft.activeGoal = Math.max(15, draft.activeGoal - 5);
    activeGoalInputDisplay.textContent = `${draft.activeGoal} min`;
  });

  activePlusBtn.addEventListener('click', () => {
    draft.activeGoal = Math.min(120, draft.activeGoal + 5);
    activeGoalInputDisplay.textContent = `${draft.activeGoal} min`;
  });

  focusChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      draft.activityFocus = chip.dataset.focus || 'Walking';
      syncSheetControls();
    });
  });

  reminderSwitch.addEventListener('click', () => {
    draft.reminderEnabled = !draft.reminderEnabled;
    syncSheetControls();
  });

  sheetSaveBtn.addEventListener('click', () => {
    state.stepGoal = draft.stepGoal;
    state.activeGoal = draft.activeGoal;
    state.activityFocus = draft.activityFocus;
    state.reminderEnabled = draft.reminderEnabled;
    renderOverview();
    closeSheet();
  });

  // Initial Render
  applyTheme('light');
  renderOverview();
})();
