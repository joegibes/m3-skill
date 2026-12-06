---
name: material-3-expressive
description: Build or update Material 3 Expressive web interfaces, including interactive apps, editorial pages, dashboards and embedded controls. Use for M3E, MD3, Material Design 3 or Material You web requests. Native Compose and Flutter use their platform components.
license: MIT
---

# Material 3 Expressive for the Web

| Start with the task | First decision | Open |
| --- | --- | --- |
| Control-heavy interactive app | Start with the live subject, values and action. For a shade or message tray initialize the inline-actions starter. | [Control panel](assets/recipes/panel.html) · [Settings flow](assets/recipes/settings.html) · [System controls and notifications](references/system-controls.md) |
| Editorial or landing page | Start from the selection starter with the actual offer as heading, one image and a specific action. | [Editorial selection](assets/recipes/selection.html) · [Layout and composition](references/layout-and-composition.md) · [Type, shape and motion](references/type-shape-and-motion.md) |
| Existing UI or embed | Inspect the current component, theme and host width. Reuse working project controls. Scope any new styles to the surface you own. | [Web implementation](references/web-implementation.md) · [Color roles](references/color-and-surfaces.md) |

Use [Google's Material Web kit](references/material-web.md) for baseline M3 components, forms,
menus, tabs and official examples. The [runnable form](assets/recipes/material-web.html) uses the
bundled library. For Expressive controls use the local measurements and recipes below.
Use the [bundled Google icons](assets/icons/symbols.css) for every standard action. Leave `<span class="m3e-symbol" data-icon="settings"></span>` empty. Its stylesheet draws the symbol.
Keep the starter's appearance button and handler. Use no Unicode pictograms, asterisks or starburst ornaments.
Write the requested content first. Add no promotional taglines, eyebrows, section numbers, decorative badges,
captions under CTAs, subtitles or second mastheads. Start each section with its actual content.
Build the hero with exactly the offered subject, artwork and primary action. Leave out introductory paragraphs
and invitations to explore. If the masthead names the organization, the hero names its offer. Put facts on their choices.
Keep heading rows to a heading and real actions. End the screen after the last implemented content or action.

## Start a new interactive app

From the target directory, run the [web setup](scripts/init-web.mjs) with the path to this skill:

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter settings --out-dir .
```

This writes an editable page, behavior, layout, foundation, theme and component CSS. Start with
`settings` for a sheet, `panel` for live readings and modes, or `commands` for groups of actions.
For editorial pages use `--profile editorial --starter selection`. Choose color through the workflow below.
Edit the initialized markup in place. Keep its [shared UI script](assets/m3e-ui.js) for theme actions and Expressive range inputs.
Adapt the content and bind the real model to those elements. Bring additional controls across
from the other recipe with their matching markup and handlers. In a framework, transplant the
same anatomy into the existing component. Keep the nodes mounted through state changes so
shape, color and position can interpolate. Loading the stylesheet alone cannot animate custom markup.
Wire each named action to its promised result: a reservation button opens the booking form for the
selected item. Prefer native radios for selectable cards. Optional storage must never block startup.
Keep the in-memory interaction functional if storage access throws or saving fails.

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
| Build a system panel or notification shade | [Quick tile type, slider and notification actions](references/system-controls.md) | [Inline reply and mark as read](assets/recipes/inline-actions.html) |
| Size card text, choose icons, trim copy or decide on navigation | [Compact screens and icon assets](references/compact-screens.md) | [Working theme action](assets/recipes/commands.html) |
| Choose navigation, split actions, feedback or input | [Component sizes and states](references/components.md) | Adapt the corresponding framework or native control. |

## Theme and assets

Use the [color workflow](references/color-and-surfaces.md) to choose a source and generate both schemes.
Reuse an existing theme or a supplied brand seed. Artwork can supply a source color. Map the generated roles
to actual components and inspect them in the page. The [setup script](scripts/init-web.mjs) prints links in
order: [foundation](assets/m3e-tokens.css), generated theme, [components](assets/m3e-components.css).
Add product styles last. For a host-scoped theme use the [generator](scripts/generate-theme.mjs).
Keep fonts/ and icons/ with these stylesheets when copying the static site.

## Compose the screen

Use the packaged Google Sans Flex for display and Roboto Flex for labels and values.
In an app, spend display type on the actual time, device, track, setting or other focal content.
Use one screen title. Put the theme action beside it. A single-view utility needs no destination bar.
Use the object or setting as the card label (16/24). Put readings in labeled data fields (14/20).
Use short, single-line command labels (14/20 at S). If they crowd, change the layout.
Every word must identify an object, report a real state, distinguish choices or help complete a task.
Omit welcome lines, all subtitles, overlines, badge-shaped filler,
invented mastheads and ornamental action-shaped icons. Every visible control must do what it promises.
Choose a seed for the product or use the stock seed. Use generated roles for interface colors in both
themes. A selected item's supporting text and icons inherit its paired ink. Reserve illustration colors
for the artwork itself. Use a recognizable image or deliberate type composition where it helps the task.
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
Open the artifact the recipient will use. Click each visible action and verify its result. A screenshot is a visual reference; deliver the runnable HTML separately with its assets. If the host blocks scripts or storage, test an ordinary browser opening the downloaded folder. Record the launch path actually verified.
With normal motion enabled, hold and release a control, change a choice, then open and dismiss
the sheet. Observe an intermediate frame of the press or selection and both directions of the
overlay. A transition declaration can survive even when replacing a DOM node makes the change snap.
With reduced motion enabled, check that the same controls reach the same final state promptly.
For a static build, [check-motion.py](scripts/check-motion.py) can measure this on your own
page. Supply selectors for its real controls (change these example selectors to match):

```sh
uv run "<skill-dir>/scripts/check-motion.py" --file index.html --choice "#mode-2" --choice-target "label[for=mode-2]" --open "#tile" --sheet "#settings" --close ".m3e-sheet-grip"
```

This optional check uses Playwright Chromium. Use `--executable-path` for an existing Chromium
installation. It samples position, size, corners, opacity and color across animation frames.
