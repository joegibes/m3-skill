const state = {
  stepsToday: 6840,
  stepTarget: 8000,
  activeMinutesToday: 38,
  activeMinutesGoal: 45,
  sleep: "7h 24m",
  heartRateResting: 64,
  remindersEnabled: true,
  focus: "Walk",
};

const presets = [
  { id: "light", label: "Light", stepTarget: 6000, activeMinutesGoal: 30 },
  { id: "standard", label: "Standard", stepTarget: 8000, activeMinutesGoal: 45 },
  { id: "push", label: "Push", stepTarget: 10000, activeMinutesGoal: 60 },
];

const focusOptions = [
  { label: "Walk", icon: "directions_walk" },
  { label: "Run", icon: "directions_run" },
  { label: "Cycle", icon: "directions_bike" },
];

const sheet = document.querySelector("#goal-sheet");
const stepsGoalCard = document.querySelector("#steps-goal-card");
const activeMinutesRow = document.querySelector("#active-minutes-row");
const activityFocusRow = document.querySelector("#activity-focus-row");

const stepTargetInput = document.querySelector("#step-target");
const activeTargetInput = document.querySelector("#active-target");
const reminderSwitch = document.querySelector("#reminder-switch");
const focusChoicesEl = document.querySelector("#focus-choices");
const presetsEl = document.querySelector("#goal-presets");

const formatNumber = n => n.toLocaleString("en-US");

function setSliderTrack(input) {
  const slider = input.closest(".m3e-slider");
  if (!slider) return;
  const pct = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100;
  slider.style.setProperty("--m3e-position", pct + "%");
}

const presetButtons = presets.map(preset => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "m3e-button";
  btn.textContent = preset.label;
  btn.addEventListener("click", () => {
    state.stepTarget = preset.stepTarget;
    state.activeMinutesGoal = preset.activeMinutesGoal;
    render();
  });
  presetsEl.append(btn);
  return { preset, btn };
});

const focusRadios = focusOptions.map(option => {
  const label = document.createElement("label");
  label.className = "m3e-choice";
  const radio = document.createElement("input");
  radio.type = "radio";
  radio.name = "activity-focus";
  radio.value = option.label;
  radio.addEventListener("change", () => {
    if (radio.checked) {
      state.focus = option.label;
      render();
    }
  });
  label.append(radio, option.label);
  focusChoicesEl.append(label);
  return { option, radio };
});

function render() {
  const pct = Math.min(100, Math.round((state.stepsToday / state.stepTarget) * 100));
  const remaining = Math.max(0, state.stepTarget - state.stepsToday);

  document.querySelector("#steps-count").textContent = formatNumber(state.stepsToday);
  document.querySelector("#steps-target-label").textContent = `/ ${formatNumber(state.stepTarget)}`;
  const meter = document.querySelector("#steps-meter");
  meter.max = state.stepTarget;
  meter.value = Math.min(state.stepsToday, state.stepTarget);
  document.querySelector("#steps-status").textContent = remaining === 0
    ? `Target met · ${pct}%`
    : `${formatNumber(remaining)} left · ${pct}%`;

  const activeMet = state.activeMinutesToday >= state.activeMinutesGoal;
  activeMinutesRow.dataset.active = String(activeMet);
  document.querySelector("#active-minutes-value").textContent =
    `${state.activeMinutesToday} / ${state.activeMinutesGoal} min`;

  document.querySelector("#sleep-value").textContent = state.sleep;
  document.querySelector("#heart-rate-value").textContent = `${state.heartRateResting} bpm resting`;

  activityFocusRow.dataset.active = String(state.remindersEnabled);
  const focusObj = focusOptions.find(o => o.label === state.focus) ?? focusOptions[0];
  document.querySelector("#focus-row-icon").dataset.icon = focusObj.icon;
  document.querySelector("#focus-value").textContent =
    `${state.focus} · ${state.remindersEnabled ? "Reminders on" : "Reminders off"}`;

  presetButtons.forEach(({ preset, btn }) => {
    const matches = state.stepTarget === preset.stepTarget && state.activeMinutesGoal === preset.activeMinutesGoal;
    btn.setAttribute("aria-pressed", String(matches));
  });

  stepTargetInput.value = String(state.stepTarget);
  setSliderTrack(stepTargetInput);
  document.querySelector("#step-target-value").value = `${formatNumber(state.stepTarget)} steps`;

  activeTargetInput.value = String(state.activeMinutesGoal);
  setSliderTrack(activeTargetInput);
  document.querySelector("#active-target-value").value = `${state.activeMinutesGoal} min`;

  focusRadios.forEach(({ option, radio }) => {
    radio.checked = option.label === state.focus;
  });

  reminderSwitch.checked = state.remindersEnabled;
}

function openSheet() {
  render();
  sheet.showModal();
}

stepsGoalCard.addEventListener("click", openSheet);
activeMinutesRow.addEventListener("click", openSheet);
activityFocusRow.addEventListener("click", openSheet);

stepTargetInput.addEventListener("input", () => {
  state.stepTarget = stepTargetInput.valueAsNumber;
  render();
});

activeTargetInput.addEventListener("input", () => {
  state.activeMinutesGoal = activeTargetInput.valueAsNumber;
  render();
});

reminderSwitch.addEventListener("change", () => {
  state.remindersEnabled = reminderSwitch.checked;
  render();
});

render();
