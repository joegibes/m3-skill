# Cards, rows and commands

On a stateful `.m3e-card`, `data-active-role="secondary"` or `"tertiary"` sets the active fill and ink together. The inactive item retains its ordinary surface. Use the same accent for the same meaning across the group. Keep purely informational symbols unframed; a filled round mark beside the title competes with the actual appearance button.

A Material card presents one coherent subject, such as a story, message or product. Before arranging a grid, name each subject and what someone can learn or do there. In the [collection dashboard](../assets/recipes/dashboard.html), follow one item from its overview to its shared editor and back. Keep that relationship when replacing the example’s data and labels. [Material card guidelines](https://m3.material.io/components/cards/guidelines) · [Google's card examples](https://developer.android.com/develop/ui/compose/components/card)

| What the content does | How to present it |
| --- | --- |
| Shows one subject with a meaningful image, reading or decision | Give the subject a card. Lead with its name, image or main value. Keep its unit and any necessary qualifying detail close. Static information can stay static. |
| Lets someone scan comparable records or settings | Use one group of aligned rows. Put names on a common leading edge and values or controls on the trailing edge. Use a heading only when it identifies the collection. |
| Runs a command or applies a preset | Use a button with a concise action or familiar preset name. Group related commands near the value they affect. Show the result in that value. [Commands and choices](commands-and-choices.md) |

For a departures board, the next train might deserve a focal surface with its destination and departure time. Following departures can share aligned rows. “Refresh” needs a button. Turning all three into equally tall cards consumes space that people need to compare the times.

For presets and compact rows, open the [settings recipe](../assets/recipes/settings.html). Its Low, Medium and High buttons apply intensity once. For a persistent choice, use the [panel recipe](../assets/recipes/panel.html), where the current channel stays selected. For list anatomy, compare the leading text edge and trailing affordance with the [bundled Material Web list illustration](../vendor/material-web/docs/components/images/list/hero.webp) and its [list examples](../vendor/material-web/docs/components/list.md).

## Compose the card

Use one primary reading position. Keep the title and the value it identifies together, then align distinct supporting information along a second edge or beneath the pair. If removing a caption loses no fact or decision, delete it. A section heading can supply the repeated noun for all its rows. Keep the object's full identity when it appears alone in a detail view. Omit subtitles, invented trends, decorative badges and generic status text.

Choose `.m3e-card` for a filled card with 12px corners and 16px padding. Set `data-variant="elevated"` for a low tonal surface and level 1 shadow, or `data-variant="outlined"` for a surface and outline. Use `.m3e-card-title` and, only for a distinct fact, `.m3e-card-supporting`. Use `.m3e-focal-value` for the principal reading when the number itself leads the screen. For grouped interactive rows, place `.m3e-card.m3e-action-row` children directly inside `.m3e-row-group`. The shared stylesheet aligns the title, joins the inner corners and rounds the outer ends. [Component CSS](../assets/m3e-components.css)

## Fit the same setting to its context

Take “Sound” in the [updates recipe](../assets/recipes/inline-actions.html). In a list of settings its name and state fit on one line. When sound and its volume belong together, use a compact tile with its value directly under the name. Both versions below toggle the same boolean. Render one version and update its visible state and `aria-pressed` together.

```html
<!-- A row among related settings -->
<div class="m3e-row-group">
  <button type="button" class="m3e-card m3e-action-row" aria-pressed="true">
    <span class="m3e-card-title">Sound</span><span class="m3e-card-supporting">On</span>
  </button>
</div>

<!-- A tile directly above the volume control -->
<button type="button" class="m3e-card m3e-status-tile" aria-pressed="true">
  <span class="m3e-tile-label">Sound</span><span class="m3e-tile-state">On</span>
</button>
```

In the running recipe, the message follows the volume control on a phone. At 48rem the controls and message sit side by side, aligned at the top. The tile keeps the same two lines and padding across that breakpoint. Its height grows when text wraps. For a desktop collection, put related rows in one column and the next section in the other. Check the last row and the beginning of the next section together at both widths. [Layout CSS](../assets/recipes/inline-actions.css)

## Match the hit area and the state

Give a card with one action a single button or link. Place a plain directional symbol within the same target when the outcome opens details. If the card holds independent controls, use a noninteractive container with real buttons or inputs inside.

The [settings row](../assets/recipes/settings.html) opens an editor. Its `data-active` reflects the setting, while a toggle button uses `aria-pressed`. Its [handler](../assets/recipes/settings.js) updates the row and editor from the same stored value. Keep the state visible after focus moves. The installed card pairs `--m3e-card-fill` with `--m3e-card-ink`; set both together when adapting the active treatment. Compare several active and inactive rows at once in both themes. [Color and surfaces](color-and-surfaces.md)
