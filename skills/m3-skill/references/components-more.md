# More components

The kit has no ready class for these. Each recipe uses the kit's tokens.

## Date and time

Start with the native control inside a field. It is accessible, translated and familiar on phones:

```html
<label class="m3e-field"><input type="date" name="day" placeholder=" "><span>Day</span></label>
<label class="m3e-field"><input type="time" name="start" placeholder=" "><span>Start</span></label>
```

Build a calendar only when people must see availability or prices. Use an `m3e-dialog` with a 7-column grid of 40px round buttons: the selected day `primary`, today a 1px `primary` outline, a range filled with `secondary-container`. Let people type the date too, and do not use a calendar for birthdays.

## Scroll field

New in November 2026. A tall number people swipe or type, for short exact values such as timers, alarms and dates. It must accept typing as well as scrolling.

```html
<div class="time" role="group" aria-label="Timer">
  <div class="scroll-field"><input inputmode="numeric" aria-label="Minutes" value="10" data-max="59"></div>
  <span aria-hidden="true">:</span>
  <div class="scroll-field"><input inputmode="numeric" aria-label="Seconds" value="30" data-max="59"></div>
</div>
```

```css
.time { display: flex; align-items: center; gap: 8px; font: var(--md-sys-typescale-display-lg); }
.scroll-field { position: relative; display: grid; place-items: center; block-size: 200px; inline-size: 116px; overflow: clip; border-radius: var(--md-sys-shape-corner-lg); background: var(--md-sys-color-surface-container-lowest); touch-action: none; }
.scroll-field > input { inline-size: 100%; border: 0; outline: 0; background: none; text-align: center; color: var(--md-sys-color-on-surface); font: var(--md-sys-typescale-emphasized-display-lg); font-variation-settings: var(--md-sys-typescale-emphasized-display-lg-axes); }
.scroll-field::before, .scroll-field::after { position: absolute; color: var(--md-sys-color-outline); font: var(--md-sys-typescale-display-md); }
.scroll-field::before { content: attr(data-previous); inset-block-end: calc(50% + 42px); }
.scroll-field::after { content: attr(data-next); inset-block-start: calc(50% + 42px); }
.scroll-field:focus-within { outline: 2px solid var(--md-sys-color-primary); }
.scroll-field:focus-within > input { color: var(--md-sys-color-primary); }
```

```js
for (const field of document.querySelectorAll(".scroll-field")) {
  const input = field.querySelector("input");
  const count = Number(input.dataset.max) + 1;
  const wrap = value => String((value % count + count) % count).padStart(2, "0");
  const set = value => {
    input.value = wrap(value);
    field.dataset.previous = wrap(value - 1);
    field.dataset.next = wrap(value + 1);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const step = by => set(Number(input.value || 0) + by);
  let startY = null;
  field.addEventListener("wheel", event => { event.preventDefault(); step(Math.sign(event.deltaY)); }, { passive: false });
  field.addEventListener("pointerdown", event => { startY = event.clientY; });
  field.addEventListener("pointermove", event => {
    if (startY === null || Math.abs(event.clientY - startY) < 24) return;
    step(event.clientY < startY ? 1 : -1);
    startY = event.clientY;
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) field.addEventListener(type, () => { startY = null; });
  input.addEventListener("keydown", event => {
    const by = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (by) { event.preventDefault(); step(by); }
  });
  input.addEventListener("focus", () => input.select());
  input.addEventListener("change", () => set(Math.min(count - 1, Number(input.value.replace(/\D/g, "")) || 0)));
  set(Number(input.value));
}
```

Measurements: 200px tall (120 minimum), at least 100px wide for two digits, 120 for three, 186 for four.

## Carousel

For images people browse, not for hiding important content. Always offer a "Show all" link.

```html
<ul class="carousel" aria-label="Recent trips"><li><img src="lisbon.jpg" alt="Tiled street in Lisbon"></li></ul>
```

```css
.carousel { display: flex; gap: 8px; margin: 0; padding: 0 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 16px; list-style: none; }
.carousel > li { flex: 0 0 min(80%, 280px); block-size: 220px; overflow: clip; scroll-snap-align: start; border-radius: var(--md-sys-shape-corner-xl); }
.carousel img { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }
```

Leave part of the next item visible. Do not move it automatically.

## FAB menu

Two to six related create actions from one FAB. Use a `popover` with `fab` styled buttons stacked upward, right-aligned, 4px apart, 56px tall and fully rounded, in `primary-container`. The FAB turns into a `primary` close button. Do not combine it with a toolbar or a rail.

## Rich tooltip

When an explanation needs a title or a link, use a `popover` opened by click: `surface-container`, 12px corners, 320px maximum. Not on hover alone, which touch screens do not have.
