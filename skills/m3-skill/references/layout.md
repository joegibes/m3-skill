# Layout

## Widths

Build the phone layout first. Add a pane when people need both regions at once. Keep a single form or reading column near 600px wide. These are starting points for apps with [multiple destinations](components.md#navigation).

| Window | Margin | Panes | Navigation |
| --- | --- | --- | --- |
| Compact, below 600px | 16px | 1 | Bottom bar |
| Medium, 600–839px | 24px | 1 or 2 equal | Rail |
| Expanded, 840–1199px | 24px | 2 | Rail |
| Large, 1200–1599px | 24px | 2 | Rail, optionally expanded |
| Extra large, 1600px and up | 24px | 2 or 3 | Expanded rail |

`m3e-shell` switches between the bottom bar and rail at 600px. Set up the panes separately. Try resizing with a selection, scroll position and unsaved input. Preserve all three.

## Page patterns

- **List and detail** — On phones, open the item in place and return to its row on Back. At 840px the `app` starter shows both panes. Highlight the open row. If filtering removes it, update or clear the detail.
- **Supporting pane** — Give the primary task about two thirds of the width. Move tools or a queue to a sheet or tab on phones.
- **Feed** — For photos or products use `grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr))`.
- **Dashboard** — Open on the live reading or task. Align comparable values and keep each control near its value.
- **Landing page** — Let the imagery or headline lead. Keep one primary action per section.
- **Embedded widget** — Use `container-type: inline-size` and container queries to fit the available slot.

## Grouping and fit

- Group related rows in a [segmented list](components.md#list) on an `m3e-pane`. Start with 4–12px between related controls and 24px between groups or panes.
- At 360px, test the longest labels. Set `min-inline-size: 0` on shrinking grid and flex children. Wrap whole buttons.
- Use logical properties for right-to-left layouts. Mirror directional arrows while keeping playback controls and clocks unchanged.
- Allow 48px touch targets. Check that adjacent targets don't overlap and fixed bars leave room for the last row and `env(safe-area-inset-bottom)`.

Sources: [breakpoints](https://m3.material.io/foundations/layout/breakpoints), [canonical layouts](https://m3.material.io/foundations/layout/canonical-examples/overview).
