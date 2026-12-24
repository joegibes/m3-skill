// Google's setup functions supply ripples, toggles and slider math. This file finds the
// matching elements, including ones added later, and adds the pieces Google leaves to the app.
import { setupAppBar } from '@material/web/labs/gb/components/appbar/app-bar.js';
import { setupButton } from '@material/web/labs/gb/components/button/button.js';
import { setupCheckbox } from '@material/web/labs/gb/components/checkbox/checkbox.js';
import { setupChip } from '@material/web/labs/gb/components/chip/chip.js';
import { setupFab } from '@material/web/labs/gb/components/fab/fab.js';
import { setupIconButton } from '@material/web/labs/gb/components/iconbutton/icon-button.js';
import { setupListItem } from '@material/web/labs/gb/components/list/list.js';
import { setupMenuItem } from '@material/web/labs/gb/components/menu/menu.js';
import { setupNavBarItem } from '@material/web/labs/gb/components/navbar/nav-bar.js';
import { setupNavRailItem } from '@material/web/labs/gb/components/navrail/nav-rail.js';
import { setupRadio } from '@material/web/labs/gb/components/radio/radio.js';
import { setupRipple } from '@material/web/labs/gb/components/ripple/ripple.js';
import { setupSlider } from '@material/web/labs/gb/components/slider/slider.js';
import { setupSwitch } from '@material/web/labs/gb/components/switch/switch.js';
import { setupTabs } from '@material/web/labs/gb/components/tabs/tabs.js';

const OUTER = ['ripple', 'focus-ring-outer'];
const INNER = ['ripple', 'focus-ring-inner'];
const kinds = [
  ['.btn', setupButton, OUTER],
  ['.icon-btn', setupIconButton, OUTER],
  ['.chip', setupChip, OUTER],
  ['.fab', setupFab, OUTER],
  ['.checkbox', setupCheckbox, OUTER],
  ['.radio', setupRadio, OUTER],
  ['.switch', setupSwitch, OUTER],
  ['.m3e-tile', setupButton, OUTER],
  ['.list-item:not(.list-item-static)', setupListItem, INNER],
  ['.menu-item', setupMenuItem, INNER],
  ['.nav-bar-item', setupNavBarItem, INNER],
  ['.nav-rail-item', setupNavRailItem, INNER],
  ['.card-btn', setupRipple, ['ripple', 'focus-ring-target']],
  ['.tab', setupRipple, INNER],
  ['.tabs', enhanceTabs, []],
  ['.menu[popover]', enhanceMenu, []],
  ['.app-bar', (el) => setupAppBar(el, { scrollTarget: scrollerOf(el) }), []],
  ['.slider', enhanceSlider, []],
];
const ready = new WeakSet();

function init(root = document) {
  for (const input of root.querySelectorAll('input[type="range"]:not([data-native])')) wrapRange(input);
  for (const [selector, setup, classes] of kinds) {
    for (const el of root.querySelectorAll(selector)) {
      if (ready.has(el)) continue;
      ready.add(el);
      el.classList.add(...classes);
      setup(el);
    }
  }
}

function scrollerOf(el) {
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
  }
  return window;
}

/* <input type="range" data-size="md"> becomes Google's slider markup around the same input. */
function wrapRange(input) {
  if (input.closest('.slider') || input.hasAttribute('orient')) return;
  const slider = document.createElement('div');
  slider.className = 'slider';
  if (input.dataset.size) slider.setAttribute('size', input.dataset.size);
  if ('centered' in input.dataset) slider.classList.add('slider-centered');
  input.before(slider);
  input.classList.add('slider-end', 'focus-ring-target');
  slider.append(input);
  slider.insertAdjacentHTML('beforeend', `<div class="slider-track" aria-hidden="true">
    <div class="slider-inactive-lead slider-track-box"></div><div class="slider-active slider-track-box"></div>
    <div class="slider-inactive-trail slider-track-box"></div><div class="slider-boundary-stop slider-end"></div></div>
    <div class="slider-handles" aria-hidden="true"><div class="slider-handle slider-end"><div class="slider-handle-nub"></div></div></div>`);
  if ('labeled' in input.dataset) {
    slider.querySelector('.slider-handle').insertAdjacentHTML('beforeend', '<div class="slider-label"><span class="slider-label-content"></span></div>');
  }
}

