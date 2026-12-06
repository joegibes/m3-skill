const $ = (selector, root = document) => root.querySelector(selector);
const library = $('#library');
const mobileDemo = $('#mobile-demo');
const modelPicker = $('#model');
const panes = $('#panes');
const modelState = new Map();
const manifest = window.__M3E_SHOWCASE_MANIFEST__;
let demo;
let model;
let rightModelId = '';
let rightArm;
let viewport;
let mode = matchMedia('(min-width: 780px)').matches ? 'compare' : 'single';
let singleArm;
let pair = [];
let paneViews = [];

function symbol(name) {
  const icon = document.createElement('span');
  icon.className = 'm3e-symbol';
  icon.dataset.icon = name;
  icon.ariaHidden = 'true';
  return icon;
}

function group(root, choices, select) {
  root.replaceChildren(...choices.map(({ id, label, icon, disabled, title }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'm3e-choice';
    button.dataset.value = id;
    button.disabled = !!disabled;
    if (title) button.title = title;
    if (icon) button.append(symbol(icon));
    button.append(label);
    button.onclick = () => select(id);
    return button;
  }));
}

function selectGroup(root, value) {
  for (const button of root.children) button.setAttribute('aria-pressed', button.dataset.value === value);
}

function buildNavigation() {
  let category;
  let options;
  for (const entry of manifest.demos) {
    if (category !== entry.group) {
      const heading = document.createElement('h3');
      heading.textContent = entry.group;
      library.append(heading);
      options = document.createElement('optgroup');
      options.label = category = entry.group;
      mobileDemo.append(options);
    }
    const link = document.createElement('a');
    link.href = '#' + entry.id;
    const tile = document.createElement('span');
    tile.className = 'nav-icon';
    tile.append(symbol(entry.icon));
    link.append(tile, entry.title);
    library.append(link);
    options.append(new Option(entry.title, entry.id));
  }
  mobileDemo.onchange = () => location.hash = mobileDemo.value;
  window.addEventListener('hashchange', route);
}

function route() {
  const current = manifest.demos.find(item => item.id === location.hash.slice(1)) ?? manifest.demos[0];
  if (current === demo) return;
  resetPanes();
  demo = current;
  viewport = demo.viewport;
  $('#title').textContent = demo.title;
  for (const link of library.querySelectorAll('a')) {
    if (link.hash === '#' + demo.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  mobileDemo.value = demo.id;
  $('#model-control').hidden = !demo.models;
  if (demo.models) {
    if (!demo.models.some(item => item.id === rightModelId)) rightModelId = '';
    modelPicker.replaceChildren(...demo.models.map(item => new Option(item.name, item.id)));
    $('#comparison-model').replaceChildren(new Option('Same model', ''), ...demo.models.map(item => new Option(item.name, item.id)));
    $('#comparison-model').value = rightModelId;
    chooseModel(demo.models.find(item => item.id === model?.id) ?? demo.models[0]);
  } else render();
}

function chooseModel(next) {
  resetPanes();
  model = next;
  modelPicker.value = model.id;
  const available = model.arms.filter(arm => arm.available);
  const saved = modelState.get(demo.id + ':' + model.id);
  singleArm = saved?.singleArm ?? available.at(-1)?.id ?? model.arms.at(-1)?.id;
  pair = saved ? [...saved.pair] : [model.arms[0]?.id, model.arms.at(-1)?.id];
  group($('#arms'), model.arms.map(arm => ({
    ...arm, disabled: false, title: arm.available ? arm.label : arm.label + ' (not recorded)'
  })), id => { singleArm = id; render(); });
  render();
}

function resetPanes() {
  for (const view of paneViews) view.observer.disconnect();
  panes.replaceChildren();
  paneViews = [];
}

function makePane(index) {
  const section = $('#pane').content.firstElementChild.cloneNode(true);
  const canvas = $('.canvas', section);
  const device = $('.device', section);
  const select = $('select', section);
  const view = { section, device, select, frames: new Map() };
  const templateFrame = $('iframe', device);
  templateFrame.remove();
  view.templateFrame = templateFrame;

  if (demo.models) {
    select.ariaLabel = index ? 'Right skill version' : 'Left skill version';
    select.onchange = () => {
      const crossModel = rightModelId && rightModelId !== model.id;
      if (crossModel && index === 1) rightArm = select.value;
      else {
        const other = 1 - index;
        if (!crossModel && pair[other] === select.value) pair[other] = pair[index];
        pair[index] = select.value;
      }
      render();
    };
  }
  $('.reload', section).onclick = () => {
    const frame = view.frames.get(view.path);
    if (frame) frame.src = view.path;
  };
  view.observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    const compactPhone = matchMedia('(max-width: 660px)').matches && !panes.classList.contains('paired');
    const scale = compactPhone ? Math.min(width / 406, 1) : Math.min(width / 406, height / 860, 1);
    device.style.setProperty('--scale', scale);
    device.style.setProperty('--phone-height', (compactPhone ? Math.min(860, height / scale) : 860) + 'px');
    $('.dimension', section).textContent = device.clientWidth + ' × ' + device.clientHeight;
  });
  view.observer.observe(canvas);
  panes.append(section);
  return view;
}

function showFrame(view, path, label) {
  if (view.placeholder) view.placeholder.hidden = true;
  $('.actions', view.section).hidden = false;
  if (!view.frames.has(path)) {
    const frame = view.templateFrame.cloneNode();
    frame.title = label;
    frame.addEventListener('load', () => alignAppearance(frame));
    frame.src = path;
    view.device.append(frame);
    view.frames.set(path, frame);
  }
  for (const [url, frame] of view.frames) frame.hidden = url !== path;
  view.path = path;
  $('.external', view.section).setAttribute('href', path);
}

