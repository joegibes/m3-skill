---
name: material-3-expressive
description: Build or update Material 3 Expressive web interfaces, including interactive apps, editorial pages, dashboards and embedded controls. Use for M3E, MD3, Material Design 3 or Material You web requests. Native Compose and Flutter use their platform components.
license: MIT
---

# Material 3 Expressive for the Web

Give the most important subject the strongest type and shape. Group related content on a shared surface, then use color and movement to show where a person can act and what changed. Build the screen, inspect the first render, make a visible refinement and compare the result.

## Choose the layout before choosing the controls

Start with the row that describes the **screen**. Open its guide and runnable example first. Sketch the first viewport using the actual headings, values and actions. Use the decision table below as you reach each component. Read the relevant section, apply it to the working markup, then continue to the next decision.

| Screen | Read first | Starting example |
| --- | --- | --- |
| Dashboard, companion app or controls for a collection | [Cards, grouped rows and their text](references/cards-and-tiles.md), then [compact screen composition](references/compact-screens.md) | [Settings](assets/recipes/settings.html) for object editors, [panel](assets/recipes/panel.html) for live readings |
| System tiles, notifications or a quick control panel | [System controls and text roles](references/system-controls.md) | [Inline actions](assets/recipes/inline-actions.html) |
| Editorial offer, booking, or a collection where a person chooses an item | [Layout and composition](references/layout-and-composition.md) | [Editorial selection](assets/recipes/selection.html) |
| Form, tabs, menus or a tool inside an existing app | [Material Web component guide](references/material-web.md) and [web integration](references/web-implementation.md) | [Official elements in a working form](assets/recipes/material-web.html) |

**Set the visual hierarchy before writing the page.** Name the subject that deserves focal space, the action someone will take, and the few facts that distinguish peer items. On a dashboard, put the screen title and appearance action in one row, then place related content in a rounded pane beneath it. Choose card or row anatomy from the first guide before laying items into a grid. At desktop width, fit related groups side by side inside the same pane when both columns have room for their longest labels. Preserve the same view and actions. Never add subtitles, eyebrows, promotional taglines, decorative badges, redundant labels or a second masthead.

| Design decision | Open before implementing it |
| --- | --- |
| Which colors carry the focal subject, secondary controls and complementary active state? | Use the [official tool workflow](references/color-and-surfaces.md). Open Material Web’s role mappings in [light](vendor/material-web/docs/theming/images/color-scheme-light.webp) and [dark](vendor/material-web/docs/theming/images/color-scheme-dark.webp). Choose what gets an accent at first glance and what belongs on a neutral surface. |
| Which text should someone read first, and which surfaces belong together? | [Assign type to the content](references/type-shape-and-motion.md#assign-type-to-the-content). Use Google Sans Flex for prominent readings and titles, Roboto Flex for labels and real values. Grouped items can share edges; give a standalone subject its own silhouette. |
| Is this a one-shot action, a retained choice, a filter, or a destination? | [Commands and choices](references/commands-and-choices.md), [working command groups](assets/recipes/commands.html) and the [component catalog](references/components.md). A persistent selection must agree with the model after subsequent edits. |
| Does the interaction reveal a sheet or dialog, set a bounded value, or toggle a device? | Open the applicable [overlay](references/sheets-and-dialogs.md), [slider](references/sliders.md) or [switch](references/switches.md) guide and the [settings handlers](assets/recipes/settings.js). Preserve handle gaps, end stops, switch travel and scrim-only dismissal. |

## Build with the installed assets

From the output folder run the [initializer](scripts/init-web.mjs) with the selected starter (`settings`, `panel`, `inline-actions`, `commands`, `selection` or `material-web`). Use `editorial` for the selection recipe.

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter <starter> --scheme expressive --spec 2021 --seed "<source-hex>" --out-dir .
```

This command starts the app with Google’s Expressive 2021 scheme. Choose the final scheme after seeing the working layout.

Open the generated `index.html`, `app.js` and `styles.css` together. These are the installed version of the chosen recipe. Keep its interactive elements and component classes when binding product data. The [component CSS](assets/m3e-components.css) and [shared UI behavior](assets/m3e-ui.js) supply press, selection and motion. Keep animated nodes mounted across state changes. Preserve the [foundation tokens](assets/m3e-tokens.css), [fonts](assets/fonts/type.css) and [Material Symbols Rounded](assets/icons/symbols.css). Use an empty `<span class="m3e-symbol" data-icon="settings"></span>` for a symbol. Omit decorative icons, pictograms and hand-drawn substitutes.

The initializer prints absolute paths to the official examples and implementation modules for the starter. Open the [Material Web introduction](vendor/material-web/docs/intro.md) and the upstream example for each control you adapt. For instance, consult the [switch example](vendor/material-web/docs/components/switch.md) and [its state implementation](vendor/material-web/source/switch/internal/switch.js), or the [slider example](vendor/material-web/docs/components/slider.md) and [its input implementation](vendor/material-web/source/slider/internal/slider.js). The [Material Web guide](references/material-web.md) routes other components. The [element registry](vendor/material-web/source/all.js) leads to each implementation. For standard Material elements, the initializer’s `--material-web` flag installs and loads the [offline library](vendor/material-web/material-web.js).

## Inspect and refine before delivery

**Use Google’s color tooling on every new theme.** Use the product’s Material Theme Builder export when supplied. For a new scheme, run the [bundled Google Material Color Utilities generator](scripts/generate-theme.mjs) through the initializer. Once the first screen exists, compare the generated schemes on that screen, including Expressive under both Google color specifications with the [palette comparison script](scripts/compare-themes.py).

```sh
uv run "<skill-dir>/scripts/compare-themes.py" --file index.html --seed "<source-hex>" --out "../review/color"
```

Open the comparison in both themes with several items active. Look at the fills on the focal subject, available commands, active items and idle items. If unrelated groups look interchangeable, change their assignments or reduce the area of a repeated fill. Choose the candidate whose colors distinguish the content at first glance. Install its generated CSS and inspect the app again. For a supplied theme, preserve its approved colors and inspect its paired roles in place. Record the tool, source, scheme and specification or supplied export, and comparison image.

Use the [visual review](references/visual-review.md) to capture the complete first draft and open its phone and desktop sheets of screenshots. View phone and desktop in both themes, including open overlays. Make **at least one visible improvement** to the composition, typography, color or controls in response to what you saw. Recapture and inspect the same views. Exercise the main task, including manual edits after a preset, and report the before/after evidence.
