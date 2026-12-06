(() => {
  'use strict';

  const LIGHT_SWATCHES = [
    { name: 'Warm Amber', hex: '#FFB347' },
    { name: 'Soft Coral', hex: '#FF8A7A' },
    { name: 'Daylight', hex: '#FFE7B8' },
    { name: 'Cool Sky', hex: '#8CC8FF' },
    { name: 'Lavender', hex: '#C7A6FF' },
    { name: 'Mint', hex: '#88E5B8' },
  ];

  const TRACKS = [
    { title: 'Ambient Focus', artist: 'Nordic Modular · Living Room' },
    { title: 'Late Night Lo-Fi', artist: 'Mellow Tape · Sonos' },
    { title: 'Sunday Morning', artist: 'Acoustic Sessions · Studio' },
  ];

  const state = {
    theme: 'light',
    activeRoom: 'all',
    activeScene: null,
    openEntityId: null,
    climate: {
      id: 'climate_nest',
      name: 'Nest Thermostat',
      room: 'Living Room',
      type: 'thermostat',
      currentTemp: 21.5,
      targetTemp: 22.0,
      humidity: 46,
      mode: 'heat', // heat | cool | eco | off
    },
    scenes: [
      { id: 'morning', name: 'Morning', icon: 'wb_sunny' },
      { id: 'focus', name: 'Focus', icon: 'bolt' },
      { id: 'movie', name: 'Movie', icon: 'movie' },
      { id: 'goodnight', name: 'Night', icon: 'bedtime' },
    ],
    entities: [
      {
        id: 'light_living',
        name: 'Living Room Arc',
        room: 'Living Room',
        type: 'light',
        icon: 'floor_lamp',
        on: true,
        brightness: 78,
        kelvin: 2900,
        color: '#FFB347',
      },
      {
        id: 'light_kitchen',
        name: 'Kitchen Pendant',
        room: 'Kitchen',
        type: 'light',
        icon: 'lightbulb',
        on: true,
        brightness: 100,
        kelvin: 4600,
        color: '#FFE7B8',
      },
      {
        id: 'light_bedroom',
        name: 'Bedroom Lamp',
        room: 'Bedroom',
        type: 'light',
        icon: 'bedtime',
        on: true,
        brightness: 45,
        kelvin: 2500,
        color: '#FF8A7A',
      },
      {
        id: 'light_desk',
        name: 'Desk Lightbar',
        room: 'Living Room',
        type: 'light',
        icon: 'desk',
        on: false,
        brightness: 65,
        kelvin: 5200,
        color: '#8CC8FF',
      },
      {
        id: 'fan_living',
        name: 'Ceiling Fan',
        room: 'Living Room',
        type: 'fan',
        icon: 'mode_fan',
        on: true,
        speed: 'Med', // Low | Med | High
        oscillate: true,
      },
      {
        id: 'speaker_living',
        name: 'Sonos Living',
        room: 'Living Room',
        type: 'speaker',
        icon: 'speaker',
        on: true,
        playing: true,
        volume: 42,
        muted: false,
        trackIndex: 0,
      },
      {
        id: 'lock_front',
        name: 'Front Door',
        room: 'Entry',
        type: 'lock',
        icon: 'lock',
        locked: true,
        battery: 88,
        lastChanged: 'Today, 08:14 AM',
      },
      {
        id: 'purifier_bed',
        name: 'Air Purifier',
        room: 'Bedroom',
        type: 'purifier',
        icon: 'air_purifier_gen',
        on: true,
        mode: 'Auto', // Sleep | Auto | Turbo
        pm25: 6,
      },
    ],
  };

  // DOM References
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const homeSummary = document.getElementById('homeSummary');
  const scenesGrid = document.getElementById('scenesGrid');
  const activeSceneLabel = document.getElementById('activeSceneLabel');
  const climateContainer = document.getElementById('climateContainer');
  const lightsGrid = document.getElementById('lightsGrid');
  const devicesGrid = document.getElementById('devicesGrid');
  const devicesMeta = document.getElementById('devicesMeta');
  const allLightsOffBtn = document.getElementById('allLightsOffBtn');
  const snackbar = document.getElementById('snackbar');
  const snackbarText = document.getElementById('snackbarText');

  const sheetScrim = document.getElementById('sheetScrim');
  const controlSheet = document.getElementById('controlSheet');
  const sheetCloseBtn = document.getElementById('sheetCloseBtn');
  const sheetAvatar = document.getElementById('sheetAvatar');
  const sheetIcon = document.getElementById('sheetIcon');
  const sheetTitle = document.getElementById('sheetTitle');
  const sheetSubtitle = document.getElementById('sheetSubtitle');
  const sheetBody = document.getElementById('sheetBody');

  let snackbarTimer = null;

  function showToast(message) {
    snackbarText.textContent = message;
    snackbar.classList.add('is-visible');
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(() => {
      snackbar.classList.remove('is-visible');
    }, 2200);
  }

  function findEntity(id) {
    if (id === state.climate.id) return state.climate;
    return state.entities.find((item) => item.id === id) || null;
  }

  function applyTheme(nextTheme) {
    state.theme = nextTheme;
    htmlEl.setAttribute('data-theme', nextTheme);
    themeIcon.textContent = nextTheme === 'dark' ? 'light_mode' : 'dark_mode';
    try {
      localStorage.setItem('m3_ha_theme', nextTheme);
    } catch (_) {
      // Ignore storage errors in sandboxed contexts
    }
  }

  function updateSummary() {
    const lights = state.entities.filter((e) => e.type === 'light');
    const lightsOn = lights.filter((e) => e.on).length;
    const lock = state.entities.find((e) => e.id === 'lock_front');
    const lockText = lock && lock.locked ? 'Front door locked' : 'Front door unlocked';
    homeSummary.textContent = `${lightsOn} light${lightsOn === 1 ? '' : 's'} on · ${state.climate.currentTemp.toFixed(1)}°C · ${lockText}`;

    const activeDevices = state.entities.filter((e) => {
      if (e.type === 'light') return false;
      if (e.type === 'lock') return !e.locked;
      return e.on;
    }).length;
    devicesMeta.textContent = `${activeDevices} active`;
  }

  function renderScenes() {
    scenesGrid.innerHTML = '';
    state.scenes.forEach((scene) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scene-pill${state.activeScene === scene.id ? ' is-active' : ''}`;
      btn.innerHTML = `
        <span class="material-symbols-rounded scene-pill__icon">${scene.icon}</span>
        <span class="scene-pill__label">${scene.name}</span>
      `;
      btn.addEventListener('click', () => activateScene(scene.id));
      scenesGrid.appendChild(btn);
    });

    const activeObj = state.scenes.find((s) => s.id === state.activeScene);
    activeSceneLabel.textContent = activeObj ? activeObj.name : 'Custom';
  }

  function activateScene(sceneId) {
    state.activeScene = sceneId;
    const setLight = (id, on, brightness, color, kelvin) => {
      const light = findEntity(id);
      if (!light) return;
      light.on = on;
      if (brightness !== undefined) light.brightness = brightness;
      if (color) light.color = color;
      if (kelvin) light.kelvin = kelvin;
    };

    const speaker = findEntity('speaker_living');
    const lock = findEntity('lock_front');
    const purifier = findEntity('purifier_bed');

    if (sceneId === 'morning') {
      setLight('light_living', true, 85, '#FFE7B8', 4200);
      setLight('light_kitchen', true, 100, '#FFE7B8', 4800);
      setLight('light_bedroom', true, 60, '#FFB347', 3200);
      setLight('light_desk', false);
      state.climate.mode = 'heat';
      state.climate.targetTemp = 21.5;
      if (speaker) {
        speaker.on = true;
        speaker.playing = true;
        speaker.trackIndex = 2;
      }
      showToast('Morning scene activated');
    } else if (sceneId === 'focus') {
      setLight('light_living', true, 70, '#8CC8FF', 5000);
      setLight('light_kitchen', false);
      setLight('light_bedroom', false);
      setLight('light_desk', true, 95, '#8CC8FF', 5400);
      state.climate.mode = 'eco';
      state.climate.targetTemp = 20.5;
      if (speaker) {
        speaker.on = true;
        speaker.playing = true;
        speaker.trackIndex = 0;
      }
      showToast('Focus scene activated');
    } else if (sceneId === 'movie') {
      setLight('light_living', true, 24, '#FF8A7A', 2400);
      setLight('light_kitchen', false);
      setLight('light_bedroom', false);
      setLight('light_desk', false);
      state.climate.mode = 'heat';
      state.climate.targetTemp = 22.0;
      if (speaker) {
        speaker.on = true;
        speaker.playing = false;
      }
      showToast('Movie Night scene activated');
    } else if (sceneId === 'goodnight') {
      setLight('light_living', false);
      setLight('light_kitchen', false);
      setLight('light_bedroom', true, 15, '#FFB347', 2200);
      setLight('light_desk', false);
      state.climate.mode = 'eco';
      state.climate.targetTemp = 19.0;
      if (lock) {
        lock.locked = true;
        lock.lastChanged = 'Just now';
      }
      if (purifier) {
        purifier.on = true;
        purifier.mode = 'Sleep';
      }
      if (speaker) speaker.playing = false;
      showToast('Goodnight: lights dimmed & front door locked');
    }

    renderAll();
  }

  function renderClimate() {
    const c = state.climate;
    const modeMap = {
      heat: { label: 'Heating', icon: 'local_fire_department', cls: 'is-heating' },
      cool: { label: 'Cooling', icon: 'ac_unit', cls: 'is-cooling' },
      eco: { label: 'Eco', icon: 'eco', cls: '' },
      off: { label: 'Off', icon: 'power_settings_new', cls: '' },
    };
    const info = modeMap[c.mode];

    climateContainer.innerHTML = `
      <article class="climate-card ${info.cls}" id="climateHeroCard" tabindex="0" role="button" aria-label="Open thermostat controls">
        <div class="climate-card__info">
          <span class="climate-card__mode-pill">
            <span class="material-symbols-rounded">${info.icon}</span>
            <span>${info.label} · ${c.humidity}% RH</span>
          </span>
          <div class="climate-card__temps">
            <span class="climate-card__target">${c.mode === 'off' ? 'Off' : `${c.targetTemp.toFixed(1)}°`}</span>
            <span class="climate-card__current">Indoor ${c.currentTemp.toFixed(1)}°C</span>
          </div>
        </div>
        <div class="climate-card__controls">
          <button type="button" class="stepper-btn" data-temp-delta="-0.5" aria-label="Decrease target temperature">
            <span class="material-symbols-rounded">remove</span>
          </button>
          <button type="button" class="stepper-btn" data-temp-delta="0.5" aria-label="Increase target temperature">
            <span class="material-symbols-rounded">add</span>
          </button>
        </div>
      </article>
    `;

    const card = document.getElementById('climateHeroCard');
    card.addEventListener('click', (e) => {
      const stepper = e.target.closest('[data-temp-delta]');
      if (stepper) {
        e.stopPropagation();
        adjustTargetTemp(parseFloat(stepper.dataset.tempDelta));
        return;
      }
      openControlSheet(c.id);
    });
  }

  function adjustTargetTemp(delta) {
    if (state.climate.mode === 'off') state.climate.mode = 'heat';
    state.climate.targetTemp = Math.min(28, Math.max(15, +(state.climate.targetTemp + delta).toFixed(1)));
    state.activeScene = null;
    renderAll();
    if (state.openEntityId === state.climate.id) {
      renderSheetContent(state.climate);
    }
  }

  function getEntityStatusText(entity) {
    if (entity.type === 'light') {
      return entity.on ? `${entity.brightness}% · ${entity.kelvin}K` : 'Off';
    }
    if (entity.type === 'fan') {
      return entity.on ? `${entity.speed}${entity.oscillate ? ' · Oscillating' : ''}` : 'Off';
    }
    if (entity.type === 'speaker') {
      if (!entity.on) return 'Standby';
      return entity.playing ? `Playing · ${entity.volume}%` : `Paused · ${entity.volume}%`;
    }
    if (entity.type === 'lock') {
      return entity.locked ? `Locked · ${entity.battery}%` : `Unlocked · ${entity.battery}%`;
    }
    if (entity.type === 'purifier') {
      return entity.on ? `${entity.mode} · PM2.5 ${entity.pm25}` : 'Off';
    }
    return '';
  }

  function createEntityCard(entity) {
    const card = document.createElement('article');
    const isActive = entity.type === 'lock' ? entity.locked : entity.on;
    const lockUnlockedClass = entity.type === 'lock' && !entity.locked ? ' is-unlocked' : '';

    card.className = `entity-card${isActive ? ' is-on' : ''}${lockUnlockedClass}`;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${entity.name}, ${getEntityStatusText(entity)}. Tap to open controls.`);

    const fillStyle =
      entity.type === 'light' && entity.on
        ? `style="width: ${entity.brightness}%; background: ${entity.color};"`
        : 'style="width: 0%;"';

    const iconStyle =
      entity.type === 'light' && entity.on
        ? `style="background: ${entity.color}; color: #1a1b21;"`
        : '';

    const dotMarkup =
      entity.type === 'light'
        ? `<span class="entity-dot" style="background: ${entity.on ? entity.color : 'var(--md-outline-variant)'};"></span>`
        : `<span class="material-symbols-rounded" style="font-size: 16px; color: var(--md-on-surface-variant);">chevron_right</span>`;

    const iconName =
      entity.type === 'lock' ? (entity.locked ? 'lock' : 'lock_open') : entity.icon;

    card.innerHTML = `
      <div class="entity-card__fill" ${fillStyle}></div>
      <div class="entity-card__top">
        <button type="button" class="entity-icon-btn" ${iconStyle} aria-label="Quick toggle ${entity.name}">
          <span class="material-symbols-rounded">${iconName}</span>
        </button>
        ${dotMarkup}
      </div>
      <div class="entity-card__meta">
        <div class="entity-card__name">${entity.name}</div>
        <div class="entity-card__state">${getEntityStatusText(entity)}</div>
      </div>
    `;

    const quickBtn = card.querySelector('.entity-icon-btn');
    quickBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      quickToggleEntity(entity.id);
    });

    card.addEventListener('click', () => openControlSheet(entity.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openControlSheet(entity.id);
      }
    });

    return card;
  }

  function quickToggleEntity(id) {
    const entity = findEntity(id);
    if (!entity) return;
    state.activeScene = null;

    if (entity.type === 'lock') {
      entity.locked = !entity.locked;
      entity.lastChanged = 'Just now';
      showToast(`${entity.name} ${entity.locked ? 'locked' : 'unlocked'}`);
    } else if (entity.type === 'speaker') {
      if (!entity.on) {
        entity.on = true;
        entity.playing = true;
      } else {
        entity.playing = !entity.playing;
      }
    } else {
      entity.on = !entity.on;
    }
    renderAll();
  }

  function renderEntities() {
    lightsGrid.innerHTML = '';
    devicesGrid.innerHTML = '';

    const matchesRoom = (item) => state.activeRoom === 'all' || item.room === state.activeRoom;

    const lights = state.entities.filter((e) => e.type === 'light' && matchesRoom(e));
    const others = state.entities.filter((e) => e.type !== 'light' && matchesRoom(e));

    lights.forEach((light) => lightsGrid.appendChild(createEntityCard(light)));
    others.forEach((device) => devicesGrid.appendChild(createEntityCard(device)));

    if (lights.length === 0) {
      lightsGrid.innerHTML = `<p style="grid-column: 1/-1; font-size: 13px; color: var(--md-on-surface-variant);">No lights in ${state.activeRoom}.</p>`;
    }
    if (others.length === 0) {
      devicesGrid.innerHTML = `<p style="grid-column: 1/-1; font-size: 13px; color: var(--md-on-surface-variant);">No other devices in ${state.activeRoom}.</p>`;
    }
  }

  /* ========================================================================
     Entity Control Overlay (Modal Bottom Sheet)
     ======================================================================== */

  function openControlSheet(entityId) {
    const entity = findEntity(entityId);
    if (!entity) return;

    state.openEntityId = entityId;
    renderSheetContent(entity);

    sheetScrim.classList.add('is-open');
    controlSheet.classList.add('is-open');
    sheetScrim.setAttribute('aria-hidden', 'false');
    controlSheet.setAttribute('aria-hidden', 'false');
  }

  function closeControlSheet() {
    state.openEntityId = null;
    sheetScrim.classList.remove('is-open');
    controlSheet.classList.remove('is-open');
    sheetScrim.setAttribute('aria-hidden', 'true');
    controlSheet.setAttribute('aria-hidden', 'true');
  }

  function renderSheetContent(entity) {
    sheetTitle.textContent = entity.name;

    if (entity.type === 'thermostat') {
      sheetIcon.textContent = 'thermostat';
      sheetAvatar.style.background = 'var(--md-tertiary-container)';
      sheetAvatar.style.color = 'var(--md-on-tertiary-container)';
      sheetSubtitle.textContent = `${entity.room} · Indoor ${entity.currentTemp.toFixed(1)}°C`;
      renderThermostatSheet(entity);
      return;
    }

    sheetSubtitle.textContent = `${entity.room} · ${getEntityStatusText(entity)}`;

    if (entity.type === 'light') {
      sheetIcon.textContent = entity.icon;
      sheetAvatar.style.background = entity.on ? entity.color : 'var(--md-surface-container-highest)';
      sheetAvatar.style.color = entity.on ? '#1a1b21' : 'var(--md-on-surface-variant)';
      renderLightSheet(entity);
    } else if (entity.type === 'fan' || entity.type === 'purifier') {
      sheetIcon.textContent = entity.icon;
      sheetAvatar.style.background = 'var(--md-primary-container)';
      sheetAvatar.style.color = 'var(--md-on-primary-container)';
      renderAirSheet(entity);
    } else if (entity.type === 'speaker') {
      sheetIcon.textContent = entity.icon;
      sheetAvatar.style.background = 'var(--md-primary-container)';
      sheetAvatar.style.color = 'var(--md-on-primary-container)';
      renderSpeakerSheet(entity);
    } else if (entity.type === 'lock') {
      sheetIcon.textContent = entity.locked ? 'lock' : 'lock_open';
      sheetAvatar.style.background = entity.locked ? 'var(--md-primary-container)' : 'var(--md-warning-container)';
      sheetAvatar.style.color = entity.locked ? 'var(--md-on-primary-container)' : 'var(--md-on-warning-container)';
      renderLockSheet(entity);
    }
  }

  function renderLightSheet(light) {
    const presets = [25, 50, 75, 100];
    sheetBody.innerHTML = `
      <div class="control-row">
        <div>
          <div class="control-row__label">Power</div>
          <div class="control-row__hint">${light.on ? 'Light is illuminated' : 'Light is off'}</div>
        </div>
        <button type="button" class="m3-switch${light.on ? ' is-checked' : ''}" id="lightPowerSwitch" role="switch" aria-checked="${light.on}" aria-label="Toggle ${light.name} power">
          <span class="m3-switch__thumb"></span>
        </button>
      </div>

      <div class="slider-block">
        <div class="slider-block__header">
          <span class="slider-block__title">Brightness</span>
          <span class="slider-block__value" id="brightnessReadout">${light.brightness}%</span>
        </div>
        <input type="range" min="1" max="100" value="${light.brightness}" class="m3-slider" id="brightnessSlider" aria-label="Brightness" />
        <div class="preset-row">
          ${presets
            .map(
              (p) =>
                `<button type="button" class="preset-pill${light.brightness === p ? ' is-active' : ''}" data-bright="${p}">${p}%</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="slider-block">
        <div class="slider-block__header">
          <span class="slider-block__title">Color Temperature</span>
          <span class="slider-block__value" id="kelvinReadout">${light.kelvin}K</span>
        </div>
        <input type="range" min="2200" max="6500" step="100" value="${light.kelvin}" class="m3-slider m3-slider--warmth" id="kelvinSlider" aria-label="Color temperature in Kelvin" />
        <div class="swatch-row" aria-label="Color presets">
          ${LIGHT_SWATCHES.map(
            (s) =>
              `<button type="button" class="swatch-btn${light.color === s.hex ? ' is-active' : ''}" style="background: ${s.hex};" data-color="${s.hex}" title="${s.name}" aria-label="${s.name}"></button>`
          ).join('')}
        </div>
      </div>
    `;

    document.getElementById('lightPowerSwitch').addEventListener('click', () => {
      light.on = !light.on;
      state.activeScene = null;
      renderAll();
      renderSheetContent(light);
    });

    const brightnessSlider = document.getElementById('brightnessSlider');
    const brightnessReadout = document.getElementById('brightnessReadout');
    brightnessSlider.addEventListener('input', (e) => {
      light.brightness = Number(e.target.value);
      if (!light.on) light.on = true;
      brightnessReadout.textContent = `${light.brightness}%`;
      state.activeScene = null;
      renderAll();
    });
    brightnessSlider.addEventListener('change', () => renderSheetContent(light));

    sheetBody.querySelectorAll('[data-bright]').forEach((btn) => {
      btn.addEventListener('click', () => {
        light.brightness = Number(btn.dataset.bright);
        light.on = true;
        state.activeScene = null;
        renderAll();
        renderSheetContent(light);
      });
    });

    const kelvinSlider = document.getElementById('kelvinSlider');
    const kelvinReadout = document.getElementById('kelvinReadout');
    kelvinSlider.addEventListener('input', (e) => {
      light.kelvin = Number(e.target.value);
      if (!light.on) light.on = true;
      kelvinReadout.textContent = `${light.kelvin}K`;
      state.activeScene = null;
      renderAll();
    });

    sheetBody.querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        light.color = btn.dataset.color;
        light.on = true;
        state.activeScene = null;
        renderAll();
        renderSheetContent(light);
      });
    });
  }

  function renderThermostatSheet(climate) {
    const minT = 15;
    const maxT = 28;
    const ratio = (climate.targetTemp - minT) / (maxT - minT);
    const radius = 84;
    const circumference = 2 * Math.PI * radius;
    const arcLength = circumference * 0.75; // 270 deg arc
    const dashOffset = arcLength * (1 - ratio);
    const strokeColor =
      climate.mode === 'cool'
        ? 'var(--md-primary)'
        : climate.mode === 'off'
          ? 'var(--md-outline)'
          : 'var(--md-tertiary)';

    const modes = [
      { id: 'heat', label: 'Heat', icon: 'local_fire_department' },
      { id: 'cool', label: 'Cool', icon: 'ac_unit' },
      { id: 'eco', label: 'Eco', icon: 'eco' },
      { id: 'off', label: 'Off', icon: 'power_settings_new' },
    ];

    sheetBody.innerHTML = `
      <div class="thermostat-dial-card">
        <div class="thermostat-dial">
          <svg width="196" height="196" viewBox="0 0 196 196" aria-hidden="true">
            <circle
              cx="98" cy="98" r="${radius}"
              fill="none"
              stroke="var(--md-surface-container-highest)"
              stroke-width="14"
              stroke-linecap="round"
              stroke-dasharray="${arcLength} ${circumference}"
            />
            <circle
              cx="98" cy="98" r="${radius}"
              fill="none"
              stroke="${strokeColor}"
              stroke-width="14"
              stroke-linecap="round"
              stroke-dasharray="${arcLength} ${circumference}"
              stroke-dashoffset="${dashOffset}"
            />
          </svg>
          <div class="thermostat-dial__readout">
            <div class="thermostat-dial__temp">${climate.mode === 'off' ? 'Off' : `${climate.targetTemp.toFixed(1)}°`}</div>
            <div class="thermostat-dial__label">Target · ${climate.humidity}% Humidity</div>
          </div>
        </div>
        <div class="thermostat-steppers">
          <button type="button" class="fab-tonal" data-sheet-temp="-0.5" aria-label="Decrease target temperature">
            <span class="material-symbols-rounded">remove</span>
          </button>
          <button type="button" class="fab-tonal" data-sheet-temp="0.5" aria-label="Increase target temperature">
            <span class="material-symbols-rounded">add</span>
          </button>
        </div>
      </div>

      <div class="segmented-group" role="group" aria-label="Thermostat mode">
        ${modes
          .map(
            (m) => `
          <button type="button" class="segmented-btn${climate.mode === m.id ? ' is-active' : ''}" data-hvac-mode="${m.id}">
            <span class="material-symbols-rounded" style="font-size: 16px;">${m.icon}</span>
            <span>${m.label}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;

    sheetBody.querySelectorAll('[data-sheet-temp]').forEach((btn) => {
      btn.addEventListener('click', () => adjustTargetTemp(parseFloat(btn.dataset.sheetTemp)));
    });

    sheetBody.querySelectorAll('[data-hvac-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        climate.mode = btn.dataset.hvacMode;
        state.activeScene = null;
        renderAll();
        renderSheetContent(climate);
      });
    });
  }

  function renderAirSheet(entity) {
    const isFan = entity.type === 'fan';
    const options = isFan ? ['Low', 'Med', 'High'] : ['Sleep', 'Auto', 'Turbo'];
    const currentOpt = isFan ? entity.speed : entity.mode;

    sheetBody.innerHTML = `
      <div class="control-row">
        <div>
          <div class="control-row__label">Power</div>
          <div class="control-row__hint">${entity.on ? 'Running' : 'Turned off'}</div>
        </div>
        <button type="button" class="m3-switch${entity.on ? ' is-checked' : ''}" id="airPowerSwitch" role="switch" aria-checked="${entity.on}">
          <span class="m3-switch__thumb"></span>
        </button>
      </div>

      <div class="slider-block">
        <div class="slider-block__header">
          <span class="slider-block__title">${isFan ? 'Fan Speed' : 'Purifier Mode'}</span>
          <span class="slider-block__value">${currentOpt}</span>
        </div>
        <div class="segmented-group">
          ${options
            .map(
              (opt) =>
                `<button type="button" class="segmented-btn${currentOpt === opt ? ' is-active' : ''}" data-air-opt="${opt}">${opt}</button>`
            )
            .join('')}
        </div>
      </div>

      ${
        isFan
          ? `
        <div class="control-row">
          <div>
            <div class="control-row__label">Oscillation</div>
            <div class="control-row__hint">Sweep airflow across room</div>
          </div>
          <button type="button" class="m3-switch${entity.oscillate ? ' is-checked' : ''}" id="fanOscSwitch" role="switch" aria-checked="${entity.oscillate}">
            <span class="m3-switch__thumb"></span>
          </button>
        </div>`
          : `
        <div class="info-pills">
          <div class="info-pill">
            <div class="info-pill__k">Air Quality</div>
            <div class="info-pill__v">Excellent · PM2.5 ${entity.pm25}</div>
          </div>
          <div class="info-pill">
            <div class="info-pill__k">Filter Life</div>
            <div class="info-pill__v">84% remaining</div>
          </div>
        </div>`
      }
    `;

    document.getElementById('airPowerSwitch').addEventListener('click', () => {
      entity.on = !entity.on;
      renderAll();
      renderSheetContent(entity);
    });

    sheetBody.querySelectorAll('[data-air-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isFan) entity.speed = btn.dataset.airOpt;
        else entity.mode = btn.dataset.airOpt;
        entity.on = true;
        renderAll();
        renderSheetContent(entity);
      });
    });

    const oscSwitch = document.getElementById('fanOscSwitch');
    if (oscSwitch) {
      oscSwitch.addEventListener('click', () => {
        entity.oscillate = !entity.oscillate;
        renderAll();
        renderSheetContent(entity);
      });
    }
  }

  function renderSpeakerSheet(speaker) {
    const track = TRACKS[speaker.trackIndex % TRACKS.length];
    sheetBody.innerHTML = `
      <div class="media-card">
        <div class="media-track">
          <div class="media-art">
            <span class="material-symbols-rounded icon-filled">graphic_eq</span>
          </div>
          <div>
            <div class="media-track__title">${track.title}</div>
            <div class="media-track__artist">${track.artist}</div>
          </div>
        </div>
        <div class="media-transport">
          <button type="button" class="icon-btn icon-btn--surface" id="prevTrackBtn" aria-label="Previous track">
            <span class="material-symbols-rounded">skip_previous</span>
          </button>
          <button type="button" class="play-fab${speaker.playing ? ' is-playing' : ''}" id="playPauseBtn" aria-label="${speaker.playing ? 'Pause' : 'Play'}">
            <span class="material-symbols-rounded icon-filled" style="font-size: 30px;">${speaker.playing ? 'pause' : 'play_arrow'}</span>
          </button>
          <button type="button" class="icon-btn icon-btn--surface" id="nextTrackBtn" aria-label="Next track">
            <span class="material-symbols-rounded">skip_next</span>
          </button>
        </div>
      </div>

      <div class="slider-block">
        <div class="slider-block__header">
          <span class="slider-block__title">Volume</span>
          <span class="slider-block__value" id="volumeReadout">${speaker.muted ? 'Muted' : `${speaker.volume}%`}</span>
        </div>
        <input type="range" min="0" max="100" value="${speaker.volume}" class="m3-slider" id="volumeSlider" aria-label="Speaker volume" />
      </div>
    `;

    document.getElementById('playPauseBtn').addEventListener('click', () => {
      speaker.on = true;
      speaker.playing = !speaker.playing;
      renderAll();
      renderSheetContent(speaker);
    });

    document.getElementById('prevTrackBtn').addEventListener('click', () => {
      speaker.trackIndex = (speaker.trackIndex - 1 + TRACKS.length) % TRACKS.length;
      speaker.on = true;
      speaker.playing = true;
      renderAll();
      renderSheetContent(speaker);
    });

    document.getElementById('nextTrackBtn').addEventListener('click', () => {
      speaker.trackIndex = (speaker.trackIndex + 1) % TRACKS.length;
      speaker.on = true;
      speaker.playing = true;
      renderAll();
      renderSheetContent(speaker);
    });

    const volSlider = document.getElementById('volumeSlider');
    const volReadout = document.getElementById('volumeReadout');
    volSlider.addEventListener('input', (e) => {
      speaker.volume = Number(e.target.value);
      speaker.muted = speaker.volume === 0;
      volReadout.textContent = speaker.muted ? 'Muted' : `${speaker.volume}%`;
      renderAll();
    });
  }

  function renderLockSheet(lock) {
    sheetBody.innerHTML = `
      <button type="button" class="lock-action-btn${lock.locked ? '' : ' is-unlocked'}" id="lockToggleBtn">
        <span class="material-symbols-rounded icon-filled">${lock.locked ? 'lock_open' : 'lock'}</span>
        <span>${lock.locked ? 'Tap to Unlock Front Door' : 'Tap to Lock Front Door'}</span>
      </button>

      <div class="info-pills">
        <div class="info-pill">
          <div class="info-pill__k">Status</div>
          <div class="info-pill__v">${lock.locked ? 'Secured' : 'Unlocked'}</div>
        </div>
        <div class="info-pill">
          <div class="info-pill__k">Battery</div>
          <div class="info-pill__v">${lock.battery}%</div>
        </div>
      </div>

      <div class="control-row">
        <div>
          <div class="control-row__label">Last Activity</div>
          <div class="control-row__hint">${lock.lastChanged}</div>
        </div>
        <span class="material-symbols-rounded" style="color: var(--md-on-surface-variant);">history</span>
      </div>
    `;

    document.getElementById('lockToggleBtn').addEventListener('click', () => {
      lock.locked = !lock.locked;
      lock.lastChanged = 'Just now';
      showToast(`${lock.name} ${lock.locked ? 'locked' : 'unlocked'}`);
      renderAll();
      renderSheetContent(lock);
    });
  }

  function renderAll() {
    updateSummary();
    renderScenes();
    renderClimate();
    renderEntities();
  }

  // Event Listeners
  themeToggle.addEventListener('click', () => {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  });

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      state.activeRoom = chip.dataset.room;
      renderEntities();
    });
  });

  allLightsOffBtn.addEventListener('click', () => {
    state.entities.forEach((e) => {
      if (e.type === 'light') e.on = false;
    });
    state.activeScene = null;
    showToast('All lights turned off');
    renderAll();
  });

  sheetScrim.addEventListener('click', closeControlSheet);
  sheetCloseBtn.addEventListener('click', closeControlSheet);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.openEntityId) {
      closeControlSheet();
    }
  });

  // Init
  try {
    const savedTheme = localStorage.getItem('m3_ha_theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      applyTheme(savedTheme);
    }
  } catch (_) {
    // Ignore storage errors
  }

  renderAll();
})();
