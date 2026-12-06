const model = {
  thermostat: { temp: 72, target: 72, humidity: 42, mode: "Heat" },
  living: { on: true, brightness: 78, warmth: 55 },
  kitchen: { on: false, brightness: 100, warmth: 70 },
  bedroom: { on: true, brightness: 30, warmth: 20 },
  fan: { on: false, speed: 50 },
};

const sceneCopy = {
  movie: "Dim living lights, turn off kitchen, set thermostat to 70°.",
  sleep: "Bedroom 15%, all other lights off, fan off, heat to 66°.",
  away: "All lights off, fan off, thermostat to 62° in heat mode.",
};

let pendingScene = null;

function syncSlider(input) {
  if (!input) return;
  const min = input.min === "" ? 0 : Number(input.min);
  const max = input.max === "" ? 100 : Number(input.max);
  const fraction = max > min ? (input.valueAsNumber - min) / (max - min) : 0;
  input.closest(".m3e-slider")?.style.setProperty("--m3e-position", fraction * 100 + "%");
}

function lightStatus(light) {
  return light.on ? `On · ${light.brightness}%` : "Off";
}

const lightBindings = [];

function bindLight(key, prefix) {
  const tile = document.querySelector(`#tile-${key}`);
  const sheet = document.querySelector(`#sheet-${key}`);
  const onInput = document.querySelector(`#${prefix}-on`);
  const brightness = document.querySelector(`#${prefix}-brightness`);
  const warmth = document.querySelector(`#${prefix}-warmth`);
  const brightnessOut = document.querySelector(`#${prefix}-brightness-out`);
  const warmthOut = document.querySelector(`#${prefix}-warmth-out`);
  const status = document.querySelector(`[data-status="${key}"]`);

  function render() {
    const data = model[key];
    onInput.checked = data.on;
    brightness.value = data.brightness;
    warmth.value = data.warmth;
    brightness.disabled = !data.on;
    warmth.disabled = !data.on;
    syncSlider(brightness);
    syncSlider(warmth);
    brightnessOut.value = data.brightness + "%";
    warmthOut.value = data.warmth + "%";
    tile.dataset.active = String(data.on);
    status.textContent = lightStatus(data);
  }

  tile.addEventListener("click", () => {
    render();
    sheet.showModal();
  });
  sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());
  onInput.addEventListener("change", () => {
    model[key].on = onInput.checked;
    render();
    renderClimate();
  });
  brightness.addEventListener("input", () => {
    model[key].brightness = brightness.valueAsNumber;
    render();
  });
  warmth.addEventListener("input", () => {
    model[key].warmth = warmth.valueAsNumber;
    render();
  });
  render();
  lightBindings.push(render);
}

function renderClimate() {
  const t = model.thermostat;
  document.querySelector("#climate-temp").textContent = t.temp + "°";
  document.querySelector("#climate-target").textContent = t.target + "°";
  document.querySelector("#climate-humidity").innerHTML = t.humidity + "<small>%</small>";
  document.querySelector("#climate-mode").textContent = t.mode;

  const modeInputs = document.querySelectorAll('input[name="hvac-mode"]');
  for (const input of modeInputs) input.checked = input.value === t.mode;

  const target = document.querySelector("#thermostat-target");
  target.value = t.target;
  syncSlider(target);
  document.querySelector("#thermostat-target-out").value = t.target + "°";
}

let renderFan;

function bindThermostat() {
  const tile = document.querySelector("#tile-thermostat");
  const sheet = document.querySelector("#sheet-thermostat");
  const target = document.querySelector("#thermostat-target");
  const group = document.querySelector("#sheet-thermostat .m3e-connected-group");

  tile.addEventListener("click", () => {
    renderClimate();
    sheet.showModal();
  });
  sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());
  group.addEventListener("change", () => {
    model.thermostat.mode = group.querySelector(":checked").value;
    renderClimate();
  });
  target.addEventListener("input", () => {
    model.thermostat.target = target.valueAsNumber;
    model.thermostat.temp = target.valueAsNumber;
    renderClimate();
  });
  renderClimate();
}

function bindFan() {
  const tile = document.querySelector("#tile-fan");
  const sheet = document.querySelector("#sheet-fan");
  const onInput = document.querySelector("#fan-on");
  const speed = document.querySelector("#fan-speed");
  const speedOut = document.querySelector("#fan-speed-out");
  const status = document.querySelector('[data-status="fan"]');

  function render() {
    const data = model.fan;
    onInput.checked = data.on;
    speed.value = data.speed;
    speed.disabled = !data.on;
    syncSlider(speed);
    speedOut.value = data.speed + "%";
    tile.dataset.active = String(data.on);
    status.textContent = data.on ? `On · ${data.speed}%` : "Off";
  }

  renderFan = render;

  tile.addEventListener("click", () => {
    render();
    sheet.showModal();
  });
  sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());
  onInput.addEventListener("change", () => {
    model.fan.on = onInput.checked;
    render();
  });
  speed.addEventListener("input", () => {
    model.fan.speed = speed.valueAsNumber;
    render();
  });
  render();
}

function applyScene(id) {
  if (id === "movie") {
    Object.assign(model.living, { on: true, brightness: 35, warmth: 40 });
    Object.assign(model.kitchen, { on: false, brightness: 100, warmth: 70 });
    Object.assign(model.thermostat, { target: 70, temp: 70, mode: "Cool" });
  } else if (id === "sleep") {
    Object.assign(model.bedroom, { on: true, brightness: 15, warmth: 15 });
    Object.assign(model.living, { on: false, brightness: 78, warmth: 55 });
    Object.assign(model.kitchen, { on: false, brightness: 100, warmth: 70 });
    Object.assign(model.fan, { on: false, speed: 50 });
    Object.assign(model.thermostat, { target: 66, temp: 66, mode: "Heat" });
  } else if (id === "away") {
    Object.assign(model.living, { on: false, brightness: 78, warmth: 55 });
    Object.assign(model.kitchen, { on: false, brightness: 100, warmth: 70 });
    Object.assign(model.bedroom, { on: false, brightness: 30, warmth: 20 });
    Object.assign(model.fan, { on: false, speed: 50 });
    Object.assign(model.thermostat, { target: 62, temp: 62, mode: "Heat" });
  }
  lightBindings.forEach((fn) => fn());
  renderFan();
  renderClimate();
}

function bindScenes() {
  const sheet = document.querySelector("#sheet-scene");
  const title = document.querySelector("#sheet-scene-title");
  const copy = document.querySelector("#sheet-scene-copy");
  const run = document.querySelector("#scene-run");

  document.querySelectorAll("[data-scene]").forEach((button) => {
    button.addEventListener("click", () => {
      pendingScene = button.dataset.scene;
      title.textContent = button.textContent;
      copy.textContent = sceneCopy[pendingScene];
      sheet.showModal();
    });
  });
  sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());
  run.addEventListener("click", () => {
    if (pendingScene) applyScene(pendingScene);
    sheet.close();
  });
}

bindThermostat();
bindLight("living", "living");
bindLight("kitchen", "kitchen");
bindLight("bedroom", "bedroom");
bindFan();
bindScenes();