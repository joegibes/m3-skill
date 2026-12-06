# Commands, choices and app bars

Compare a single command with the [upstream button example](../vendor/material-web/docs/components/button.md) and [button implementation](../vendor/material-web/source/button/internal/button.js). For grouped Expressive motion, use the local controls below.

Open the [working collection](../assets/recipes/commands.html) and its [event handlers](../assets/recipes/commands.js). It demonstrates each of the following roles using native elements. Use the full [button sizes and variants](components.md#buttons) when adapting the default small primitives.

Choose by what remains after activation. A mode, sort order or filter retains a value. Show the current selection after focus moves. A command changes data once and returns to rest. A preset that copies values into editable fields is a command. Show its result in those fields. If the product actually stays in a named preset mode until the user switches modes, show that mode as a persistent choice.

Use a real `<button type="button" class="m3e-button">` for an ordinary command, including custom-labeled presets. Use `m3e-card m3e-status-tile` or `m3e-card m3e-action-row` for a button that presents an entity. Keep those classes when adding product styling. Hold the pointer down on the finished button in both themes. The shared command changes from 20px to 8px corners and the card scales to 97% with motion enabled. Both gain a state layer while held and return to rest on release.

For each control, inspect the sentence it produces at minimum, maximum and after reopening. Disable a step button at its limit using native `disabled`. A selected recording mode of “Automatic” describes configuration. Say “Recording” only while capture is active. A volume of zero can mean “Muted” while an output remains enabled. Use that meaning in its tile, editor and summary count. Let one-shot confirmations expire or clear them when a later edit changes the result.

## Standard button group

Define a preset by the changes it promises. If the command has a preview, render it from the same settings the handler applies. Include each changed property a user could set separately. A playback preset that enables repeat and changes speed should show both, for example “Repeat on · 1.25×”. In the [mixer](../assets/recipes/dashboard.js), Mute mic names one channel and Silence explicitly names every channel. Apply a partial preset while an unrelated item has a custom value and verify that value survives.

Group related commands such as Add and Clear. Let a row of one-shot presets wrap as complete buttons or stack when their labels need room. On wide screens, keep these actions together near the fields they change. Default S buttons are 40dp high with 16dp inline padding, 20dp resting ends and 8dp pressed corners. At XS/S/M–XL use 18/12/8dp gaps. The pressed button can grow by about 15% while its immediate neighbors give up space. At an edge one neighbor absorbs the change. Respect minimum label width. Release restores the row. Handle keyboard and pointer press; disable width motion when reduced motion is requested. [Material button groups](https://m3.material.io/components/button-groups/specs)

## Connected button group

Related one-shot commands can also share a silhouette. The [settings recipe](../assets/recipes/settings.html) uses three ordinary `.m3e-button` elements inside `.m3e-connected-group` to apply intensity presets. The joined outlines distinguish available commands from devices with a filled active state. Only the pressed button changes shape. Keep the value they change close to the group. For a choice that stays selected, use the radio version below.

Apply `.m3e-choice` to each visible segment wrapper and use `hidden` to omit a segment. The first and last visible choices keep the rounded outer corners even when the group contains extra inputs or descriptive labels.

Use 2–5 joined segments for persistent single or multiple selection. The native radio group in the recipe retains one sort order and supports arrow navigation. Use pressed buttons or checkboxes for independent choices. Fill the available surface width and cap the whole row on wider screens. Standalone commands can keep intrinsic widths. Use 2dp gaps, finite pill outer ends, 8dp inner corners at S and a pill for selection. Size segments for the longest label and its selected check before choosing a row layout. Keep the active label and outer ends fully visible at phone width and inside sheets. If the row cannot fit, use labeled radio rows for exclusive choices or checkboxes for independent choices. Preserve segment widths through selection. Use secondary-container/on-secondary-container at rest and secondary/on-secondary for the selected segment. Baseline segmented buttons are no longer recommended for Expressive designs. [Material group guidelines](https://m3.material.io/components/button-groups/guidelines)

## Chips

Assist chips launch contextual actions, filter chips constrain results, input chips represent entered items, and suggestion chips offer relevant next steps. A chip is 32dp tall with 8dp corners. The recipe's Saved only filter toggles aria-pressed and immediately updates the list. At rest use on-surface-variant with an outline-variant border; on selection use secondary-container/on-secondary-container. [Material chip specifications](https://m3.material.io/components/chips/specs)

## Common and icon buttons

A filled command uses primary/on-primary. Give a single action its intrinsic width. Use a tonal or standard icon button for a frequent compact action. At S the default icon button is 40×40dp with a 24dp icon. Narrow and wide variants measure 32 and 52dp across. Give an icon-only action a name. For an actual toggle, make its pressed state persistent after focus moves. [Buttons](https://m3.material.io/components/buttons/specs) · [Icon buttons](https://m3.material.io/components/icon-buttons/specs)

## Top app bar

When the product needs navigation or a persistent command, use one compact 64dp app bar. On a single screen, put the actual screen title and theme action in the same row. Omit a separate brand strip or a duplicate heading. Start with surface/on-surface; after content scrolls underneath, use surface-container/on-surface. The recipe listens to document scroll. In a scrolling pane attach that listener to the pane and read its scrollTop instead. Put the title near the action it describes. [Material app bars](https://m3.material.io/components/app-bars/guidelines)
