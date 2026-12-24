(() => {
  const STORAGE_KEY = "maple-smart-home-v1";
  const VIEWS = {
    home: "Home",
    lights: "Lights",
    climate: "Climate",
    cameras: "Cameras",
    locks: "Locks",
  };
  const WARMTH_LABELS = {
    warm: "2700K Warm",
    neutral: "4000K Neutral",
    daylight: "5500K Daylight",
  };
  const NIGHT_LABELS = { auto: "Auto", on: "On", off: "Off" };

  function makeInitialState() {
    const now = Date.now();
    return {
      activeScene: null,
      lights: [
        { id: "lr-ceiling", name: "Living room ceiling", zone: "indoor", room: "Living room", icon: "living", on: true, brightness: 75, warmth: "warm", watts: 36, timerEnd: null },
        { id: "lr-lamp", name: "Floor lamp", zone: "indoor", room: "Living room", icon: "floor_lamp", on: true, brightness: 45, warmth: "warm", watts: 14, timerEnd: null },
        { id: "kitchen", name: "Kitchen island", zone: "indoor", room: "Kitchen", icon: "kitchen", on: true, brightness: 90, warmth: "neutral", watts: 42, timerEnd: null },
        { id: "bedroom", name: "Primary bedroom", zone: "indoor", room: "Bedroom", icon: "bed", on: false, brightness: 30, warmth: "warm", watts: 24, timerEnd: null },
        { id: "office", name: "Home office", zone: "indoor", room: "Office", icon: "desk", on: false, brightness: 85, warmth: "daylight", watts: 28, timerEnd: null },
        { id: "porch", name: "Front porch", zone: "outdoor", room: "Outdoor", icon: "wb_twilight", on: true, brightness: 60, warmth: "warm", watts: 18, timerEnd: null },
      ],
      climate: {
        currentF: 70,
        targetF: 72,
        previousTargetF: 72,
        humidity: 44,
        mode: "heat",
        fan: "auto",
        eco: false,
        unit: "F",
        sensors: [
          { id: "s-living", name: "Living room", tempF: 70, humidity: 44, icon: "living" },
          { id: "s-bed", name: "Primary bedroom", tempF: 68, humidity: 46, icon: "bed" },
          { id: "s-kitchen", name: "Kitchen", tempF: 71, humidity: 42, icon: "kitchen" },
          { id: "s-office", name: "Home office", tempF: 69, humidity: 43, icon: "desk" },
        ],
        schedule: [
          { id: "sch-morning", name: "Morning", time: "06:30", targetF: 71, enabled: true },
          { id: "sch-day", name: "Day", time: "08:30", targetF: 67, enabled: true },
          { id: "sch-evening", name: "Evening", time: "17:30", targetF: 72, enabled: true },
          { id: "sch-sleep", name: "Sleep", time: "22:30", targetF: 66, enabled: true },
        ],
      },
      cameras: [
        { id: "cam-porch", name: "Front porch", scene: "porch", icon: "door_front", online: true, recording: true, mic: true, spotlight: false, nightVision: "auto", motionRecent: true, lastMotion: now - 4 * 60_000, talking: false },
        { id: "cam-drive", name: "Driveway", scene: "driveway", icon: "directions_car", online: true, recording: true, mic: false, spotlight: true, nightVision: "on", motionRecent: false, lastMotion: now - 95 * 60_000, talking: false },
        { id: "cam-yard", name: "Backyard", scene: "backyard", icon: "yard", online: true, recording: true, mic: true, spotlight: false, nightVision: "auto", motionRecent: true, lastMotion: now - 28 * 60_000, talking: false },
        { id: "cam-garage", name: "Garage interior", scene: "garage", icon: "garage", online: false, recording: false, mic: false, spotlight: false, nightVision: "off", motionRecent: false, lastMotion: now - 310 * 60_000, talking: false },
      ],
      camEvents: [
        { id: "ev-1", camId: "cam-porch", title: "Package left at door", kind: "motion", ts: now - 4 * 60_000, unread: true },
        { id: "ev-2", camId: "cam-yard", title: "Motion detected near patio", kind: "motion", ts: now - 28 * 60_000, unread: true },
        { id: "ev-3", camId: "cam-drive", title: "Vehicle arrived", kind: "vehicle", ts: now - 95 * 60_000, unread: false },
        { id: "ev-4", camId: "cam-garage", title: "Camera switched to standby", kind: "status", ts: now - 310 * 60_000, unread: false },
      ],
      locks: [
        {
          id: "lock-front",
          name: "Front door",
          icon: "door_front",
          locked: true,
          battery: 84,
          autoLockMin: 5,
          lastEvent: "Locked by Maya",
          lastTs: now - 24 * 60_000,
          codes: [
            { id: "c-1", label: "Maya", pin: "4821" },
            { id: "c-2", label: "Guest", pin: "7104" },
          ],
        },
        {
          id: "lock-back",
          name: "Back patio",
          icon: "door_sliding",
          locked: true,
          battery: 62,
          autoLockMin: 2,
          lastEvent: "Auto-locked",
          lastTs: now - 82 * 60_000,
          codes: [{ id: "c-3", label: "Housekeeper", pin: "3390" }],
        },
        {
          id: "lock-garage",
          name: "Garage side",
          icon: "garage",
          locked: false,
          battery: 91,
          autoLockMin: 0,
          lastEvent: "Unlocked via keypad",
          lastTs: now - 12 * 60_000,
          codes: [{ id: "c-4", label: "Maya", pin: "4821" }],
        },
        {
          id: "lock-gate",
          name: "Side gate",
          icon: "fence",
          locked: true,
          battery: 24,
          autoLockMin: 1,
          lastEvent: "Auto-locked",
          lastTs: now - 140 * 60_000,
          codes: [{ id: "c-5", label: "Gardener", pin: "6012" }],
        },
      ],
      lockLogs: [
        { id: "lg-1", lockId: "lock-garage", text: "Garage side unlocked via keypad", ts: now - 12 * 60_000 },
        { id: "lg-2", lockId: "lock-front", text: "Front door locked by Maya", ts: now - 24 * 60_000 },
        { id: "lg-3", lockId: "lock-back", text: "Back patio auto-locked", ts: now - 82 * 60_000 },
        { id: "lg-4", lockId: "lock-gate", text: "Side gate auto-locked", ts: now - 140 * 60_000 },
      ],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return makeInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.lights) || !parsed.climate || !Array.isArray(parsed.cameras) || !Array.isArray(parsed.locks)) {
        return makeInitialState();
      }
      // Clear any expired light timers from previous session.
      const now = Date.now();
      for (const l of parsed.lights) {
        if (l.timerEnd && l.timerEnd <= now) {
          l.on = false;
          l.timerEnd = null;
        }
      }
      return parsed;
    } catch {
      return makeInitialState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors (e.g. restricted file:// context).
    }
  }

  let activeView = Object.hasOwn(VIEWS, location.hash.slice(1)) ? location.hash.slice(1) : "home";
  let lightFilter = "all";
  let camFilter = "all";
  let selectedLightId = state.lights[0]?.id ?? null;
  let selectedCamId = state.cameras[0]?.id ?? null;
  let selectedLockId = state.locks[0]?.id ?? null;
  let editingScheduleId = null;
  let editingCodeLockId = null;
  let idCounter = 100;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const wide = matchMedia("(min-width: 840px)");

  // Formatting helpers
  const fToC = (f) => Math.round(((f - 32) * 5) / 9);
  const cToF = (c) => Math.round((c * 9) / 5 + 32);
  const dispTemp = (f) => (state.climate.unit === "C" ? fToC(f) : f);
  const fmtTemp = (f) => `${dispTemp(f)}°${state.climate.unit}`;
  const fmtShortTemp = (f) => `${dispTemp(f)}°`;

  function fmtTime24To12(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  function fmtClock(ts = Date.now(), withSeconds = false) {
    return new Date(ts).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      ...(withSeconds ? { second: "2-digit" } : {}),
    });
  }

  function fmtRelative(ts) {
    const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60_000));
    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return fmtClock(ts);
  }

  function fmtCountdown(endTs) {
    const ms = Math.max(0, endTs - Date.now());
    const totalSec = Math.ceil(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function getClimateStatus() {
    const c = state.climate;
    if (c.mode === "off") return { label: "System off", key: "off" };
    if (c.eco) return { label: "Eco hold", key: "eco" };
    if (c.mode === "heat") {
      return c.currentF < c.targetF
        ? { label: "Heating", key: "heating" }
        : { label: "Holding", key: "idle" };
    }
    if (c.mode === "cool") {
      return c.currentF > c.targetF
        ? { label: "Cooling", key: "cooling" }
        : { label: "Holding", key: "idle" };
    }
    // Auto
    if (c.currentF < c.targetF - 1) return { label: "Heating", key: "heating" };
    if (c.currentF > c.targetF + 1) return { label: "Cooling", key: "cooling" };
    return { label: "Comfort range", key: "idle" };
  }

  function getBatteryIcon(pct) {
    if (pct < 25) return "battery_alert";
    if (pct < 45) return "battery_3_bar";
    if (pct < 70) return "battery_5_bar";
    if (pct < 90) return "battery_6_bar";
    return "battery_full";
  }

  function lightWatts(light) {
    return light.on ? Math.round((light.watts * light.brightness) / 100) : 0;
  }

  function snapshot() {
    return JSON.parse(JSON.stringify(state));
  }

  function restoreSnapshot(snap, msg) {
    state = snap;
    saveState();
    renderAll();
    if (msg) M3E.snackbar(msg);
  }

  function addLockLog(lockId, text) {
    state.lockLogs.unshift({ id: `lg-${++idCounter}-${Date.now()}`, lockId, text, ts: Date.now() });
    state.lockLogs = state.lockLogs.slice(0, 14);
  }

  function addCamEvent(camId, title, kind = "status", unread = false) {
    state.camEvents.unshift({ id: `ev-${++idCounter}-${Date.now()}`, camId, title, kind, ts: Date.now(), unread });
    state.camEvents = state.camEvents.slice(0, 14);
  }

  function setTargetF(nextF) {
    const clamped = Math.max(50, Math.min(85, Math.round(nextF)));
    state.climate.targetF = clamped;
    if (!state.climate.eco) state.climate.previousTargetF = clamped;
    state.activeScene = null;
    saveState();
    renderClimate();
    renderHomeClimate();
  }

  function setLightOn(light, on) {
    light.on = on;
    if (!on) light.timerEnd = null;
    if (on && light.brightness === 0) light.brightness = 50;
    state.activeScene = null;
    saveState();
    renderLights();
    renderHomeLights();
    syncLightInspector();
  }

  function setLightBrightness(light, value) {
    const v = Math.max(0, Math.min(100, Math.round(value)));
    light.brightness = v;
    light.on = v > 0;
    if (!light.on) light.timerEnd = null;
    state.activeScene = null;
    saveState();
    renderLights();
    renderHomeLights();
    syncLightInspector();
  }

  function toggleLock(lock, source = "app") {
    const prev = snapshot();
    lock.locked = !lock.locked;
    lock.lastEvent = lock.locked ? `Locked via ${source}` : `Unlocked via ${source}`;
    lock.lastTs = Date.now();
    addLockLog(lock.id, `${lock.name} ${lock.locked ? "locked" : "unlocked"} via ${source}`);
    state.activeScene = null;
    saveState();
    renderLocks();
    renderHomeLocks();
    renderNavBadges();
    syncLockInspector();
    M3E.snackbar(`${lock.name} ${lock.locked ? "locked" : "unlocked"}`, {
      action: "Undo",
      onAction: () => restoreSnapshot(prev, `${lock.name} restored`),
    });
  }

  function lockAllDoors() {
    const unlocked = state.locks.filter((l) => !l.locked);
    if (!unlocked.length) return;
    const prev = snapshot();
    for (const l of unlocked) {
      l.locked = true;
      l.lastEvent = "Locked all";
      l.lastTs = Date.now();
      addLockLog(l.id, `${l.name} locked (Lock all)`);
    }
    saveState();
    renderLocks();
    renderHomeLocks();
    renderNavBadges();
    syncLockInspector();
    M3E.snackbar(`${unlocked.length} ${unlocked.length === 1 ? "door" : "doors"} locked`, {
      action: "Undo",
      onAction: () => restoreSnapshot(prev, "Locks restored"),
    });
  }

  function applyHomeScene(scene) {
    const prev = snapshot();
    const labelMap = { home: "Home", away: "Away", night: "Night" };
    if (scene === "home") {
      for (const l of state.lights) {
        if (["lr-ceiling", "kitchen", "porch"].includes(l.id)) {
          l.on = true;
          l.brightness = l.id === "kitchen" ? 90 : l.id === "lr-ceiling" ? 75 : 60;
        }
      }
      state.climate.eco = false;
      state.climate.mode = "heat";
      state.climate.targetF = 71;
      state.climate.previousTargetF = 71;
    } else if (scene === "away") {
      for (const l of state.lights) {
        l.on = l.id === "porch";
        l.timerEnd = null;
        if (l.on) l.brightness = 60;
      }
      state.climate.previousTargetF = state.climate.targetF;
      state.climate.eco = true;
      state.climate.targetF = 62;
      for (const lk of state.locks) {
        if (!lk.locked) {
          lk.locked = true;
          lk.lastEvent = "Locked (Away)";
          lk.lastTs = Date.now();
          addLockLog(lk.id, `${lk.name} locked by Away scene`);
        }
      }
      for (const cam of state.cameras) {
        cam.online = true;
        cam.recording = true;
      }
    } else if (scene === "night") {
      for (const l of state.lights) {
        if (l.id === "lr-lamp") {
          l.on = true;
          l.brightness = 15;
          l.warmth = "warm";
        } else if (l.id === "porch") {
          l.on = true;
          l.brightness = 40;
          l.warmth = "warm";
        } else {
          l.on = false;
          l.timerEnd = null;
        }
      }
      state.climate.eco = false;
      state.climate.mode = "auto";
      state.climate.targetF = 66;
      state.climate.previousTargetF = 66;
      for (const lk of state.locks) {
        if (!lk.locked) {
          lk.locked = true;
          lk.lastEvent = "Locked (Night)";
          lk.lastTs = Date.now();
          addLockLog(lk.id, `${lk.name} locked by Night scene`);
        }
      }
      for (const cam of state.cameras) {
        cam.nightVision = "auto";
        if (cam.online) cam.recording = true;
      }
    }
    state.activeScene = scene;
    saveState();
    renderAll();
    M3E.snackbar(`${labelMap[scene]} scene active`, {
      action: "Undo",
      onAction: () => restoreSnapshot(prev, `${labelMap[scene]} undone`),
    });
  }

  function applyLightScene(scene) {
    const prev = snapshot();
    const names = { bright: "Bright", relax: "Relax", reading: "Reading", off: "All lights off" };
    for (const l of state.lights) {
      l.timerEnd = null;
      if (scene === "bright") {
        l.on = true;
        l.brightness = 100;
        l.warmth = l.zone === "outdoor" ? "neutral" : "daylight";
      } else if (scene === "relax") {
        l.on = l.id !== "office";
        l.brightness = l.id === "porch" ? 45 : 35;
        l.warmth = "warm";
      } else if (scene === "reading") {
        l.on = ["lr-lamp", "office", "bedroom"].includes(l.id);
        l.brightness = 80;
        l.warmth = "neutral";
      } else if (scene === "off") {
        l.on = false;
      }
    }
    state.activeScene = null;
    saveState();
    renderLights();
    renderHomeLights();
    syncLightInspector();
    M3E.snackbar(names[scene], {
      action: "Undo",
      onAction: () => restoreSnapshot(prev, "Lights restored"),
    });
  }

  function toggleAllLights() {
    const anyOn = state.lights.some((l) => l.on);
    const prev = snapshot();
    for (const l of state.lights) {
      l.on = !anyOn;
      if (!l.on) l.timerEnd = null;
      if (l.on && l.brightness === 0) l.brightness = 70;
    }
    state.activeScene = null;
    saveState();
    renderLights();
    renderHomeLights();
    syncLightInspector();
    M3E.snackbar(anyOn ? "All lights turned off" : "All lights turned on", {
      action: "Undo",
      onAction: () => restoreSnapshot(prev, "Lights restored"),
    });
  }

  // ---- Navigation ----
  function syncNav() {
    $("#view-title").textContent = VIEWS[activeView];
    for (const [key, section] of Object.entries({
      home: $("#view-home"),
      lights: $("#view-lights"),
      climate: $("#view-climate"),
      cameras: $("#view-cameras"),
      locks: $("#view-locks"),
    })) {
      section.hidden = key !== activeView;
    }
    for (const link of $$(".nav-bar-item, .nav-rail-item")) {
      const isCurrent = link.hash === `#${activeView}`;
      link.classList.toggle(link.matches(".nav-bar-item") ? "nav-bar-item-active" : "nav-rail-item-active", isCurrent);
      if (isCurrent) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function renderNavBadges() {
    const unlockedCount = state.locks.filter((l) => !l.locked).length;
    for (const el of [$("#nav-badge-locks-rail"), $("#nav-badge-locks-bar")]) {
      if (!el) continue;
      el.hidden = unlockedCount === 0;
      el.textContent = unlockedCount ? String(unlockedCount) : "";
    }
    const unreadMotion = state.camEvents.some((e) => e.unread && e.kind === "motion");
    for (const el of [$("#nav-badge-cams-rail"), $("#nav-badge-cams-bar")]) {
      if (!el) continue;
      el.hidden = !unreadMotion;
    }
  }

  async function navigate(targetView, focusTitle = false) {
    if (!Object.hasOwn(VIEWS, targetView) || targetView === activeView) return;
    await M3E.transition("top", () => {
      activeView = targetView;
      syncNav();
      if (targetView === "lights") syncLightInspector();
      if (targetView === "cameras") syncCameraInspector();
      if (targetView === "locks") syncLockInspector();
      $("#main-scroll").scrollTop = 0;
    });
    if (focusTitle) $("#view-title").focus({ preventScroll: true });
  }

  addEventListener("hashchange", () => {
    const next = location.hash.slice(1);
    if (Object.hasOwn(VIEWS, next)) navigate(next, true);
  });

  // ---- Home DOM (built once, updated in place) ----
  const homeLightTileMap = new Map();
  const homeLockRowMap = new Map();
  const homeCamCardMap = new Map();

  function buildHomeDom() {
    const grid = $("#home-lights-grid");
    for (const light of state.lights) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m3e-tile light-tile";
      btn.setAttribute("aria-pressed", String(light.on));
      btn.innerHTML = `<span class="light-tile-badge" aria-hidden="true"><span class="md-icon">${light.icon}</span></span>
        <span class="light-tile-text"><b></b><span></span></span>`;
      btn.querySelector("b").textContent = light.name;
      // Kit flips aria-pressed itself, then fires change.
      btn.addEventListener("change", () => {
        setLightOn(light, btn.ariaPressed === "true");
      });
      grid.append(btn);
      homeLightTileMap.set(light.id, btn);
    }

    const locksList = $("#home-locks-list");
    for (const lock of state.locks) {
      const li = document.createElement("li");
      li.innerHTML = `<div class="list-item list-item-static">
        <span class="list-item-leading"><span class="device-icon-badge lock-icon-badge" aria-hidden="true"><span class="md-icon">lock</span></span></span>
        <span class="list-item-content"><span class="lk-name"></span><span class="list-item-supporting-text lk-sub"></span></span>
        <span class="list-item-trailing"><button type="button" class="btn btn-xs lk-btn"></button></span>
      </div>`;
      li.querySelector(".lk-name").textContent = lock.name;
      li.querySelector(".lk-btn").addEventListener("click", () => toggleLock(lock, "Home"));
      locksList.append(li);
      homeLockRowMap.set(lock.id, li);
    }

    const camGrid = $("#home-cam-grid");
    for (const cam of state.cameras) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cam-card";
      btn.innerHTML = `<div class="cam-stage" data-scene="${cam.scene}">
          <div class="cam-hud-top">
            <span class="cam-pill cam-state-pill"><span class="cam-dot"></span><span class="cam-state-txt"></span></span>
            <span class="cam-pill cam-pill-motion cam-motion-pill" hidden>Motion</span>
          </div>
          <span class="md-icon cam-stage-icon" aria-hidden="true">${cam.icon}</span>
          <div class="cam-hud-bottom">
            <span class="cam-pill cam-clock"></span>
          </div>
        </div>
        <div class="cam-card-foot">
          <div>
            <p class="cam-card-name"></p>
            <p class="cam-card-meta"></p>
          </div>
        </div>`;
      btn.querySelector(".cam-card-name").textContent = cam.name;
      btn.addEventListener("click", () => {
        selectedCamId = cam.id;
        location.hash = "#cameras";
        if (activeView === "cameras") syncCameraInspector();
      });
      camGrid.append(btn);
      homeCamCardMap.set(cam.id, btn);
    }
  }

  function renderHomeClimate() {
    const c = state.climate;
    const status = getClimateStatus();
    $("#home-temp-current").textContent = dispTemp(c.currentF);
    $("#home-temp-unit").textContent = `°${c.unit}`;
    $("#home-temp-target").textContent = c.mode === "off" ? "Off" : `Set to ${fmtShortTemp(c.targetF)}`;
    $("#home-temp-state").textContent = `${status.label} · ${c.humidity}% humidity`;
    const emblem = $("#home-climate-emblem");
    emblem.dataset.state = status.key;
    $("#home-climate-icon").textContent =
      status.key === "heating" ? "mode_heat" :
      status.key === "cooling" ? "ac_unit" :
      status.key === "eco" ? "eco" :
      status.key === "off" ? "power_settings_new" : "thermostat";
    $("#home-scene-note").textContent = state.activeScene
      ? `${state.activeScene[0].toUpperCase() + state.activeScene.slice(1)} active`
      : "";
  }

  function renderHomeLights() {
    const onCount = state.lights.filter((l) => l.on).length;
    $("#home-lights-summary").textContent = `${onCount} of ${state.lights.length} on`;
    $("#home-lights-master").textContent = onCount > 0 ? "All off" : "All on";
    for (const light of state.lights) {
      const tile = homeLightTileMap.get(light.id);
      if (!tile) continue;
      tile.ariaPressed = String(light.on);
      const sub = light.on
        ? (light.timerEnd ? `${light.brightness}% · ${fmtCountdown(light.timerEnd)}` : `${light.brightness}%`)
        : "Off";
      tile.querySelector(".light-tile-text span").textContent = sub;
    }
  }

  function renderHomeLocks() {
    const unlocked = state.locks.filter((l) => !l.locked);
    $("#home-locks-summary").textContent = unlocked.length
      ? `${unlocked.length} unlocked`
      : `All ${state.locks.length} locked`;
    $("#home-lock-all").hidden = unlocked.length === 0;
    for (const lock of state.locks) {
      const li = homeLockRowMap.get(lock.id);
      if (!li) continue;
      const badge = li.querySelector(".lock-icon-badge");
      badge.dataset.locked = String(lock.locked);
      badge.querySelector(".md-icon").textContent = lock.locked ? "lock" : "lock_open";
      const lowBat = lock.battery < 30 ? ` · ${lock.battery}% bat` : "";
      li.querySelector(".lk-sub").textContent = `${lock.locked ? "Locked" : "Unlocked"}${lowBat}`;
      const btn = li.querySelector(".lk-btn");
      btn.textContent = lock.locked ? "Unlock" : "Lock";
      btn.className = `btn btn-xs lk-btn ${lock.locked ? "btn-tonal" : "btn-filled"}`;
    }
  }

  function renderHomeCameras() {
    const liveCount = state.cameras.filter((c) => c.online).length;
    const motionCount = state.cameras.filter((c) => c.online && c.motionRecent).length;
    $("#home-cams-summary").textContent = motionCount
      ? `${liveCount} live · ${motionCount} motion`
      : `${liveCount} of ${state.cameras.length} live`;
    const nowClock = fmtClock(Date.now(), true);
    for (const cam of state.cameras) {
      const card = homeCamCardMap.get(cam.id);
      if (!card) continue;
      const stage = card.querySelector(".cam-stage");
      stage.dataset.live = String(cam.online);
      stage.dataset.spotlight = String(cam.online && cam.spotlight);
      stage.dataset.night = cam.nightVision;
      const pill = card.querySelector(".cam-state-pill");
      pill.className = `cam-pill cam-state-pill ${cam.online ? "cam-pill-live" : "cam-pill-standby"}`;
      pill.querySelector(".cam-state-txt").textContent = cam.online ? "Live" : "Standby";
      card.querySelector(".cam-motion-pill").hidden = !(cam.online && cam.motionRecent);
      card.querySelector(".cam-clock").textContent = cam.online ? nowClock : "Paused";
      card.querySelector(".cam-card-meta").textContent = cam.online
        ? (cam.motionRecent ? `Motion ${fmtRelative(cam.lastMotion)}` : "Quiet")
        : "Privacy mode";
    }
  }

  // ---- Lights DOM & view ----
  const lightRowMap = new Map();

  function buildLightsDom() {
    const list = $("#lights-list");
    for (const light of state.lights) {
      const li = document.createElement("li");
      li.dataset.lightId = light.id;
      li.innerHTML = `<div class="light-item-card" data-on="${light.on}" data-selected="false">
        <div class="light-item-top">
          <button type="button" class="light-item-btn" aria-label="Edit ${light.name}">
            <span class="device-icon-badge" aria-hidden="true"><span class="md-icon">${light.icon}</span></span>
            <span class="light-item-copy">
              <span class="light-item-name"></span>
              <span class="light-item-meta"></span>
            </span>
          </button>
          <input type="checkbox" role="switch" class="switch light-switch" aria-label="Toggle ${light.name}">
        </div>
        <div class="light-slider-wrap">
          <input type="range" class="light-range" min="0" max="100" step="1" value="${light.brightness}" data-size="sm" aria-label="${light.name} brightness">
        </div>
      </div>`;
      li.querySelector(".light-item-name").textContent = light.name;
      li.querySelector(".light-item-btn").addEventListener("click", () => {
        selectedLightId = light.id;
        renderLights();
        openLightDetail();
      });
      const sw = li.querySelector(".light-switch");
      sw.addEventListener("change", () => setLightOn(light, sw.checked));
      const range = li.querySelector(".light-range");
      range.addEventListener("input", () => setLightBrightness(light, range.valueAsNumber));
      list.append(li);
      lightRowMap.set(light.id, li);
    }
  }

  function renderLights() {
    const onLights = state.lights.filter((l) => l.on);
    const totalWatts = state.lights.reduce((sum, l) => sum + lightWatts(l), 0);
    $("#lights-on-count").textContent = `${onLights.length} on`;
    $("#lights-watts").textContent = onLights.length ? `${totalWatts} W est.` : "0 W";
    $("#lights-master-btn").textContent = onLights.length ? "All off" : "All on";

    let visibleCount = 0;
    for (const light of state.lights) {
      const li = lightRowMap.get(light.id);
      const matches =
        lightFilter === "all" ||
        (lightFilter === "on" && light.on) ||
        (lightFilter === "indoor" && light.zone === "indoor") ||
        (lightFilter === "outdoor" && light.zone === "outdoor");
      li.hidden = !matches;
      if (matches) visibleCount++;
      const card = li.firstElementChild;
      card.dataset.on = String(light.on);
      card.dataset.selected = String(wide.matches && light.id === selectedLightId);
      const timerTxt = light.timerEnd ? ` · Off in ${fmtCountdown(light.timerEnd)}` : "";
      li.querySelector(".light-item-meta").textContent = light.on
        ? `${light.brightness}% · ${WARMTH_LABELS[light.warmth]}${timerTxt}`
        : `Off · ${light.room}`;
      const sw = li.querySelector(".light-switch");
      if (sw.checked !== light.on) sw.checked = light.on;
      const range = li.querySelector(".light-range");
      range.disabled = !light.on;
      if (Number(range.value) !== light.brightness) range.value = light.brightness;
      range.setAttribute("aria-valuetext", `${light.brightness}%`);
    }

    $("#lights-filter-count").textContent = `${visibleCount} ${visibleCount === 1 ? "light" : "lights"}`;
    const empty = $("#lights-empty");
    empty.hidden = visibleCount > 0;
    if (visibleCount === 0) {
      const filterNames = { on: "On", indoor: "Inside", outdoor: "Outside" };
      $("#lights-empty-text").textContent = `No lights match "${filterNames[lightFilter] ?? lightFilter}".`;
    }
  }

  // Reusable Light Inspector (mounted into desktop pane OR phone bottom sheet)
  let lightInspectorNodes = null;
  let lightInspectorHost = null;

  function ensureLightInspector(host) {
    if (lightInspectorHost === host && lightInspectorNodes) return;
    if (lightInspectorHost && lightInspectorHost !== host && lightInspectorNodes) {
      host.replaceChildren(lightInspectorNodes);
      const title = host.querySelector(".insp-name");
      if (host.id === "lights-inspector") title.removeAttribute("id");
      else title.id = "light-sheet-title";
      lightInspectorHost = host;
      return;
    }
    host.innerHTML = `<div class="inspector-content">
      <div class="inspector-head">
        <span class="device-icon-badge insp-icon-badge" aria-hidden="true"><span class="md-icon insp-icon">lightbulb</span></span>
        <h2 id="light-sheet-title" class="insp-name"></h2>
        <input type="checkbox" role="switch" class="switch insp-switch" aria-label="Power">
      </div>
      <div class="timer-banner insp-timer-banner" hidden>
        <span class="insp-timer-text"></span>
        <button type="button" class="btn btn-text btn-xs insp-timer-cancel">Cancel</button>
      </div>
      <div class="slider-block">
        <div class="row">
          <label for="insp-light-bright">Brightness</label>
          <output id="insp-light-bright-out" for="insp-light-bright">75%</output>
        </div>
        <input type="range" id="insp-light-bright" min="0" max="100" step="1" data-size="md" data-labeled>
      </div>
      <div class="stack-sm">
        <span class="field-heading">Color temperature</span>
        <div class="btn-group btn-group-connected m3e-fill" role="radiogroup" aria-label="Color temperature">
          <label class="btn btn-tonal btn-sm"><input type="radio" name="insp-warmth" value="warm">Warm</label>
          <label class="btn btn-tonal btn-sm"><input type="radio" name="insp-warmth" value="neutral">Neutral</label>
          <label class="btn btn-tonal btn-sm"><input type="radio" name="insp-warmth" value="daylight">Daylight</label>
        </div>
      </div>
      <div class="stack-sm">
        <span class="field-heading">Sleep timer</span>
        <div class="btn-group btn-group-standard m3e-fill" role="group" aria-label="Set auto-off timer">
          <button type="button" class="btn btn-tonal btn-xs" data-timer="15">15 min</button>
          <button type="button" class="btn btn-tonal btn-xs" data-timer="30">30 min</button>
          <button type="button" class="btn btn-tonal btn-xs" data-timer="60">60 min</button>
        </div>
      </div>
      <p class="pane-meta insp-specs"></p>
    </div>`;
    // Keep desktop heading ID unique from sheet title only when in desktop pane
    if (host.id === "lights-inspector") {
      host.querySelector(".insp-name").removeAttribute("id");
    }
    const getLight = () => state.lights.find((l) => l.id === selectedLightId) ?? state.lights[0];
    host.querySelector(".insp-switch").addEventListener("change", (e) => setLightOn(getLight(), e.target.checked));
    host.querySelector("#insp-light-bright").addEventListener("input", (e) => setLightBrightness(getLight(), e.target.valueAsNumber));
    for (const radio of $$('input[name="insp-warmth"]', host)) {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        const l = getLight();
        l.warmth = radio.value;
        saveState();
        renderLights();
        syncLightInspector();
      });
    }
    for (const btn of $$("[data-timer]", host)) {
      btn.addEventListener("click", () => {
        const l = getLight();
        const mins = Number(btn.dataset.timer);
        if (!l.on) {
          l.on = true;
          if (l.brightness === 0) l.brightness = 60;
        }
        l.timerEnd = Date.now() + mins * 60_000;
        saveState();
        renderLights();
        renderHomeLights();
        syncLightInspector();
        M3E.snackbar(`${l.name} turns off in ${mins} min`);
      });
    }
    host.querySelector(".insp-timer-cancel").addEventListener("click", () => {
      const l = getLight();
      l.timerEnd = null;
      saveState();
      renderLights();
      renderHomeLights();
      syncLightInspector();
      M3E.snackbar("Timer cancelled");
    });
    lightInspectorHost = host;
    lightInspectorNodes = host.firstElementChild;
  }

  function syncLightInspector() {
    const target = wide.matches ? $("#lights-inspector") : $("#light-sheet-body");
    if (!target) return;
    ensureLightInspector(target);
    const l = state.lights.find((item) => item.id === selectedLightId) ?? state.lights[0];
    if (!l) return;
    target.querySelector(".insp-name").textContent = l.name;
    target.querySelector(".insp-icon").textContent = l.icon;
    const badge = target.querySelector(".insp-icon-badge");
    badge.style.background = l.on ? "var(--md-custom-color-warning-container)" : "var(--md-sys-color-surface-container-highest)";
    badge.style.color = l.on ? "var(--md-custom-color-on-warning-container)" : "var(--md-sys-color-on-surface-variant)";
    badge.style.clipPath = l.on ? "var(--m3e-shape-sunny)" : "var(--m3e-shape-circle)";
    const sw = target.querySelector(".insp-switch");
    if (sw.checked !== l.on) sw.checked = l.on;
    sw.setAttribute("aria-label", `Toggle ${l.name}`);
    const range = target.querySelector("#insp-light-bright");
    range.disabled = !l.on;
    if (Number(range.value) !== l.brightness) range.value = l.brightness;
    range.setAttribute("aria-valuetext", `${l.brightness}%`);
    target.querySelector("#insp-light-bright-out").value = l.on ? `${l.brightness}%` : "Off";
    for (const radio of $$('input[name="insp-warmth"]', target)) {
      radio.checked = radio.value === l.warmth;
    }
    const timerBanner = target.querySelector(".insp-timer-banner");
    timerBanner.hidden = !l.timerEnd;
    if (l.timerEnd) {
      target.querySelector(".insp-timer-text").textContent = `Auto-off in ${fmtCountdown(l.timerEnd)}`;
    }
    target.querySelector(".insp-specs").textContent = `${l.room} · ${WARMTH_LABELS[l.warmth]} · ${lightWatts(l)} W of ${l.watts} W`;
  }

  function openLightDetail() {
    if (wide.matches) {
      syncLightInspector();
      return;
    }
    const sheet = $("#light-sheet");
    syncLightInspector();
    sheet.returnValue = "";
    sheet.showModal();
  }

  // ---- Climate DOM & view ----
  const sensorRowMap = new Map();
  const scheduleRowMap = new Map();

  function buildClimateDom() {
    const sList = $("#sensors-list");
    for (const s of state.climate.sensors) {
      const li = document.createElement("li");
      li.innerHTML = `<div class="list-item list-item-static">
        <span class="list-item-leading"><span class="md-icon" aria-hidden="true">${s.icon}</span></span>
        <span class="list-item-content"><span class="s-name"></span><span class="list-item-supporting-text s-sub"></span></span>
        <span class="list-item-trailing"><span class="list-item-trailing-text s-val"></span></span>
      </div>`;
      li.querySelector(".s-name").textContent = s.name;
      sList.append(li);
      sensorRowMap.set(s.id, li);
    }

    const schList = $("#schedule-list");
    for (const item of state.climate.schedule) {
      const li = document.createElement("li");
      li.innerHTML = `<div class="list-item list-item-static">
        <button type="button" class="lock-row-select sch-edit-btn">
          <span class="list-item-content"><span class="sch-name"></span><span class="list-item-supporting-text sch-sub"></span></span>
          <span class="list-item-trailing-text sch-temp"></span>
        </button>
        <input type="checkbox" role="switch" class="switch sch-switch" aria-label="Enable ${item.name} schedule">
      </div>`;
      li.querySelector(".sch-name").textContent = item.name;
      li.querySelector(".sch-edit-btn").addEventListener("click", () => openScheduleDialog(item));
      const sw = li.querySelector(".sch-switch");
      sw.addEventListener("change", () => {
        item.enabled = sw.checked;
        saveState();
        renderClimate();
      });
      schList.append(li);
      scheduleRowMap.set(item.id, li);
    }
  }

  function renderClimate() {
    const c = state.climate;
    const status = getClimateStatus();
    const dial = $("#climate-dial");
    const pct = Math.max(0, Math.min(100, ((c.targetF - 50) / (85 - 50)) * 100));
    dial.style.setProperty("--dial-deg", `${Math.round((pct / 100) * 290)}deg`);
    dial.dataset.mode = status.key === "heating" ? "heat" : status.key === "cooling" ? "cool" : status.key;

    const badge = $("#climate-status-badge");
    badge.textContent = status.label;
    badge.dataset.state = status.key;

    $("#climate-target-val").textContent = c.mode === "off" ? "Off" : dispTemp(c.targetF);
    $("#climate-target-unit").hidden = c.mode === "off";
    $("#climate-target-unit").textContent = `°${c.unit}`;
    $("#climate-inside-line").textContent = `Inside ${fmtShortTemp(c.currentF)} · ${c.humidity}%`;

    const slider = $("#climate-slider");
    slider.min = c.unit === "C" ? 10 : 50;
    slider.max = c.unit === "C" ? 29 : 85;
    slider.disabled = c.mode === "off";
    const dv = dispTemp(c.targetF);
    if (Number(slider.value) !== dv) slider.value = dv;
    slider.setAttribute("aria-valuetext", `${dv}°${c.unit}`);
    $("#climate-slider-out").value = c.mode === "off" ? "Off" : `${dv}°${c.unit}`;

    for (const r of $$('input[name="hvac-mode"]')) r.checked = r.value === c.mode;
    for (const r of $$('input[name="hvac-fan"]')) r.checked = r.value === c.fan;
    for (const r of $$('input[name="temp-unit"]')) r.checked = r.value === c.unit;
    const eco = $("#climate-eco");
    if (eco.checked !== c.eco) eco.checked = c.eco;
    $("#climate-eco-sub").textContent = `Holds ${fmtShortTemp(62)} to save energy`;

    for (const s of c.sensors) {
      const li = sensorRowMap.get(s.id);
      if (!li) continue;
      li.querySelector(".s-sub").textContent = `${s.humidity}% humidity`;
      li.querySelector(".s-val").textContent = fmtTemp(s.tempF);
    }
    for (const item of c.schedule) {
      const li = scheduleRowMap.get(item.id);
      if (!li) continue;
      li.querySelector(".sch-sub").textContent = item.enabled ? fmtTime24To12(item.time) : `${fmtTime24To12(item.time)} · Paused`;
      li.querySelector(".sch-temp").textContent = fmtShortTemp(item.targetF);
      const sw = li.querySelector(".sch-switch");
      if (sw.checked !== item.enabled) sw.checked = item.enabled;
    }
  }

  function openScheduleDialog(item) {
    editingScheduleId = item.id;
    const dialog = $("#schedule-dialog");
    $("#schedule-dialog-title").textContent = `Edit ${item.name}`;
    $("#schedule-time").value = item.time;
    const range = $("#schedule-temp");
    range.min = state.climate.unit === "C" ? 10 : 50;
    range.max = state.climate.unit === "C" ? 29 : 85;
    range.value = dispTemp(item.targetF);
    $("#schedule-temp-out").value = fmtTemp(item.targetF);
    dialog.returnValue = "";
    dialog.showModal();
  }

  // ---- Cameras DOM & view ----
  const camCardMap = new Map();

  function buildCamerasDom() {
    const grid = $("#camera-grid");
    for (const cam of state.cameras) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "cam-card";
      card.innerHTML = `<div class="cam-stage" data-scene="${cam.scene}">
          <div class="cam-hud-top">
            <span class="cam-pill cam-state-pill"><span class="cam-dot"></span><span class="cam-state-txt"></span></span>
            <span class="cam-pill cam-pill-motion cam-motion-pill" hidden>Motion</span>
          </div>
          <span class="md-icon cam-stage-icon" aria-hidden="true">${cam.icon}</span>
          <div class="cam-hud-bottom">
            <span class="cam-pill cam-clock"></span>
            <span class="cam-pill cam-rec-pill" hidden>Rec</span>
          </div>
        </div>
        <div class="cam-card-foot">
          <div>
            <p class="cam-card-name"></p>
            <p class="cam-card-meta"></p>
          </div>
          <span class="md-icon" aria-hidden="true">chevron_right</span>
        </div>`;
      card.querySelector(".cam-card-name").textContent = cam.name;
      card.addEventListener("click", () => {
        selectedCamId = cam.id;
        renderCameras();
        openCameraDetail();
      });
      grid.append(card);
      camCardMap.set(cam.id, card);
    }
  }

  function renderCameras() {
    let visibleCount = 0;
    const nowClock = fmtClock(Date.now(), true);
    for (const cam of state.cameras) {
      const card = camCardMap.get(cam.id);
      const matches =
        camFilter === "all" ||
        (camFilter === "live" && cam.online) ||
        (camFilter === "motion" && cam.online && cam.motionRecent);
      card.hidden = !matches;
      if (matches) visibleCount++;
      if (wide.matches && cam.id === selectedCamId) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
      const stage = card.querySelector(".cam-stage");
      stage.dataset.live = String(cam.online);
      stage.dataset.spotlight = String(cam.online && cam.spotlight);
      stage.dataset.night = cam.nightVision;
      const pill = card.querySelector(".cam-state-pill");
      pill.className = `cam-pill cam-state-pill ${cam.online ? "cam-pill-live" : "cam-pill-standby"}`;
      pill.querySelector(".cam-state-txt").textContent = cam.online ? "Live" : "Standby";
      card.querySelector(".cam-motion-pill").hidden = !(cam.online && cam.motionRecent);
      card.querySelector(".cam-rec-pill").hidden = !(cam.online && cam.recording);
      card.querySelector(".cam-clock").textContent = cam.online ? nowClock : "Paused";
      card.querySelector(".cam-card-meta").textContent = cam.online
        ? (cam.motionRecent ? `Motion ${fmtRelative(cam.lastMotion)}` : `Night: ${NIGHT_LABELS[cam.nightVision]}`)
        : "Privacy mode";
    }

    const empty = $("#cameras-empty");
    empty.hidden = visibleCount > 0;
    if (visibleCount === 0) {
      const labels = { live: "Live", motion: "Motion" };
      $("#cameras-empty-text").textContent = `No cameras match "${labels[camFilter] ?? camFilter}".`;
    }

    renderCamEvents();
  }

  function renderCamEvents() {
    const unread = state.camEvents.filter((e) => e.unread).length;
    $("#cam-events-summary").textContent = unread ? `${unread} unread` : "All caught up";
    $("#cam-mark-reviewed").hidden = unread === 0;
    const list = $("#cam-events-list");
    list.replaceChildren(
      ...state.camEvents.slice(0, 6).map((ev) => {
        const cam = state.cameras.find((c) => c.id === ev.camId);
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "list-item";
        btn.innerHTML = `<span class="list-item-leading"><span class="md-icon" aria-hidden="true">${ev.kind === "motion" ? "sensors" : ev.kind === "vehicle" ? "directions_car" : "videocam"}</span></span>
          <span class="list-item-content"><span class="ev-title"></span><span class="list-item-supporting-text ev-sub"></span></span>
          <span class="list-item-trailing"><span class="list-item-trailing-text ev-ts"></span></span>`;
        const titleEl = btn.querySelector(".ev-title");
        if (ev.unread) {
          const dot = document.createElement("span");
          dot.className = "event-unread-dot";
          dot.setAttribute("aria-label", "Unread");
          titleEl.append(dot);
          titleEl.style.fontWeight = "700";
        }
        titleEl.append(ev.title);
        btn.querySelector(".ev-sub").textContent = cam?.name ?? "Camera";
        btn.querySelector(".ev-ts").textContent = fmtRelative(ev.ts);
        btn.addEventListener("click", () => {
          ev.unread = false;
          if (cam) selectedCamId = cam.id;
          saveState();
          renderCameras();
          renderNavBadges();
          openCameraDetail();
        });
        li.append(btn);
        return li;
      })
    );
  }

  let camInspectorHost = null;
  let camInspectorNode = null;

  function ensureCameraInspector(host) {
    if (camInspectorHost === host && camInspectorNode) return;
    if (camInspectorHost && camInspectorHost !== host && camInspectorNode) {
      host.replaceChildren(camInspectorNode);
      const title = host.querySelector(".insp-cam-name");
      if (host.id === "cameras-inspector") title.removeAttribute("id");
      else title.id = "camera-sheet-title";
      camInspectorHost = host;
      return;
    }
    host.innerHTML = `<div class="inspector-content">
      <div class="inspector-head">
        <h2 id="camera-sheet-title" class="insp-cam-name"></h2>
        <span class="cam-pill insp-cam-pill"><span class="cam-dot"></span><span class="insp-cam-pill-txt"></span></span>
      </div>
      <div class="cam-stage cam-stage-large insp-cam-stage">
        <div class="cam-hud-top">
          <span class="cam-pill insp-cam-rec" hidden>Recording</span>
          <span class="cam-pill insp-cam-night"></span>
        </div>
        <span class="md-icon cam-stage-icon insp-cam-icon" aria-hidden="true">videocam</span>
        <div class="cam-hud-bottom">
          <span class="cam-pill insp-cam-clock"></span>
        </div>
      </div>
      <div class="talk-banner insp-talk-banner" hidden>
        <span class="md-icon" aria-hidden="true">record_voice_over</span>
        <span>Two-way talk active</span>
      </div>
      <div class="inspector-actions-row">
        <button type="button" class="btn btn-tonal btn-sm insp-cam-snap">
          <span class="md-icon" aria-hidden="true">photo_camera</span>Snapshot
        </button>
        <button type="button" class="btn btn-tonal btn-sm insp-cam-talk" aria-pressed="false">
          <span class="md-icon" aria-hidden="true">record_voice_over</span>Talk
        </button>
      </div>
      <div class="tile-grid">
        <button type="button" class="m3e-tile insp-toggle-live" aria-pressed="true"><b>Live feed</b><span>On</span></button>
        <button type="button" class="m3e-tile insp-toggle-rec" aria-pressed="true"><b>Recording</b><span>On</span></button>
        <button type="button" class="m3e-tile insp-toggle-mic" aria-pressed="true"><b>Microphone</b><span>On</span></button>
        <button type="button" class="m3e-tile insp-toggle-spot" aria-pressed="false" data-role="tertiary"><b>Spotlight</b><span>Off</span></button>
      </div>
      <div class="stack-sm">
        <span class="field-heading">Night vision</span>
        <div class="btn-group btn-group-connected m3e-fill" role="radiogroup" aria-label="Night vision">
          <label class="btn btn-tonal btn-sm"><input type="radio" name="insp-night" value="auto">Auto</label>
          <label class="btn btn-tonal btn-sm"><input type="radio" name="insp-night" value="on">On</label>
          <label class="btn btn-tonal btn-sm"><input type="radio" name="insp-night" value="off">Off</label>
        </div>
      </div>
    </div>`;
    if (host.id === "cameras-inspector") {
      host.querySelector(".insp-cam-name").removeAttribute("id");
    }
    const getCam = () => state.cameras.find((c) => c.id === selectedCamId) ?? state.cameras[0];

    host.querySelector(".insp-toggle-live").addEventListener("change", (e) => {
      const cam = getCam();
      cam.online = e.currentTarget.ariaPressed === "true";
      if (!cam.online) {
        cam.recording = false;
        cam.spotlight = false;
        cam.talking = false;
      }
      addCamEvent(cam.id, cam.online ? "Live feed resumed" : "Camera switched to standby", "status", false);
      saveState();
      renderCameras();
      renderHomeCameras();
      syncCameraInspector();
    });
    host.querySelector(".insp-toggle-rec").addEventListener("change", (e) => {
      const cam = getCam();
      cam.recording = e.currentTarget.ariaPressed === "true";
      saveState();
      renderCameras();
      syncCameraInspector();
    });
    host.querySelector(".insp-toggle-mic").addEventListener("change", (e) => {
      const cam = getCam();
      cam.mic = e.currentTarget.ariaPressed === "true";
      saveState();
      syncCameraInspector();
    });
    host.querySelector(".insp-toggle-spot").addEventListener("change", (e) => {
      const cam = getCam();
      cam.spotlight = e.currentTarget.ariaPressed === "true";
      saveState();
      renderCameras();
      renderHomeCameras();
      syncCameraInspector();
    });
    host.querySelector(".insp-cam-talk").addEventListener("change", (e) => {
      const cam = getCam();
      cam.talking = e.currentTarget.ariaPressed === "true";
      syncCameraInspector();
    });
    host.querySelector(".insp-cam-snap").addEventListener("click", () => {
      const cam = getCam();
      if (!cam.online) {
        M3E.snackbar("Turn on live feed first");
        return;
      }
      addCamEvent(cam.id, "Snapshot saved", "status", false);
      saveState();
      renderCamEvents();
      M3E.snackbar(`Snapshot saved from ${cam.name}`);
    });
    for (const r of $$('input[name="insp-night"]', host)) {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        const cam = getCam();
        cam.nightVision = r.value;
        saveState();
        renderCameras();
        syncCameraInspector();
      });
    }
    camInspectorHost = host;
    camInspectorNode = host.firstElementChild;
  }

  function syncCameraInspector() {
    const target = wide.matches ? $("#cameras-inspector") : $("#camera-sheet-body");
    if (!target) return;
    ensureCameraInspector(target);
    const cam = state.cameras.find((c) => c.id === selectedCamId) ?? state.cameras[0];
    if (!cam) return;
    target.querySelector(".insp-cam-name").textContent = cam.name;
    const pill = target.querySelector(".insp-cam-pill");
    pill.className = `cam-pill insp-cam-pill ${cam.online ? "cam-pill-live" : "cam-pill-standby"}`;
    pill.querySelector(".insp-cam-pill-txt").textContent = cam.online ? "Live" : "Standby";
    const stage = target.querySelector(".insp-cam-stage");
    stage.dataset.scene = cam.scene;
    stage.dataset.live = String(cam.online);
    stage.dataset.spotlight = String(cam.online && cam.spotlight);
    stage.dataset.night = cam.nightVision;
    target.querySelector(".insp-cam-icon").textContent = cam.online ? cam.icon : "videocam_off";
    target.querySelector(".insp-cam-rec").hidden = !(cam.online && cam.recording);
    target.querySelector(".insp-cam-night").textContent = `Night: ${NIGHT_LABELS[cam.nightVision]}`;
    target.querySelector(".insp-cam-clock").textContent = cam.online ? fmtClock(Date.now(), true) : "Paused";

    const setTile = (sel, val, disabled = false) => {
      const btn = target.querySelector(sel);
      btn.ariaPressed = String(val);
      btn.disabled = disabled;
      btn.querySelector("span").textContent = val ? "On" : "Off";
    };
    setTile(".insp-toggle-live", cam.online, false);
    setTile(".insp-toggle-rec", cam.recording, !cam.online);
    setTile(".insp-toggle-mic", cam.mic, !cam.online);
    setTile(".insp-toggle-spot", cam.spotlight, !cam.online);

    const talkBtn = target.querySelector(".insp-cam-talk");
    talkBtn.disabled = !cam.online;
    talkBtn.ariaPressed = String(cam.online && cam.talking);
    target.querySelector(".insp-talk-banner").hidden = !(cam.online && cam.talking);
    target.querySelector(".insp-cam-snap").disabled = !cam.online;

    for (const r of $$('input[name="insp-night"]', target)) {
      r.checked = r.value === cam.nightVision;
    }
  }

  function openCameraDetail() {
    if (wide.matches) {
      syncCameraInspector();
      return;
    }
    const sheet = $("#camera-sheet");
    syncCameraInspector();
    sheet.returnValue = "";
    sheet.showModal();
  }

  // ---- Locks DOM & view ----
  const lockRowMap = new Map();

  function buildLocksDom() {
    const list = $("#locks-list");
    for (const lock of state.locks) {
      const li = document.createElement("li");
      li.innerHTML = `<div class="list-item list-item-static lock-row-item">
        <button type="button" class="lock-row-select lk-select-btn" aria-label="Manage ${lock.name}">
          <span class="device-icon-badge lock-icon-badge" aria-hidden="true"><span class="md-icon">lock</span></span>
          <span class="list-item-content">
            <span class="lock-name-row">
              <span class="lk-name"></span>
              <span class="status-pill status-warn lk-bat-warn" hidden><span class="md-icon" aria-hidden="true">battery_alert</span><span class="lk-bat-txt"></span></span>
            </span>
            <span class="list-item-supporting-text lk-sub"></span>
          </span>
        </button>
        <span class="list-item-trailing">
          <button type="button" class="btn btn-xs lk-toggle-btn"></button>
        </span>
      </div>`;
      li.querySelector(".lk-name").textContent = lock.name;
      li.querySelector(".lk-select-btn").addEventListener("click", () => {
        selectedLockId = lock.id;
        renderLocks();
        openLockDetail();
      });
      li.querySelector(".lk-toggle-btn").addEventListener("click", () => toggleLock(lock, "app"));
      list.append(li);
      lockRowMap.set(lock.id, li);
    }
  }

  function renderLocks() {
    const unlocked = state.locks.filter((l) => !l.locked);
    const secured = unlocked.length === 0;
    const hero = $("#locks-hero");
    hero.dataset.secured = String(secured);
    $("#locks-hero-icon").textContent = secured ? "shield" : "lock_open";
    $("#locks-hero-title").textContent = secured
      ? `All ${state.locks.length} doors locked`
      : `${unlocked.length} ${unlocked.length === 1 ? "door" : "doors"} unlocked`;
    $("#locks-hero-sub").textContent = secured
      ? "Entry points secured"
      : `${unlocked.map((l) => l.name).join(", ")} open`;
    $("#locks-lock-all").hidden = secured;
    $("#locks-count-meta").textContent = `${state.locks.length} doors`;

    for (const lock of state.locks) {
      const li = lockRowMap.get(lock.id);
      if (!li) continue;
      const item = li.querySelector(".lock-row-item");
      if (wide.matches && lock.id === selectedLockId) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
      const badge = li.querySelector(".lock-icon-badge");
      badge.dataset.locked = String(lock.locked);
      badge.querySelector(".md-icon").textContent = lock.locked ? "lock" : "lock_open";
      li.querySelector(".lk-sub").textContent = `${lock.locked ? "Locked" : "Unlocked"} · ${lock.lastEvent} · ${fmtRelative(lock.lastTs)}`;
      const batWarn = li.querySelector(".lk-bat-warn");
      batWarn.hidden = lock.battery >= 30;
      li.querySelector(".lk-bat-txt").textContent = `${lock.battery}%`;
      const btn = li.querySelector(".lk-toggle-btn");
      btn.textContent = lock.locked ? "Unlock" : "Lock";
      btn.className = `btn btn-xs lk-toggle-btn ${lock.locked ? "btn-tonal" : "btn-filled"}`;
    }

    const logList = $("#locks-log-list");
    logList.replaceChildren(
      ...state.lockLogs.slice(0, 6).map((entry) => {
        const li = document.createElement("li");
        li.innerHTML = `<div class="list-item list-item-static">
          <span class="list-item-leading"><span class="md-icon" aria-hidden="true">history</span></span>
          <span class="list-item-content"><span class="lg-text"></span></span>
          <span class="list-item-trailing"><span class="list-item-trailing-text lg-ts"></span></span>
        </div>`;
        li.querySelector(".lg-text").textContent = entry.text;
        li.querySelector(".lg-ts").textContent = fmtRelative(entry.ts);
        return li;
      })
    );
  }

  let lockInspectorHost = null;
  let lockInspectorNode = null;

  function ensureLockInspector(host) {
    if (lockInspectorHost === host && lockInspectorNode) return;
    if (lockInspectorHost && lockInspectorHost !== host && lockInspectorNode) {
      host.replaceChildren(lockInspectorNode);
      const title = host.querySelector(".insp-lk-name");
      if (host.id === "locks-inspector") title.removeAttribute("id");
      else title.id = "lock-sheet-title";
      lockInspectorHost = host;
      return;
    }
    host.innerHTML = `<div class="inspector-content">
      <div class="inspector-head">
        <span class="device-icon-badge lock-icon-badge insp-lk-badge" aria-hidden="true"><span class="md-icon insp-lk-icon">lock</span></span>
        <h2 id="lock-sheet-title" class="insp-lk-name"></h2>
        <span class="status-pill insp-lk-pill"></span>
      </div>
      <button type="button" class="btn btn-md btn-filled insp-lk-action">Lock door</button>
      <div class="inspector-progress-row">
        <div class="row">
          <span class="field-heading">Battery</span>
          <span class="tabular insp-lk-bat-text"></span>
        </div>
        <div class="m3e-progress insp-lk-bat-bar" data-size="thick" role="progressbar" aria-label="Lock battery" aria-valuemin="0" aria-valuemax="100" aria-valuenow="80" style="--value: 80"></div>
      </div>
      <label class="m3e-field">
        <select class="insp-lk-autolock">
          <option value="0">Off</option>
          <option value="1">After 1 minute</option>
          <option value="2">After 2 minutes</option>
          <option value="5">After 5 minutes</option>
          <option value="10">After 10 minutes</option>
        </select>
        <span>Auto-lock timer</span>
      </label>
      <div class="stack-sm">
        <div class="pane-head">
          <span class="field-heading">Access codes</span>
          <button type="button" class="btn btn-tonal btn-xs insp-lk-add-code">
            <span class="md-icon" aria-hidden="true">add</span>Add code
          </button>
        </div>
        <ul class="list list-segmented inspector-surface-list insp-lk-codes"></ul>
      </div>
    </div>`;
    if (host.id === "locks-inspector") {
      host.querySelector(".insp-lk-name").removeAttribute("id");
    }
    const getLock = () => state.locks.find((l) => l.id === selectedLockId) ?? state.locks[0];
    host.querySelector(".insp-lk-action").addEventListener("click", () => toggleLock(getLock(), "app"));
    host.querySelector(".insp-lk-autolock").addEventListener("change", (e) => {
      const lock = getLock();
      lock.autoLockMin = Number(e.target.value);
      saveState();
      M3E.snackbar(lock.autoLockMin ? `Auto-lock set to ${lock.autoLockMin} min` : "Auto-lock turned off");
    });
    host.querySelector(".insp-lk-add-code").addEventListener("click", () => {
      openCodeDialog(getLock());
    });
    lockInspectorHost = host;
    lockInspectorNode = host.firstElementChild;
  }

  function syncLockInspector() {
    const target = wide.matches ? $("#locks-inspector") : $("#lock-sheet-body");
    if (!target) return;
    ensureLockInspector(target);
    const lock = state.locks.find((l) => l.id === selectedLockId) ?? state.locks[0];
    if (!lock) return;
    target.querySelector(".insp-lk-name").textContent = lock.name;
    const badge = target.querySelector(".insp-lk-badge");
    badge.dataset.locked = String(lock.locked);
    badge.querySelector(".insp-lk-icon").textContent = lock.locked ? "lock" : "lock_open";
    const pill = target.querySelector(".insp-lk-pill");
    pill.textContent = lock.locked ? "Locked" : "Unlocked";
    pill.className = `status-pill insp-lk-pill ${lock.locked ? "status-locked" : "status-unlocked"}`;
    const actionBtn = target.querySelector(".insp-lk-action");
    actionBtn.textContent = lock.locked ? `Unlock ${lock.name}` : `Lock ${lock.name}`;
    actionBtn.className = `btn btn-md insp-lk-action ${lock.locked ? "btn-tonal" : "btn-filled"}`;
    target.querySelector(".insp-lk-bat-text").textContent = lock.battery < 30 ? `${lock.battery}% (Low)` : `${lock.battery}%`;
    const bar = target.querySelector(".insp-lk-bat-bar");
    bar.style.setProperty("--value", String(lock.battery));
    bar.setAttribute("aria-valuenow", String(lock.battery));
    target.querySelector(".insp-lk-autolock").value = String(lock.autoLockMin);

    const codesUl = target.querySelector(".insp-lk-codes");
    codesUl.replaceChildren(
      ...lock.codes.map((code) => {
        const li = document.createElement("li");
        li.innerHTML = `<div class="list-item list-item-static">
          <span class="list-item-leading"><span class="md-icon" aria-hidden="true">key</span></span>
          <span class="list-item-content"><span class="cd-label"></span><span class="list-item-supporting-text cd-pin"></span></span>
          <span class="list-item-trailing">
            <button type="button" class="icon-btn icon-btn-standard icon-btn-xs cd-del" aria-label="Remove code ${code.label}">
              <span class="md-icon" aria-hidden="true">delete</span>
            </button>
          </span>
        </div>`;
        li.querySelector(".cd-label").textContent = code.label;
        li.querySelector(".cd-pin").textContent = `••••${code.pin.slice(-2)}`;
        li.querySelector(".cd-del").addEventListener("click", () => {
          const prev = snapshot();
          lock.codes = lock.codes.filter((c) => c.id !== code.id);
          saveState();
          syncLockInspector();
          M3E.snackbar(`Removed code for ${code.label}`, {
            action: "Undo",
            onAction: () => restoreSnapshot(prev, "Code restored"),
          });
        });
        return li;
      })
    );
    if (!lock.codes.length) {
      const li = document.createElement("li");
      li.innerHTML = `<div class="list-item list-item-static"><span class="list-item-content"><span class="list-item-supporting-text">No access codes set.</span></span></div>`;
      codesUl.append(li);
    }
  }

  function openLockDetail() {
    if (wide.matches) {
      syncLockInspector();
      return;
    }
    const sheet = $("#lock-sheet");
    syncLockInspector();
    sheet.returnValue = "";
    sheet.showModal();
  }

  function openCodeDialog(lock) {
    editingCodeLockId = lock.id;
    const dialog = $("#code-dialog");
    const label = $("#code-label");
    const pin = $("#code-pin");
    label.value = "";
    pin.value = "";
    label.removeAttribute("aria-invalid");
    pin.removeAttribute("aria-invalid");
    $("#code-label-help").textContent = "Example: Dog walker";
    $("#code-pin-help").textContent = "Numbers only";
    dialog.returnValue = "";
    dialog.showModal();
    label.focus();
  }

  // ---- Wire static events ----
  function wireEvents() {
    // Home controls
    $("#home-temp-down").addEventListener("click", () => setTargetF(state.climate.targetF - 1));
    $("#home-temp-up").addEventListener("click", () => setTargetF(state.climate.targetF + 1));
    $("#home-lights-master").addEventListener("click", toggleAllLights);
    $("#home-lock-all").addEventListener("click", lockAllDoors);
    for (const btn of $$("[data-scene]")) {
      btn.addEventListener("click", () => applyHomeScene(btn.dataset.scene));
    }

    // Lights controls
    $("#lights-master-btn").addEventListener("click", toggleAllLights);
    for (const btn of $$("[data-light-scene]")) {
      btn.addEventListener("click", () => applyLightScene(btn.dataset.lightScene));
    }
    for (const r of $$('input[name="light-filter"]')) {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        lightFilter = r.value;
        renderLights();
      });
    }
    $("#lights-clear-filter").addEventListener("click", () => {
      lightFilter = "all";
      const allRadio = $('input[name="light-filter"][value="all"]');
      if (allRadio) allRadio.checked = true;
      renderLights();
    });

    // Climate controls
    $("#climate-down").addEventListener("click", () => {
      if (state.climate.mode === "off") state.climate.mode = "heat";
      setTargetF(state.climate.targetF - 1);
    });
    $("#climate-up").addEventListener("click", () => {
      if (state.climate.mode === "off") state.climate.mode = "heat";
      setTargetF(state.climate.targetF + 1);
    });
    $("#climate-slider").addEventListener("input", (e) => {
      const val = e.target.valueAsNumber;
      const targetF = state.climate.unit === "C" ? cToF(val) : val;
      setTargetF(targetF);
    });
    for (const r of $$('input[name="hvac-mode"]')) {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        state.climate.mode = r.value;
        if (r.value === "off") state.climate.eco = false;
        saveState();
        renderClimate();
        renderHomeClimate();
      });
    }
    for (const r of $$('input[name="hvac-fan"]')) {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        state.climate.fan = r.value;
        saveState();
      });
    }
    for (const r of $$('input[name="temp-unit"]')) {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        state.climate.unit = r.value;
        saveState();
        renderClimate();
        renderHomeClimate();
      });
    }
    $("#climate-eco").addEventListener("change", (e) => {
      const on = e.target.checked;
      state.climate.eco = on;
      if (on) {
        state.climate.previousTargetF = state.climate.targetF;
        if (state.climate.mode === "off") state.climate.mode = "heat";
        state.climate.targetF = 62;
      } else {
        state.climate.targetF = state.climate.previousTargetF ?? 72;
      }
      saveState();
      renderClimate();
      renderHomeClimate();
    });

    // Cameras controls
    for (const r of $$('input[name="cam-filter"]')) {
      r.addEventListener("change", () => {
        if (!r.checked) return;
        camFilter = r.value;
        renderCameras();
      });
    }
    $("#cameras-clear-filter").addEventListener("click", () => {
      camFilter = "all";
      const allRadio = $('input[name="cam-filter"][value="all"]');
      if (allRadio) allRadio.checked = true;
      renderCameras();
    });
    $("#cam-mark-reviewed").addEventListener("click", () => {
      for (const ev of state.camEvents) ev.unread = false;
      for (const cam of state.cameras) cam.motionRecent = false;
      saveState();
      renderCameras();
      renderHomeCameras();
      renderNavBadges();
      M3E.snackbar("Events marked read");
    });

    // Locks controls
    $("#locks-lock-all").addEventListener("click", lockAllDoors);

    // Schedule dialog
    $("#schedule-temp").addEventListener("input", (e) => {
      const v = e.target.valueAsNumber;
      $("#schedule-temp-out").value = `${v}°${state.climate.unit}`;
    });
    $("#schedule-cancel").addEventListener("click", () => $("#schedule-dialog").close("cancel"));
    $("#schedule-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const item = state.climate.schedule.find((s) => s.id === editingScheduleId);
      if (!item) return;
      const timeVal = $("#schedule-time").value;
      if (!timeVal) return;
      const rawTemp = $("#schedule-temp").valueAsNumber;
      item.time = timeVal;
      item.targetF = state.climate.unit === "C" ? cToF(rawTemp) : rawTemp;
      saveState();
      renderClimate();
      $("#schedule-dialog").close("save");
      M3E.snackbar(`${item.name} schedule updated`);
    });

    // PIN code dialog validation (on blur & submit)
    const labelInput = $("#code-label");
    const pinInput = $("#code-pin");
    const validateLabel = () => {
      const ok = labelInput.value.trim().length > 0;
      labelInput.setAttribute("aria-invalid", String(!ok));
      $("#code-label-help").textContent = ok ? "Example: Dog walker" : "Enter a name for this code";
      return ok;
    };
    const validatePin = () => {
      const ok = /^[0-9]{4,6}$/.test(pinInput.value.trim());
      pinInput.setAttribute("aria-invalid", String(!ok));
      $("#code-pin-help").textContent = ok ? "Numbers only" : "Use 4 to 6 digits";
      return ok;
    };
    labelInput.addEventListener("blur", validateLabel);
    pinInput.addEventListener("blur", validatePin);
    $("#code-cancel").addEventListener("click", () => $("#code-dialog").close("cancel"));
    $("#code-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const okLabel = validateLabel();
      const okPin = validatePin();
      if (!okLabel) {
        labelInput.focus();
        return;
      }
      if (!okPin) {
        pinInput.focus();
        return;
      }
      const lock = state.locks.find((l) => l.id === editingCodeLockId);
      if (!lock) return;
      const newLabel = labelInput.value.trim();
      lock.codes.push({ id: `c-${++idCounter}-${Date.now()}`, label: newLabel, pin: pinInput.value.trim() });
      saveState();
      syncLockInspector();
      $("#code-dialog").close("save");
      M3E.snackbar(`Code added for ${newLabel}`);
    });

    // Close sheets gracefully when crossing desktop breakpoint so inspector moves cleanly
    wide.addEventListener("change", () => {
      for (const sheetId of ["#light-sheet", "#camera-sheet", "#lock-sheet"]) {
        const s = $(sheetId);
        if (s?.open) s.close();
      }
      renderLights();
      renderCameras();
      renderLocks();
      syncLightInspector();
      syncCameraInspector();
      syncLockInspector();
    });

    // Live clock + light sleep timer deadlines
    const tick = () => {
      const now = Date.now();
      $("#header-clock").textContent = fmtClock(now);
      let timerFired = false;
      for (const l of state.lights) {
        if (l.timerEnd && l.timerEnd <= now) {
          l.on = false;
          l.timerEnd = null;
          timerFired = true;
          M3E.snackbar(`${l.name} turned off by timer`);
        }
      }
      if (timerFired) {
        saveState();
        renderLights();
        renderHomeLights();
        syncLightInspector();
      } else if (state.lights.some((l) => l.timerEnd)) {
        renderLights();
        renderHomeLights();
        syncLightInspector();
      }
      // Refresh live camera clocks only on views where clocks are visible
      if (activeView === "home") renderHomeCameras();
      if (activeView === "cameras") {
        const clockText = fmtClock(now, true);
        for (const cam of state.cameras) {
          const card = camCardMap.get(cam.id);
          if (card && cam.online) card.querySelector(".cam-clock").textContent = clockText;
        }
        const inspClock = (wide.matches ? $("#cameras-inspector") : $("#camera-sheet-body"))?.querySelector(".insp-cam-clock");
        const activeCam = state.cameras.find((c) => c.id === selectedCamId);
        if (inspClock && activeCam?.online) inspClock.textContent = clockText;
      }
    };
    tick();
    setInterval(tick, 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tick();
    });
  }

  function renderAll() {
    syncNav();
    renderNavBadges();
    renderHomeClimate();
    renderHomeLights();
    renderHomeLocks();
    renderHomeCameras();
    renderLights();
    renderClimate();
    renderCameras();
    renderLocks();
    syncLightInspector();
    syncCameraInspector();
    syncLockInspector();
  }

  buildHomeDom();
  buildLightsDom();
  buildClimateDom();
  buildCamerasDom();
  buildLocksDom();
  wireEvents();
  renderAll();
})();
