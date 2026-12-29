---
name: m3-skill
description: Build, restyle or fix web interfaces using Material 3 Expressive (M3E), Material Design 3 (MD3), Material You or Pixel styling. Skip native Android and Flutter.
license: Apache-2.0
---

# Material 3 Expressive for the web

Emphasize one or two things people came for. Try an oversized reading, a contrasting container or a button that changes shape on selection. Keep the rest quiet. Skip eyebrows, subtitles, decorative badges and repeated labels.

## Choose the smallest setup

`<skill>` is this directory. Run commands from the target project with Node 20+.

**Existing UI** — If the stack is unclear, run `node "<skill>/scripts/init-web.mjs" --detect` in the app package. See [frameworks](references/frameworks.md) for libraries, Tailwind, hydration and embedded widgets.

- For a focused fix, change only the affected path. For color alone, [generate a theme](references/color.md#generate-a-theme).
- For a restyle, reuse the component library or adapt hand-written controls to the kit's markup. Preserve behavior and state.
- To add the kit to plain HTML, run the command below without `--starter app` and insert the printed tags in the page head.

**New standalone page** — Pick a starter by interaction and a seed from the product or artwork. Assets are local by default. See [CDN options](references/frameworks.md#cdn) for hosted CSS and fonts.

```sh
node "<skill>/scripts/init-web.mjs" --starter app --seed "#3B5BA9" --out-dir .
```

| Starter | Interaction |
| --- | --- |
| `app` | Navigate destinations or open list details |
| `dashboard` | Monitor readings and edit individual items |
| `settings` | Adjust a value, open a sheet, undo changes |
| `list` | Sort, filter and act on a collection |
| `landing` | Present an offer and choose an option |

Adapt the layout to the real content. Remove unused sample controls and wire every remaining action.

## Use the kit

- Copy the relevant [component markup](references/components.md). The bundled Material Web CSS uses classes like `btn btn-tonal btn-sm`. For [pickers, scroll fields and carousels](references/components-more.md), adapt the recipes.
- Keep overrides in project CSS. Put resets in `@layer reset` so they don't override the controls. Use [token names](references/tokens.md) and [paired colors](references/color.md#assign-roles) such as `primary-container` and `on-primary-container`.
- With `m3e.js`, a `.btn`, `.icon-btn`, `.chip` or `.m3e-tile` with `aria-pressed` toggles itself. Read the new value on `change`. Flipping it again on click undoes the action. Update the same node to preserve focus and motion.

Open only the guides relevant to the change. They cover [navigation and responsive panes](references/layout.md), [type and shape](references/style.md), [transitions](references/motion.md) and [forms, loading and live data](references/behavior.md).

## Verify the change

Use the running app at the intended size. Try the changed controls with pointer and keyboard. Check the resulting values, focus and selection after closing, reopening or navigating back. For a new page, inspect phone and desktop in both themes. Check long labels, clipping, and whether the main action still stands out. Fix problems and recheck the same state.

Lint the affected directory. For static HTML, capture matching views with the script below or any available browser tool.

```sh
node "<skill>/scripts/lint-m3e.mjs" .
uv run "<skill>/scripts/capture-views.py" --file index.html --out ../review
```

Add `--toggle "#appearance"` to exercise the kit theme button, or `--open "#open" --overlay "#settings"` for the settings starter. Use the actual selectors. To compare revisions, pass `--before ../review` with a new output directory.
