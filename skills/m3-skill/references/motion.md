# Motion

Buttons, switches, sliders, tabs, menus, sheets and dialogs already move correctly. Read this for page changes and for anything you animate yourself.

- [Springs for components](#springs-for-components)
- [Page transitions](#page-transitions)
- [Recipes](#recipes)
- [Reduced motion and performance](#reduced-motion-and-performance)

## Springs for components

Material 3 Expressive replaced fixed curves with springs. There are two kinds, and mixing them up is the most common mistake:

- **Spatial** for position, size, rotation and corner radius. It may overshoot and settle.
- **Effects** for color and opacity. It never overshoots, because a color that bounces looks like a flicker.

| Speed | Use for | Spatial | Effects |
| --- | --- | --- | --- |
| `fast` | Small controls: buttons, chips, switches | 350ms | 150ms |
| `default` | Part of the screen: cards, menus, expanding rows | 500ms | 200ms |
| `slow` | Full-screen movement | 650ms | 300ms |

```css
.tile {
  transition:
    border-radius var(--md-sys-motion-spring-fast-spatial-duration) var(--md-sys-motion-spring-fast-spatial),
    background-color var(--md-sys-motion-spring-default-effects-duration) var(--md-sys-motion-spring-default-effects);
}
```

Always use a spring with its own duration. The curve is sampled from the real spring over exactly that time.

For utilities and dense work tools, `<html data-motion="standard">` changes every spring to Google's calmer set.

## Page transitions

Google still uses easing curves here, not springs. A whole screen that bounces is tiring. Pick the pattern from the relationship between the two views:

| Going | Type | What happens |
| --- | --- | --- |
| Between navigation bar destinations | `top` | Old fades out, then new fades in. No sliding; they are not neighbors |
| Into an item, and out again | `forward`, `back` | Short slide with a fade |
| Between tabs or neighboring items | `next`, `previous` | Both slide the full width together, with no fade |
| From a card, image or FAB into its full view | `container` | The element itself grows into the new view |

```html
<div class="m3e-shell">
  <main><div class="m3e-view">Only this part changes</div></main>
  <nav class="nav-bar …">Stays still</nav>
</div>
```

```js
M3E.transition("forward", () => { renderDetail(item); });
M3E.transition("container", () => openAlbum(id), { from: card, to: () => document.querySelector("#album") });
```

The callback changes the page. Move focus after it: `await M3E.transition(…); heading.focus()`. Browsers without view transitions just run the callback.

A container transform makes the strongest connection between two views. Keep it for the main path.

## Recipes

**Appear and disappear.** Never toggle `display` alone, since nothing can animate. Exits are faster than entrances.

```css
.panel {
  opacity: 1; translate: 0;
  transition: opacity 200ms var(--md-sys-motion-easing-emphasized-decelerate), translate 400ms var(--md-sys-motion-easing-emphasized-decelerate), display 200ms allow-discrete;
}
.panel[hidden] { display: none; opacity: 0; translate: 0 16px; transition-duration: 150ms; }
@starting-style { .panel { opacity: 0; translate: 0 16px; } }
```

**Expand a row in place.** Animate to the natural height.

```css
:root { interpolate-size: allow-keywords; }
.details { block-size: 0; overflow: clip; transition: block-size var(--md-sys-motion-spring-default-spatial-duration) var(--md-sys-motion-spring-default-spatial); }
.row[aria-expanded="true"] + .details { block-size: auto; }
```

**Morph a shape.** All `--m3e-shape-*` values have the same number of points, so any one changes smoothly into any other.

```css
.cover { clip-path: var(--m3e-shape-circle); transition: clip-path var(--md-sys-motion-spring-slow-spatial-duration) var(--md-sys-motion-spring-slow-spatial); }
.cover[data-playing="true"] { clip-path: var(--m3e-shape-cookie-9-sided); }
```

**Confirm a state change.** A saved heart fills its icon (`--md-icon-fill`) and the button changes shape. Both happen without extra code when `aria-pressed` changes. Do not add confetti to routine actions.

**Follow the scroll.** `.app-bar` changes its surface by itself. For a header that shrinks, or an image that settles as it enters:

```css
@supports (animation-timeline: view()) {
  .photo { animation: settle linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
  @keyframes settle { from { scale: .92; border-radius: var(--md-sys-shape-corner-xxl); } }
}
```

**Drag.** Follow the pointer exactly while it is down, with no transition. On release, spring to the nearest valid place. Always provide a button or keys for the same action.

**Loading.** Up to about five seconds: `.m3e-loading`. Longer, or measurable: `.m3e-progress`. Known layout: `.m3e-skeleton` blocks in the final positions, then fade in the content.

## Reduced motion and performance

- With `prefers-reduced-motion`, the kit removes travel, bounce and loops, and keeps color changes and fades. Do the same in your own CSS: replace a slide with a fade, not with nothing.
- Prefer `translate`, `scale`, `rotate`, `opacity` and `clip-path`. Size and corner radius are fine on one small control, but not on many at once.
- Name the exact properties. `transition: all` picks up things you did not intend.
- One or two expressive moments per screen. If everything moves, nothing stands out.
- `uv run "<skill>/scripts/check-motion.py" --help` measures real frames during a click, for when a transition seems not to run.

Sources: [motion physics](https://m3.material.io/styles/motion/overview), [transitions](https://m3.material.io/styles/motion/transitions).
