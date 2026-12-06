# Quick controls and notification actions

The Google Material Web catalog documents baseline web components. A phone notification shade also uses Android System UI patterns. Use the local Expressive slider for brightness and volume, the System UI label pair below for a compact settings tile, and a real action for each notification command.

Initialize a shade, message tray, or settings-and-updates view with `--profile app --starter inline-actions`. It includes a system tile, slider, reply composer, read action and appearance switch. Duplicate those controls with their classes and handlers as needed. End the view after the last implemented action. A mock “Manage” footer, “Settings” caption, or power menu adds dead ends unless its destination and behavior are part of this build.

## Compact toggle tiles

Android's reference QS tile label uses 14sp, medium weight, 20sp line height and 0.01em tracking. Its secondary state uses the same metrics with the regular body face. For a web reproduction at normal browser settings, use the packaged Roboto Flex at 14px/20px, weights 500 and 400. Both inherit the tile's paired foreground. A short state such as Connected is data belonging to the toggle. It does not require any caption below the page or section heading. [Android dimensions](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/packages/SystemUI/res/values/dimens.xml) · [Android styles](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/packages/SystemUI/res/values/styles.xml) · [Tile layout](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/packages/SystemUI/res/layout/qs_tile_label.xml)

```html
<button class="m3e-card" type="button" aria-pressed="true">
  <span class="m3e-tile-label">Bluetooth</span>
  <span class="m3e-tile-state">On</span>
</button>
```

Keep the supplied type classes at every phone width. Change tile padding or columns when space runs short. Update aria-pressed and the state label together. Set label color to inherit. Global native button font defaults and unstyled small elements can silently substitute Arial and shrink the state. In an Android-style status bar and expanded header, show a given clock only once when both regions are visible.

Place a notification's app symbol inside a separate container if it needs a colored disc. Put the background and radius on the container and size the symbol inside it. Applying the disc to the glyph itself clips the artwork and interferes with its mask.

## Brightness and volume

Use the [slider anatomy](sliders.md) even when the control sits inside a wide card. Include the separate handle, active and inactive tracks and endpoint. The [shared script](../assets/m3e-ui.js) in generated starters also upgrades a plain native horizontal range at startup and when inserted later. Keep its input, labels and event listeners. Set data-size on the input to xs, s, m, l or xl; the default for automatic enhancement is s. After programmatically assigning input.value, dispatch an input event. In a framework use the rendered [panel](../assets/recipes/panel.html) anatomy directly. The screenshot should show a vertical 4dp handle with clear space on either side at intermediate values.

## Notification actions

A countdown needs a deadline. Derive its remaining time from the clock, preserve the remaining duration on pause, and show the expired state when the deadline passes. Snoozing changes when a reminder appears again. Keep the event's scheduled start and end intact. For a media output picker, derive available routes from the connected devices and move playback to an available output if its current route disconnects.

Group ordinary notifications on stepped surfaces. For an unread message, accent the sender or app symbol and clear that emphasis when the message is read. Inspect the whole stack in dark mode before giving a large notification an accent container. Some generated schemes keep that container just as bright in both themes.

Android notifications can offer up to three contextual actions. Use only the actions implemented by this page. Tapping a notification can open its detail view. Avoid a second button with that same outcome. A direct reply reveals a text field inside the notification, moves focus to it, and adds the submitted text to the local conversation. Mark as read changes the read state. An action that promises to open a calendar must show the event. A toast saying a calendar opened leaves that action unfinished. [Android notification actions and direct reply](https://developer.android.com/develop/ui/views/notifications/build-notification) · [Android action layout](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/core/res/res/layout/notification_material_action.xml)

The [runnable inline actions](../assets/recipes/inline-actions.html) use native buttons with a 48px minimum height, intrinsic widths, label-large 14px/20px medium text and a low-emphasis text treatment on the notification surface. Use the existing action row and real event handlers. The 48dp target comes from Android's notification layout; the text treatment is the kit's Material Web adaptation. For baseline Material components use md-text-button. Reserve chips for the chip intents in the component guide.
