const stops = [
  { id: "all", name: "All stops", distance: null },
  { id: "central", name: "Central Station", distance: "120 m" },
  { id: "market", name: "Market & 4th", distance: "240 m" },
  { id: "civic", name: "Civic Center", distance: "410 m" },
];

const departures = [
  {
    id: "red-union",
    mode: "train",
    line: "Red Line",
    destination: "Union Square",
    stopId: "central",
    stopName: "Central Station",
    platform: "Platform 2",
    scheduled: "12:24",
    minutes: 3,
    delay: 0,
    alert: false,
    lead: 5,
    route: [
      { stop: "Central Station", time: "12:24", current: true },
      { stop: "Park St", time: "12:28" },
      { stop: "Midtown", time: "12:33" },
      { stop: "Union Square", time: "12:39" },
    ],
  },
  {
    id: "bus-14-ferry",
    mode: "bus",
    line: "Bus 14",
    destination: "Ferry Terminal",
    stopId: "market",
    stopName: "Market & 4th",
    platform: "Bay B",
    scheduled: "12:26",
    minutes: 5,
    delay: 0,
    alert: true,
    lead: 4,
    route: [
      { stop: "Market & 4th", time: "12:26", current: true },
      { stop: "Howard St", time: "12:30" },
      { stop: "Embarcadero", time: "12:35" },
      { stop: "Ferry Terminal", time: "12:41" },
    ],
  },
  {
    id: "blue-airport",
    mode: "train",
    line: "Blue Line",
    destination: "Airport Terminal",
    stopId: "central",
    stopName: "Central Station",
    platform: "Platform 4",
    scheduled: "12:27",
    minutes: 8,
    delay: 2,
    alert: false,
    lead: 5,
    route: [
      { stop: "Central Station", time: "12:29", current: true },
      { stop: "South Yard", time: "12:36" },
      { stop: "Harbor Gate", time: "12:44" },
      { stop: "Airport Terminal", time: "12:53" },
    ],
  },
  {
    id: "bus-38-beach",
    mode: "bus",
    line: "Bus 38R",
    destination: "Ocean Beach",
    stopId: "civic",
    stopName: "Civic Center",
    platform: "Bay A",
    scheduled: "12:32",
    minutes: 11,
    delay: 0,
    alert: false,
    lead: 5,
    route: [
      { stop: "Civic Center", time: "12:32", current: true },
      { stop: "Van Ness", time: "12:36" },
      { stop: "Fillmore", time: "12:42" },
      { stop: "Ocean Beach", time: "12:58" },
    ],
  },
  {
    id: "green-oak",
    mode: "train",
    line: "Green Line",
    destination: "Oakridge",
    stopId: "civic",
    stopName: "Civic Center",
    platform: "Platform 1",
    scheduled: "12:35",
    minutes: 14,
    delay: 0,
    alert: false,
    lead: 5,
    route: [
      { stop: "Civic Center", time: "12:35", current: true },
      { stop: "Arts District", time: "12:40" },
      { stop: "Lakeview", time: "12:47" },
      { stop: "Oakridge", time: "12:55" },
    ],
  },
  {
    id: "bus-7-harbor",
    mode: "bus",
    line: "Bus 7",
    destination: "Harbor Point",
    stopId: "market",
    stopName: "Market & 4th",
    platform: "Bay C",
    scheduled: "12:36",
    minutes: 18,
    delay: 3,
    alert: false,
    lead: 5,
    route: [
      { stop: "Market & 4th", time: "12:39", current: true },
      { stop: "2nd & Main", time: "12:44" },
      { stop: "Pier 12", time: "12:50" },
      { stop: "Harbor Point", time: "12:56" },
    ],
  },
];

let selectedMode = "all";
let selectedStop = "all";
let alertsOnly = false;
let editing = departures[0];

const sheet = document.querySelector("#departure-sheet");
const alertToggle = document.querySelector("#alert-toggle");
const alertLead = document.querySelector("#alert-lead");
const alertLeadValue = document.querySelector("#alert-lead-value");
const listEl = document.querySelector("#departures");
const emptyState = document.querySelector("#empty-state");
const openNextBtn = document.querySelector("#open-next");
const alertsOnlyBtn = document.querySelector("#alerts-only");
const refreshBtn = document.querySelector("#refresh-btn");

const stopChipEls = stops.map(stop => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "m3e-chip";
  chip.dataset.stopId = stop.id;
  chip.setAttribute("aria-pressed", String(stop.id === selectedStop));
  chip.textContent = stop.distance ? `${stop.name} · ${stop.distance}` : stop.name;
  chip.addEventListener("click", () => {
    selectedStop = stop.id;
    render();
  });
  document.querySelector("#stop-chips").append(chip);
  return chip;
});

function statusText(dep) {
  if (dep.minutes === 0) return "Boarding";
  if (dep.delay > 0) return `${dep.delay} min late`;
  return "On time";
}

function getVisible() {
  return departures
    .filter(dep => selectedMode === "all" || dep.mode === selectedMode)
    .filter(dep => selectedStop === "all" || dep.stopId === selectedStop)
    .filter(dep => !alertsOnly || dep.alert)
    .sort((a, b) => a.minutes - b.minutes);
}

