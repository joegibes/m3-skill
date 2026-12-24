"use strict";
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- icons and shapes ---------- */
  const ICONS = ("ac_unit add arrow_forward bed bedtime check close dark_mode directions_walk door_front door_open " +
    "door_sliding floor_lamp garage home light lightbulb light_mode local_fire_department lock lock_open mic mode_fan " +
    "mode_heat movie nightlight photo_camera power_settings_new remove shield table_lamp thermostat thermostat_auto " +
    "tune verified_user videocam videocam_off visibility wb_sunny wall_lamp kitchen").split(" ").sort();
  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,500,0..1,0&display=block&icon_names=" + ICONS.join(",");
  document.head.append(font);
  const icon = (name, cls = "") => `<span class="ms ${cls}" aria-hidden="true">${name}</span>`;

  // Every shape has the same number of points, so CSS can morph between them.
  const shape = (lobes, depth) => "polygon(" + Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
    const r = 50 * (1 - depth + depth * Math.cos(lobes * a));
    return `${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`;
  }).join(",") + ")";
  const root = document.documentElement;
  root.style.setProperty("--shape-round", shape(0, 0));
  root.style.setProperty("--shape-cookie", shape(9, 0.055));
  root.style.setProperty("--shape-burst", shape(12, 0.09));

  /* ---------- state ---------- */
  const L = (id, name, room, ic, on, level, temp) => ({ id, name, room, icon: ic, on, level, temp });
  const defaults = () => ({
    theme: null,
    scene: null,
    lights: [
      L("floor", "Floor lamp", "Living room", "floor_lamp", true, 65, 2700),
      L("ceil", "Ceiling", "Living room", "light", false, 80, 3500),
      L("shelf", "Shelf strip", "Living room", "wall_lamp", true, 30, 2400),
      L("pend", "Pendants", "Kitchen", "light", true, 90, 4000),
      L("cab", "Under cabinets", "Kitchen", "kitchen", false, 60, 3500),
      L("bed", "Bedside lamp", "Bedroom", "table_lamp", false, 25, 2200),
      L("bedc", "Bedroom ceiling", "Bedroom", "light", false, 50, 3000),
      L("porch", "Porch light", "Outside", "wall_lamp", true, 100, 3000),
      L("path", "Path lights", "Outside", "nightlight", false, 70, 3000),
    ],
    climate: { mode: "heat", fan: "auto", current: 67, targets: { heat: 70, cool: 74, auto: 71 } },
    locks: [
      { id: "front", name: "Front door", icon: "door_front", locked: true, open: false },
      { id: "back", name: "Back door", icon: "door_front", locked: false, open: false },
      { id: "garage", name: "Garage entry", icon: "garage", locked: true, open: false },
      { id: "patio", name: "Patio slider", icon: "door_sliding", locked: false, open: true },
    ],
    cams: { porch: true, drive: true, yard: true, living: false },
    log: [
      { icon: "directions_walk", text: "Motion on the driveway", at: Date.now() - 14 * 60e3 },
      { icon: "lock_open", text: "Back door unlocked with keypad", at: Date.now() - 48 * 60e3 },
      { icon: "lock", text: "Front door locked", at: Date.now() - 2 * 3600e3 },
    ],
  });

  const KEY = "hearth-state-v1";
  let state = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.lights && saved.climate && saved.locks) state = { ...state, ...saved };
  } catch { /* storage blocked or corrupt: start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } };

  const ROOMS = [...new Set(state.lights.map((l) => l.room))];
  const CAMS = [
    { id: "porch", name: "Front porch" }, { id: "drive", name: "Driveway" },
    { id: "yard", name: "Backyard" }, { id: "living", name: "Living room" },
  ];
  const SCENES = [
    { id: "morning", name: "Morning", icon: "wb_sunny", lights: { pend: 90, cab: 70, ceil: 60, bedc: 40 }, temp: 70 },
    { id: "movie", name: "Movie", icon: "movie", lights: { floor: 20, shelf: 25 }, temp: 70 },
    { id: "away", name: "Away", icon: "directions_walk", lights: { porch: 60 }, temp: 62, lock: true },
    { id: "night", name: "Night", icon: "bedtime", lights: { bed: 15, path: 30 }, temp: 65, lock: true },
  ];
  const light = (id) => state.lights.find((l) => l.id === id);
  const lock = (id) => state.locks.find((l) => l.id === id);
  const busy = new Set();
  const autoLock = {}; // id -> seconds left
  const AUTO = 60;

  const log = (ic, text) => { state.log.unshift({ icon: ic, text, at: Date.now() }); state.log.length = Math.min(state.log.length, 8); };
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60e3);
    return m < 1 ? "Just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : "Earlier";
  };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  /* ---------- snackbar ---------- */
  const bar = $("#snackbar");
  let barTimer;
  function toast(msg, undo) {
    // A modal dialog covers the page, so the snackbar has to live inside it.
    ($("dialog[open]") || document.body).append(bar);
    $("span", bar).textContent = msg;
    const b = $("button", bar);
    b.hidden = !undo;
    b.onclick = () => { bar.classList.remove("show"); undo(); };
    bar.classList.add("show");
    clearTimeout(barTimer);
    barTimer = setTimeout(() => bar.classList.remove("show"), undo ? 6000 : 3200);
  }

  /* ---------- markup ---------- */
  const PAGES = [
    ["home", "Home", "home"], ["lights", "Lights", "lightbulb"], ["climate", "Climate", "thermostat"],
    ["cameras", "Cameras", "videocam"], ["locks", "Locks", "lock"],
  ];
  $(".nav").innerHTML = `<div class="brand" aria-hidden="true">${icon("home", "fill")}</div>` + PAGES.map(([id, name, ic]) =>
    `<a href="#${id}" data-nav="${id}"><span class="pill">${icon(ic)}</span><span>${name}</span>${id === "locks" ? '<span class="badge" hidden></span>' : ""}</a>`).join("");

  const view = (id) => $(`[data-view="${id}"]`);
  const slider = (attrs, label, cls = "") =>
    `<div class="slider ${cls}"><span class="on"></span><span class="off"></span><span class="thumb"></span><input type="range" ${attrs} aria-label="${label}"></div>`;
  const camTile = (c) => `<button type="button" class="cam" data-cam="${c.id}">
      <canvas width="640" height="360" data-scene="${c.id}" aria-hidden="true"></canvas>
      <span class="chip live"><i></i><span></span></span><span class="chip name">${c.name}</span></button>`;

  view("home").innerHTML = `
    <div class="columns">
      <div class="col">
        <div class="hero">
          <span class="shape" aria-hidden="true"></span><span class="ms fill" aria-hidden="true" id="heroIcon">shield</span>
          <h2 id="heroTitle"></h2><p id="heroText"></p>
          <button type="button" class="btn" id="heroBtn"></button>
        </div>
        <div class="section-head"><h2>Scenes</h2></div>
        <div class="scenes">${SCENES.map((s) =>
          `<button type="button" class="scene" data-scene-btn="${s.id}" aria-pressed="false"><span class="blob">${icon(s.icon)}</span>${s.name}</button>`).join("")}</div>
        <div class="section-head"><h2>Favorites</h2></div>
        <div class="tiles">
          <a class="tile" href="#climate" id="climateTile">${icon("thermostat")}<span><span class="big" data-temp-now></span><small data-climate-status></small></span></a>
          <button type="button" class="tile" data-fav-lock="front"></button>
          ${["floor", "pend", "porch", "bed"].map((id) => `<button type="button" class="tile" data-fav-light="${id}" aria-pressed="false">
            ${icon(light(id).icon)}<span><b>${light(id).name}</b><small></small></span></button>`).join("")}
        </div>
      </div>
      <div class="col">
        <div class="section-head"><h2>Front porch</h2><a class="btn text" href="#cameras">All cameras ${icon("arrow_forward")}</a></div>
        ${camTile(CAMS[0])}
        <div class="section-head"><h2>Recent activity</h2></div>
        <div class="stack" data-log></div>
      </div>
    </div>`;

  view("lights").innerHTML = `
    <div class="section-head"><p class="muted" id="lightCount"></p><button type="button" class="btn" id="allOff">${icon("power_settings_new")} All off</button></div>
    <div class="rooms">${ROOMS.map((room) => `
      <div>
        <div class="section-head"><h2>${room}</h2>
          <button type="button" class="switch" role="switch" data-room="${room}" aria-label="All ${room} lights"></button></div>
        <div class="stack">${state.lights.filter((l) => l.room === room).map((l) => `
          <div class="light" data-light="${l.id}">
            <div class="row">
              <button type="button" class="icon-btn bulb" data-toggle aria-label="${l.name} power">${icon(l.icon)}</button>
              <div class="grow"><b>${l.name}</b><span class="muted" data-level></span></div>
              <button type="button" class="icon-btn" data-more aria-label="${l.name} settings">${icon("tune")}</button>
            </div>
            ${slider('min="1" max="100"', `${l.name} brightness`)}
          </div>`).join("")}
        </div>
      </div>`).join("")}
    </div>`;

  // Dial geometry: 270° arc, opening at the bottom.
  const TMIN = 55, TMAX = 85;
  const polar = (deg, r = 130) => [160 + r * Math.cos(deg * Math.PI / 180), 160 + r * Math.sin(deg * Math.PI / 180)];
  const arc = (from, to) => {
    const [x1, y1] = polar(from), [x2, y2] = polar(to);
    return `M${x1} ${y1}A130 130 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const angle = (t) => 135 + 270 * (t - TMIN) / (TMAX - TMIN);
  let wavePath = "M0 8";
  for (let x = 0; x < 1000; x += 40) wavePath += ` q10 -8 20 0 t20 0`;

  const SCHEDULE = [
    { from: 6, name: "Wake up", time: "6:00 AM", temp: 70, icon: "wb_sunny" },
    { from: 9, name: "Away", time: "9:00 AM", temp: 63, icon: "directions_walk" },
    { from: 17, name: "Home", time: "5:00 PM", temp: 70, icon: "home" },
    { from: 22, name: "Sleep", time: "10:00 PM", temp: 65, icon: "bedtime" },
  ];
  const MODES = [["heat", "Heat", "mode_heat"], ["cool", "Cool", "ac_unit"], ["auto", "Auto", "thermostat_auto"], ["off", "Off", "power_settings_new"]];

  view("climate").innerHTML = `
    <div class="columns">
      <div class="col">
        <div class="thermo" id="thermo">
          <div class="dial">
            <svg viewBox="0 0 320 320" role="slider" tabindex="0" aria-label="Target temperature" aria-valuemin="${TMIN}" aria-valuemax="${TMAX}">
              <path class="track" d="${arc(135, 405)}"/><path class="value"/>
              <circle class="now" r="5"/><circle class="knob" r="17"/>
            </svg>
            <div class="center"><span class="label" id="dialLabel"></span><span class="target" id="dialTarget"></span><span class="muted">Inside <span data-temp-now></span></span></div>
          </div>
          <div class="steppers">
            <button type="button" data-step="-1" aria-label="Lower temperature">${icon("remove")}</button>
            <button type="button" data-step="1" aria-label="Raise temperature">${icon("add")}</button>
          </div>
          <div class="wave still" aria-hidden="true"><svg viewBox="0 0 1000 16" preserveAspectRatio="xMinYMid slice"><path d="${wavePath}"/></svg></div>
          <div class="group" role="group" aria-label="Mode">${MODES.map(([id, n, ic]) => `<button type="button" data-mode="${id}">${icon(ic)}<span>${n}</span></button>`).join("")}</div>
        </div>
      </div>
      <div class="col">
        <div class="section-head"><h2>Comfort</h2></div>
        <div class="stats">
          <div><b>41%</b><span class="muted">Humidity</span></div>
          <div><b>28°</b><span class="muted">Outside</span></div>
          <div><b>Good</b><span class="muted">Air quality</span></div>
        </div>
        <div class="section-head"><h2>Fan</h2></div>
        <div class="group" role="group" aria-label="Fan">
          <button type="button" data-fan="auto">${icon("mode_fan")} Auto</button>
          <button type="button" data-fan="on">${icon("mode_fan")} Always on</button>
        </div>
        <div class="section-head"><h2>Daily schedule</h2></div>
        <div class="stack">${SCHEDULE.map((s) => `<div class="list-item" data-slot="${s.from}">${icon(s.icon)}
          <div class="grow"><b>${s.name}</b><div class="muted">${s.time}</div></div><b>${s.temp}°</b></div>`).join("")}</div>
      </div>
    </div>`;

  view("cameras").innerHTML = `<div class="cams">${CAMS.map(camTile).join("")}</div>
    <p class="muted" style="margin:16px 4px">Simulated feeds. Select a camera for controls.</p>`;

  view("locks").innerHTML = `
    <div class="section-head"><p class="muted" id="lockCount"></p><button type="button" class="btn primary" id="lockAll">${icon("lock")} Lock all</button></div>
    <div class="locks">${state.locks.map((l) => `
      <article class="lock" data-lock="${l.id}">
        <div class="row"><div class="emblem" aria-hidden="true"><span class="ms fill"></span></div>
          <div class="grow"><b>${l.name}</b><span class="muted" data-status></span></div></div>
        <div class="auto" hidden><progress max="${AUTO}" aria-label="Time until auto-lock"></progress><button type="button" class="btn text" data-keep>Keep unlocked</button></div>
        <button type="button" class="btn hold" data-action></button>
      </article>`).join("")}
    </div>
    <div class="section-head"><h2>History</h2></div>
    <div class="stack" data-log></div>`;

  /* ---------- sync DOM with state ---------- */
  const setRange = (input, value) => {
    input.value = value;
    input.parentElement.style.setProperty("--p", 100 * (value - input.min) / (input.max - input.min));
  };
  const climateStatus = () => {
    const c = state.climate, t = c.targets[c.mode], now = Math.round(c.current);
    if (c.mode === "off") return { kind: "off", text: "System off", active: false };
    if (c.mode !== "cool" && now < t) return { kind: "heat", text: `Heating to ${t}°`, active: true };
    if (c.mode !== "heat" && now > t) return { kind: "cool", text: `Cooling to ${t}°`, active: true };
    return { kind: c.mode === "auto" ? "" : c.mode, text: `Holding at ${t}°`, active: false };
  };

  function syncLight(l) {
    const card = $(`[data-light="${l.id}"]`);
    card.classList.toggle("is-off", !l.on);
    $("[data-toggle]", card).setAttribute("aria-pressed", l.on);
    $("[data-level]", card).textContent = l.on ? `${l.level}% · ${l.temp} K` : "Off";
    setRange($("input", card), l.level);
    const fav = $(`[data-fav-light="${l.id}"]`);
    if (fav) {
      fav.setAttribute("aria-pressed", l.on);
      $("small", fav).textContent = l.on ? `On · ${l.level}%` : "Off";
    }
  }

  let logSignature = "";
  function sync() {
    state.lights.forEach(syncLight);
    const lit = state.lights.filter((l) => l.on).length;
    const unlocked = state.locks.filter((l) => !l.locked);
    const openDoor = state.locks.find((l) => l.open);
    $("#lightCount").textContent = lit ? `${lit} of ${state.lights.length} on` : "All lights are off";
    $("#allOff").disabled = !lit;
    $$("[data-room]").forEach((b) => b.setAttribute("aria-checked", state.lights.some((l) => l.room === b.dataset.room && l.on)));
    $$("[data-scene-btn]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sceneBtn === state.scene));

    // locks
    state.locks.forEach((l) => {
      const card = $(`[data-lock="${l.id}"]`), b = $("[data-action]", card);
      const working = busy.has(l.id);
      card.classList.toggle("unlocked", !l.locked && !working);
      card.classList.toggle("busy", working);
      $(".emblem .ms", card).textContent = l.open ? "door_open" : l.locked ? "lock" : "lock_open";
      $("[data-status]", card).textContent = working ? (l.locked ? "Unlocking…" : "Locking…")
        : l.open ? "Door is open" : l.locked ? "Locked" : "Unlocked";
      const auto = $(".auto", card);
      auto.hidden = !(l.id in autoLock);
      if (!auto.hidden) $("progress", auto).value = autoLock[l.id];
      const mode = l.open ? "check" : l.locked ? "unlock" : "lock";
      if (b.dataset.mode !== mode) {
        b.dataset.mode = mode;
        b.innerHTML = mode === "check" ? `${icon("door_open")} Check door again`
          : mode === "unlock" ? `${icon("lock_open")} Hold to unlock` : `${icon("lock")} Lock`;
        b.classList.toggle("primary", mode === "lock");
      }
      b.disabled = working;
    });
    $("#lockCount").textContent = unlocked.length ? `${plural(unlocked.length, "door")} unlocked` : "All doors locked";
    $("#lockAll").disabled = !unlocked.some((l) => !l.open && !busy.has(l.id));
    const badge = $(".nav .badge");
    badge.hidden = !unlocked.length;
    badge.textContent = unlocked.length;
    badge.setAttribute("aria-label", `${unlocked.length} unlocked`);

    const fl = lock("front"), fav = $("[data-fav-lock]");
    fav.classList.toggle("warn", !fl.locked);
    fav.innerHTML = `${icon(fl.locked ? "lock" : "lock_open", "fill")}<span><b>${fl.name}</b><small>${busy.has("front") ? "Working…" : fl.locked ? "Locked" : "Unlocked · tap to lock"}</small></span>`;

    // hero
    const hero = $(".hero"), btn = $("#heroBtn");
    hero.classList.toggle("alert", unlocked.length > 0);
    $("#heroIcon").textContent = unlocked.length ? "lock_open" : "verified_user";
    const lockable = unlocked.filter((l) => !l.open);
    $("#heroTitle").textContent = unlocked.length
      ? (unlocked.length === 1 ? `${unlocked[0].name} is ${unlocked[0].open ? "open" : "unlocked"}` : `${unlocked.length} doors are unlocked`)
      : "Everything is locked up";
    $("#heroText").textContent = (openDoor && unlocked.length > 1 ? `${openDoor.name} is open. ` : "") + `${lit ? plural(lit, "light") + " on" : "Lights off"}.`;
    btn.dataset.action = lockable.length ? "lock" : "view";
    btn.innerHTML = lockable.length
      ? `${icon("lock")} Lock ${lockable.length === 1 ? lockable[0].name.toLowerCase() : plural(lockable.length, "door")}`
      : `${icon("arrow_forward")} View locks`;

    // climate
    const c = state.climate, st = climateStatus(), t = c.targets[c.mode];
    $$("[data-temp-now]").forEach((e) => (e.textContent = `${Math.round(c.current)}°`));
    $$("[data-climate-status]").forEach((e) => (e.textContent = st.text));
    $("#climateTile").className = `tile ${st.kind === "off" ? "" : st.kind}`;
    const thermo = $("#thermo");
    thermo.className = `thermo ${st.kind}`;
    const svg = $(".dial svg");
    const shown = c.mode === "off" ? c.current : t;
    const a = angle(shown);
    $(".value", svg).setAttribute("d", arc(135, Math.max(135.1, a)));
    const [kx, ky] = polar(a), [nx, ny] = polar(angle(c.current), 103);
    Object.entries({ cx: kx, cy: ky }).forEach(([k, v]) => $(".knob", svg).setAttribute(k, v));
    Object.entries({ cx: nx, cy: ny }).forEach(([k, v]) => $(".now", svg).setAttribute(k, v));
    svg.setAttribute("aria-valuenow", Math.round(shown));
    svg.setAttribute("aria-valuetext", c.mode === "off" ? "System off" : `${t} degrees`);
    svg.setAttribute("aria-disabled", c.mode === "off");
    $("#dialTarget").textContent = c.mode === "off" ? "Off" : `${t}°`;
    $("#dialLabel").textContent = c.mode === "off" ? "Thermostat" : st.text.split(" ")[0] === "Holding" ? "Holding at" : st.text.replace(/ \d+°$/, "");
    $(".wave").classList.toggle("still", !st.active);
    $$("[data-step]").forEach((b) => (b.disabled = c.mode === "off"));
    $$("[data-mode]", view("climate")).filter((b) => b.closest(".group")).forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === c.mode));
    $$("[data-fan]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fan === c.fan));
    const hour = new Date().getHours();
    const slot = [...SCHEDULE].reverse().find((s) => hour >= s.from) || SCHEDULE[SCHEDULE.length - 1];
    $$("[data-slot]").forEach((e) => e.classList.toggle("current", +e.dataset.slot === slot.from));

    // cameras
    $$("[data-cam]").forEach((el) => {
      const on = state.cams[el.dataset.cam];
      $(".live", el).classList.toggle("paused", !on);
      $(".live span", el).textContent = on ? "Live" : "Privacy on";
      el.setAttribute("aria-label", `${CAMS.find((x) => x.id === el.dataset.cam).name} camera, ${on ? "live" : "privacy on"}`);
    });

    const sig = state.log.map((e) => e.at + e.text + ago(e.at)).join();
    if (sig !== logSignature) {
      logSignature = sig;
      $$("[data-log]").forEach((box) => (box.innerHTML = state.log.slice(0, box.closest('[data-view="home"]') ? 3 : 8).map((e) =>
        `<div class="list-item">${icon(e.icon)}<div class="grow"><b>${e.text}</b><div class="muted">${ago(e.at)}</div></div></div>`).join("")));
    }

    subtitle();
    paintAll();
    save();
  }

  /* ---------- actions ---------- */
  const snapshotHome = () => JSON.stringify({ lights: state.lights, targets: state.climate.targets, mode: state.climate.mode, scene: state.scene });
  function restoreHome(json) {
    const s = JSON.parse(json);
    state.lights = s.lights;
    state.climate.targets = s.targets;
    state.climate.mode = s.mode;
    state.scene = s.scene;
    sync();
  }

  function setLocked(id, locked, note) {
    const l = lock(id);
    if (l.locked === locked || busy.has(id) || (locked && l.open)) return;
    busy.add(id);
    delete autoLock[id];
    sync();
    setTimeout(() => {
      busy.delete(id);
      l.locked = locked;
      if (!locked) { autoLock[id] = AUTO; state.scene = null; }
      log(locked ? "lock" : "lock_open", `${l.name} ${locked ? "locked" : "unlocked"}${note || ""}`);
      sync();
    }, 900);
  }
  function lockAll() {
    const targets = state.locks.filter((l) => !l.locked && !l.open);
    targets.forEach((l) => setLocked(l.id, true));
    const skipped = state.locks.find((l) => l.open);
    toast(skipped ? `Locking. ${skipped.name} is open and was skipped.` : "Locking all doors");
  }

  function runScene(id) {
    const s = SCENES.find((x) => x.id === id), before = snapshotHome();
    state.lights.forEach((l) => {
      l.on = id === "morning" && l.on ? true : l.id in s.lights;
      if (l.id in s.lights) l.level = s.lights[l.id];
    });
    if (state.climate.mode !== "off") state.climate.targets[state.climate.mode] = s.temp;
    state.scene = id;
    let extra = "";
    if (s.lock) {
      state.locks.filter((l) => !l.locked && !l.open).forEach((l) => setLocked(l.id, true));
      const open = state.locks.find((l) => l.open);
      if (open) extra = ` ${open.name} is still open.`;
    }
    sync();
    // Undo restores lights and temperature. Doors stay locked.
    toast(`${s.name} scene on.${extra}`, () => restoreHome(before));
  }

  function setTarget(t) {
    const c = state.climate;
    if (c.mode === "off") return;
    c.targets[c.mode] = Math.min(TMAX, Math.max(TMIN, Math.round(t)));
    state.scene = null;
    sync();
  }

  document.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const card = el.closest("[data-light]");
    if (card && el.matches("[data-toggle]")) {
      const l = light(card.dataset.light);
      l.on = !l.on; state.scene = null; sync();
    } else if (card && el.matches("[data-more]")) openSheet(card.dataset.light);
    else if (el.dataset.favLight) {
      const l = light(el.dataset.favLight);
      l.on = !l.on; state.scene = null; sync();
    } else if ("favLock" in el.dataset) {
      if (lock("front").locked) location.hash = "locks";
      else setLocked("front", true);
    } else if (el.dataset.room) {
      const on = el.getAttribute("aria-checked") !== "true";
      state.lights.filter((l) => l.room === el.dataset.room).forEach((l) => (l.on = on));
      state.scene = null; sync();
    } else if (el.id === "allOff") {
      const before = snapshotHome();
      state.lights.forEach((l) => (l.on = false));
      state.scene = null; sync();
      toast("All lights off", () => restoreHome(before));
    } else if (el.dataset.sceneBtn) runScene(el.dataset.sceneBtn);
    else if (el.id === "heroBtn") {
      if (el.dataset.action === "lock") lockAll(); else location.hash = "locks";
    } else if (el.id === "lockAll") lockAll();
    else if (el.matches("[data-keep]")) {
      const id = el.closest("[data-lock]").dataset.lock;
      delete autoLock[id]; sync();
      toast(`${lock(id).name} will stay unlocked`);
    } else if (el.dataset.step) setTarget(state.climate.targets[state.climate.mode] + +el.dataset.step);
    else if (el.dataset.mode && el.closest("#thermo .group")) { state.climate.mode = el.dataset.mode; state.scene = null; sync(); }
    else if (el.dataset.fan) { state.climate.fan = el.dataset.fan; sync(); }
    else if (el.dataset.cam) openViewer(el.dataset.cam);
  });

  view("lights").addEventListener("input", (e) => {
    const l = light(e.target.closest("[data-light]").dataset.light);
    l.level = +e.target.value; l.on = true; state.scene = null;
    sync();
  });

  /* Hold to unlock: a stray tap must never open a door. */
  let holdTimer, held;
  const holdStart = (b) => {
    holdEnd();
    held = b;
    b.classList.add("holding");
    holdTimer = setTimeout(() => {
      const id = b.closest("[data-lock]").dataset.lock;
      holdEnd(true);
      navigator.vibrate?.(30);
      setLocked(id, false, " from this app");
    }, 800);
  };
  function holdEnd(done) {
    if (!held) return;
    clearTimeout(holdTimer);
    held.classList.remove("holding");
    held = null;
    return done;
  }
  $$("[data-lock] [data-action]").forEach((b) => {
    const id = b.closest("[data-lock]").dataset.lock;
    let pressed = null; // what the button was when the press began
    b.addEventListener("pointerdown", (e) => {
      pressed = b.dataset.mode;
      if (e.button === 0 && pressed === "unlock") holdStart(b);
    });
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach((n) => b.addEventListener(n, () => holdEnd()));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && b.dataset.mode === "unlock") {
        e.preventDefault();
        if (!e.repeat) holdStart(b);
      }
    });
    b.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.key === " ") holdEnd(); });
    b.addEventListener("click", (e) => {
      const mode = b.dataset.mode;
      if (mode === "lock") setLocked(id, true);
      else if (mode === "check") {
        lock(id).open = false;
        log("door_sliding", `${lock(id).name} closed`);
        sync();
        toast(`${lock(id).name} is closed now. You can lock it.`);
      } else if (e.detail === 0 && pressed === null) setLocked(id, false, " from this app"); // screen reader activation
      else if (e.detail > 0) toast("Press and hold to unlock");
      pressed = null;
    });
  });

  /* ---------- dial ---------- */
  const svg = $(".dial svg");
  const fromPointer = (e) => {
    const r = svg.getBoundingClientRect();
    let deg = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
    let rel = (deg - 135 + 720) % 360;
    if (rel > 270) rel = rel > 315 ? 0 : 270;
    setTarget(TMIN + (rel / 270) * (TMAX - TMIN));
  };
  svg.addEventListener("pointerdown", (e) => { svg.setPointerCapture(e.pointerId); fromPointer(e); });
  svg.addEventListener("pointermove", (e) => { if (svg.hasPointerCapture(e.pointerId)) fromPointer(e); });
  svg.addEventListener("keydown", (e) => {
    const c = state.climate, t = c.targets[c.mode];
    const next = { ArrowUp: t + 1, ArrowRight: t + 1, ArrowDown: t - 1, ArrowLeft: t - 1, Home: TMIN, End: TMAX, PageUp: t + 5, PageDown: t - 5 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setTarget(next);
  });

  /* ---------- light sheet ---------- */
  const sheet = $("#lightSheet");
  function openSheet(id) {
    const l = light(id);
    sheet.innerHTML = `<div class="handle" aria-hidden="true"></div>
      <div class="row"><div class="grow"><h2 id="sheetName">${l.name}</h2><span class="muted">${l.room}</span></div>
        <button type="button" class="switch" role="switch" aria-label="${l.name} power" id="sPower"></button></div>
      <h3 id="sLevelText"></h3>${slider('min="1" max="100" id="sLevel"', "Brightness")}
      <h3 id="sTempText"></h3>${slider('min="2200" max="6500" step="100" id="sTemp"', "Color temperature", "temp")}
      <h3>Presets</h3>
      <div class="group" role="group" aria-label="Color presets">
        ${[["Candle", 2200], ["Warm", 2700], ["Neutral", 4000], ["Daylight", 5500]].map(([n, k]) => `<button type="button" data-k="${k}">${n}</button>`).join("")}
      </div>
      <button type="button" class="btn primary done">Done</button>`;
    const paint = () => {
      $("#sPower").setAttribute("aria-checked", l.on);
      $("#sLevelText").textContent = `Brightness · ${l.level}%`;
      $("#sTempText").textContent = `Color temperature · ${l.temp} K`;
      setRange($("#sLevel"), l.level);
      setRange($("#sTemp"), l.temp);
      $$("[data-k]", sheet).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.k === l.temp));
      state.scene = null;
    };
    sheet.oninput = (e) => {
      if (e.target.id === "sLevel") l.level = +e.target.value;
      else l.temp = +e.target.value;
      l.on = true; paint(); sync();
    };
    sheet.onclick = (e) => {
      if (e.target === sheet) {
        const r = sheet.getBoundingClientRect();
        if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) sheet.close();
        return;
      }
      const b = e.target.closest("button");
      if (!b) return;
      if (b.id === "sPower") l.on = !l.on;
      else if (b.dataset.k) { l.temp = +b.dataset.k; l.on = true; }
      else return sheet.close();
      paint(); sync();
    };
    paint();
    sheet.showModal();
  }

  /* ---------- camera viewer ---------- */
  const viewer = $("#viewer");
  const night = {};
  function openViewer(id) {
    const c = CAMS.find((x) => x.id === id);
    viewer.innerHTML = `<div class="inner">
      <div class="row"><h2 class="grow" id="viewerName">${c.name}</h2>
        <button type="button" class="icon-btn tonal" data-v="close" aria-label="Close">${icon("close")}</button></div>
      <div class="stage"><canvas width="1280" height="720" data-scene="${id}" role="img" aria-label="${c.name} simulated feed"></canvas>
        <span class="chip"><i></i><span></span></span></div>
      <div class="actions">
        <button type="button" class="btn" data-v="talk" aria-pressed="false">${icon("mic")}<span>Talk</span></button>
        <button type="button" class="btn" data-v="shot">${icon("photo_camera")}<span>Snapshot</span></button>
        <button type="button" class="btn" data-v="night">${icon("visibility")}<span>Night vision</span></button>
      </div>
      <div class="stack"><div class="list-item">${icon("videocam")}<div class="grow"><b>Camera on</b><div class="muted">Turn off to stop the feed</div></div>
        <button type="button" class="switch" role="switch" data-v="power" aria-label="Camera on"></button></div></div>
    </div>`;
    let talking = false;
    const paint = () => {
      const on = state.cams[id];
      $(".stage .chip", viewer).classList.toggle("paused", !on);
      $(".stage .chip span", viewer).textContent = !on ? "Privacy on" : talking ? "Microphone open" : "Live";
      $('[data-v="power"]', viewer).setAttribute("aria-checked", on);
      $('[data-v="night"]', viewer).setAttribute("aria-pressed", !!night[id]);
      $('[data-v="talk"]', viewer).setAttribute("aria-pressed", talking);
      $$('[data-v="talk"], [data-v="shot"], [data-v="night"]', viewer).forEach((b) => (b.disabled = !on));
      paintAll();
    };
    viewer.onclick = (e) => {
      const b = e.target.closest("[data-v]");
      if (!b) { if (e.target === viewer) viewer.close(); return; }
      const v = b.dataset.v;
      if (v === "close") return viewer.close();
      if (v === "power") { state.cams[id] = !state.cams[id]; talking = false; log(state.cams[id] ? "videocam" : "videocam_off", `${c.name} camera ${state.cams[id] ? "on" : "off"}`); sync(); }
      if (v === "night") night[id] = !night[id];
      if (v === "talk") { talking = !talking; if (talking) toast("Simulated: your microphone is not used"); }
      if (v === "shot") {
        const a = document.createElement("a");
        a.href = $("canvas", viewer).toDataURL("image/png");
        a.download = `${id}-snapshot.png`;
        a.click();
        toast("Snapshot downloaded");
      }
      paint();
    };
    viewer.showModal();
    paint();
  }
  [sheet, viewer].forEach((d) => d.addEventListener("close", () => { document.body.append(bar); d.innerHTML = ""; }));

  /* ---------- simulated camera scenes (16:9, drawn in 640x360) ---------- */
  let frame = 0;
  const lum = (id) => (light(id).on ? light(id).level / 100 : 0);
  function draw(canvas) {
    const id = canvas.dataset.scene, g = canvas.getContext("2d");
    g.setTransform(canvas.width / 640, 0, 0, canvas.height / 360, 0, 0);
    g.filter = "none";
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const P = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); };
    const O = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const glow = (x, y, r, a) => {
      if (!a) return;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(255,197,110,${0.75 * a})`);
      gr.addColorStop(1, "rgba(255,197,110,0)");
      O(gr, x, y, r);
    };
    if (!state.cams[id]) {
      R("#1b201f", 0, 0, 640, 360);
      g.fillStyle = "#aab4b1"; g.textAlign = "center"; g.font = "600 24px system-ui, sans-serif";
      g.fillText("Camera off", 320, 188);
      return;
    }
    const snow = () => { for (let i = 0; i < 70; i++) O("rgba(255,255,255,.7)", (i * 97 + Math.sin((frame + i * 9) / 14) * 12 + 640) % 640, (i * 53 + frame * (1.2 + (i % 3) * 0.6)) % 360, 1 + (i % 3) * 0.6); };
    const tree = (x, y, s) => { R("#2a2422", x - 4 * s, y, 8 * s, 20 * s); for (let i = 0; i < 3; i++) P("#1f4038", [[x - (38 - i * 8) * s, y - i * 26 * s + 4], [x, y - (48 + i * 26) * s], [x + (38 - i * 8) * s, y - i * 26 * s + 4]]); };

    if (id === "porch") {
      R("#3b4a5c", 0, 0, 640, 360);
      for (let y = 14; y < 280; y += 18) R("#34414f", 0, y, 640, 2);
      R("#d9d4c8", 228, 56, 184, 232); R("#8a3b34", 240, 68, 160, 220);
      R("#732f2a", 258, 88, 52, 76); R("#732f2a", 330, 88, 52, 76); R("#732f2a", 258, 180, 124, 88);
      O("#d8b15a", 382, 180, 7);
      g.strokeStyle = "#2f5a45"; g.lineWidth = 14; g.beginPath(); g.arc(320, 126, 27, 0, 7); g.stroke(); O("#c0392b", 320, 154, 8);
      R("#6d6a66", 170, 288, 300, 24); R("#585552", 140, 312, 360, 48);
      R("#8a6a47", 180, 272, 90, 16); R("#a98456", 450, 236, 56, 52); R("#7a5c3a", 474, 236, 8, 52);
      R("#222", 444, 100, 22, 36); R(lum("porch") ? "#ffd98a" : "#77808a", 448, 106, 14, 24);
      glow(455, 118, 230, lum("porch"));
      tree(84, 294, 1.3); snow();
    } else if (id === "drive") {
      R("#1d2b45", 0, 0, 640, 170); R("#c9d3df", 0, 170, 640, 190);
      O("#e9eef5", 540, 60, 22); O("#1d2b45", 550, 53, 20);
      R("#4c5868", 0, 100, 210, 110); P("#2b3240", [[-10, 104], [105, 46], [220, 104]]); R("#d8d2c4", 36, 128, 130, 82);
      for (let y = 140; y < 210; y += 17) R("#bbb4a6", 36, y, 130, 3);
      P("#6b737d", [[50, 210], [176, 210], [520, 360], [130, 360]]);
      g.save(); g.translate(300, 222);
      R("#2d7f86", 0, 28, 190, 46); P("#2d7f86", [[36, 30], [66, -4], [134, -4], [164, 30]]);
      P("#a9cfe0", [[52, 28], [72, 4], [96, 4], [96, 28]]); P("#a9cfe0", [[104, 28], [104, 4], [128, 4], [148, 28]]);
      O("#161a1f", 40, 76, 21); O("#8d949d", 40, 76, 9); O("#161a1f", 150, 76, 21); O("#8d949d", 150, 76, 9);
      g.restore();
      tree(590, 208, 1.1); tree(250, 180, 0.7); glow(60, 140, 90, lum("porch") * 0.7);
      for (let x = 190; x <= 520; x += 110) { R("#333", x, 318 - (x - 190) / 8, 4, 22); glow(x + 2, 318 - (x - 190) / 8, 46, lum("path")); }
      snow();
    } else if (id === "yard") {
      R("#26344f", 0, 0, 640, 190); R("#d2dce6", 0, 190, 640, 170);
      for (let x = 0; x < 640; x += 30) P("#5d4a3a", [[x, 124], [x + 13, 112], [x + 26, 124], [x + 26, 212], [x, 212]]);
      R("#4b3b2e", 0, 140, 640, 8); R("#4b3b2e", 0, 184, 640, 8);
      tree(90, 260, 1.5); tree(548, 232, 1);
      O("#fff", 330, 292, 36); O("#fff", 330, 240, 25); O("#fff", 330, 202, 17);
      O("#222", 324, 198, 2.5); O("#222", 336, 198, 2.5); P("#e8842c", [[330, 204], [350, 208], [330, 210]]);
      R("#c0392b", 308, 217, 44, 7);
      const x = ((frame * 2) % 900) - 120; // a neighborhood cat passing through
      O("#2b2b2e", x, 318, 13); R("#2b2b2e", x - 34, 312, 34, 14); O("#2b2b2e", x - 34, 318, 9);
      P("#2b2b2e", [[x - 8, 308], [x - 3, 295], [x + 2, 307]]); P("#2b2b2e", [[x + 2, 307], [x + 9, 295], [x + 12, 310]]);
      for (let i = 0; i < 4; i++) R("#2b2b2e", x - 36 + i * 11, 322, 4, 12 + Math.sin(frame + i * 2) * 2);
      snow();
    } else {
      R("#56605c", 0, 0, 640, 250); R("#6e5644", 0, 250, 640, 110);
      R("#1d2b45", 60, 40, 150, 120); R("#ddd8cc", 132, 40, 6, 120); R("#ddd8cc", 60, 96, 150, 6);
      R("#35655d", 190, 180, 280, 90); R("#3f776d", 170, 225, 320, 62); R("#2c544d", 160, 205, 36, 90); R("#2c544d", 464, 205, 36, 90);
      R("#d99a3d", 214, 196, 52, 40); R("#c8cfc6", 390, 196, 52, 40);
      R("#2a2a2a", 560, 150, 5, 150); P("#e8d7b0", [[534, 160], [591, 160], [578, 116], [547, 116]]);
      R("#3a2c22", 250, 310, 170, 12); R("#3a2c22", 262, 322, 8, 26); R("#3a2c22", 400, 322, 8, 26);
      glow(562, 150, 250, lum("floor")); glow(320, 0, 300, lum("ceil")); glow(40, 260, 130, lum("shelf"));
      const room = Math.max(lum("floor"), lum("ceil"), lum("shelf"));
      R(`rgba(5,8,14,${0.45 * (1 - room)})`, 0, 0, 640, 360);
    }
    if (night[id]) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "saturation"; R("#000", 0, 0, canvas.width, canvas.height);
      g.globalCompositeOperation = "screen"; R("#1c4a2a", 0, 0, canvas.width, canvas.height);
      g.globalCompositeOperation = "source-over";
      g.setTransform(canvas.width / 640, 0, 0, canvas.height / 360, 0, 0);
    }
    g.font = "600 15px ui-monospace, Consolas, monospace"; g.textAlign = "right";
    const stamp = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });
    R("rgba(0,0,0,.55)", 628 - g.measureText(stamp).width - 8, 12, g.measureText(stamp).width + 16, 24);
    g.fillStyle = "#fff"; g.fillText(stamp, 628, 29);
  }
  const paintAll = () => $$("canvas[data-scene]").forEach((c) => { if (c.offsetParent || c.closest("dialog[open]")) draw(c); });

  /* ---------- theme, routing, clock ---------- */
  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    const theme = state.theme || (darkQuery.matches ? "dark" : "light");
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const b = $("#themeBtn");
    b.innerHTML = icon(theme === "dark" ? "light_mode" : "dark_mode");
    b.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  }
  $("#themeBtn").addEventListener("click", () => {
    state.theme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(); save();
  });
  darkQuery.addEventListener("change", applyTheme);

  let page = "home";
  function subtitle() {
    const h = new Date().getHours();
    const lit = state.lights.filter((l) => l.on).length;
    const live = Object.values(state.cams).filter(Boolean).length;
    $("#subtitle").textContent = {
      home: `${h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"} · ${new Date().toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}`,
      lights: `${plural(lit, "light")} on`,
      climate: climateStatus().text,
      cameras: `${live} of ${CAMS.length} live`,
      locks: `${state.locks.length} doors`,
    }[page];
  }
  function route(focus) {
    const hash = location.hash.slice(1);
    if (hash === "main") return;
    page = PAGES.some((p) => p[0] === hash) ? hash : "home";
    $$("dialog[open]").forEach((d) => d.close());
    $$(".view").forEach((v) => (v.hidden = v.dataset.view !== page));
    $$("[data-nav]").forEach((a) => (a.dataset.nav === page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    const name = PAGES.find((p) => p[0] === page)[1];
    $("#title").textContent = name;
    document.title = `${name} · Hearth`;
    window.scrollTo(0, 0);
    if (focus) $("#title").focus({ preventScroll: true });
    sync();
  }
  addEventListener("hashchange", () => route(true));

  setInterval(() => {
    let changed = false;
    for (const id of Object.keys(autoLock)) {
      if (--autoLock[id] <= 0) { delete autoLock[id]; setLocked(id, true, " automatically"); }
      else $(`[data-lock="${id}"] progress`).value = autoLock[id];
      changed = true;
    }
    if (!changed && new Date().getSeconds() === 0) sync();
  }, 1000);
  setInterval(() => { // room temperature drifts toward the target
    const c = state.climate, st = climateStatus();
    if (!st.active) return;
    c.current += Math.sign(c.targets[c.mode] - c.current) * 0.25;
    sync();
  }, 3000);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  setInterval(() => {
    if (document.hidden) return;
    if (!still.matches) frame++;
    paintAll();
  }, 100);

  applyTheme();
  route(false);
})();
