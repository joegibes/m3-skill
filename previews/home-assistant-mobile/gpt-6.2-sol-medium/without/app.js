'use strict';

const entities = {
  climate: { name: 'Thermostat', room: 'Whole home', icon: 'temp', kind: 'climate' },
  light: { name: 'Living room lights', room: 'Living', icon: 'light', kind: 'light' },
  fan: { name: 'Ceiling fan', room: 'Bedroom', icon: 'fan', kind: 'fan' },
  speaker: { name: 'Speaker', room: 'Living', icon: 'speaker', kind: 'speaker' },
  lock: { name: 'Front door', room: 'Entry', icon: 'lock', kind: 'lock' },
};

const defaults = {
  theme: 'light', scene: '',
  climate: { mode: 'Heat', target: 23 },
  light: { on: true, brightness: 72, warmth: 3100, color: '#c69aff', mode: 'warmth' },
  fan: { on: true, speed: 'Medium' },
  speaker: { on: false, volume: 42 },
  lock: { locked: true },
};

const presets = {
  Morning: { light: { on: true, brightness: 90, warmth: 4300, mode: 'warmth' }, climate: { mode: 'Heat', target: 23 }, fan: { on: false }, speaker: { on: false } },
  'Movie night': { light: { on: true, brightness: 22, color: '#a999ff', mode: 'color' }, fan: { on: false }, speaker: { on: true, volume: 30 } },
  Goodnight: { light: { on: false }, climate: { mode: 'Heat', target: 20 }, fan: { on: true, speed: 'Low' }, speaker: { on: false }, lock: { locked: true } },
};

const storageKey = 'at-home-dashboard-v1';
const state = structuredClone(defaults);
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) {
    state.theme = saved.theme === 'dark' ? 'dark' : 'light';
    state.scene = Object.hasOwn(presets, saved.scene) ? saved.scene : '';
    for (const id of Object.keys(entities)) {
      for (const [key, initialValue] of Object.entries(defaults[id])) {
        const savedValue = saved[id]?.[key];
        if (typeof savedValue === typeof initialValue) state[id][key] = savedValue;
      }
    }
    if (!/^#[0-9a-f]{6}$/i.test(state.light.color)) state.light.color = defaults.light.color;
  }
} catch {
  // The dashboard still works when storage is unavailable.
}

const themeButton = document.querySelector('#theme-button');
const grid = document.querySelector('#device-grid');
const sheet = document.querySelector('#control-sheet');
const sheetControls = document.querySelector('#sheet-controls');
const sceneButtons = document.querySelectorAll('[data-scene]');
const roomButtons = document.querySelectorAll('[data-room]');
let currentEntity;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Keep the current session interactive without storage.
  }
}

function icon(name, extraClass = '') {
  return `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function entityIcon(id) {
  return id === 'lock' && !state.lock.locked ? 'unlock' : entities[id].icon;
}

function renderTheme() {
  const dark = state.theme === 'dark';
  document.documentElement.dataset.theme = state.theme;
  document.querySelector('meta[name="theme-color"]').content = dark ? '#1b1723' : '#f9f6fd';
  themeButton.innerHTML = icon(dark ? 'sun' : 'moon');
  themeButton.setAttribute('aria-pressed', dark);
}

const deviceCards = new Map();
for (const [id, entity] of Object.entries(entities)) {
  if (id === 'climate') continue;
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'device entity';
  card.dataset.entity = id;
  card.dataset.kind = entity.kind;
  card.innerHTML = `<span class="device-icon"></span>${icon('arrow', 'device-arrow')}
    <span><span class="device-name">${entity.name}</span><span class="device-detail"></span></span>`;
  grid.append(card);
  deviceCards.set(id, card);
}

function renderDashboard() {
  const { climate, light, fan, speaker, lock } = state;
  const statuses = {
    light: light.on ? `On · ${light.brightness}%` : 'Off',
    fan: fan.on ? `On · ${fan.speed}` : 'Off',
    speaker: speaker.on ? `On · ${speaker.volume}%` : 'Standby',
    lock: lock.locked ? 'Locked' : 'Unlocked',
  };

  for (const [id, card] of deviceCards) {
    card.dataset.active = state[id].on ?? state[id].locked;
    card.querySelector('.device-icon').innerHTML = icon(entityIcon(id));
    card.querySelector('.device-detail').textContent = statuses[id];
  }

  document.querySelector('#climate-detail').textContent = climate.mode === 'Off' ? 'Off' : `${climate.mode} · Set to ${climate.target}°C`;
  const running = [light, fan, speaker].filter(device => device.on).length;
  const deviceStatus = running === 1 ? '1 device on' : `${running} devices on`;
  document.querySelector('#home-status').textContent = `${deviceStatus} · Door ${lock.locked ? 'locked' : 'unlocked'}`;
  for (const button of sceneButtons) button.setAttribute('aria-pressed', button.dataset.scene === state.scene);
}

function toggle(label, value, key, pressed, symbol) {
  return `<button class="setting-button" type="button" data-toggle="${key}" aria-pressed="${pressed}">
    <span>${icon(symbol)}${label}</span><span class="setting-value">${value}</span></button>`;
}

function choices(label, key, options, selected) {
  const buttons = options.map(([value, name]) => `<button type="button" data-choice="${key}" data-value="${value}" aria-pressed="${selected === value}">${name}</button>`);
  return `<div class="segmented" role="group" aria-label="${label}">${buttons.join('')}</div>`;
}

function slider(label, key, min, max, step, value, unit) {
  return `<label class="control-block"><span class="control-caption"><span>${label}</span><output for="control-${key}">${value}${unit}</output></span>
    <input id="control-${key}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-setting="${key}" data-unit="${unit}"></label>`;
}