function showPlaceholder(view, entry, paneModel) {
  for (const frame of view.frames.values()) frame.hidden = true;
  view.path = null;
  $('.actions', view.section).hidden = true;
  if (!view.placeholder) {
    const el = document.createElement('div');
    el.className = 'skeleton-stage';
    el.innerHTML =
      '<div class="sk-wireframe" aria-hidden="true">' +
        '<div class="sk-bar"><span class="sk-pill"></span><span class="sk-circle"></span></div>' +
        '<div class="sk-hero"></div>' +
        '<div class="sk-chips"><span></span><span></span><span></span></div>' +
        '<div class="sk-grid"><div class="sk-card"></div><div class="sk-card"></div><div class="sk-card"></div><div class="sk-card"></div></div>' +
        '<div class="sk-list"><span></span><span></span></div>' +
      '</div>' +
      '<div class="sk-overlay">' +
        '<span class="sk-badge"><span class="m3e-symbol" data-icon="layers_clear" aria-hidden="true"></span></span>' +
        '<p class="sk-title"></p>' +
        '<p class="sk-sub"></p>' +
      '</div>';
    view.device.append(el);
    view.placeholder = el;
  }
  $('.sk-title', view.placeholder).textContent = 'No "' + entry.label + '" build';
  $('.sk-sub', view.placeholder).textContent =
    (paneModel ? paneModel.name + ' — ' : '') + 'Baseline build wasn’t captured for this example.';
  view.placeholder.hidden = false;
}

function alignAppearance(frame) {
  const doc = frame.contentDocument;
  if (!doc?.body) return;
  const toggle = doc.querySelector('#appearance, #themeToggle, #theme-toggle, #theme-toggle-btn, #theme-button, #theme');
  if (!toggle) return;
  const desired = document.documentElement.dataset.theme ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const label = toggle.getAttribute('aria-label') ?? '';
  const current = doc.documentElement.dataset.theme ??
    (/switch to light/i.test(label) ? 'dark' : /switch to dark/i.test(label) ? 'light' : undefined);
  if (current && current !== desired) toggle.click();
}

new MutationObserver(() => requestAnimationFrame(() => {
  for (const frame of panes.querySelectorAll('iframe')) alignAppearance(frame);
})).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

function render() {
  const isModel = Boolean(demo.models);
  const rightModel = demo.models?.find(item => item.id === rightModelId) ?? model;
  const crossModel = isModel && rightModel !== model;
  const canCompare = isModel && (crossModel || model.arms.length > 1);
  const comparing = canCompare && mode === 'compare';
  $('#modes').hidden = !canCompare;
  $('#comparison-model-control').hidden = !comparing || (demo.models?.length ?? 0) < 2;
  $('#arms').hidden = !isModel || comparing || model.arms.length < 2;
  selectGroup($('#modes'), comparing ? 'compare' : 'single');
  selectGroup($('#viewport'), viewport);
  selectGroup($('#arms'), singleArm);
  if (isModel) modelState.set(demo.id + ':' + model.id, { singleArm, pair: [...pair] });

  panes.classList.toggle('paired', comparing);
  panes.dataset.viewport = viewport;
  const selections = isModel ? [model.arms.find(arm => arm.id === (comparing ? pair[0] : singleArm))] : [demo];
  if (comparing) {
    const selectedRight = rightModel.arms.find(arm => arm.id === (crossModel ? rightArm : pair[1]));
    selections.push(selectedRight ?? rightModel.arms.at(-1));
  }
  $('#status').hidden = selections.every(Boolean);
  if (!$('#status').hidden) $('#status').textContent = 'This build is pending.';
  selections.forEach((entry, index) => {
    if (!entry) return;
    const view = paneViews[index] ??= makePane(index);
    view.section.hidden = false;
    $('.arm-picker', view.section).hidden = !comparing;
    const paneModel = index === 1 ? rightModel : model;
    if (comparing) {
      const modelKey = demo.id + ':' + paneModel.id;
      if (view.select.dataset.model !== modelKey) {
        view.select.replaceChildren(...paneModel.arms.map(arm => new Option(arm.label, arm.id)));
        view.select.dataset.model = modelKey;
      }
      view.select.value = entry.id;
    }
    const dim = $('.dimension', view.section);
    dim.textContent = view.device.clientWidth + ' × ' + view.device.clientHeight;
    if (entry.available !== false && entry.previewPath) {
      showFrame(view, entry.previewPath, isModel ? demo.title + ' · ' + paneModel.name + ' · ' + entry.label : demo.title);
    } else {
      showPlaceholder(view, entry, paneModel);
    }
  });
  if (paneViews[1]) paneViews[1].section.hidden = !comparing;
}

group($('#modes'), [
  { id: 'single', label: 'Single', icon: 'crop_portrait', title: 'Single preview' },
  { id: 'compare', label: 'Side by side', icon: 'view_column', title: 'Side-by-side live compare' }
], id => {
  mode = id;
  render();
});
group($('#viewport'), [
  { id: 'phone', label: 'Phone', icon: 'smartphone', title: 'Phone (390px wide)' },
  { id: 'desktop', label: 'Desktop', icon: 'desktop_windows', title: 'Desktop (fluid width)' }
], id => { viewport = id; render(); });
modelPicker.onchange = () => chooseModel(demo.models.find(item => item.id === modelPicker.value));
$('#comparison-model').onchange = event => {
  rightModelId = event.target.value;
  rightArm = pair[1];
  if ((!rightModelId || rightModelId === model.id) && pair[0] === pair[1]) {
    pair[1] = model.arms.find(arm => arm.available && arm.id !== pair[0])?.id;
  }
  render();
};
buildNavigation();
route();