function render() {
  stopChipEls.forEach(chip => {
    chip.setAttribute("aria-pressed", String(chip.dataset.stopId === selectedStop));
  });
  alertsOnlyBtn.setAttribute("aria-pressed", String(alertsOnly));

  const visible = getVisible();
  const next = visible[0] ?? null;

  document.querySelector("#next-label").textContent =
    selectedMode === "train" ? "Next train" : selectedMode === "bus" ? "Next bus" : "Next departure";

  const meter = document.querySelector("#next-meter");
  if (next) {
    document.querySelector("#next-mins").textContent = next.minutes === 0 ? "Due" : String(next.minutes);
    document.querySelector("#next-unit").hidden = next.minutes === 0;
    document.querySelector("#next-line").textContent = `${next.line} → ${next.destination}`;
    document.querySelector("#next-meta").textContent = `${next.stopName} · ${next.platform} · ${statusText(next)}`;
    meter.hidden = false;
    meter.value = Math.max(1, 20 - Math.min(next.minutes, 20));
    openNextBtn.disabled = false;
  } else {
    document.querySelector("#next-mins").textContent = "None";
    document.querySelector("#next-unit").hidden = true;
    document.querySelector("#next-line").textContent = "No matching departures";
    document.querySelector("#next-meta").textContent = "Adjust mode, stop or alerts filter.";
    meter.hidden = true;
    openNextBtn.disabled = true;
  }

  document.querySelector("#departures-count").textContent = String(visible.length);
  emptyState.hidden = visible.length > 0;

  const tpl = document.querySelector("#departure-row");
  listEl.replaceChildren(...visible.map(dep => {
    const row = tpl.content.firstElementChild.cloneNode(true);
    row.dataset.mode = dep.mode;
    row.dataset.active = String(dep.alert);
    const glyph = document.createElement("span");
    glyph.className = "m3e-symbol";
    glyph.dataset.icon = dep.mode === "train" ? "train" : "directions_bus";
    row.querySelector(".mode-badge").replaceChildren(glyph);
    row.querySelector(".m3e-card-title").textContent = `${dep.line} → ${dep.destination}`;
    row.querySelector(".departure-sub").textContent = `${dep.stopName} · ${dep.platform} · ${dep.scheduled}`;
    row.querySelector(".eta-mins").textContent = dep.minutes === 0 ? "Due" : `${dep.minutes} min`;
    const statusEl = row.querySelector(".eta-status");
    statusEl.textContent = dep.alert ? `${statusText(dep)} · Alert` : statusText(dep);
    statusEl.dataset.state = dep.delay > 0 ? "delayed" : dep.minutes === 0 ? "boarding" : "ontime";
    row.addEventListener("click", () => {
      editing = dep;
      renderSheet();
      sheet.showModal();
    });
    return row;
  }));

  renderSheet();
}

function renderSheet() {
  document.querySelector("#sheet-title").textContent = `${editing.line} → ${editing.destination}`;
  document.querySelector("#sheet-meta").textContent = `${editing.stopName} · ${editing.platform}`;

  const statsEl = document.querySelector("#sheet-stats");
  const stats = [
    ["Scheduled", editing.scheduled],
    ["Live ETA", editing.minutes === 0 ? "Due" : `${editing.minutes} min`],
    ["Status", statusText(editing)],
  ];
  statsEl.replaceChildren(...stats.map(([label, val]) => {
    const box = document.createElement("div");
    box.className = "sheet-stat";
    const l = document.createElement("span");
    l.className = "sheet-stat-label";
    l.textContent = label;
    const v = document.createElement("span");
    v.className = "sheet-stat-val";
    v.textContent = val;
    box.append(l, v);
    return box;
  }));

  alertToggle.checked = editing.alert;
  alertLead.disabled = !editing.alert;
  alertLead.value = editing.lead;
  const sliderHost = alertLead.closest(".m3e-slider");
  if (sliderHost) {
    const pct = (editing.lead - Number(alertLead.min)) / (Number(alertLead.max) - Number(alertLead.min)) * 100;
    sliderHost.style.setProperty("--m3e-position", pct + "%");
  }
  alertLeadValue.value = editing.alert ? `${editing.lead} min` : "Off";

  document.querySelector("#sheet-stops").replaceChildren(...editing.route.map(stop => {
    const li = document.createElement("li");
    li.className = "route-stop";
    if (stop.current) li.dataset.current = "true";
    const name = document.createElement("span");
    name.textContent = stop.stop;
    const time = document.createElement("span");
    time.className = "route-stop-time";
    time.textContent = stop.time;
    li.append(name, time);
    return li;
  }));
}

document.querySelector("#mode-filter").addEventListener("change", event => {
  if (event.target.name === "mode") {
    selectedMode = event.target.value;
    render();
  }
});

alertsOnlyBtn.addEventListener("click", () => {
  alertsOnly = !alertsOnly;
  render();
});

openNextBtn.addEventListener("click", () => {
  const next = getVisible()[0];
  if (!next) return;
  editing = next;
  renderSheet();
  sheet.showModal();
});

refreshBtn.addEventListener("click", () => {
  for (const dep of departures) {
    dep.minutes = dep.minutes <= 1 ? 16 : dep.minutes - 1;
  }
  render();
});

alertToggle.addEventListener("change", () => {
  editing.alert = alertToggle.checked;
  render();
});

alertLead.addEventListener("input", () => {
  editing.lead = alertLead.valueAsNumber;
  renderSheet();
});

sheet.querySelector(".m3e-sheet-grip").addEventListener("click", () => sheet.close());

render();
