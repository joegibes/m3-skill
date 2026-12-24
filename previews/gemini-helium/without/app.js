/* Smart Home App — Material 3 Expressive Interactive Controller
   Runs directly from disk (file://) with zero bundler or module imports. */
(function () {
  'use strict';

  var STORAGE_KEY = 'hearth_home_state_v1';
  var I = window.HomeIcons;
  var D = window.HomeData;
  var C = window.HomeCameras;

  var NAV_ITEMS = [
    { id: 'home', label: 'Home', icon: 'homeOutline', activeIcon: 'home' },
    { id: 'lights', label: 'Lights', icon: 'lightbulbOutline', activeIcon: 'lightbulb' },
    { id: 'climate', label: 'Climate', icon: 'thermostatOutline', activeIcon: 'thermostat' },
    { id: 'cameras', label: 'Cameras', icon: 'videocam', activeIcon: 'videocamFilled' },
    { id: 'locks', label: 'Locks', icon: 'lockOutline', activeIcon: 'lock' }
  ];

  var TEMP_MIN_F = 55;
  var TEMP_MAX_F = 85;
  var DIAL_START_DEG = 135;
  var DIAL_SWEEP_DEG = 270;

  var state = loadState();
  var snackbarTimer = null;
  var activeCameraModalId = null;
  var activeEventId = null;
  var activeLockSheetId = null;
  var lastFocusedEl = null;

  /* ---------------- Storage ---------------- */
  function loadState() {
    var fallback = D.createDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.lights)) {
        return fallback;
      }
      return Object.assign(fallback, parsed, {
        prefs: Object.assign(fallback.prefs, parsed.prefs || {}),
        climate: Object.assign(fallback.climate, parsed.climate || {})
      });
    } catch (e) {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage failures on restricted file:// contexts
    }
  }

  /* ---------------- Helpers ---------------- */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getNowTime() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + String(m).padStart(2, '0') + ' ' + ampm;
  }

  function getGreeting() {
    var h = new Date().getHours();
    if (h < 5) return 'Good evening';
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  function getFormattedDate() {
    try {
      return new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return 'Home Control';
    }
  }

  function formatTemp(f, withUnit) {
    if (state.prefs.unit === 'C') {
      var c = Math.round(((f - 32) * 5) / 9);
      return c + '°' + (withUnit ? 'C' : '');
    }
    return Math.round(f) + '°' + (withUnit ? 'F' : '');
  }

  function getSwatch(colorId) {
    for (var i = 0; i < D.COLOR_SWATCHES.length; i++) {
      if (D.COLOR_SWATCHES[i].id === colorId) return D.COLOR_SWATCHES[i];
    }
    return D.COLOR_SWATCHES[1];
  }

  function getRoomName(roomId) {
    for (var i = 0; i < state.rooms.length; i++) {
      if (state.rooms[i].id === roomId) return state.rooms[i].name;
    }
    return roomId;
  }

  function getActiveZone() {
    for (var i = 0; i < state.climate.zones.length; i++) {
      if (state.climate.zones[i].id === state.climate.activeZone) return state.climate.zones[i];
    }
    return state.climate.zones[0];
  }

  function getClimateTheme(mode) {
    switch (mode) {
      case 'heat':
        return { bg: 'var(--heat-bg)', ink: 'var(--heat-ink)', accent: 'var(--heat-accent)', label: 'Heating', icon: 'flame' };
      case 'cool':
        return { bg: 'var(--cool-bg)', ink: 'var(--cool-ink)', accent: 'var(--cool-accent)', label: 'Cooling', icon: 'snowflake' };
      case 'eco':
        return { bg: 'var(--eco-bg)', ink: 'var(--eco-ink)', accent: 'var(--eco-accent)', label: 'Eco mode', icon: 'leaf' };
      case 'auto':
        return { bg: 'var(--auto-bg)', ink: 'var(--auto-ink)', accent: 'var(--auto-accent)', label: 'Auto', icon: 'autoMode' };
      default:
        return { bg: 'var(--md-surface-container-high)', ink: 'var(--md-on-surface)', accent: 'var(--md-outline)', label: 'Off', icon: 'power' };
    }
  }

  function countLightsOn() {
    return state.lights.filter(function (l) { return l.on; }).length;
  }

  function countUnlocked() {
    return state.locks.filter(function (l) { return !l.locked; }).length;
  }

  function getTotalWatts() {
    return state.lights.reduce(function (sum, l) {
      return sum + (l.on ? l.watts * (0.25 + 0.75 * (l.brightness / 100)) : 0);
    }, 0);
  }

  function logActivity(iconName, tone, title) {
    state.activity.unshift({
      id: 'act-' + Date.now() + '-' + Math.random().toString(16).slice(2, 6),
      icon: iconName,
      tone: tone || 'primary',
      title: title,
      time: getNowTime()
    });
    if (state.activity.length > 16) state.activity.length = 16;
  }

  /* ---------------- Theme Application ---------------- */
  function applyPrefs() {
    var html = document.documentElement;
    html.setAttribute('data-theme', state.prefs.theme === 'dark' ? 'dark' : 'light');
    html.setAttribute('data-palette', state.prefs.palette || 'terracotta');
    if (state.prefs.reduceMotion) {
      html.setAttribute('data-motion', 'reduced');
    } else {
      html.removeAttribute('data-motion');
    }

    var meta = document.getElementById('meta-theme-color');
    if (meta) {
      var bg = getComputedStyle(html).getPropertyValue('--md-surface').trim();
      if (bg) meta.setAttribute('content', bg);
    }

    var themeIcon = state.prefs.theme === 'dark' ? I.icon('sun') : I.icon('moon');
    var topThemeBtn = document.getElementById('top-theme-toggle');
    var railThemeBtn = document.getElementById('rail-theme-toggle');
    if (topThemeBtn) {
      topThemeBtn.innerHTML = themeIcon;
      topThemeBtn.setAttribute('aria-label', state.prefs.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    if (railThemeBtn) {
      railThemeBtn.innerHTML = themeIcon;
      railThemeBtn.setAttribute('aria-label', state.prefs.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  /* ---------------- Snackbar ---------------- */
  function showToast(text, iconName, actionLabel, onAction) {
    var bar = document.getElementById('snackbar');
    var iconEl = document.getElementById('snackbar-icon');
    var textEl = document.getElementById('snackbar-text');
    var actEl = document.getElementById('snackbar-action');
    if (!bar) return;

    iconEl.innerHTML = iconName ? I.icon(iconName) : I.icon('check');
    textEl.textContent = text;
    if (actionLabel && typeof onAction === 'function') {
      actEl.hidden = false;
      actEl.textContent = actionLabel;
      actEl.onclick = function () {
        onAction();
        bar.classList.remove('show');
      };
    } else {
      actEl.hidden = true;
      actEl.onclick = null;
    }

    bar.classList.add('show');
    if (snackbarTimer) clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(function () {
      bar.classList.remove('show');
    }, 3000);
  }

  /* ---------------- Chrome & Navigation ---------------- */
  function renderChrome() {
    var brand = document.getElementById('rail-brand-icon');
    if (brand) brand.innerHTML = I.icon('brandHome');

    var chev = document.getElementById('home-pill-chevron');
    if (chev) chev.innerHTML = I.icon('chevronDown');

    var setIcon = I.icon('palette');
    var topSet = document.getElementById('top-settings-btn');
    var railSet = document.getElementById('rail-settings-btn');
    if (topSet) topSet.innerHTML = setIcon;
    if (railSet) railSet.innerHTML = setIcon;

    var homeLabel = document.getElementById('home-name-label');
    if (homeLabel) homeLabel.textContent = state.homeName;

    var sub = document.getElementById('top-bar-subtitle');
    if (sub) sub.textContent = getFormattedDate() + ' · ' + formatTemp(state.climate.outdoorTemp, true) + ' ' + state.climate.outdoorCondition.toLowerCase();

    var pillDot = document.querySelector('.home-pill-dot');
    if (pillDot) {
      pillDot.classList.toggle('alert', countUnlocked() > 0);
    }

    var unlockedCount = countUnlocked();
    var navHtml = NAV_ITEMS.map(function (item) {
      var active = state.activeTab === item.id;
      var ico = active ? item.activeIcon : item.icon;
      var dot = item.id === 'locks' && unlockedCount > 0 ? '<span class="nav-dot" aria-label="Unlocked doors"></span>' : '';
      return (
        '<button class="nav-item' + (active ? ' active' : '') + '" data-nav="' + item.id + '"' +
        (active ? ' aria-current="page"' : '') + '>' +
          dot +
          '<span class="nav-icon-wrap">' + I.icon(ico) + '</span>' +
          '<span>' + item.label + '</span>' +
        '</button>'
      );
    }).join('');

    var bottom = document.getElementById('bottom-nav-items');
    var rail = document.getElementById('rail-nav-items');
    if (bottom) bottom.innerHTML = navHtml;
    if (rail) rail.innerHTML = navHtml;

    applyPrefs();
  }

  /* ---------------- Scalloped SVG Generator ---------------- */
  function buildScallopPath(cx, cy, radius, amp, lobes) {
    var pts = 180;
    var d = '';
    for (var i = 0; i <= pts; i++) {
      var angle = (i / pts) * Math.PI * 2;
      var r = radius + amp * Math.cos(lobes * angle);
      var x = cx + r * Math.cos(angle);
      var y = cy + r * Math.sin(angle);
      d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2) + ' ';
    }
    return d + 'Z';
  }

  function polarToCartesian(cx, cy, r, deg) {
    var rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function arcPath(cx, cy, r, startDeg, endDeg) {
    // Degrees measured clockwise from 3 o'clock for our 135..405 dial math
    var sRad = (startDeg * Math.PI) / 180;
    var eRad = (endDeg * Math.PI) / 180;
    var x1 = cx + r * Math.cos(sRad);
    var y1 = cy + r * Math.sin(sRad);
    var x2 = cx + r * Math.cos(eRad);
    var y2 = cy + r * Math.sin(eRad);
    var large = endDeg - startDeg > 180 ? 1 : 0;
    return 'M ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2);
  }

  /* ---------------- Reusable Tile Markup ---------------- */
  function lightTileMarkup(light) {
    var sw = getSwatch(light.colorId);
    var isDark = state.prefs.theme === 'dark';
    var tileBg = isDark ? sw.bgDark : sw.bgLight;
    var tileInk = isDark ? sw.inkDark : sw.inkLight;
    var styleVars = light.on
      ? '--tile-bg:' + tileBg + ';--tile-ink:' + tileInk + ';--tile-accent:' + sw.hex + ';--slider-fill:' + sw.hex + ';'
      : '';
    var swatchesHtml = D.COLOR_SWATCHES.slice(0, 6).map(function (c) {
      return (
        '<button class="swatch-btn' + (c.id === light.colorId ? ' active' : '') + '" ' +
        'style="--swatch:' + c.hex + '" ' +
        'data-light-color="' + light.id + '" data-color-id="' + c.id + '" ' +
        'aria-label="Set ' + escapeHtml(light.name) + ' to ' + c.label + '" title="' + c.label + '"></button>'
      );
    }).join('');

    return (
      '<article class="light-tile' + (light.on ? ' is-on' : '') + '" data-light-card="' + light.id + '" style="' + styleVars + '">' +
        '<div class="light-tile-top">' +
          '<button class="light-toggle-area" data-toggle-light="' + light.id + '" aria-pressed="' + light.on + '">' +
            '<span class="light-icon-circle">' + I.icon(light.icon || 'lightbulb') + '</span>' +
            '<span class="light-info">' +
              '<span class="light-name">' + escapeHtml(light.name) + '</span>' +
              '<span class="light-meta tabular" data-light-meta="' + light.id + '">' +
                escapeHtml(getRoomName(light.room)) + ' · ' + (light.on ? light.brightness + '%' : 'Off') +
              '</span>' +
            '</span>' +
          '</button>' +
          '<button class="m3-switch' + (light.on ? ' on' : '') + '" data-toggle-light="' + light.id + '" ' +
            'role="switch" aria-checked="' + light.on + '" aria-label="Toggle ' + escapeHtml(light.name) + '"></button>' +
        '</div>' +
        '<div class="expressive-slider-wrap">' +
          '<input class="expressive-range" type="range" min="1" max="100" value="' + light.brightness + '" ' +
            'style="--pct:' + light.brightness + '%" ' +
            'data-light-slider="' + light.id + '" ' +
            'aria-label="' + escapeHtml(light.name) + ' brightness" />' +
        '</div>' +
        '<div class="light-tile-footer">' +
          '<div class="color-dots-row">' + swatchesHtml + '</div>' +
          '<span class="light-meta tabular" data-light-pct="' + light.id + '">' + (light.on ? sw.label : 'Tap to brighten') + '</span>' +
        '</div>' +
      '</article>'
    );
  }

  function cameraOptionsFor(cam) {
    var linked = null;
    if (cam.linkedLightId) {
      for (var i = 0; i < state.lights.length; i++) {
        if (state.lights[i].id === cam.linkedLightId) {
          linked = state.lights[i];
          break;
        }
      }
    }
    var sw = linked ? getSwatch(linked.colorId) : null;
    return {
      scene: cam.scene,
      nightVision: cam.nightVision,
      spotlight: cam.spotlight,
      privacy: cam.privacy,
      lightOn: linked ? linked.on : false,
      brightness: linked ? linked.brightness : 0,
      lightHex: sw ? sw.hex : '#FFD57E'
    };
  }

  /* ---------------- View Renderers ---------------- */
  function renderHome() {
    var lightsOn = countLightsOn();
    var unlocked = countUnlocked();
    var zone = getActiveZone();
    var cTheme = getClimateTheme(zone.mode);
    var favLights = state.lights.filter(function (l) { return l.favorite; }).slice(0, 4);
    var favLocks = state.locks.filter(function (l) { return l.favorite; });
    var porchCam = state.cameras[0];

    var summaryText = unlocked > 0
      ? unlocked + (unlocked === 1 ? ' door is' : ' doors are') + ' unlocked · ' + lightsOn + ' lights on'
      : 'Everything is locked · ' + lightsOn + ' lights on · ' + formatTemp(zone.currentTemp, true) + ' indoors';

    var scenesHtml = state.scenes.map(function (s) {
      var active = state.activeScene === s.id;
      return (
        '<button class="scene-card' + (active ? ' active' : '') + '" data-scene="' + s.id + '" style="--scene-accent:' + s.accent + '">' +
          '<span class="scene-icon-badge">' + I.icon(s.icon) + '</span>' +
          '<span>' +
            '<span class="scene-name">' + escapeHtml(s.name) + '</span>' +
            '<span class="scene-sub">' + escapeHtml(s.subtitle) + '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    var favLightsHtml = favLights.map(lightTileMarkup).join('');

    var favLocksHtml = favLocks.map(function (lock) {
      return (
        '<button class="home-lock-tile' + (lock.locked ? '' : ' is-unlocked') + '" data-toggle-lock="' + lock.id + '">' +
          '<span class="home-lock-left">' +
            '<span class="home-lock-badge">' + I.animatedLockSvg(lock.locked, 24) + '</span>' +
            '<span>' +
              '<span class="light-name">' + escapeHtml(lock.name) + '</span>' +
              '<span class="light-meta">' + (lock.locked ? 'Locked' : 'Unlocked · Tap to lock') + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="micro-pill">' + lock.battery + '%</span>' +
        '</button>'
      );
    }).join('');

    var activityHtml = state.activity.slice(0, 4).map(function (act) {
      return (
        '<div class="activity-item">' +
          '<span class="activity-icon ' + escapeHtml(act.tone) + '">' + I.icon(act.icon) + '</span>' +
          '<span class="activity-text">' + escapeHtml(act.title) + '</span>' +
          '<span class="activity-time tabular">' + escapeHtml(act.time) + '</span>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="view-enter">' +
        '<div class="home-hero">' +
          '<div class="home-hero-blob" aria-hidden="true"></div>' +
          '<div class="hero-top-row">' +
            '<div>' +
              '<h1 class="hero-greeting">' + getGreeting() + '</h1>' +
              '<p class="hero-summary">' + escapeHtml(summaryText) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="hero-status-pills">' +
            '<button class="status-stat" data-nav="lights">' +
              '<span class="status-stat-icon warm">' + I.icon('lightbulb') + '</span>' +
              '<span class="status-stat-meta">' +
                '<span class="status-stat-value tabular">' + lightsOn + ' of ' + state.lights.length + '</span>' +
                '<span class="status-stat-label">Lights on</span>' +
              '</span>' +
            '</button>' +
            '<button class="status-stat" data-nav="climate">' +
              '<span class="status-stat-icon cool">' + I.icon(cTheme.icon) + '</span>' +
              '<span class="status-stat-meta">' +
                '<span class="status-stat-value tabular">' + formatTemp(zone.currentTemp, false) + ' → ' + formatTemp(zone.targetTemp, false) + '</span>' +
                '<span class="status-stat-label">' + escapeHtml(cTheme.label) + '</span>' +
              '</span>' +
            '</button>' +
            '<button class="status-stat" data-nav="cameras">' +
              '<span class="status-stat-icon">' + I.icon('videocamFilled') + '</span>' +
              '<span class="status-stat-meta">' +
                '<span class="status-stat-value tabular">' + state.cameras.filter(function (c) { return !c.privacy; }).length + ' live</span>' +
                '<span class="status-stat-label">Cameras active</span>' +
              '</span>' +
            '</button>' +
            '<button class="status-stat" data-nav="locks">' +
              '<span class="status-stat-icon ' + (unlocked > 0 ? 'warn' : 'secure') + '">' + I.icon(unlocked > 0 ? 'lockOpen' : 'shieldCheck') + '</span>' +
              '<span class="status-stat-meta">' +
                '<span class="status-stat-value tabular">' + (unlocked > 0 ? unlocked + ' open' : 'All locked') + '</span>' +
                '<span class="status-stat-label">Door locks</span>' +
              '</span>' +
            '</button>' +
          '</div>' +
          '<div class="hero-quick-actions">' +
            (unlocked > 0
              ? '<button class="btn-pill warn sm" id="quick-lock-all">' + I.icon('lock') + ' Lock all doors</button>'
              : '<button class="btn-pill secure sm" data-nav="locks">' + I.icon('shieldCheck') + ' All doors secured</button>') +
            (lightsOn > 0
              ? '<button class="btn-pill surface sm" id="quick-lights-off">' + I.icon('power') + ' All lights off</button>'
              : '<button class="btn-pill surface sm" id="quick-lights-on">' + I.icon('sun') + ' Lights on</button>') +
          '</div>' +
        '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">Scenes</h2>' +
        '</div>' +
        '<div class="scenes-strip" role="list">' + scenesHtml + '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">Quick controls</h2>' +
          '<button class="text-action-btn" data-nav="climate">Climate ' + I.icon('chevronRight') + '</button>' +
        '</div>' +
        '<div class="bento-grid">' +
          '<div class="surface-card mini-climate-card bento-span-2" style="--climate-bg:' + cTheme.bg + ';--climate-ink:' + cTheme.ink + ';--climate-accent:' + cTheme.accent + '">' +
            '<div class="mini-climate-top">' +
              '<div>' +
                '<span class="mini-climate-badge">' + I.icon(cTheme.icon) + ' ' + escapeHtml(zone.name) + ' · ' + escapeHtml(cTheme.label) + '</span>' +
                '<div class="light-meta tabular" style="margin-top:8px">Indoor ' + formatTemp(zone.currentTemp, true) + ' · Humidity ' + zone.humidity + '%</div>' +
              '</div>' +
              '<button class="icon-btn" data-nav="climate" aria-label="Open climate controls" style="color:inherit">' + I.icon('chevronRight') + '</button>' +
            '</div>' +
            '<div class="mini-climate-temp-row">' +
              '<span class="mini-climate-temp tabular">' + formatTemp(zone.targetTemp, false) + '</span>' +
              '<div class="mini-step-controls">' +
                '<button class="step-btn" data-temp-delta="-1" aria-label="Decrease target temperature">' + I.icon('minus') + '</button>' +
                '<button class="step-btn" data-temp-delta="1" aria-label="Increase target temperature">' + I.icon('plus') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="bento-span-2" style="display:flex;flex-direction:column;gap:12px;">' +
            '<button class="home-cam-card" data-open-camera="' + porchCam.id + '" aria-label="View Front Porch camera">' +
              '<canvas data-cam-canvas="' + porchCam.id + '" data-cam-compact="1"></canvas>' +
              '<span class="cam-overlay-top">' +
                '<span class="cam-live-pill"><span class="live-dot' + (porchCam.privacy ? ' paused' : '') + '"></span>' + (porchCam.privacy ? 'PAUSED' : 'LIVE') + '</span>' +
                (porchCam.motionBadge && !porchCam.privacy ? '<span class="cam-motion-chip">' + escapeHtml(porchCam.motionBadge) + '</span>' : '') +
              '</span>' +
              '<span class="home-cam-label">' + escapeHtml(porchCam.name) + ' · ' + escapeHtml(porchCam.lastMotion) + '</span>' +
            '</button>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">' +
              favLocksHtml +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">Favorite lights</h2>' +
          '<button class="text-action-btn" data-nav="lights">All lights ' + I.icon('chevronRight') + '</button>' +
        '</div>' +
        '<div class="lights-grid">' + favLightsHtml + '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">Recent activity</h2>' +
        '</div>' +
        '<div class="activity-list">' + activityHtml + '</div>' +
      '</section>'
    );
  }

  function renderLights() {
    var lightsOn = countLightsOn();
    var watts = getTotalWatts().toFixed(1);
    var filter = state.roomFilter || 'all';

    var chips = [{ id: 'all', name: 'All rooms' }].concat(state.rooms).map(function (r) {
      return (
        '<button class="filter-chip' + (filter === r.id ? ' active' : '') + '" data-room-filter="' + r.id + '">' +
          escapeHtml(r.name) +
        '</button>'
      );
    }).join('');

    var visibleLights = filter === 'all'
      ? state.lights
      : state.lights.filter(function (l) { return l.room === filter; });

    var bodyHtml = '';
    if (filter === 'all') {
      bodyHtml = state.rooms.map(function (room) {
        var rLights = visibleLights.filter(function (l) { return l.room === room.id; });
        if (!rLights.length) return '';
        var rOn = rLights.filter(function (l) { return l.on; }).length;
        return (
          '<div class="room-group-heading">' +
            '<span>' + escapeHtml(room.name) + '</span>' +
            '<span class="tabular">' + rOn + '/' + rLights.length + ' on</span>' +
          '</div>' +
          '<div class="lights-grid">' + rLights.map(lightTileMarkup).join('') + '</div>'
        );
      }).join('');
    } else {
      bodyHtml = '<div class="lights-grid" style="margin-top:12px;">' + visibleLights.map(lightTileMarkup).join('') + '</div>';
    }

    return (
      '<section class="view-enter">' +
        '<div class="page-header">' +
          '<div>' +
            '<p class="page-kicker tabular">' + lightsOn + ' of ' + state.lights.length + ' lights on · ~' + watts + ' W draw</p>' +
            '<h1 class="page-title">Lights</h1>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button class="btn-pill tonal sm" id="lights-all-on">' + I.icon('sun') + ' All on</button>' +
            '<button class="btn-pill surface sm" id="lights-all-off">' + I.icon('power') + ' All off</button>' +
          '</div>' +
        '</div>' +
        '<div class="chip-row" role="tablist" aria-label="Filter lights by room">' + chips + '</div>' +
        bodyHtml +
      '</section>'
    );
  }

  function renderClimate() {
    var zone = getActiveZone();
    var cTheme = getClimateTheme(zone.mode);
    var ratio = (zone.targetTemp - TEMP_MIN_F) / (TEMP_MAX_F - TEMP_MIN_F);
    ratio = Math.max(0, Math.min(1, ratio));
    var endDeg = DIAL_START_DEG + ratio * DIAL_SWEEP_DEG;
    var thumbRad = (endDeg * Math.PI) / 180;
    var tx = 150 + 108 * Math.cos(thumbRad);
    var ty = 150 + 108 * Math.sin(thumbRad);

    var curRatio = Math.max(0, Math.min(1, (zone.currentTemp - TEMP_MIN_F) / (TEMP_MAX_F - TEMP_MIN_F)));
    var curDeg = DIAL_START_DEG + curRatio * DIAL_SWEEP_DEG;
    var curRad = (curDeg * Math.PI) / 180;
    var cxMark = 150 + 108 * Math.cos(curRad);
    var cyMark = 150 + 108 * Math.sin(curRad);

    var ticks = '';
    for (var t = TEMP_MIN_F; t <= TEMP_MAX_F; t++) {
      var tr = (t - TEMP_MIN_F) / (TEMP_MAX_F - TEMP_MIN_F);
      var td = DIAL_START_DEG + tr * DIAL_SWEEP_DEG;
      var rad = (td * Math.PI) / 180;
      var isMajor = t % 5 === 0;
      var r1 = isMajor ? 88 : 92;
      var r2 = 96;
      ticks += '<line x1="' + (150 + r1 * Math.cos(rad)).toFixed(1) + '" y1="' + (150 + r1 * Math.sin(rad)).toFixed(1) +
        '" x2="' + (150 + r2 * Math.cos(rad)).toFixed(1) + '" y2="' + (150 + r2 * Math.sin(rad)).toFixed(1) +
        '" stroke="currentColor" stroke-opacity="' + (isMajor ? '0.48' : '0.2') + '" stroke-width="' + (isMajor ? '2.2' : '1.2') + '" stroke-linecap="round"/>';
    }

    var zoneBtns = state.climate.zones.map(function (z) {
      return (
        '<button class="zone-btn' + (z.id === zone.id ? ' active' : '') + '" data-zone="' + z.id + '">' +
          escapeHtml(z.name) + ' · ' + formatTemp(z.currentTemp, false) +
        '</button>'
      );
    }).join('');

    var modes = [
      { id: 'heat', label: 'Heat', icon: 'flame' },
      { id: 'cool', label: 'Cool', icon: 'snowflake' },
      { id: 'auto', label: 'Auto', icon: 'autoMode' },
      { id: 'eco', label: 'Eco', icon: 'leaf' },
      { id: 'off', label: 'Off', icon: 'power' }
    ].map(function (m) {
      return (
        '<button class="mode-pill' + (zone.mode === m.id ? ' active' : '') + '" data-climate-mode="' + m.id + '">' +
          I.icon(m.icon) + ' ' + m.label +
        '</button>'
      );
    }).join('');

    var statusLine = zone.mode === 'off'
      ? 'System paused · Indoor ' + formatTemp(zone.currentTemp, true)
      : 'Indoor ' + formatTemp(zone.currentTemp, true) + ' · ' + (
          zone.mode === 'heat' && zone.targetTemp > zone.currentTemp ? 'Heating now' :
          zone.mode === 'cool' && zone.targetTemp < zone.currentTemp ? 'Cooling now' :
          zone.mode === 'eco' ? 'Saving ~14% energy' : 'Holding steady'
        );

    var schedBars = zone.schedule.map(function (pt, idx) {
      var hPct = Math.max(24, Math.min(100, ((pt.temp - 60) / 16) * 100));
      var isNow = idx === 4;
      return (
        '<div class="schedule-col' + (isNow ? ' now' : '') + '">' +
          '<span class="schedule-val tabular">' + formatTemp(pt.temp, false) + '</span>' +
          '<div class="schedule-bar" style="height:' + hPct.toFixed(0) + '%"></div>' +
          '<span class="schedule-hour">' + pt.hour + '</span>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="view-enter">' +
        '<div class="page-header">' +
          '<div>' +
            '<p class="page-kicker">Outdoor ' + formatTemp(state.climate.outdoorTemp, true) + ' · ' + escapeHtml(state.climate.outdoorCondition) + '</p>' +
            '<h1 class="page-title">Climate</h1>' +
          '</div>' +
        '</div>' +

        '<div class="climate-layout">' +
          '<div class="dial-card" style="--climate-bg:' + cTheme.bg + ';--climate-ink:' + cTheme.ink + ';--climate-accent:' + cTheme.accent + '">' +
            '<div class="zone-switcher" role="tablist" aria-label="Thermostat zone">' + zoneBtns + '</div>' +

            '<div class="dial-stage" id="thermostat-dial" role="slider" tabindex="0" ' +
              'aria-label="Target temperature" aria-valuemin="' + TEMP_MIN_F + '" aria-valuemax="' + TEMP_MAX_F + '" ' +
              'aria-valuenow="' + zone.targetTemp + '" aria-valuetext="' + formatTemp(zone.targetTemp, true) + '">' +
              '<svg class="dial-svg" viewBox="0 0 300 300">' +
                '<path class="dial-scallop" d="' + buildScallopPath(150, 150, 134, 6.5, 12) + '" fill="currentColor" fill-opacity="0.08"/>' +
                ticks +
                '<path d="' + arcPath(150, 150, 108, DIAL_START_DEG, DIAL_START_DEG + DIAL_SWEEP_DEG) + '" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="18" stroke-linecap="round"/>' +
                '<path id="dial-progress-arc" d="' + arcPath(150, 150, 108, DIAL_START_DEG, endDeg) + '" fill="none" stroke="var(--climate-accent)" stroke-width="18" stroke-linecap="round"/>' +
                '<circle cx="' + cxMark.toFixed(1) + '" cy="' + cyMark.toFixed(1) + '" r="4.5" fill="currentColor" fill-opacity="0.55"/>' +
                '<circle id="dial-thumb-halo" cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="18" fill="var(--climate-accent)" fill-opacity="0.24"/>' +
                '<circle id="dial-thumb" cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="11" fill="var(--climate-accent)" stroke="#FFFFFF" stroke-width="3"/>' +
              '</svg>' +
              '<div class="dial-center">' +
                '<span class="dial-mode-label">' + I.icon(cTheme.icon) + ' ' + escapeHtml(cTheme.label) + '</span>' +
                '<span class="dial-target-temp tabular" id="dial-temp-readout">' + formatTemp(zone.targetTemp, false) + '</span>' +
                '<span class="dial-indoor-note tabular" id="dial-indoor-readout">' + escapeHtml(statusLine) + '</span>' +
              '</div>' +
            '</div>' +

            '<div class="dial-stepper-row">' +
              '<button class="dial-step-pill" data-temp-delta="-1" aria-label="Decrease target temperature">' + I.icon('minus') + '</button>' +
              '<button class="dial-step-pill" data-temp-delta="1" aria-label="Increase target temperature">' + I.icon('plus') + '</button>' +
            '</div>' +

            '<div class="mode-pills-row" role="radiogroup" aria-label="Thermostat mode">' + modes + '</div>' +
          '</div>' +

          '<div class="climate-side-stack">' +
            '<div class="metric-pair">' +
              '<div class="metric-tile">' +
                '<span class="metric-tile-head">' + I.icon('drop') + ' Humidity</span>' +
                '<span class="metric-tile-val tabular">' + zone.humidity + '%</span>' +
                '<span class="metric-tile-sub">Ideal comfort range</span>' +
              '</div>' +
              '<div class="metric-tile">' +
                '<span class="metric-tile-head">' + I.icon('air') + ' Air quality</span>' +
                '<span class="metric-tile-val tabular">' + zone.aqi + '</span>' +
                '<span class="metric-tile-sub">' + escapeHtml(zone.aqiLabel) + ' · Low VOC</span>' +
              '</div>' +
            '</div>' +

            '<div class="surface-card">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
                '<div>' +
                  '<h2 class="section-title">Fan circulation</h2>' +
                  '<p class="light-meta" style="margin:2px 0 0;">Balances air between floors</p>' +
                '</div>' +
                '<button class="btn-pill ' + (zone.fan === 'on' ? '' : 'tonal') + ' sm" id="toggle-fan-btn">' +
                  I.icon('fan') + ' ' + (zone.fan === 'on' ? 'Running' : 'Auto') +
                '</button>' +
              '</div>' +
            '</div>' +

            '<div class="surface-card">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;">' +
                '<h2 class="section-title">Today’s schedule</h2>' +
                '<span class="light-meta">Now · 7 PM</span>' +
              '</div>' +
              '<div class="schedule-bars">' + schedBars + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderCameras() {
    var filter = state.cameraFilter || 'all';
    var locations = ['all', 'Entryway', 'Outdoors', 'Indoor'];
    var chips = locations.map(function (loc) {
      return (
        '<button class="filter-chip' + (filter === loc ? ' active' : '') + '" data-cam-filter="' + loc + '">' +
          (loc === 'all' ? 'All cameras' : loc) +
        '</button>'
      );
    }).join('');

    var cams = filter === 'all'
      ? state.cameras
      : state.cameras.filter(function (c) { return c.location === filter; });

    var cards = cams.map(function (cam) {
      return (
        '<article class="camera-card">' +
          '<div class="camera-feed-wrap" data-open-camera="' + cam.id + '" role="button" tabindex="0" aria-label="Open ' + escapeHtml(cam.name) + ' fullscreen">' +
            '<canvas data-cam-canvas="' + cam.id + '"></canvas>' +
            '<div class="camera-flash" id="flash-' + cam.id + '"></div>' +
            '<div class="cam-overlay-top">' +
              '<span class="cam-live-pill"><span class="live-dot' + (cam.privacy ? ' paused' : '') + '"></span>' +
                (cam.privacy ? 'PRIVACY' : 'LIVE · ' + escapeHtml(cam.resolution)) +
              '</span>' +
              (cam.motionBadge && !cam.privacy ? '<span class="cam-motion-chip">' + escapeHtml(cam.motionBadge) + '</span>' : '') +
            '</div>' +
            '<span class="cam-expand-hint">' + I.icon('expand') + ' View</span>' +
          '</div>' +
          '<div class="camera-card-body">' +
            '<div class="camera-meta-row">' +
              '<div>' +
                '<h2 class="camera-name">' + escapeHtml(cam.name) + '</h2>' +
                '<span class="camera-sub">' + escapeHtml(cam.location) + ' · ' + escapeHtml(cam.lastMotion) + ' · ' + escapeHtml(cam.battery) + '</span>' +
              '</div>' +
              '<button class="btn-pill tonal sm" data-open-camera="' + cam.id + '">Timeline</button>' +
            '</div>' +
            '<div class="camera-quick-controls">' +
              '<div class="cam-ctrl-group">' +
                '<button class="cam-ctrl-btn' + (cam.muted ? '' : ' active') + '" data-cam-toggle="muted" data-cam-id="' + cam.id + '" aria-label="Toggle audio" title="' + (cam.muted ? 'Unmute' : 'Mute') + '">' +
                  I.icon(cam.muted ? 'volumeOff' : 'volumeOn') +
                '</button>' +
                '<button class="cam-ctrl-btn' + (cam.nightVision ? ' active' : '') + '" data-cam-toggle="nightVision" data-cam-id="' + cam.id + '" aria-label="Toggle night vision" title="Night vision">' +
                  I.icon('nightVision') +
                '</button>' +
                '<button class="cam-ctrl-btn' + (cam.spotlight ? ' active' : '') + '" data-cam-toggle="spotlight" data-cam-id="' + cam.id + '" aria-label="Toggle spotlight" title="Spotlight">' +
                  I.icon('spotlight') +
                '</button>' +
                '<button class="cam-ctrl-btn' + (cam.privacy ? ' active' : '') + '" data-cam-toggle="privacy" data-cam-id="' + cam.id + '" aria-label="Toggle privacy shutter" title="Privacy mode">' +
                  I.icon('eyeOff') +
                '</button>' +
              '</div>' +
              '<button class="btn-pill surface sm" data-cam-snapshot="' + cam.id + '">' + I.icon('camera') + ' Snap</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    return (
      '<section class="view-enter">' +
        '<div class="page-header">' +
          '<div>' +
            '<p class="page-kicker tabular">' + state.cameras.filter(function (c) { return !c.privacy; }).length + ' streaming · ' + state.snapshots + ' snapshot' + (state.snapshots === 1 ? '' : 's') + ' saved</p>' +
            '<h1 class="page-title">Cameras</h1>' +
          '</div>' +
        '</div>' +
        '<div class="chip-row" role="tablist" aria-label="Filter cameras">' + chips + '</div>' +
        '<div class="cameras-grid" style="margin-top:10px;">' + cards + '</div>' +
      '</section>'
    );
  }

  function renderLocks() {
    var unlocked = countUnlocked();
    var allLocked = unlocked === 0;

    var cards = state.locks.map(function (lock) {
      var lowBat = lock.battery < 45;
      var autoLabel = lock.autoLockSec === 0
        ? 'Auto-lock off'
        : lock.autoLockSec < 60
          ? 'Auto ' + lock.autoLockSec + 's'
          : 'Auto ' + (lock.autoLockSec / 60) + 'm';
      return (
        '<article class="lock-card ' + (lock.locked ? 'is-locked' : 'is-unlocked') + '">' +
          '<div class="lock-card-head">' +
            '<div class="lock-meta-group">' +
              '<button class="lock-state-btn" data-toggle-lock="' + lock.id + '" aria-label="' + (lock.locked ? 'Unlock ' : 'Lock ') + escapeHtml(lock.name) + '">' +
                I.animatedLockSvg(lock.locked, 30) +
              '</button>' +
              '<div>' +
                '<h2 class="lock-name">' + escapeHtml(lock.name) + '</h2>' +
                '<span class="lock-status-text">' + (lock.locked ? 'Locked' : 'Unlocked') + ' · ' + (lock.doorClosed ? 'Closed' : 'Ajar') + '</span>' +
                '<span class="lock-sub">' + escapeHtml(lock.lastAction) + '</span>' +
              '</div>' +
            '</div>' +
            '<button class="icon-btn" data-open-lock-sheet="' + lock.id + '" aria-label="' + escapeHtml(lock.name) + ' settings">' +
              I.icon('tune') +
            '</button>' +
          '</div>' +
          '<div class="lock-card-footer">' +
            '<div class="info-pills-row">' +
              '<span class="micro-pill tabular' + (lowBat ? ' low-bat' : '') + '">' + I.icon('battery') + ' ' + lock.battery + '%</span>' +
              '<span class="micro-pill">' + escapeHtml(autoLabel) + '</span>' +
              '<span class="micro-pill">' + I.icon('key') + ' ' + lock.pins.length + ' PIN' + (lock.pins.length === 1 ? '' : 's') + '</span>' +
            '</div>' +
            '<button class="btn-pill ' + (lock.locked ? 'surface' : 'warn') + ' sm" data-toggle-lock="' + lock.id + '">' +
              (lock.locked ? 'Unlock' : 'Lock now') +
            '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    return (
      '<section class="view-enter">' +
        '<div class="page-header">' +
          '<div>' +
            '<p class="page-kicker">' + state.locks.length + ' smart deadbolts &amp; latches</p>' +
            '<h1 class="page-title">Door locks</h1>' +
          '</div>' +
        '</div>' +

        '<div class="locks-hero' + (allLocked ? '' : ' has-unlocked') + '">' +
          '<div class="locks-hero-left">' +
            '<div class="shield-badge">' + I.icon(allLocked ? 'shieldCheck' : 'shieldWarn') + '</div>' +
            '<div>' +
              '<h2 class="locks-hero-title">' + (allLocked ? 'Every door is locked' : unlocked + (unlocked === 1 ? ' door is' : ' doors are') + ' unlocked') + '</h2>' +
              '<p class="locks-hero-sub">' + (allLocked ? 'Maple House perimeter is secured' : 'Tap Lock all to secure your home') + '</p>' +
            '</div>' +
          '</div>' +
          (allLocked
            ? '<button class="btn-pill surface" id="locks-unlock-all">' + I.icon('lockOpen') + ' Unlock all</button>'
            : '<button class="btn-pill warn" id="locks-lock-all">' + I.icon('lock') + ' Lock all</button>') +
        '</div>' +

        '<div class="locks-grid">' + cards + '</div>' +
      '</section>'
    );
  }

  /* ---------------- Main Render ---------------- */
  function renderView() {
    C.clearStale();
    var container = document.getElementById('view-container');
    if (!container) return;

    renderChrome();

    var html = '';
    switch (state.activeTab) {
      case 'lights':
        html = renderLights();
        break;
      case 'climate':
        html = renderClimate();
        break;
      case 'cameras':
        html = renderCameras();
        break;
      case 'locks':
        html = renderLocks();
        break;
      case 'home':
      default:
        html = renderHome();
        break;
    }

    container.innerHTML = html;
    attachLiveCanvases(container);
    if (state.activeTab === 'climate') {
      bindThermostatDial();
    }
  }

  function attachLiveCanvases(root) {
    var nodes = root.querySelectorAll('canvas[data-cam-canvas]');
    nodes.forEach(function (canvas) {
      var camId = canvas.getAttribute('data-cam-canvas');
      var compact = canvas.getAttribute('data-cam-compact') === '1';
      C.attach(canvas, function () {
        var cam = state.cameras.find(function (c) { return c.id === camId; });
        if (!cam) return { scene: 'porch', compact: compact };
        var opts = cameraOptionsFor(cam);
        opts.compact = compact;
        return opts;
      });
    });
  }

  /* ---------------- Thermostat Dial Interactive Drag ---------------- */
  function bindThermostatDial() {
    var dial = document.getElementById('thermostat-dial');
    if (!dial) return;
    var arcEl = document.getElementById('dial-progress-arc');
    var thumbEl = document.getElementById('dial-thumb');
    var haloEl = document.getElementById('dial-thumb-halo');
    var readout = document.getElementById('dial-temp-readout');
    var indoorReadout = document.getElementById('dial-indoor-readout');

    var dragging = false;

    function applyDialVisual(tempF) {
      var clamped = Math.max(TEMP_MIN_F, Math.min(TEMP_MAX_F, Math.round(tempF)));
      var ratio = (clamped - TEMP_MIN_F) / (TEMP_MAX_F - TEMP_MIN_F);
      var endDeg = DIAL_START_DEG + ratio * DIAL_SWEEP_DEG;
      var rad = (endDeg * Math.PI) / 180;
      var x = 150 + 108 * Math.cos(rad);
      var y = 150 + 108 * Math.sin(rad);
      if (arcEl) arcEl.setAttribute('d', arcPath(150, 150, 108, DIAL_START_DEG, endDeg));
      if (thumbEl) { thumbEl.setAttribute('cx', x.toFixed(1)); thumbEl.setAttribute('cy', y.toFixed(1)); }
      if (haloEl) { haloEl.setAttribute('cx', x.toFixed(1)); haloEl.setAttribute('cy', y.toFixed(1)); }
      if (readout) readout.textContent = formatTemp(clamped, false);
      dial.setAttribute('aria-valuenow', String(clamped));
      dial.setAttribute('aria-valuetext', formatTemp(clamped, true));
      return clamped;
    }

    function tempFromPointer(ev) {
      var rect = dial.getBoundingClientRect();
      var dx = ev.clientX - (rect.left + rect.width / 2);
      var dy = ev.clientY - (rect.top + rect.height / 2);
      var deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      // Normalize relative to DIAL_START_DEG (135°)
      var rel = (deg - DIAL_START_DEG + 360) % 360;
      if (rel > DIAL_SWEEP_DEG) {
        // Snap smoothly to nearest endpoint inside bottom gap
        rel = rel < DIAL_SWEEP_DEG + (360 - DIAL_SWEEP_DEG) / 2 ? DIAL_SWEEP_DEG : 0;
      }
      var ratio = rel / DIAL_SWEEP_DEG;
      return Math.round(TEMP_MIN_F + ratio * (TEMP_MAX_F - TEMP_MIN_F));
    }

    dial.addEventListener('pointerdown', function (ev) {
      dragging = true;
      dial.setPointerCapture(ev.pointerId);
      var zone = getActiveZone();
      zone.targetTemp = applyDialVisual(tempFromPointer(ev));
    });

    dial.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var zone = getActiveZone();
      zone.targetTemp = applyDialVisual(tempFromPointer(ev));
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      var zone = getActiveZone();
      if (zone.mode === 'off') zone.mode = 'heat';
      saveState();
      if (indoorReadout) {
        indoorReadout.textContent = 'Indoor ' + formatTemp(zone.currentTemp, true) + ' · Target updated';
      }
      logActivity('thermostat', 'primary', zone.name + ' set to ' + formatTemp(zone.targetTemp, true));
      showToast(zone.name + ' set to ' + formatTemp(zone.targetTemp, true), 'thermostat');
    }

    dial.addEventListener('pointerup', endDrag);
    dial.addEventListener('pointercancel', endDrag);

    dial.addEventListener('keydown', function (ev) {
      var zone = getActiveZone();
      var next = zone.targetTemp;
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') next += 1;
      else if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') next -= 1;
      else if (ev.key === 'Home') next = TEMP_MIN_F;
      else if (ev.key === 'End') next = TEMP_MAX_F;
      else return;
      ev.preventDefault();
      zone.targetTemp = applyDialVisual(next);
      saveState();
      logActivity('thermostat', 'primary', zone.name + ' set to ' + formatTemp(zone.targetTemp, true));
    });
  }

  /* ---------------- Actions & Scenes ---------------- */
  function applyScene(sceneId) {
    state.activeScene = sceneId;
    var zone = getActiveZone();

    if (sceneId === 'morning') {
      state.lights.forEach(function (l) {
        if (l.room === 'kitchen' || l.room === 'living' || l.room === 'bedroom') {
          l.on = true;
          l.brightness = 85;
          l.colorId = 'daylight';
        } else {
          l.on = false;
        }
      });
      zone.mode = 'heat';
      zone.targetTemp = 71;
      showToast('Morning scene active', 'coffee');
      logActivity('coffee', 'primary', 'Morning scene activated');
    } else if (sceneId === 'focus') {
      state.lights.forEach(function (l) {
        l.on = l.room === 'living' || l.room === 'kitchen';
        if (l.on) {
          l.brightness = 96;
          l.colorId = 'daylight';
        }
      });
      zone.mode = 'cool';
      zone.targetTemp = 69;
      showToast('Focus lighting ready', 'focus');
      logActivity('focus', 'primary', 'Focus scene activated');
    } else if (sceneId === 'evening') {
      state.lights.forEach(function (l) {
        l.on = l.id !== 'l-bed-main' && l.id !== 'l-kitchen-under';
        if (l.on) {
          l.brightness = l.id === 'l-living-coving' ? 55 : 78;
          l.colorId = l.id === 'l-living-coving' ? 'sunset' : 'warm';
        }
      });
      zone.mode = 'heat';
      zone.targetTemp = 72;
      showToast('Evening cozy glow active', 'sparkles');
      logActivity('sparkles', 'primary', 'Evening scene activated');
    } else if (sceneId === 'movie') {
      state.lights.forEach(function (l) {
        if (l.id === 'l-living-coving') {
          l.on = true;
          l.brightness = 24;
          l.colorId = 'lavender';
        } else {
          l.on = false;
        }
      });
      state.locks.forEach(function (lk) { lk.locked = true; });
      zone.mode = 'heat';
      zone.targetTemp = 71;
      showToast('Movie Night · Dimmed & locked', 'film');
      logActivity('film', 'primary', 'Movie Night scene activated');
    } else if (sceneId === 'away') {
      state.lights.forEach(function (l) {
        l.on = l.id === 'l-porch';
        if (l.on) l.brightness = 90;
      });
      state.locks.forEach(function (lk) {
        lk.locked = true;
        lk.lastAction = 'Locked · ' + getNowTime();
      });
      zone.mode = 'eco';
      zone.targetTemp = 64;
      showToast('Away mode · Home secured', 'shieldCheck');
      logActivity('briefcase', 'success', 'Away mode secured all doors');
    } else if (sceneId === 'goodnight') {
      state.lights.forEach(function (l) {
        l.on = l.id === 'l-bed-main';
        if (l.on) { l.brightness = 18; l.colorId = 'candle'; }
      });
      state.locks.forEach(function (lk) {
        lk.locked = true;
        lk.lastAction = 'Locked · ' + getNowTime();
      });
      zone.mode = 'heat';
      zone.targetTemp = 66;
      showToast('Goodnight · All doors locked', 'bed');
      logActivity('bed', 'success', 'Goodnight scene locked all doors');
    }

    saveState();
    C.forceRedraw();
    renderView();
  }

  function triggerSnapshot(camId) {
    var cam = state.cameras.find(function (c) { return c.id === camId; });
    if (!cam) return;
    state.snapshots += 1;
    var flash = document.getElementById('flash-' + camId) || document.getElementById('modal-flash');
    if (flash) {
      flash.classList.remove('flash');
      void flash.offsetWidth;
      flash.classList.add('flash');
    }
    saveState();
    logActivity('camera', 'primary', 'Snapshot saved from ' + cam.name);
    showToast('Snapshot saved from ' + cam.name, 'camera');
    if (state.activeTab === 'cameras') {
      var kicker = document.querySelector('.page-kicker');
      if (kicker) {
        kicker.textContent = state.cameras.filter(function (c) { return !c.privacy; }).length +
          ' streaming · ' + state.snapshots + ' snapshot' + (state.snapshots === 1 ? '' : 's') + ' saved';
      }
    }
  }

  /* ---------------- Sheets & Modals ---------------- */
  function openSheet(title, subtitle, bodyHtml) {
    var backdrop = document.getElementById('sheet-backdrop');
    var titleEl = document.getElementById('sheet-title');
    var subEl = document.getElementById('sheet-subtitle');
    var bodyEl = document.getElementById('sheet-body');
    var closeBtn = document.getElementById('sheet-close-btn');
    if (!backdrop) return;
    lastFocusedEl = document.activeElement;
    titleEl.textContent = title;
    if (subtitle) {
      subEl.textContent = subtitle;
      subEl.hidden = false;
    } else {
      subEl.hidden = true;
    }
    closeBtn.innerHTML = I.icon('close');
    bodyEl.innerHTML = bodyHtml;
    backdrop.hidden = false;
    closeBtn.focus();
  }

  function closeSheet() {
    var backdrop = document.getElementById('sheet-backdrop');
    if (backdrop) backdrop.hidden = true;
    activeLockSheetId = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function openSettingsSheet() {
    var palettesHtml = D.PALETTES.map(function (p) {
      return (
        '<button class="palette-card' + (state.prefs.palette === p.id ? ' active' : '') + '" data-set-palette="' + p.id + '">' +
          '<span class="palette-swatch-split" style="--p-main:' + p.swatch + ';--p-soft:' + p.soft + '"></span>' +
          '<span>' + escapeHtml(p.label) + '</span>' +
        '</button>'
      );
    }).join('');

    var html =
      '<div>' +
        '<p class="sheet-section-label">Color palette</p>' +
        '<div class="palette-grid">' + palettesHtml + '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<p class="sheet-section-label" style="margin-bottom:2px;">Preferences</p>' +
        '<div class="setting-row">' +
          '<div>' +
            '<div class="setting-row-title">Dark appearance</div>' +
            '<div class="setting-row-sub">Easy on the eyes at night</div>' +
          '</div>' +
          '<button class="m3-switch' + (state.prefs.theme === 'dark' ? ' on' : '') + '" id="sheet-dark-switch" role="switch" aria-checked="' + (state.prefs.theme === 'dark') + '" aria-label="Dark appearance"></button>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div>' +
            '<div class="setting-row-title">Temperature unit</div>' +
            '<div class="setting-row-sub">Shown across thermostat &amp; home</div>' +
          '</div>' +
          '<button class="btn-pill tonal sm" id="sheet-unit-btn">°' + state.prefs.unit + '</button>' +
        '</div>' +
        '<div class="setting-row">' +
          '<div>' +
            '<div class="setting-row-title">Reduce motion</div>' +
            '<div class="setting-row-sub">Minimize spring bounce &amp; animation</div>' +
          '</div>' +
          '<button class="m3-switch' + (state.prefs.reduceMotion ? ' on' : '') + '" id="sheet-motion-switch" role="switch" aria-checked="' + state.prefs.reduceMotion + '" aria-label="Reduce motion"></button>' +
        '</div>' +
      '</div>' +
      '<div>' +
        '<button class="btn-pill surface" id="sheet-reset-btn" style="width:100%;">' + I.icon('reset') + ' Reset demo home</button>' +
      '</div>';

    openSheet('Appearance & settings', 'Material 3 Expressive dynamic theme', html);
  }

  function openHomeSummarySheet() {
    var html =
      '<div class="metric-pair">' +
        '<div class="metric-tile">' +
          '<span class="metric-tile-head">' + I.icon('lightbulb') + ' Lights</span>' +
          '<span class="metric-tile-val tabular">' + countLightsOn() + '/' + state.lights.length + '</span>' +
          '<span class="metric-tile-sub">~' + getTotalWatts().toFixed(1) + ' W active</span>' +
        '</div>' +
        '<div class="metric-tile">' +
          '<span class="metric-tile-head">' + I.icon('shieldCheck') + ' Security</span>' +
          '<span class="metric-tile-val">' + (countUnlocked() === 0 ? 'Armed' : countUnlocked() + ' open') + '</span>' +
          '<span class="metric-tile-sub">' + state.cameras.length + ' cameras online</span>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<p class="sheet-section-label">Quick modes</p>' +
        '<button class="btn-pill tonal" data-sheet-scene="away">' + I.icon('briefcase') + ' Switch to Away mode</button>' +
        '<button class="btn-pill surface" data-sheet-scene="goodnight">' + I.icon('bed') + ' Goodnight (lock &amp; dim)</button>' +
        '<button class="btn-pill surface" id="sheet-open-appearance">' + I.icon('palette') + ' Customize colors &amp; theme</button>' +
      '</div>';
    openSheet(state.homeName, '428 Maple Street · Connected', html);
  }

  function openLockSheet(lockId) {
    var lock = state.locks.find(function (l) { return l.id === lockId; });
    if (!lock) return;
    activeLockSheetId = lockId;

    var autoOptions = [
      { sec: 0, label: 'Off' },
      { sec: 30, label: '30s' },
      { sec: 60, label: '1 min' },
      { sec: 120, label: '2 min' },
      { sec: 300, label: '5 min' }
    ].map(function (o) {
      return (
        '<button class="filter-chip' + (lock.autoLockSec === o.sec ? ' active' : '') + '" ' +
        'data-lock-autolock="' + o.sec + '">' + o.label + '</button>'
      );
    }).join('');

    var pinsHtml = lock.pins.length
      ? lock.pins.map(function (p) {
          return (
            '<div class="pin-row">' +
              '<div>' +
                '<div class="setting-row-title">' + escapeHtml(p.label) + '</div>' +
                '<div class="setting-row-sub">Expires: ' + escapeHtml(p.expires) + '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:8px;">' +
                '<span class="pin-code tabular">' + escapeHtml(p.code) + '</span>' +
                '<button class="icon-btn" data-copy-pin="' + escapeHtml(p.code) + '" aria-label="Copy PIN" title="Copy PIN">' + I.icon('copy') + '</button>' +
                '<button class="icon-btn" data-delete-pin="' + p.id + '" aria-label="Delete PIN" title="Remove PIN">' + I.icon('trash') + '</button>' +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<p class="light-meta" style="margin:4px 0;">No keypad PINs configured yet.</p>';

    var historyHtml = lock.history.slice(0, 5).map(function (h) {
      return (
        '<div class="activity-item">' +
          '<span class="activity-icon ' + (h.action === 'Locked' ? 'success' : 'warning') + '">' +
            I.icon(h.action === 'Locked' ? 'lock' : 'lockOpen') +
          '</span>' +
          '<span class="activity-text">' + escapeHtml(h.action) + ' · ' + escapeHtml(h.actor) + '</span>' +
          '<span class="activity-time tabular">' + escapeHtml(h.time) + '</span>' +
        '</div>'
      );
    }).join('');

    var html =
      '<div class="setting-row">' +
        '<div>' +
          '<div class="setting-row-title">' + (lock.locked ? 'Locked' : 'Unlocked') + ' · Door ' + (lock.doorClosed ? 'closed' : 'ajar') + '</div>' +
          '<div class="setting-row-sub tabular">Battery ' + lock.battery + '% · ' + escapeHtml(lock.location) + '</div>' +
        '</div>' +
        '<button class="btn-pill ' + (lock.locked ? 'surface' : 'warn') + ' sm" data-toggle-lock="' + lock.id + '">' +
          (lock.locked ? 'Unlock' : 'Lock now') +
        '</button>' +
      '</div>' +
      '<div>' +
        '<p class="sheet-section-label">Auto-lock timer</p>' +
        '<div class="chip-row">' + autoOptions + '</div>' +
      '</div>' +
      '<div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
          '<p class="sheet-section-label" style="margin:0;">Keypad PIN codes</p>' +
          '<button class="text-action-btn" id="create-guest-pin-btn">' + I.icon('plus') + ' Guest PIN</button>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' + pinsHtml + '</div>' +
      '</div>' +
      '<div>' +
        '<p class="sheet-section-label">Recent activity</p>' +
        '<div class="activity-list">' + historyHtml + '</div>' +
      '</div>';

    openSheet(lock.name, lock.lastAction, html);
  }

  /* ---------------- Camera Fullscreen Modal ---------------- */
  function openCameraModal(camId) {
    var cam = state.cameras.find(function (c) { return c.id === camId; });
    if (!cam) return;
    activeCameraModalId = camId;
    activeEventId = null;

    var backdrop = document.getElementById('camera-modal-backdrop');
    var modal = document.getElementById('camera-modal');
    if (!backdrop || !modal) return;

    renderCameraModalContent(cam, modal);
    backdrop.hidden = false;
  }

  function renderCameraModalContent(cam, modal) {
    var markers = cam.events.map(function (ev) {
      return (
        '<button class="timeline-marker' + (activeEventId === ev.id ? ' active' : '') + '" ' +
        'style="left:' + ev.pct + '%" data-cam-event="' + ev.id + '" ' +
        'aria-label="' + escapeHtml(ev.type + ' at ' + ev.time) + '" title="' + escapeHtml(ev.time + ' — ' + ev.type) + '"></button>'
      );
    }).join('');

    var eventsHtml = cam.events.map(function (ev) {
      return (
        '<button class="event-row' + (activeEventId === ev.id ? ' active' : '') + '" data-cam-event="' + ev.id + '">' +
          '<div>' +
            '<div class="setting-row-title">' + escapeHtml(ev.type) + '</div>' +
            '<div class="setting-row-sub">' + escapeHtml(ev.detail) + '</div>' +
          '</div>' +
          '<span class="activity-time tabular">' + escapeHtml(ev.time) + '</span>' +
        '</button>'
      );
    }).join('');

    modal.innerHTML =
      '<div class="camera-modal-header">' +
        '<div>' +
          '<h2 class="sheet-title" id="camera-modal-title">' + escapeHtml(cam.name) + '</h2>' +
          '<p class="sheet-subtitle">' + escapeHtml(cam.location) + ' · ' + escapeHtml(cam.resolution) + ' · ' + escapeHtml(cam.battery) + '</p>' +
        '</div>' +
        '<button class="icon-btn tonal" id="close-camera-modal" aria-label="Close camera">' + I.icon('close') + '</button>' +
      '</div>' +
      '<div class="camera-modal-canvas-wrap">' +
        '<canvas id="modal-cam-canvas"></canvas>' +
        '<div class="camera-flash" id="modal-flash"></div>' +
        '<div class="cam-overlay-top">' +
          '<span class="cam-live-pill"><span class="live-dot' + (cam.privacy ? ' paused' : '') + '"></span>' +
            (activeEventId ? 'CLIP PLAYBACK' : (cam.privacy ? 'PRIVACY SHUTTER' : 'LIVE')) +
          '</span>' +
          (cam.motionBadge && !cam.privacy ? '<span class="cam-motion-chip">' + escapeHtml(cam.motionBadge) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="camera-modal-body">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
          '<div class="cam-ctrl-group">' +
            '<button class="btn-pill ' + (cam.muted ? 'surface' : '') + ' sm" data-modal-cam-toggle="muted">' + I.icon(cam.muted ? 'volumeOff' : 'volumeOn') + (cam.muted ? ' Muted' : ' Audio') + '</button>' +
            '<button class="btn-pill ' + (cam.nightVision ? '' : 'surface') + ' sm" data-modal-cam-toggle="nightVision">' + I.icon('nightVision') + ' Night</button>' +
            '<button class="btn-pill ' + (cam.spotlight ? '' : 'surface') + ' sm" data-modal-cam-toggle="spotlight">' + I.icon('spotlight') + ' Light</button>' +
            '<button class="btn-pill ' + (cam.privacy ? 'warn' : 'surface') + ' sm" data-modal-cam-toggle="privacy">' + I.icon('eyeOff') + ' Privacy</button>' +
          '</div>' +
          '<button class="btn-pill tonal sm" data-cam-snapshot="' + cam.id + '">' + I.icon('camera') + ' Snapshot</button>' +
        '</div>' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<p class="sheet-section-label" style="margin:0;">Event timeline</p>' +
            (activeEventId ? '<button class="text-action-btn" id="return-live-btn">Back to live</button>' : '<span class="light-meta">Today</span>') +
          '</div>' +
          '<div class="timeline-track"><div class="timeline-line">' + markers + '</div></div>' +
        '</div>' +
        '<div class="events-list">' + eventsHtml + '</div>' +
      '</div>';

    var canvas = document.getElementById('modal-cam-canvas');
    C.attach(canvas, function () {
      var cur = state.cameras.find(function (c) { return c.id === cam.id; }) || cam;
      return cameraOptionsFor(cur);
    });
  }

  function closeCameraModal() {
    var backdrop = document.getElementById('camera-modal-backdrop');
    var canvas = document.getElementById('modal-cam-canvas');
    if (canvas) C.detach(canvas);
    if (backdrop) backdrop.hidden = true;
    activeCameraModalId = null;
    activeEventId = null;
  }

  /* ---------------- Global Event Delegation ---------------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;

    // Navigation buttons
    var navBtn = t.closest('[data-nav]');
    if (navBtn) {
      var nextTab = navBtn.getAttribute('data-nav');
      if (nextTab && nextTab !== state.activeTab) {
        state.activeTab = nextTab;
        saveState();
        renderView();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    // Theme toggles
    if (t.closest('#top-theme-toggle') || t.closest('#rail-theme-toggle')) {
      state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyPrefs();
      renderView();
      return;
    }

    // Settings buttons
    if (t.closest('#top-settings-btn') || t.closest('#rail-settings-btn') || t.closest('#sheet-open-appearance')) {
      openSettingsSheet();
      return;
    }

    // Home selector pill
    if (t.closest('#home-selector-btn')) {
      openHomeSummarySheet();
      return;
    }

    // Brand button
    if (t.closest('#rail-brand-btn')) {
      state.activeTab = 'home';
      saveState();
      renderView();
      return;
    }

    // Close sheet
    if (t.closest('#sheet-close-btn') || t === document.getElementById('sheet-backdrop')) {
      closeSheet();
      return;
    }

    // Close camera modal
    if (t.closest('#close-camera-modal') || t === document.getElementById('camera-modal-backdrop')) {
      closeCameraModal();
      return;
    }

    // Palette picker
    var palBtn = t.closest('[data-set-palette]');
    if (palBtn) {
      state.prefs.palette = palBtn.getAttribute('data-set-palette');
      saveState();
      applyPrefs();
      openSettingsSheet();
      renderView();
      return;
    }

    if (t.closest('#sheet-dark-switch')) {
      state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyPrefs();
      openSettingsSheet();
      renderView();
      return;
    }

    if (t.closest('#sheet-motion-switch')) {
      state.prefs.reduceMotion = !state.prefs.reduceMotion;
      saveState();
      applyPrefs();
      openSettingsSheet();
      return;
    }

    if (t.closest('#sheet-unit-btn')) {
      state.prefs.unit = state.prefs.unit === 'F' ? 'C' : 'F';
      saveState();
      renderView();
      openSettingsSheet();
      return;
    }

    if (t.closest('#sheet-reset-btn')) {
      state = D.createDefaultState();
      saveState();
      closeSheet();
      renderView();
      showToast('Demo home restored', 'reset');
      return;
    }

    // Scene cards
    var sceneBtn = t.closest('[data-scene]');
    if (sceneBtn) {
      applyScene(sceneBtn.getAttribute('data-scene'));
      return;
    }
    var sheetScene = t.closest('[data-sheet-scene]');
    if (sheetScene) {
      closeSheet();
      applyScene(sheetScene.getAttribute('data-sheet-scene'));
      return;
    }

    // Quick hero actions
    if (t.closest('#quick-lock-all') || t.closest('#locks-lock-all')) {
      state.locks.forEach(function (lk) {
        if (!lk.locked) {
          lk.locked = true;
          lk.lastAction = 'Locked · ' + getNowTime();
          lk.history.unshift({ time: getNowTime(), action: 'Locked', actor: 'Lock all' });
        }
      });
      saveState();
      logActivity('shieldCheck', 'success', 'All doors locked');
      showToast('All doors locked', 'shieldCheck');
      renderView();
      return;
    }

    if (t.closest('#locks-unlock-all')) {
      state.locks.forEach(function (lk) {
        if (lk.locked) {
          lk.locked = false;
          lk.lastAction = 'Unlocked · ' + getNowTime();
          lk.history.unshift({ time: getNowTime(), action: 'Unlocked', actor: 'App' });
        }
      });
      saveState();
      logActivity('lockOpen', 'warning', 'All doors unlocked');
      showToast('All doors unlocked', 'lockOpen');
      renderView();
      return;
    }

    if (t.closest('#quick-lights-off') || t.closest('#lights-all-off')) {
      state.lights.forEach(function (l) { l.on = false; });
      saveState();
      logActivity('lightbulbOutline', 'primary', 'All lights turned off');
      showToast('All lights off', 'lightbulbOutline');
      C.forceRedraw();
      renderView();
      return;
    }

    if (t.closest('#quick-lights-on') || t.closest('#lights-all-on')) {
      state.lights.forEach(function (l) { l.on = true; });
      saveState();
      logActivity('lightbulb', 'primary', 'All lights turned on');
      showToast('All lights on', 'lightbulb');
      C.forceRedraw();
      renderView();
      return;
    }

    // Room filter chips
    var roomChip = t.closest('[data-room-filter]');
    if (roomChip) {
      state.roomFilter = roomChip.getAttribute('data-room-filter');
      renderView();
      return;
    }

    // Light toggle
    var lightToggle = t.closest('[data-toggle-light]');
    if (lightToggle) {
      var lid = lightToggle.getAttribute('data-toggle-light');
      var light = state.lights.find(function (l) { return l.id === lid; });
      if (light) {
        light.on = !light.on;
        saveState();
        C.forceRedraw();
        showToast(light.name + (light.on ? ' on' : ' off'), light.on ? 'lightbulb' : 'lightbulbOutline');
        renderView();
      }
      return;
    }

    // Light color swatch
    var swatchBtn = t.closest('[data-light-color]');
    if (swatchBtn) {
      var clid = swatchBtn.getAttribute('data-light-color');
      var colorId = swatchBtn.getAttribute('data-color-id');
      var clight = state.lights.find(function (l) { return l.id === clid; });
      if (clight) {
        clight.colorId = colorId;
        clight.on = true;
        saveState();
        C.forceRedraw();
        renderView();
      }
      return;
    }

    // Climate zone switch
    var zoneBtn = t.closest('[data-zone]');
    if (zoneBtn) {
      state.climate.activeZone = zoneBtn.getAttribute('data-zone');
      saveState();
      renderView();
      return;
    }

    // Climate mode
    var modeBtn = t.closest('[data-climate-mode]');
    if (modeBtn) {
      var z = getActiveZone();
      z.mode = modeBtn.getAttribute('data-climate-mode');
      saveState();
      var ct = getClimateTheme(z.mode);
      logActivity(ct.icon, 'primary', z.name + ' switched to ' + ct.label);
      showToast(z.name + ' · ' + ct.label, ct.icon);
      renderView();
      return;
    }

    // Temp stepper
    var stepBtn = t.closest('[data-temp-delta]');
    if (stepBtn) {
      var delta = parseInt(stepBtn.getAttribute('data-temp-delta'), 10) || 0;
      var tz = getActiveZone();
      tz.targetTemp = Math.max(TEMP_MIN_F, Math.min(TEMP_MAX_F, tz.targetTemp + delta));
      if (tz.mode === 'off') tz.mode = 'heat';
      saveState();
      logActivity('thermostat', 'primary', tz.name + ' target ' + formatTemp(tz.targetTemp, true));
      renderView();
      return;
    }

    // Fan toggle
    if (t.closest('#toggle-fan-btn')) {
      var fz = getActiveZone();
      fz.fan = fz.fan === 'on' ? 'auto' : 'on';
      saveState();
      showToast('Fan set to ' + (fz.fan === 'on' ? 'running' : 'auto'), 'fan');
      renderView();
      return;
    }

    // Camera filter
    var camFilter = t.closest('[data-cam-filter]');
    if (camFilter) {
      state.cameraFilter = camFilter.getAttribute('data-cam-filter');
      renderView();
      return;
    }

    // Camera quick toggle
    var camTog = t.closest('[data-cam-toggle]');
    if (camTog) {
      var prop = camTog.getAttribute('data-cam-toggle');
      var cid = camTog.getAttribute('data-cam-id');
      var cam = state.cameras.find(function (c) { return c.id === cid; });
      if (cam) {
        cam[prop] = !cam[prop];
        saveState();
        C.forceRedraw();
        renderView();
      }
      return;
    }

    // Camera modal toggle
    var mCamTog = t.closest('[data-modal-cam-toggle]');
    if (mCamTog && activeCameraModalId) {
      var mprop = mCamTog.getAttribute('data-modal-cam-toggle');
      var mcam = state.cameras.find(function (c) { return c.id === activeCameraModalId; });
      if (mcam) {
        mcam[mprop] = !mcam[mprop];
        saveState();
        C.forceRedraw();
        renderCameraModalContent(mcam, document.getElementById('camera-modal'));
        if (state.activeTab === 'cameras') renderView();
      }
      return;
    }

    // Snapshot
    var snapBtn = t.closest('[data-cam-snapshot]');
    if (snapBtn) {
      triggerSnapshot(snapBtn.getAttribute('data-cam-snapshot'));
      return;
    }

    // Open camera fullscreen modal
    var openCam = t.closest('[data-open-camera]');
    if (openCam) {
      openCameraModal(openCam.getAttribute('data-open-camera'));
      return;
    }

    // Camera timeline events
    var evBtn = t.closest('[data-cam-event]');
    if (evBtn && activeCameraModalId) {
      activeEventId = evBtn.getAttribute('data-cam-event');
      var ecam = state.cameras.find(function (c) { return c.id === activeCameraModalId; });
      if (ecam) renderCameraModalContent(ecam, document.getElementById('camera-modal'));
      return;
    }
    if (t.closest('#return-live-btn') && activeCameraModalId) {
      activeEventId = null;
      var lcam = state.cameras.find(function (c) { return c.id === activeCameraModalId; });
      if (lcam) renderCameraModalContent(lcam, document.getElementById('camera-modal'));
      return;
    }

    // Lock toggle
    var lockTog = t.closest('[data-toggle-lock]');
    if (lockTog) {
      var lkid = lockTog.getAttribute('data-toggle-lock');
      var lock = state.locks.find(function (l) { return l.id === lkid; });
      if (lock) {
        lock.locked = !lock.locked;
        var label = lock.locked ? 'Locked' : 'Unlocked';
        lock.lastAction = label + ' · ' + getNowTime();
        lock.history.unshift({ time: getNowTime(), action: label, actor: 'App' });
        saveState();
        logActivity(lock.locked ? 'lock' : 'lockOpen', lock.locked ? 'success' : 'warning', lock.name + ' ' + label.toLowerCase());
        showToast(lock.name + ' ' + label.toLowerCase(), lock.locked ? 'lock' : 'lockOpen');
        renderView();
        if (activeLockSheetId === lkid) openLockSheet(lkid);
      }
      return;
    }

    // Lock settings sheet
    var lockSheetBtn = t.closest('[data-open-lock-sheet]');
    if (lockSheetBtn) {
      openLockSheet(lockSheetBtn.getAttribute('data-open-lock-sheet'));
      return;
    }

    // Auto-lock timer option
    var autoBtn = t.closest('[data-lock-autolock]');
    if (autoBtn && activeLockSheetId) {
      var alock = state.locks.find(function (l) { return l.id === activeLockSheetId; });
      if (alock) {
        alock.autoLockSec = parseInt(autoBtn.getAttribute('data-lock-autolock'), 10) || 0;
        saveState();
        openLockSheet(alock.id);
        renderView();
      }
      return;
    }

    // Create guest PIN
    if (t.closest('#create-guest-pin-btn') && activeLockSheetId) {
      var glock = state.locks.find(function (l) { return l.id === activeLockSheetId; });
      if (glock) {
        var code = String(Math.floor(1000 + Math.random() * 9000));
        glock.pins.push({
          id: 'p-' + Date.now(),
          label: 'Guest #' + (glock.pins.length + 1),
          code: code,
          active: true,
          expires: '24 hours'
        });
        saveState();
        logActivity('key', 'primary', 'Guest PIN added for ' + glock.name);
        showToast('Guest PIN ' + code + ' created', 'key');
        openLockSheet(glock.id);
        renderView();
      }
      return;
    }

    // Copy PIN
    var copyPin = t.closest('[data-copy-pin]');
    if (copyPin) {
      var pcode = copyPin.getAttribute('data-copy-pin');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pcode).catch(function () {});
      }
      showToast('PIN ' + pcode + ' copied', 'copy');
      return;
    }

    // Delete PIN
    var delPin = t.closest('[data-delete-pin]');
    if (delPin && activeLockSheetId) {
      var pid = delPin.getAttribute('data-delete-pin');
      var dlock = state.locks.find(function (l) { return l.id === activeLockSheetId; });
      if (dlock) {
        dlock.pins = dlock.pins.filter(function (p) { return p.id !== pid; });
        saveState();
        showToast('PIN removed', 'trash');
        openLockSheet(dlock.id);
        renderView();
      }
      return;
    }
  });

  // Live brightness slider update without tearing down DOM
  document.addEventListener('input', function (ev) {
    var slider = ev.target.closest('[data-light-slider]');
    if (!slider) return;
    var lid = slider.getAttribute('data-light-slider');
    var light = state.lights.find(function (l) { return l.id === lid; });
    if (!light) return;
    var val = parseInt(slider.value, 10) || 1;
    light.brightness = val;
    if (!light.on) light.on = true;
    slider.style.setProperty('--pct', val + '%');

    var card = document.querySelector('[data-light-card="' + lid + '"]');
    if (card && !card.classList.contains('is-on')) {
      var sw = getSwatch(light.colorId);
      var isDark = state.prefs.theme === 'dark';
      card.classList.add('is-on');
      card.style.setProperty('--tile-bg', isDark ? sw.bgDark : sw.bgLight);
      card.style.setProperty('--tile-ink', isDark ? sw.inkDark : sw.inkLight);
      card.style.setProperty('--tile-accent', sw.hex);
      card.style.setProperty('--slider-fill', sw.hex);
      var swBtn = card.querySelector('.m3-switch');
      if (swBtn) {
        swBtn.classList.add('on');
        swBtn.setAttribute('aria-checked', 'true');
      }
    }

    var meta = document.querySelector('[data-light-meta="' + lid + '"]');
    if (meta) meta.textContent = getRoomName(light.room) + ' · ' + val + '%';
    var pct = document.querySelector('[data-light-pct="' + lid + '"]');
    if (pct) pct.textContent = getSwatch(light.colorId).label;
    C.forceRedraw();
  });

  document.addEventListener('change', function (ev) {
    var slider = ev.target.closest('[data-light-slider]');
    if (!slider) return;
    saveState();
  });

  // Escape key closes modal/sheet; Enter opens focused camera feed
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (activeCameraModalId) closeCameraModal();
      else closeSheet();
    } else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[data-open-camera].camera-feed-wrap')) {
      ev.preventDefault();
      openCameraModal(ev.target.getAttribute('data-open-camera'));
    }
  });

  // Top bar scroll elevation
  window.addEventListener('scroll', function () {
    var bar = document.getElementById('top-bar');
    if (bar) bar.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  // Initial render
  renderView();
})();
