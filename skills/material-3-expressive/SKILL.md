---
name: material-3-expressive
description: Build or update Material 3 Expressive web interfaces, including interactive apps, editorial pages, dashboards and embedded controls. Use for M3E, MD3, Material Design 3 or Material You web requests. Native Compose and Flutter use their platform components.
license: MIT
---

# Material 3 Expressive for the Web

Build the requested product from its content and working controls. Inspect the first rendered draft, make at least one visible design refinement, then inspect the revised result.

## Before building

Resolve the links below from this file’s directory. Open the [composition guide](references/layout-and-composition.md), [color roles](references/color-and-surfaces.md), [type, shape and motion](references/type-shape-and-motion.md) and [Material Web implementation guide](references/material-web.md). Use the [upstream introduction](vendor/material-web/docs/intro.md) to see how Google composes controls. For the controls your screen needs, open the matching upstream component guide from the implementation guide. The [registered element list](vendor/material-web/source/all.js) points to the implementation. Inspect the matching module for behavior you will adapt. The offline [library](vendor/material-web/material-web.js) supplies working baseline elements.

Choose the main task, a focal subject or value, and which controls set a persistent value versus run a command. Choose the starter that demonstrates the hardest interaction. Read its HTML, adjacent JS and CSS together. Combine parts when the product needs more than one pattern.

| Interaction | Start from | Open for details |
| --- | --- | --- |
| Live values, playback, modes | [Panel](assets/recipes/panel.html) · [behavior](assets/recipes/panel.js) | [Compact screens](references/compact-screens.md) |
| Open an item and edit it in place | [Settings sheet](assets/recipes/settings.html) · [model and dismissal](assets/recipes/settings.js) | [Cards and tiles](references/cards-and-tiles.md), [switches](references/switches.md), [sliders](references/sliders.md), [sheets and dialogs](references/sheets-and-dialogs.md) |
| Commands, selection, filtering | [Command groups](assets/recipes/commands.html) · [behavior](assets/recipes/commands.js) | [Commands and choices](references/commands-and-choices.md) |
| Quick controls and updates | [Inline actions](assets/recipes/inline-actions.html) · [behavior](assets/recipes/inline-actions.js) | [System controls](references/system-controls.md) |
| Editorial offer, selection or booking | [Selection](assets/recipes/selection.html) · [behavior](assets/recipes/selection.js) | [Layout and composition](references/layout-and-composition.md) |
| Baseline forms, menus, tabs or dialogs | [Material Web form](assets/recipes/material-web.html) · [behavior](assets/recipes/material-web.js) | [Component catalog](references/components.md), [web integration](references/web-implementation.md) |

For a new static page, run the [initializer](scripts/init-web.mjs) from the output directory, substituting the selected starter. Use `editorial` for the selection recipe.

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter <starter> --out-dir .
```

Use `--material-web` when combining the official elements with an Expressive starter. Open the relevant selectors in the [component CSS](assets/m3e-components.css) and [shared UI behavior](assets/m3e-ui.js) before replacing markup. The initializer copies the [foundation](assets/m3e-tokens.css), generated theme, [local fonts](assets/fonts/type.css) and [Material Symbols Rounded](assets/icons/symbols.css). Keep those relative paths with the delivered site. For an existing app or embed, adapt those parts inside its own layout and state model.

## Compose from the subject

Keep the screen title and working appearance button on one row. On an app dashboard, set the body below that row into a generous rounded pane or grouped section panes. Use a surface canvas, a distinct surface-container-low or surface-container body, and a higher surface for ordinary nested controls. Give the shell 28–32px corners and enough inset to see its edge. Keep outer and inner curves concentric where they meet. On desktop, give content a useful reading width or lay related sections side by side.

Choose a source from the product, artwork or existing brand. Use the [theme generator](scripts/generate-theme.mjs) or the initializer’s `--seed` and `--scheme` options. Compare expressive, vibrant and tonal-spot at actual component scale. Use generated pairs throughout both themes. **Assign color by purpose before styling individual cards.** For example:

| Content | Fill and ink |
| --- | --- |
| Focal reading, featured item or main command | primary-container / on-primary-container, or primary / on-primary |
| Supporting controls or retained selection | secondary-container / on-secondary-container, with secondary / on-secondary for stronger selection |
| A distinct active state or complementary feature | tertiary-container / on-tertiary-container |
| Ordinary rows, inactive controls and grouping | stepped surface-container roles / on-surface |

Give primary, secondary and tertiary meaningful, visible areas on a rich screen. Place the biggest type on the subject itself. Use Google Sans Flex for the focal reading or title and Roboto Flex for precise labels and state. Start ordinary card titles at 16/24, compact tile labels at 14/20 medium and their states at 14/20 regular. Choose different radii for the pane, hero, grouped tiles and controls. Preserve the finite corner radii and springs in the recipes during press, selection and release.

Use a connected group for a retained mode, standard buttons or tonal action tiles for presets that execute, and chips for filtering. If labels cannot fit comfortably, use a grid of actions or a list of choices. Give navigation only to real peer destinations. Keep the official slider handle, track gaps and endpoint, the moving switch thumb and the sheet’s pointer-down/bounds dismissal. Bind every action to the same model as its displayed state. Keep animated nodes mounted.

Never add subtitles, eyebrows, promotional taglines, decorative badges, redundant labels or a second masthead. Show actual content and named actions. Use official bundled symbols for icons. Leave `<span class="m3e-symbol" data-icon="settings"></span>` empty. Omit ornamental button shapes, Unicode pictograms, asterisks and hand-drawn substitutes.

## Inspect, refine and inspect again

1. Open the runnable first draft. Wait for local fonts to load. Capture and **view** the actual pixels at the target phone width (390×844 by default) and desktop (e.g. 1440×900), in both light and dark. Inspect open sheets, dialogs and selected states in context. Keep first-draft captures outside the shipping assets.
2. At normal size, identify the focal subject, where the page body starts, which colors carry meaning, and whether labels, readings and corners communicate different levels. Look for flat tint, loose rectangles, cramped controls, unnecessary words and icons that suggest nonexistent actions. Compare the weakest component to the matching Material or Material Web example.
3. **Make at least one visible refinement** to the actual page based on that critique. Name the observed problem and the change. Recapture the same views and states, inspect the images side by side and repeat if the issue persists.
4. Exercise each visible control. Drag sliders near both ends, reopen edits, switch themes, press and release a choice, and watch overlays enter and exit. A pointer starting inside a sheet must not dismiss it on release outside. Inspect an intermediate motion frame. The [motion sampler](scripts/check-motion.py) can measure actual shapes, colors and positions with the page’s selectors. Confirm the delivered artifact opens with its assets and report the verified path, before/after screenshots and the refinement that improved it.
