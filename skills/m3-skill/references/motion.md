# Motion

Keep the kit's built-in motion on controls and dialogs. Add transitions where they clarify what changed or where a view came from.

## Springs for components

Use **spatial** springs for position, size, rotation and corner radius. They may overshoot. Use **effects** springs for color and opacity to avoid flicker.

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

For calmer spatial motion, use `<html data-motion="standard">`.

## Page transitions

Choose the transition by how the views relate. Put `.m3e-view` on the changing region and leave persistent bars outside it.

| Going | Type | What happens |
| --- | --- | --- |
| Between navigation bar destinations | `top` | Old fades out, then new fades in. No sliding; they are not neighbors |
| Into an item, and out again | `forward`, `back` | Short slide with a fade |
| Between tabs or neighboring items | `next`, `previous` | Both slide the full width together, with no fade |
| From a card, image or FAB into its full view | `container` | The element itself grows into the new view |

```js
M3E.transition("forward", () => { renderDetail(item); });
M3E.transition("container", () => openAlbum(id), { from: card, to: () => document.querySelector("#album") });
```

Await the transition before focusing the destination heading (give it `tabindex="-1"`). Browsers without view transitions run the same update callback.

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
.details { interpolate-size: allow-keywords; block-size: 0; overflow: clip; transition: block-size var(--md-sys-motion-spring-default-spatial-duration) var(--md-sys-motion-spring-default-spatial); }
.row[aria-expanded="true"] + .details { block-size: auto; }
```

**Morph a shape.** All `--m3e-shape-*` values have the same number of points, so any one changes smoothly into any other.

```css
.cover { clip-path: var(--m3e-shape-circle); transition: clip-path var(--md-sys-motion-spring-slow-spatial-duration) var(--md-sys-motion-spring-slow-spatial); }
.cover[data-playing="true"] { clip-path: var(--m3e-shape-cookie-9-sided); }
```

**Follow the scroll.** `.app-bar` changes its surface by itself. For a header that shrinks, or an image that settles as it enters:

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .photo { animation: settle linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
    @keyframes settle { from { scale: .92; border-radius: var(--md-sys-shape-corner-xxl); } }
  }
}
```

**Drag.** Follow the pointer exactly while it is down, with no transition. On release, spring to the nearest valid place. Always provide a button or keys for the same action.

## Reduced motion and performance

- With `prefers-reduced-motion`, the kit removes travel, bounce and loops, and keeps color changes and fades. Do the same in your own CSS: replace a slide with a fade, not with nothing.
- Prefer `translate`, `scale`, `rotate`, `opacity` and `clip-path`. Size and corner radius are fine on one small control, but not on many at once.
- Name the exact properties. `transition: all` picks up things you did not intend.
- `uv run "<skill>/scripts/check-motion.py" --help` measures real frames during a click, for when a transition seems not to run.

Sources: [motion physics](https://m3.material.io/styles/motion/overview), [transitions](https://m3.material.io/styles/motion/transitions).