/* setupSlider repaints on input events. Assigning input.value from app code fires none, so
   repaint then as well. */
function enhanceSlider(slider) {
  let controller;
  const paint = () => {
    controller?.abort();
    controller = new AbortController();
    setupSlider(slider, { signal: controller.signal });
    label();
  };
  const label = () => {
    const input = slider.querySelector('input.slider-end');
    const content = slider.querySelector('.slider-label-content');
    if (content) content.textContent = input.getAttribute('aria-valuetext') ?? input.value;
  };
  slider.addEventListener('input', () => queueMicrotask(label));
  paint();
  for (const input of slider.querySelectorAll('input')) {
    for (const name of ['value', 'valueAsNumber']) {
      const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, name);
      Object.defineProperty(input, name, {
        configurable: true, enumerable: true, get() { return native.get.call(this); },
        set(next) {
          const before = this.value;
          native.set.call(this, next);
          if (native.get.call(this) !== before) queueMicrotask(paint);
        },
      });
    }
    new MutationObserver(paint).observe(input, { attributes: true, attributeFilter: ['min', 'max', 'step'] });
    input.form?.addEventListener('reset', () => requestAnimationFrame(paint));
  }
}

/* Selection, arrow keys and panels for <div class="tabs" role="tablist">. */
function enhanceTabs(list) {
  setupTabs(list);
  const tabs = () => [...list.querySelectorAll('[role="tab"]')];
  const select = (tab, focus) => {
    const changed = tab.ariaSelected !== 'true';
    for (const other of tabs()) {
      const on = other === tab;
      other.ariaSelected = String(on);
      other.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(other.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    }
    if (focus) tab.focus();
    if (changed) list.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { tab } }));
  };
  list.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) select(tab);
  });
  list.addEventListener('keydown', (event) => {
    const all = tabs();
    const index = all.indexOf(document.activeElement);
    const step = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
    const next = { ArrowRight: index + step, ArrowLeft: index - step, Home: 0, End: all.length - 1 }[event.key];
    if (index < 0 || next === undefined) return;
    event.preventDefault();
    select(all[(next + all.length) % all.length], true);
  });
  const current = tabs().find((tab) => tab.ariaSelected === 'true') ?? tabs()[0];
  if (current) select(current);
}

/* Arrow keys, and closing after a choice, for <div class="menu" popover role="menu">. */
function enhanceMenu(menu) {
  const items = () => [...menu.querySelectorAll('.menu-item:not(:disabled, [aria-disabled="true"])')];
  menu.addEventListener('toggle', (event) => { if (event.newState === 'open') items()[0]?.focus({ focusVisible: false }); });
  menu.addEventListener('click', (event) => { if (event.target.closest('.menu-item') && !event.defaultPrevented) menu.hidePopover(); });
  menu.addEventListener('keydown', (event) => {
    const all = items();
    const index = all.indexOf(document.activeElement);
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: all.length - 1 }[event.key];
    if (next === undefined || !all.length) return;
    event.preventDefault();
    all[(next + all.length) % all.length].focus();
  });
}

/* A tap on the scrim closes <dialog data-scrim-dismiss>. Press and release must both land
   outside, so dragging a slider past the sheet's edge does not dismiss it. */
let pressed = null;
const scrimAt = (event) => {
  const dialog = event.target;
  if (!(dialog instanceof HTMLDialogElement) || !dialog.matches('[open][data-scrim-dismiss]')) return null;
  const box = dialog.getBoundingClientRect();
  const outside = event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom;
  return outside ? dialog : null;
};
document.addEventListener('pointerdown', (event) => { pressed = event.isPrimary && event.button === 0 ? scrimAt(event) : null; }, true);
document.addEventListener('click', (event) => {
  if (event.detail && pressed && scrimAt(event) === pressed) pressed.close();
  pressed = null;
}, true);

