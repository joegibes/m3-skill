---
name: material-3-expressive
description: Build or update Material 3 Expressive web interfaces, including interactive apps, editorial pages, dashboards and embedded controls. Use for M3E, MD3, Material Design 3 or Material You web requests. Native Compose and Flutter use their platform components.
license: MIT
---

# Material 3 Expressive for the Web

| Start with the task | First decision | Open |
| --- | --- | --- |
| Control-heavy interactive app | Put current state and frequent actions in the first phone viewport. Map each change to one control. | [Settings flow](assets/recipes/settings.html) · [Commands and choices](references/commands-and-choices.md) |
| Editorial or landing page | Choose the focal image, title and action from the brief. Check the crop and reading order at phone width. | [Layout and composition](references/layout-and-composition.md) · [Type, shape and motion](references/type-shape-and-motion.md) |
| Existing UI or embed | Inspect the current component, theme and host width. Reuse working project controls. Scope any new styles to the surface you own. | [Web implementation](references/web-implementation.md) · [Color roles](references/color-and-surfaces.md) |

## Choose the interaction

Read the relevant local specification and adapt its working markup and event handling.
The examples open directly in a browser from the installed directory.

| Intent | Local specification | Runnable recipe |
| --- | --- | --- |
| Enable or disable a setting | [Switch states and sizes](references/switches.md) | [Switch in context](assets/recipes/settings.html) |
| Adjust a bounded number | [Slider sizes, gaps and end stops](references/sliders.md) | [Value editor](assets/recipes/settings.html) |
| Show status and edit an item | [Card variants and paired tile states](references/cards-and-tiles.md) | [Tile and model](assets/recipes/settings.html) · [State updates](assets/recipes/settings.js) |
| Reveal secondary controls | [Modal bottom sheet](references/sheets-and-dialogs.md#modal-bottom-sheet) | [Bottom sheet](assets/recipes/settings.html) |
| Ask for a decision | [Basic dialog](references/sheets-and-dialogs.md#basic-dialog) | [Clear confirmation](assets/recipes/commands.html) |
| Run related commands | [Standard button group](references/commands-and-choices.md#standard-button-group) | [Command row](assets/recipes/commands.html) |
| Retain a sort order or mode | [Connected button group](references/commands-and-choices.md#connected-button-group) | [Single selection](assets/recipes/commands.html) |
| Filter a collection | [Chips](references/commands-and-choices.md#chips) | [Filter chip](assets/recipes/commands.html) |
| Run a command or change appearance | [Common and icon buttons](references/commands-and-choices.md#common-and-icon-buttons) | [App actions](assets/recipes/commands.html) |
| Keep screen identity and actions visible | [Top app bar](references/commands-and-choices.md#top-app-bar) | [Scrolling bar](assets/recipes/commands.html) |
| Choose navigation, split actions, feedback or input | [Component sizes and states](references/components.md) | Adapt the corresponding framework or native control. |

## Set up a new surface

With Node.js 20+, from the directory containing the target HTML, run the installed [web setup](scripts/init-web.mjs).
Replace `<skill-dir>` with the directory containing this file.

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --seed "#3B5BA9" --out-dir "./styles"
```

Use the supplied brand seed when present. The app profile uses tonal-spot for quieter
operational surfaces. Editorial uses expressive for stronger accent rotation.
Omit the seed to use #3B5BA9. The script prints these relative links for this example.

```html
<link rel="stylesheet" href="styles/m3e-tokens.css">
<link rel="stylesheet" href="styles/theme.css">
<link rel="stylesheet" href="styles/m3e-components.css">
```

The [foundation](assets/m3e-tokens.css) supplies type, shape, motion, elevation and stock colors.
The generated theme overrides color roles. The [component CSS](assets/m3e-components.css)
implements the recipe classes. Add product layout last. For an existing Material theme,
map its tokens to the component roles. For an embed, scope foundation selectors and use
the [theme generator](scripts/generate-theme.mjs) with a wrapper selector.

## Compose the screen

Use Google Sans Flex for display and Roboto Flex for everyday labels and values when available.
In an app, give current values, units and status enough space before introducing display type.
In editorial work, place the headline and action beside the content they describe.
Use finite radii for spring shape changes and keep intrinsic sizing for standalone commands.
Let connected groups fill their available row up to a useful maximum width.

| Purpose | Background | Foreground |
| --- | --- | --- |
| Canvas, sheet, basic dialog | surface, surface-container-low, surface-container-high respectively | on-surface |
| Primary command | primary | on-primary |
| Active tile in the recipe | primary-container | on-primary-container |
| Tonal choice, selected choice | secondary-container, secondary respectively | corresponding on-secondary-container, on-secondary |

## Verify the rendered result

Open the screen at its intended phone or embed width and at desktop width.
Perform the main task in light and dark themes. For a settings flow, open an off item,
enable it, adjust its value, dismiss and reopen. Compare the tile, switch and value.
Measure the handle, gaps and endpoint near the low and high ends of the slider.
Inspect the computed text and background on the selected tile inside the actual shell.
For a command row, press and release a command, then move focus from a selected choice.
For an editorial page, check headline wrapping, subject crop and the primary action.
For an embed, resize its host slot and check adjacent host controls.
Record the states actually exercised and any rendered checks still outstanding.
