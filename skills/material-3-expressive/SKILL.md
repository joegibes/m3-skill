---
name: material-3-expressive
description: Build or update Material 3 Expressive web interfaces, including interactive apps, editorial pages, dashboards and embedded controls. Use for M3E, MD3, Material Design 3 or Material You web requests. Native Compose and Flutter use their platform components.
license: Apache-2.0
---

# Material 3 Expressive for the Web

Start from a working screen. Give the main subject a distinct silhouette and type scale. Use a shared surface to group related items, generated color roles to distinguish their purposes, and motion to show what someone pressed or changed. Finish by viewing the first draft, refining it, and inspecting the same views again.

## 1. Choose a screen and run its starter

| Screen in the brief | Start here | Open as you adapt it |
| --- | --- | --- |
| A dashboard with several entities, commands and a shared detail editor | [dashboard](assets/recipes/dashboard.html) | [Cards and grouped rows](references/cards-and-tiles.md) · [Compact screen composition](references/compact-screens.md) |
| One setting with a detail sheet, or one live reading | [settings](assets/recipes/settings.html) or [panel](assets/recipes/panel.html) | [Sheets and dialogs](references/sheets-and-dialogs.md) |
| A control panel or notifications | [inline-actions](assets/recipes/inline-actions.html) | [System controls](references/system-controls.md) |
| A collection with actions, filters or sort order | [commands](assets/recipes/commands.html) | [Commands and choices](references/commands-and-choices.md) |
| A schedule, countdown or live board | [commands](assets/recipes/commands.html) for a list, [panel](assets/recipes/panel.html) for one reading | [Time and changing records](references/web-implementation.md#time-and-changing-records) |
| An editorial selection, offer or booking | [selection](assets/recipes/selection.html) | [Layout and composition](references/layout-and-composition.md) |
| Forms, menus or tabs in an app | [material-web](assets/recipes/material-web.html) | [Material Web components](references/material-web.md) · [Web integration](references/web-implementation.md) |

From the output folder, run the [initializer](scripts/init-web.mjs) with the chosen starter and a source color drawn from the product. Use the editorial profile for editorial selection.

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter <starter> --scheme expressive --spec 2021 --seed "<source-hex>" --out-dir .
```

Open the installed `index.html`, `styles.css` and `app.js` together. Adapt a dashboard from the inside out. Replace the records and actions in the model, bind the editor, then adjust the groups and their layout. The title row contains the screen name and appearance action. Keep the pane's rounded corners, tonal fill and inset padding visible beneath it. Arrange the groups side by side when their content fits. In an existing app, bring the relevant structures into its framework.

Keep a starter element when it answers a question about the new product. A meter needs a quantity with meaningful endpoints. A focal card that repeats the first row earns its space only if it adds a decision or useful detail. For a list people scan, make the first few records visible together.

## 2. Bind the controls and write the actual screen text

**Never add subtitles or eyebrows.** Write the screen name once in the title row. Personal greetings require a request for personalization and a user-supplied display name. A group heading can stand alone. Add a count beside it only when it reports something useful. A card or editor starts with its subject. Leave out taglines, decorative badges and captions explaining the surrounding actions.

Separate what someone set from what is happening. Label a temperature target “Set to” and a measurement “Inside.” A selected heating mode can read “Heat” at any temperature. “Heating” promises active demand, which requires a current reading below the target. Use the same distinction for set versus elapsed time and configured versus active playback. Derive the words and counts from the same state as the controls.

Use Google Sans Flex for a focal reading or title and Roboto Flex for control labels and statuses. Vary outer corners, joined inner edges and selected shapes to express grouping. Keep the [foundation tokens](assets/m3e-tokens.css), [local fonts](assets/fonts/type.css) and [type, shape and motion guidance](references/type-shape-and-motion.md) at hand. Use [Material Symbols Rounded](assets/icons/symbols.css) for icons, for example `<span class="m3e-symbol" data-icon="settings"></span>`. Give a symbol its own button shape only when it has its own action.

Keep the installed interactive classes and DOM when adding product styling. The [component CSS](assets/m3e-components.css) and [shared UI script](assets/m3e-ui.js) supply press motion, theme switching and safe backdrop dismissal for `<dialog class="m3e-sheet" data-scrim-dismiss>`. Update the existing switch, slider and value nodes in place when their state changes. Replacing them interrupts their animations. Choose additional controls from the [component catalog](references/components.md).

**Open the upstream example and implementation for the controls you adapt.** The initializer prints their paths, short markup examples and applicable input handlers. Compare the handler with the value your app actually changes. Start with the [Material Web introduction](vendor/material-web/docs/intro.md). For a [switch](references/switches.md), inspect the [official example](vendor/material-web/docs/components/switch.md) and [state handling](vendor/material-web/source/switch/internal/switch.js). For a [slider](references/sliders.md), inspect the [official example](vendor/material-web/docs/components/slider.md) and [range input handling](vendor/material-web/source/slider/internal/slider.js). The [registry](vendor/material-web/source/all.js) covers other controls. Use `--material-web` for the [offline library](vendor/material-web/material-web.js).

## 3. Compare Google palettes on the working screen

Use [Google’s color tooling](references/color-and-surfaces.md) for every new palette. The starter uses the [bundled Material Color Utilities generator](scripts/generate-theme.mjs). Material Web's [light](vendor/material-web/docs/theming/images/color-scheme-light.webp) and [dark](vendor/material-web/docs/theming/images/color-scheme-dark.webp) diagrams show the roles and paired inks. If the project supplies a Material Theme Builder export, preserve its role sets and inspect them on the app.

```sh
uv run "<skill-dir>/scripts/compare-themes.py" --file index.html --seed "<source-hex>" --out "../review/color"
```

View `../review/color/comparison.png` from the [comparison script](scripts/compare-themes.py). Compare the focal area, available commands, active items and idle items in both themes. Give primary, secondary and tertiary distinct jobs across a collection. When unrelated groups share the same fill, change the component assignments or the area of the accent. Install the chosen export as `theme.css`.

## 4. Inspect, refine and inspect again

Follow the [visual review](references/visual-review.md) and run its [capture helper](scripts/capture-views.py) on the first draft. Use actual selectors from the product. Omit the two overlay arguments for a screen without an overlay.

```sh
uv run "<skill-dir>/scripts/capture-views.py" --file index.html --out "../review/before" --toggle "#appearance" --open "<opener>" --overlay "<sheet>"
```

**Open both the phone and desktop contact sheets**, each with light, dark and open-editor views. Read the capture helper's screen and overlay text. Remove any line that introduces another heading or merely describes the group. Check that the page pane has visible padding and its own fill in both themes. Compare the apparent state of an idle item, an active item and an available command.

Make **at least one visible refinement** based on that inspection. Repeat the command with `--out "../review/after" --before "../review/before"`. Open both paired contact sheets and exercise each control through its promised effect. Deliver the app with the chosen scheme, the visible change and links to its phone and desktop comparisons.
