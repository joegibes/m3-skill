# Switches

For switch state and events, inspect the [upstream switch example](../vendor/material-web/docs/components/switch.md) and the `selected` property handling in [its implementation](../vendor/material-web/source/switch/internal/switch.js).

Use a switch when changing one setting takes effect immediately. A switch has two values. Opening an editor should simply read the current one. Copy the native checkbox and its two visual spans from the [settings recipe](../assets/recipes/settings.html). Its change handler writes the checked property back to the model.

| State | Track (fill / 2dp outline) | Thumb (fill / optional icon) | Thumb diameter |
| --- | --- | --- | --- |
| Off | surface-container-highest / outline | outline / surface-container-highest | 16dp plain, 24dp with icon |
| On | primary / primary | on-primary / primary | 24dp |
| Pressed | Current track | Off: on-surface-variant. On: primary-container | 28dp while held |

Hover and keyboard focus use the corresponding pressed thumb colors at resting size. Disabled track and outline use a 12% treatment. The off thumb uses on-surface at 38%; the disabled on thumb uses surface.

The 52×32dp track sits inside a target at least 48dp tall. Thumb centers sit 16dp in from the corresponding track end. The selected thumb leaves 4dp between its edge and the outer end. A 16dp glyph can distinguish states. Supply a glyph only for states that use it. The recipe detects a nonempty thumb for the off-with-icon size. In RTL the thumb moves toward the inline end when enabled.

Use the same semantic role names in each theme. At rest, after a tap, and with the pointer held down, measure the visible thumb. Dismiss and reopen the sheet to confirm the model retained the setting. [Material switch specifications](https://m3.material.io/components/switch/specs)