/* M3E.snackbar('Item deleted', { action: 'Undo', onAction: restore }) */
let closeSnackbar;
function snackbar(message, { action, onAction, duration = action ? 8000 : 4000 } = {}) {
  closeSnackbar?.();
  const bar = document.createElement('div');
  bar.className = 'snackbar snackbar-fixed';
  bar.setAttribute('role', 'status');
  bar.innerHTML = '<div class="snackbar-surface"><div class="snackbar-content"><div class="snackbar-label"></div><div class="snackbar-actions"></div></div></div>';
  // Sit above a bottom navigation bar instead of covering it.
  const nav = [...document.querySelectorAll('.nav-bar')].map((el) => el.getBoundingClientRect())
    .find((box) => box.height && box.bottom >= innerHeight - 1 && box.top > innerHeight / 2);
  if (nav) bar.style.marginBlockEnd = nav.height + 'px';
  // A modal dialog makes the rest of the page inert, so the snackbar goes inside it.
  ([...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body).append(bar);
  let timer;
  const close = () => {
    clearTimeout(timer);
    closeSnackbar = undefined;
    bar.classList.replace('snackbar-open', 'snackbar-closing');
    setTimeout(() => bar.remove(), 100);
  };
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-text btn-sm snackbar-action';
    button.textContent = action;
    button.addEventListener('click', () => { close(); onAction?.(); });
    bar.querySelector('.snackbar-actions').append(button);
  }
  requestAnimationFrame(() => {
    bar.classList.add('snackbar-open');
    bar.querySelector('.snackbar-label').textContent = message; // Set after insertion so it is announced.
  });
  timer = setTimeout(close, duration);
  closeSnackbar = close;
  return close;
}

/* Page transitions. Mark the region that changes with class="m3e-view"; bars outside it stay put.
   type: 'top' (nav destinations), 'forward' | 'back' (hierarchy), 'next' | 'previous' (tabs, peers),
   'container' (element `from` grows into element `to`; both may be functions).
   Browsers without view transitions just run the update. */
async function transition(type, update, { from, to } = {}) {
  const root = document.documentElement;
  const find = (target) => type !== 'container' ? null : typeof target === 'function' ? target() : target;
  if (!document.startViewTransition) return void await update();
  root.dataset.m3eTransition = type;
  const first = find(from);
  if (first) first.style.viewTransitionName = 'm3e-container';
  let last;
  const run = document.startViewTransition(async () => {
    if (first) first.style.viewTransitionName = '';
    await update();
    last = find(to);
    if (last) last.style.viewTransitionName = 'm3e-container';
  });
  try { await run.finished; } finally {
    if (last) last.style.viewTransitionName = '';
    if (root.dataset.m3eTransition === type) delete root.dataset.m3eTransition;
  }
}

/* #appearance flips data-theme on <html> and keeps its icon and name current. */
function setupAppearance(button) {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (document.documentElement.dataset.theme ?? (system.matches ? 'dark' : 'light')) === 'dark';
  const update = () => {
    button.ariaLabel = isDark() ? 'Switch to light theme' : 'Switch to dark theme';
    const icon = button.querySelector('.md-icon');
    if (icon) icon.textContent = isDark() ? 'light_mode' : 'dark_mode';
  };
  button.addEventListener('click', () => {
    document.documentElement.dataset.theme = isDark() ? 'light' : 'dark';
    update();
  });
  system.addEventListener('change', update);
  update();
}

function start() {
  init();
  const appearance = document.querySelector('#appearance');
  if (appearance) setupAppearance(appearance);
  let queued = false;
  new MutationObserver((records) => {
    if (queued || !records.some((record) => record.addedNodes.length)) return;
    queued = true;
    queueMicrotask(() => { queued = false; init(); });
  }).observe(document.body, { childList: true, subtree: true });
}
window.M3E = { init, snackbar, transition };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