function renderControls() {
  const entity = entities[currentEntity];
  const settings = state[currentEntity];
  const sheetIcon = document.querySelector('#sheet-icon');
  sheetIcon.innerHTML = icon(entityIcon(currentEntity));
  if (currentEntity === 'climate') delete sheetIcon.dataset.kind;
  else sheetIcon.dataset.kind = entity.kind;

  const power = () => toggle('Power', settings.on ? 'On' : 'Off', 'on', settings.on, 'power');
  switch (currentEntity) {
    case 'light': {
      const mode = choices('Light appearance', 'mode', [['warmth', 'White'], ['color', 'Color']], settings.mode);
      const appearance = settings.mode === 'warmth'
        ? slider('Warmth', 'warmth', 2200, 6500, 100, settings.warmth, ' K')
        : `<label class="control-block control-caption">Light color <input type="color" class="color-input" data-setting="color" value="${settings.color}"></label>`;
      sheetControls.innerHTML = power() + slider('Brightness', 'brightness', 1, 100, 1, settings.brightness, '%') + `<div>${mode}${appearance}</div>`;
      break;
    }
    case 'fan':
      sheetControls.innerHTML = power() + `<div class="control-block"><span class="control-caption">Fan speed</span>${choices('Fan speed', 'speed', [['Low', 'Low'], ['Medium', 'Medium'], ['High', 'High']], settings.speed)}</div>`;
      break;
    case 'speaker':
      sheetControls.innerHTML = power() + slider('Volume', 'volume', 0, 100, 1, settings.volume, '%');
      break;
    case 'lock':
      sheetControls.innerHTML = toggle('Door lock', settings.locked ? 'Locked' : 'Unlocked', 'locked', settings.locked, entityIcon(currentEntity));
      break;
    case 'climate':
      sheetControls.innerHTML = `<div class="control-block"><span class="control-caption">Target temperature</span>
        <div class="temperature-controls">
          <button type="button" class="theme-button" data-adjust="-1" aria-label="Lower target temperature" ${settings.target <= 16 ? 'disabled' : ''}>${icon('minus')}</button>
          <output aria-label="Target temperature" aria-live="polite">${settings.target}°C</output>
          <button type="button" class="theme-button" data-adjust="1" aria-label="Raise target temperature" ${settings.target >= 30 ? 'disabled' : ''}>${icon('plus')}</button>
        </div></div>
        <div class="control-block"><span class="control-caption">Mode</span>${choices('Thermostat mode', 'mode', [['Heat', 'Heat'], ['Cool', 'Cool'], ['Off', 'Off']], settings.mode)}</div>`;
      break;
  }
}

function updateSetting(key, value) {
  state[currentEntity][key] = value;
  state.scene = '';
  renderDashboard();
  save();
}

themeButton.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  renderTheme();
  save();
});

for (const button of roomButtons) {
  button.addEventListener('click', () => {
    const room = button.dataset.room;
    for (const filter of roomButtons) filter.setAttribute('aria-pressed', filter === button);
    for (const [id, card] of deviceCards) card.hidden = room !== 'All' && entities[id].room !== room;
  });
}

for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    const scene = button.dataset.scene;
    for (const [id, settings] of Object.entries(presets[scene])) Object.assign(state[id], settings);
    state.scene = scene;
    document.querySelector('#scene-status').textContent = `${scene} scene applied`;
    renderDashboard();
    save();
  });
}

document.querySelector('.dashboard').addEventListener('click', event => {
  const card = event.target.closest('[data-entity]');
  if (!card) return;
  currentEntity = card.dataset.entity;
  const { name, room } = entities[currentEntity];
  document.querySelector('#sheet-title').textContent = name;
  document.querySelector('#sheet-room').textContent = room;
  renderControls();
  sheet.showModal();
});

document.querySelector('#sheet-close').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', event => {
  if (event.target !== sheet) return;
  const bounds = sheet.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX >= bounds.right || event.clientY < bounds.top || event.clientY >= bounds.bottom) sheet.close();
});

sheetControls.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { toggle: key, choice, value, adjust } = button.dataset;
  let focusSelector;
  if (key) {
    updateSetting(key, !state[currentEntity][key]);
    focusSelector = `[data-toggle="${key}"]`;
  } else if (choice) {
    updateSetting(choice, value);
    focusSelector = `[data-choice="${choice}"][data-value="${value}"]`;
  } else if (adjust) {
    updateSetting('target', state.climate.target + Number(adjust));
    renderControls();
    const sameDirection = sheetControls.querySelector(`[data-adjust="${adjust}"]:not(:disabled)`);
    const oppositeDirection = sheetControls.querySelector(`[data-adjust="${-Number(adjust)}"]`);
    (sameDirection ?? oppositeDirection).focus();
    return;
  }
  if (!focusSelector) return;
  renderControls();
  sheetControls.querySelector(focusSelector)?.focus();
});

sheetControls.addEventListener('input', event => {
  const input = event.target;
  const key = input.dataset.setting;
  if (!key) return;
  const value = input.type === 'range' ? input.valueAsNumber : input.value;
  if (input.type === 'range') input.parentElement.querySelector('output').textContent = `${value}${input.dataset.unit}`;
  updateSetting(key, value);
});

renderTheme();
renderDashboard();
