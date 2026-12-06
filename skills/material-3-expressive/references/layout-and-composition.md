# Layout and composition

Use this guide to decide what deserves visual priority first, how related elements group together without border clutter, how opening screens should match their product format, and how panes adapt across mobile, desktop, and embedded container widths.

## Inspecting an existing screen or design reference

When modifying an existing interface or matching a supplied mockup, inspect the rendered layout at its target widths before writing code:

1. **Map the visual system**: Identify the **type hierarchy** (display title, section headers, body prose, control labels), the **surface stepping** (outer canvas versus elevated panes versus perimeter navigation), and the **control emphasis** (for example, one filled primary command beside lower-emphasis secondary actions).
2. **Preserve working code**: Reuse the project's existing components, theme tokens, event handlers, and navigation routes rather than wrapping them in redundant containers or replacing working controls.
3. **Check uncaptured states**: A static screenshot only captures one resting frame. Look up focus rings, hover and pressed shape morphs, and persistent selected or expanded states in [Components by purpose](components.md) before implementing interactive controls.

## Seven expressive tactics and deliberate emphasis

Material 3 Expressive uses seven design tactics: **shape variety**, **rich and nuanced color**, **guiding typography**, **containment**, **fluid motion**, **adaptable components**, and occasional **hero moments** ([Building with M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)). Across 46 Google user studies, users spotted key actions up to **4× faster** when these tactics focused emphasis on **1–2 focal moments** rather than decorating every card and button equally ([Google expressive research](https://design.google/library/expressive-material-design-google-research)).

| What the person needs | How to compose it | Observable verification check |
| --- | --- | --- |
| Read a value or identify the subject | Give the key metric or page title the strongest type role in its block (`--md-ref-typeface-brand`, emphasized weight). Keep its unit, date, or time period right beside it in quiet `--md-sys-color-on-surface-variant` text rather than stacking metadata pills. | A reviewer names the event and date, or the metric and its unit, before reading supporting copy. |
| Complete the main task | Label the primary call to action with a specific verb, place it immediately beside the content it affects, and give it higher visual emphasis (`filled` button or `primary-container` FAB/toolbar) than nearby controls. Reuse that same verb in confirmation feedback. | A reviewer points to the primary control before interacting and recognizes the matching verb when confirmed. |
| See which items belong together | Group related controls or data inside one containment region (`surface-container-*` tier or segmented list). Use tighter internal spacing (`4px–12px`) inside a group than between separate groups (`24px–48px`), and give **one unambiguous control per user decision**—never mirror the same choice in a redundant button strip above selectable cards. | Every filter or action maps unambiguously to a single control with zero duplicated selectors. |
| Recognize a changed state | Synchronize persistent visual marks—finite-radius shape morph, container fill, `FILL 1` icon, or smooth checkmark reveal—with ARIA state (`aria-pressed`, `aria-checked`, `aria-expanded`). | After activating a control and moving keyboard focus elsewhere, the saved state stays clearly identifiable without border-flicker. |
| Give a key moment character | Pair bold display type with an M3E shaped artwork frame (`arch`, `cookie`, `clover`) cropped cleanly for `360px` phone width, or emphasize a real state change with motion. | At `360px` phone width, the focal subject remains unclipped and recognizable, or the post-motion control shape signals the new state. |

## Opening compositions without template slop

Start with a content inventory drawn from the brief. For a tasting page that might be the roaster's name, three flight names and their distinguishing flavors, the reserve action, and details the guest chooses. Those can be the entire page. “Three coffees. One delicious detour.” is a promotional tagline. Omit subtitles and copy under the action. Put prices directly on their choices and durations with the booking details. Omit straplines, ornamental section indexes, pseudo-manifestos and an extra visit section unless the brief supplies a reason for them. Give the subject, action, typography and image room to carry the design.

- **Open workspaces immediately**: Applications, settings screens, dashboards, and editors should launch straight into live workspace panes and interactive controls at `y = 0`. Never push actual controls or telemetry below a `100vh` marketing hero banner.
- **Move beyond the `50/50` split-hero template on editorial and campaign pages**: Do not default to the generic two-column split (`left-aligned H1 + paragraph + CTA + stat strip` next to a boxed right-hand image). Instead, bleed a bold `primary-container` or `tertiary-container` stage cleanly to `y = 0` paired with oversized display type and floating shaped artwork, center a monumental display headline above a wide interactive canvas, or layer full-bleed visuals behind high-contrast typography.
- **Eliminate decorative chrome and border-soup**: Start sections directly with `<h1>` or `<h2>` (no pre-heading eyebrow kickers and no rows of non-interactive metadata pills). Prefer borderless tonal surface stepping (`surface-container-low` + `level1` in both themes) over `1px` card borders. Place supplied posters or artwork cleanly without wrapping them in a second card border or drop shadow, keep at most one primary call-to-action button per focal section, and never duplicate a selector strip above already-selectable cards.

Below the title, place each set of related content and controls on a visible Material surface. Put a setting name, its value and its control inside the same tonal region. A list can share one surface with close row spacing. Align headings with the content they introduce and leave a larger gap before the next group. At phone width the group boundary should still be visible after the title scrolls away. Omit decorative shapes and floating marks. Use shape on the actual container, control or subject image.

## Layout scaffold and breakpoints

Material's **layout scaffold** divides screens into perimeter **Bars** (top app bar, bottom navigation bar), **Rails** (leading navigation rail, floating toolbar), and **1 to 3 Content Panes** ([Layout scaffold](https://m3.material.io/foundations/layout/scaffold/overview) · [What's new at Google I/O 2026](https://m3.material.io/blog/whats-new-at-io26)). Every layout requires at least one **flexible** pane that grows with available space; companion panes can be **fixed** (`360px–412px`), **co-planar** (side by side), **floating**, or **docked**.

Material defines five width **breakpoints** on Web (`1dp` = `1 CSS px`; [Breakpoints](https://m3.material.io/foundations/layout/breakpoints)):

| Breakpoint | Viewport width | Outer margins & gap | Visible panes | Recommended navigation & secondary overlays |
| --- | --- | --- | --- | --- |
| **Compact** | `0–599px` | `16px` | `1` pane | Bottom navigation bar or modal expanded rail; bottom sheet or full-screen dialog |
| **Medium** | `600–839px` | `24px` | `1` pane (or `2` at 50/50 for low-density settings) | Collapsed navigation rail (single-pane) or horizontal-item navigation bar (two-pane); menu or basic dialog |
| **Expanded** | `840–1199px` | `24px` | `2` panes (or `1`) | Collapsed or standard expanded navigation rail (`220px–360px`); menus and basic dialogs |
| **Large** | `1200–1599px` | `24px` | `2` panes (or `1`) | Expanded navigation rail; co-planar supporting panes or side sheets |
| **Extra-large** | `1600px+` | `24px` | `2` (maximum `3` with a `<= 400px` side sheet) | Expanded navigation rail; never exceed `3` simultaneously visible panes |

The navigation column applies to apps with multiple real destinations. Single-view tools put their actions in the content and omit destination navigation at every width.

**Cross-breakpoint discipline**: Swap only functionally equivalent patterns (`navigation bar ↔ navigation rail`, `bottom sheet ↔ menu or side sheet`, `full-screen dialog ↔ basic dialog <= 560px`). Keep body prose readable at `40–60` characters per line (`max-width: 60ch`), apply `text-wrap: balance` on display and headline headings, and control sibling spacing on parent containers using `--md-sys-spacing-*` tokens rather than overriding internal component padding ([Spacing](https://m3.material.io/styles/spacing/overview)).

## Canonical layouts

Select one of Material's three **canonical layouts** when structuring an application workspace ([Canonical layouts](https://m3.material.io/foundations/layout/canonical-examples/overview)):

### Feed

A configurable grid of cards or media tiles for browsing feeds, catalogs, or metrics. Stack in `1` full-width column on Compact (`< 600px`), and add columns on Medium and wider viewports only while numbers, labels, and imagery stay unclipped.

### List-detail

Pairs a browsable collection (inbox, settings categories, files) with the opened item's detail view ([List–detail specification](https://m3.material.io/foundations/layout/canonical-examples/list-detail)):

- **Compact (`< 600px`)**: Show the **list first**. Selecting a row opens its detail view in the same pane with a visible **Back** button that returns to the list positioned at the opened item.
- **Medium (two-pane) and Expanded+ (`>= 840px`)**: Display list and detail side by side, mark the active item in the list (`aria-current="true"` with `secondary-container` styling), and omit the single-pane Back button.
- **Resize and browser history rules**:
  - Widening from Compact while an item is open keeps that item active in the detail pane and marks its row in the list.
  - Narrowing from two panes while an item is open keeps the detail view visible and exposes the Back button again.
  - When **no item is selected**, keep the list visible on Compact and show a calm empty state in the two-pane detail slot (never render meta-narration or instructions about how the UI works).
  - During **bulk multi-selection**, keep the list and active selections visible across resizes.
  - **Resizing alone must never push a browser history entry** (never call `history.pushState` inside resize or breakpoint observers).
- **Verification test (`360px ↔ 1280px`)**: At `360px`, open the second list item, widen to `1280px` and confirm row 2 stays selected with its detail open, narrow back to `360px`, and click **Back** once to confirm the list returns at row 2. Repeat with no item selected.

### Supporting pane

Allocates roughly two-thirds of the width to the primary task (document editor, audio/video player, canvas) and one-third to contextual inspector controls that only make sense alongside it. Keep them co-planar on Expanded+ and collapse supporting controls into a dismissible bottom sheet or tab on Compact.

## Bento dashboards and embedded widgets

- **Multi-column bento dashboards**: Compose genuine multi-card telemetry pacing rather than leaving a single lonely KPI rectangle on an empty background. Pair an expressive priority metric card (`28px` corner radius, `tabular-nums`, unit and period beside the figure) with supporting chart or breakdown cards and a detailed activity table inside an `overflow-x: auto` scroll wrapper. Vary grid spans cleanly on Medium+ and stack into a single column at `360px`.
- **Container-query embedded widgets**: Scope embedded widgets inside a dedicated root container with `container-type: inline-size` so `@container` rules respond to narrow (`280px`) and wider (`400px`) host slots regardless of the outer browser viewport width. Focus on one clear primary control, stable numeric readouts (`tabular-nums`), and zero leakage into surrounding host styles.

## Incompatible layout combinations

- **Never show a bottom navigation bar and a bottom toolbar simultaneously** ([Toolbars guidelines](https://m3.material.io/components/toolbars/guidelines)). Keep bottom navigation on top-level views and swap it out for a contextual toolbar on editor or detail views.
- **Never combine a FAB menu with a toolbar or a navigation rail** ([FAB menu guidelines](https://m3.material.io/components/fab-menu/guidelines)). A FAB menu (`2–6` actions) opens only from a standalone regular, medium, or large FAB.
