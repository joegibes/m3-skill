---
name: m3-skill
description: Build, restyle or fix web interfaces in Material 3 Expressive (M3E), using Google's own Material Web CSS plus generated color themes, spring motion and shape morphing. Use whenever a web page, app, dashboard, settings screen, landing page or widget should look like Material Design, MD3, Material You, Android or Pixel, or when the task mentions Material color roles, dynamic color, Material tokens, or Material motion, even if "Expressive" is never said. Not for native Compose or Flutter apps.
license: Apache-2.0
---

# Material 3 Expressive for the web

The skill bundles Google's official Material Web components as plain CSS classes, a theme generator, and starter pages. No install or build step. `<skill>` below is this file's directory.

Everything outside the kit's files is yours to design. The kit gets the controls right; you decide what matters on the screen, what it says and where the color goes.

## 1. Start

**New page:** pick the closest starter and run it in the project folder.

```sh
node "<skill>/scripts/init-web.mjs" --starter <name> --seed "#3B5BA9" --out-dir .
```

| Starter | Use it for |
| --- | --- |
| `app` | Several destinations, or a list with a detail view. Bottom bar on phones, rail on wider screens |
| `dashboard` | Live readings, presets, and rows that open an editor |
| `settings` | One main value, a few setting rows, a bottom sheet |
| `list` | A collection with commands, sorting, filters, confirmation and undo |
| `landing` | Editorial or marketing pages |

Take the seed color from the product: its brand, artwork or subject.

**Existing project:** run `init-web.mjs --detect` first. If it names a framework or a UI library, read [frameworks](references/frameworks.md). Otherwise run the init command without `--starter` and paste the tags it prints.

Files are copied locally by default, so the page works offline. Add `--cdn` when the user prefers to load Google's CSS and fonts from a CDN, for a CodePen or a single shared file. Both use the same pinned version.

## 2. Build

Replace the starter's data and actions with the real ones, then its layout and `styles.css`. Leave the kit files unedited (`material-web.css`, `m3e.css`, `shapes.css`, `m3e.js`, `fonts/`), so they can be updated.

Class names come from Google's kit and are not guessable (`btn btn-tonal btn-sm`, not `button--tonal`). **Copy markup from [components](references/components.md)** for each control you add.

Things that go wrong most often:

- **Resets must be layered.** `* { margin: 0; padding: 0 }` or `button { border: 0 }` outside a layer beats every kit style. Write `@layer reset { … }`.
- **Toggles flip themselves.** A `.btn`, `.icon-btn`, `.chip` or `.m3e-tile` with `aria-pressed` updates it on click, then fires `change`. Listen for `change` and read the new value. Flipping it again in a click handler undoes it.
- **Use role tokens in pairs.** Text on `primary-container` is `on-primary-container`. Raw hex values break dark mode.
- **Token names are short:** `--md-sys-shape-corner-lg`, `--md-sys-typescale-title-md`. An invented name fails silently. The full list is in [tokens](references/tokens.md).
- **Update nodes in place.** Re-rendering a switch or button on every change cancels its animation.
- **Every visible control works**, and it does what its label says. Leave out what you can't make real.

Expressive means emphasis, not decoration. Choose one or two moments on the screen for the biggest type, strongest color or most distinct shape, and keep the rest quiet. Skip filler: eyebrow labels, taglines, captions that restate the heading, invented statistics.

## 3. Read what the task needs

| When | Read |
| --- | --- |
| Adding or changing any control | [components](references/components.md): markup for each, and which one to choose |
| Choosing the palette, brand color, dark mode, contrast, status colors | [color](references/color.md) |
| Page changes, expanding cards, scroll effects, custom animation | [motion](references/motion.md) |
| Responsive panes, navigation, where things go | [layout](references/layout.md) |
| Type, shape, hero moments, or a screen that looks generic | [style](references/style.md) |
| Loading, empty and error states, timers, live or changing data | [behavior](references/behavior.md) |
| Writing custom CSS | [tokens](references/tokens.md) |
| React, Tailwind, Vue, Svelte, Angular, or a widget inside another site | [frameworks](references/frameworks.md) |

## 4. Check before you finish

```sh
node "<skill>/scripts/lint-m3e.mjs" .
uv run "<skill>/scripts/capture-views.py" --file index.html --out ../review --toggle "#appearance" --open "<opener>" --overlay "<dialog>"
```

The linter finds invented tokens and classes, unlayered resets, double toggles, raw colors, unnamed icon buttons and weak contrast. The capture script writes phone and desktop sheets in light and dark. Omit `--open` and `--overlay` if there is no overlay. Without `uv`, take the same screenshots with whatever browser tool is available.

Look at the images and ask:

- Does the most important thing stand out first, in both themes?
- Is anything clipped, crowded, misaligned or left with an empty hole at either width?
- Can you tell apart commands, selected items and plain content?
- Is there any line you could delete without losing a fact?

Fix what you find and capture again. Then use the page: work every control with mouse and keyboard, and reopen each dialog to confirm that it kept its value.
