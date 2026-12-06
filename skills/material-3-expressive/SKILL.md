---
name: material-3-expressive
description: Build or update Material 3 Expressive web interfaces, including interactive apps, editorial pages, dashboards and embedded controls. Use for M3E, MD3, Material Design 3 or Material You web requests. Native Compose and Flutter use their platform components.
license: MIT
---

# Material 3 Expressive for the Web

Give the most important subject the strongest type and shape. Group related content on a shared surface, then use color and movement to show where a person can act and what changed. Build the screen, inspect the first render, make a visible refinement and compare the result.

## Choose the layout before choosing the controls

Start with the row that describes the **screen**. Open its guide and runnable example. The example supplies component anatomy and behavior; replace its sample content with the product’s own subjects, values and actions.

| Screen | Read first | Starting example |
| --- | --- | --- |
| Dashboard, companion app or controls for a collection | [Cards, grouped rows and their text](references/cards-and-tiles.md), then [compact screen composition](references/compact-screens.md) | [Settings](assets/recipes/settings.html) for object editors, [panel](assets/recipes/panel.html) for live readings |
| System tiles, notifications or a quick control panel | [System controls and text roles](references/system-controls.md) | [Inline actions](assets/recipes/inline-actions.html) |
| Editorial offer, booking, or a collection where a person chooses an item | [Layout and composition](references/layout-and-composition.md) | [Editorial selection](assets/recipes/selection.html) |
| Form, tabs, menus or a tool inside an existing app | [Material Web component guide](references/material-web.md) and [web integration](references/web-implementation.md) | [Official elements in a working form](assets/recipes/material-web.html) |

**Set the visual hierarchy before writing the page.** Name the subject that deserves focal space, the action someone will take, and the few facts that distinguish peer items. On a dashboard, put the screen title and appearance action in one row, then place related content in a rounded pane beneath it. Choose card or row anatomy from the first guide before laying items into a grid. At desktop width, fit related groups side by side inside the same pane when both columns have room for their longest labels. Preserve the same view and actions. Never add subtitles, eyebrows, promotional taglines, decorative badges, redundant labels or a second masthead.

| Design decision | Open before implementing it |
| --- | --- |
| Which colors carry the focal subject, secondary controls and complementary active state? | [Generated color roles and paired inks](references/color-and-surfaces.md). Start with the expressive scheme. Test another when the product or supplied theme calls for it. Inspect the three accent families **on the actual screen** in both themes. |
| Which text should someone read first, and which surfaces belong together? | [Type scale, shapes and springs](references/type-shape-and-motion.md). Use Google Sans Flex for prominent readings and titles, Roboto Flex for labels and real values. Grouped items can share edges; give a standalone subject its own silhouette. |
| Is this a one-shot action, a retained choice, a filter, or a destination? | [Commands and choices](references/commands-and-choices.md), [working command groups](assets/recipes/commands.html) and the [component catalog](references/components.md). A persistent selection must agree with the model after subsequent edits. |
| Does the interaction reveal a sheet or dialog, set a bounded value, or toggle a device? | Open the applicable [overlay](references/sheets-and-dialogs.md), [slider](references/sliders.md) or [switch](references/switches.md) guide and the [settings handlers](assets/recipes/settings.js). Preserve handle gaps, end stops, switch travel and scrim-only dismissal. |

## Build with the installed assets

From the output folder run the [initializer](scripts/init-web.mjs) with the selected starter (`settings`, `panel`, `inline-actions`, `commands`, `selection` or `material-web`). Use `editorial` for the selection recipe. Supply a meaningful source color through `--seed` when available. The [generator](scripts/generate-theme.mjs) produces both schemes.

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter <starter> --out-dir .
```

Read the chosen recipe’s HTML, adjacent JS and CSS together. Use the [component CSS](assets/m3e-components.css) and [shared UI behavior](assets/m3e-ui.js) for Expressive controls. Bind their values and labels to one model. Keep animated nodes mounted when their state changes. Preserve the [foundation tokens](assets/m3e-tokens.css), [fonts](assets/fonts/type.css) and [Material Symbols Rounded](assets/icons/symbols.css) in the delivered site. Use an empty `<span class="m3e-symbol" data-icon="settings"></span>` for a symbol. Omit decorative icons, pictograms and hand-drawn substitutes.

Open the [Material Web introduction](vendor/material-web/docs/intro.md) and the upstream example for each control you adapt. For instance, consult the [switch example](vendor/material-web/docs/components/switch.md) and [its state implementation](vendor/material-web/source/switch/internal/switch.js), or the [slider example](vendor/material-web/docs/components/slider.md) and [its input implementation](vendor/material-web/source/slider/internal/slider.js). The [Material Web guide](references/material-web.md) routes other components. The [element registry](vendor/material-web/source/all.js) leads to each implementation. For standard Material elements, the initializer’s `--material-web` flag installs and loads the [offline library](vendor/material-web/material-web.js).

## Inspect and refine before delivery

Follow the [visual review](references/visual-review.md) on the actual first draft. View phone and desktop in both themes, including open overlays. Make **at least one visible improvement** to the composition, typography, color or controls in response to what you saw. Recapture and inspect the same views. Exercise the main task, including manual edits after a preset, and report the before/after evidence.
