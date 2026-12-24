# Layout

## Widths

| Name | Window | Margins | Panes | Navigation |
| --- | --- | --- | --- | --- |
| Compact | below 600px | 16px | 1 | Bottom bar |
| Medium | 600 to 839px | 24px | 1, or 2 equal ones | Rail |
| Expanded | 840 to 1199px | 24px | 2 | Rail |
| Large | 1200 to 1599px | 24px | 2 | Rail, may be expanded |
| Extra large | from 1600px | 24px | 2, at most 3 | Expanded rail |

Keep 24px between panes. Design the phone first, then add a second pane where it helps, instead of stretching the first one. A lone form or reading column stays narrow (about 600px) and leaves the rest empty.

When the width changes, swap to the equivalent part: bottom bar and rail, bottom sheet and side sheet, full-screen dialog and normal dialog. Keep the person's place, selection and typed text.

## Page patterns

**List with detail** (mail, files, settings). Phone: the list, then the item in the same place with a Back button. From 840px: both side by side, selected row marked. The `app` starter does this. Resizing keeps the open item, and Back returns to its row. If nothing is selected, the second pane says so quietly.

**Supporting pane** (editor with tools, player with queue). About two thirds and one third. On phones the smaller part becomes a sheet or a tab.

**Feed** (photos, products). `grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr))`. Vary sizes only when some items matter more.

**Dashboard.** Lead with the one reading people come for, larger than the others. Put comparable values in a list or table where they line up. Check the bottom edges at desktop width: one short column next to a long one looks unfinished, so move a whole group.

**Landing page.** The rules for apps do not fit here. Use big type, full-width color and strong images. Still, one main action per section.

Apps open directly on the working screen, without a welcome area above it.

## Grouping

- Related things share a surface. On a `surface` page, a `m3e-pane` holds a group, and lists sit inside it.
- Inside a group 4 to 12px, between groups 24px or more. The difference shows the structure.
- Two levels of nested surfaces are enough.
- Setting, value and control stay together. Do not put a label at one edge of a wide screen and its switch at the other; limit the row's width.

## Details that break

- Test at 360px with the longest real text. Wrap whole buttons, not their labels.
- Grid and flex children need `min-inline-size: 0` before text can shrink.
- Use logical properties (`margin-inline-start`, `inset-inline-end`), so that right-to-left languages work. Mirror arrows, not play buttons or clocks.
- Fixed bars need `env(safe-area-inset-bottom)` and matching space under the content.
- Touch targets are at least 48px, even when the control looks smaller. The kit does this for its own.
- Widgets inside another page: use `container-type: inline-size` and container queries, because the window's width says nothing about the slot.
- Do not show a bottom navigation bar together with a bottom toolbar.

Sources: [breakpoints](https://m3.material.io/foundations/layout/breakpoints), [canonical layouts](https://m3.material.io/foundations/layout/canonical-examples/overview).
