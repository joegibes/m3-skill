# Components by purpose

Select each Material 3 Expressive control strictly by what the person on the screen is trying to do (one clear control per decision—never duplicate controls mirroring the same state), apply the documented Material 3 Expressive deltas, choreography, and Web corner rules, avoid Web implementation traps, and use the local recipes for measurements and behavior.

## Intent routing and earlier Material components

| What the person is trying to do | Control to choose | Earlier Material component |
| --- | --- | --- |
| Run a single command or toggle a setting | [Buttons](#buttons) · [Icon buttons](#icon-buttons) | — |
| Run a primary action with alternative options | [Split buttons](#split-buttons) | — |
| Run or press-select related commands with dynamic spacing | [Standard button groups](#standard-button-groups) | — |
| Pick one (`radio`) or multiple (`toggle`) compact options | [Connected button groups](#connected-button-groups) | [Segmented buttons](https://m3.material.io/components/segmented-buttons/overview) |
| Pick a continuous, stepped, or min–max range value | [Sliders](#sliders) | Legacy discrete ticks without stops |
| Filter or query a dataset or navigation catalog | [Search](#search) | Baseline search bar |
| Frame top app titles and page actions | [App bars](#app-bars) | Baseline medium/large app bars |
| Switch between 3–5 top-level destinations | [Navigation bar](#navigation-bar) · [Navigation rail](#navigation-rail) | [Navigation drawer](https://m3.material.io/components/navigation-drawer/overview) |
| Act on the current screen or edit selection | [Toolbars](#toolbars) | Bottom app bar |
| Trigger a screen-wide creation or primary action | [FABs, Extended FABs, and FAB menu](#fabs-extended-fabs-and-fab-menu) | `40dp` / `surface` FAB, Speed dial |
| Scan or pick rows in a collection, or open actions | [Lists](#lists) · [Menus](#menus) | — |
| Wait briefly or track measured progress | [Loading indicator and progress indicators](#loading-indicator-and-progress-indicators) | Circular spinner (`< 5s` waits) |
| Pick dates/times, fill inputs, frame cards, confirm, notify | [Everyday Web controls](#everyday-web-controls) | — |

## Buttons

Use `<button type="button">` for commands (with `aria-pressed` for persistent toggles) and `<a href="...">` for Web destinations ([Guidelines](https://m3.material.io/components/buttons/guidelines) · [Specs](https://m3.material.io/components/buttons/specs)):

- **Official 5-size dimensions, padding, and finite Round/Square/Pressed corners**:
  **Always define resting Round pills via `calc(var(--_h) / 2)` (never animate to/from `9999px`)** so `spatial-fast` (`cubic-bezier(0.42, 1.67, 0.21, 0.90)`) never overshoots into `0px` square flicker:

| Size | Min height (`--_h`) | Inline padding | Round resting | Square / Checked | Pressed morph | Type role |
| --- | --- | --- | --- | --- | --- | --- |
| **XS** | `32px` | `12px` | `16px` (`calc(var(--_h)/2)`) | `12px` | `8px` | `label-large` / `plain` |
| **S** *(default)* | `40px` | **`16px`** *(not legacy `24px`)* | `20px` | `12px` | `8px` | `label-large` / `plain` |
| **M** | `56px` | `24px` | `28px` | `16px` | `12px` | `title-medium` |
| **L** | `96px` | `48px` | `48px` | `28px` | `16px` | `headline-small` / `brand` |
| **XL** | `136px` | `64px` | `68px` | `28px` | `16px` | `headline-large` / `brand` |

- **Five color styles**: **Filled** (`primary` / `on-primary`), **Tonal** (`secondary-container` / `on-secondary-container`), **Elevated** (`surface-container-low` / `primary` + `level1` shadow), **Outlined** (`1px outline-variant` border / `on-surface-variant`), and **Text** (`primary` on transparent, `12px` horizontal padding). **Disabled state**: `12%` `on-surface` container + `38%` label/icon opacity.
- **Intrinsic label width rule**: Keep sentence-case labels sized to their content (`inline-flex`). A connected group fills its capped row. A narrow form submit may span its field column.
- **Command vs. Toggle shape & color emphasis**: Pressing morphs corners to the Pressed column and springs back on release. Secondary option toggles (`aria-pressed="true"`) persistently flip Round ↔ Square (`20px → 12px` on S) and shift fill (`filled`: `surface-container` → `primary`; `tonal`: `secondary-container` → `secondary`; `outlined`: transparent → `inverse-surface` / `inverse-on-surface`) and remain marked after focus moves away. When one toggle serves as the screen's **primary command**, keep `primary` / `on-primary` emphasis at rest and morph to square `primary-container` when active. Keep header theme toggles low-emphasis (`standard` or `tonal`—never bright white fills in dark mode).

## Icon buttons

Available across `XS 32px` to `XL 136px` in three widths (`narrow` / `default` / `wide`: **S `40px`** uses `32 / 40 / 52px`; **M `56px`** uses `48 / 56 / 72px`) and `filled`, `tonal`, `outlined`, and `standard` styles ([Guidelines](https://m3.material.io/components/icon-buttons/guidelines) · [Specs](https://m3.material.io/components/icon-buttons/specs)). Always provide an explicit `aria-label` + plain hover tooltip, use finite `calc(var(--_h) / 2)` ↔ `12px`/`16px` morphs + `"FILL" 0 → 1` on toggles, and keep the `48×48px` `::after` hit target unclipped (`overflow: visible` on the outer button).

## Split buttons

Pairs a leading command button with a trailing menu trigger separated by a `2px` (`--md-sys-spacing-25`) gap ([Guidelines](https://m3.material.io/components/split-button/guidelines) · [Specs](https://m3.material.io/components/split-button/specs)):

- **Four color configurations only**: `filled`, `tonal`, `outlined`, and `elevated` (**no `text` split button**; colors never invert when the menu opens).
- **Asymmetric leading padding and optical chevron offsets**: Leading buttons use asymmetric padding at **XS (`32px`)** (`12px` start / `10px` end) and **S (`40px`)** (`16px` start / `12px` end), with `4px` inner corners (`8–12px` pressed). Trailing chevrons shift inward at rest (`-1px` XS/S, `-2px` M, `-3px` L, `-6px` XL).
- **Behavioral and motion contract**: Clicking the leading button runs the command once and closes any open menu. Clicking the trailing trigger opens the menu (`aria-expanded="true"`), morphs its inner corners to finite half-height (`calc(var(--_h) / 2)`), centers the chevron, and rotates it **`180°` using `--md-sys-motion-standard-spatial-fast` (`350ms`, no expressive bounce)**. Implement WAI-ARIA Menu Button keyboard navigation (`Escape` closes and restores focus to the trigger).

## Standard button groups

Groups `2–5` related action or toggle buttons with gaps protecting `48px` targets: **`18px`** (XS), **`12px`** (S), and **`8px`** (M–XL) ([Guidelines](https://m3.material.io/components/button-groups/guidelines) · [Specs](https://m3.material.io/components/button-groups/specs)). Avoid `text` buttons or `standard` icon buttons here.

- **Required `+15%` neighbor-push animation**: Pressing a button (via pointer or keyboard) expands its width **`+15%`** while immediate neighbors absorb the delta (`-7.5%` each when centered between two neighbors, or `-15%` from the single adjacent neighbor, floored at `>= 40px` / min label width) using `--md-sys-motion-spatial-fast`, then springs back on release. When toggled, individual buttons morph Round ↔ Square (`20px ↔ 12px` on S, `8px` pressed—finite radii only!). Disable width expansion under `prefers-reduced-motion: reduce`.
- **Great for compact form/modal pickers**: Standard button groups shine on time slots, guest counts, and related toggles where playful neighbor physics elevate interaction without duplicating card grids.

## Connected button groups

Prefer this over the baseline segmented button, which is no longer recommended, for **2–5 related mutually-exclusive (`role="radiogroup"`) or multi-select (`aria-pressed`) choices** joined with a tight **`2px` gap** ([Guidelines](https://m3.material.io/components/button-groups/guidelines) · [Specs](https://m3.material.io/components/button-groups/specs) · [Accessibility](https://m3.material.io/components/button-groups/accessibility)):

- **No neighbor width push, finite spring corner morphs**: Connected button groups **never** push or squeeze adjacent button widths. Keep uniform color styling across the group, full-pill finite outer ends (`calc(var(--_h) / 2)`), size-scaled inner corners (`4px` XS, `8px` S/M, `16px` L, `20px` XL) softening on press (`4px`/`12px`/`16px`), and selected segments morphing all corners to finite half-height (`calc(var(--_h) / 2)`). Span the available row and cap the group on wider screens.
- **Unselected color separation rule (CRITICAL inside dialogs)**: Never style unselected connected buttons with `surface-container-high` when sitting inside a `surface-container-high` dialog! Use **`secondary-container` / `on-secondary-container`** (selected: `secondary` / `on-secondary`), **`surface-container-lowest`** (light) / **`surface-container-highest`** (dark) (selected: `primary` / `on-primary`), or **`outlined`** (`1px solid outline-variant`).
- **Animated checkmark reveal (NO `display: none`)**: Reveal checkmarks smoothly by animating `width`, `margin-inline-end`, `opacity`, and `transform: scale()` across `--md-sys-motion-spatial-fast` + `effects-fast` so the segment glides open organically when selected instead of jumping abruptly.
- **Zero redundant duplication**: Never place a connected button group directly above selectable cards representing the exact same choice.

## Sliders

For track/handle size pairs, gaps, endpoint contrast, roles and the working native range recipe, read [Sliders](sliders.md).

## Search

Provides query navigation and filtering via a `56px` capsule **Search bar** expanding into a docked or full-screen **Search view** ([Guidelines](https://m3.material.io/components/search/guidelines) · [Specs](https://m3.material.io/components/search/specs)):

- **Surface & size rule**: Responsive `360–720px` width, `56px` height, `28px` finite capsule corners (`calc(var(--_h) / 2)`), `surface-container-high` fill with leading search icon and `on-surface-variant` placeholder. **Accessibility placement warning**: never place a `surface-container-high` search bar directly on `surface-container`—keep `surface` or `surface-container-lowest` behind it for clear separation.

## App bars

Top app bars frame screen identity, back navigation, and top-level actions ([Guidelines](https://m3.material.io/components/app-bars/guidelines) · [Specs](https://m3.material.io/components/app-bars/specs)). Use **`surface`** at rest transitioning smoothly to **`surface-container`** on scroll across compact small, medium (`112px` without subtitle), and large (`120px` without subtitle) flexible variants.

## Navigation bar

Bottom navigation for **3–5 top-level destinations** at `64px` height on `surface-container` with `level2` elevation ([Guidelines](https://m3.material.io/components/navigation-bar/guidelines) · [Specs](https://m3.material.io/components/navigation-bar/specs)). Active items show a `56×32px` indicator on a vertical item (`40px` horizontal item on Medium) in `secondary-container` / `on-secondary-container`, toggle `"FILL" 0 → 1`, and color active `label-medium` text in **`--md-sys-color-secondary`**. Never show alongside a bottom toolbar.

For a single screen, omit bottom navigation. In a compact multi-view app use one distinct 24dp Material Symbol per destination and keep its label visible. Give all destinations equal width. Center the selected icon inside a **horizontal pill behind the icon only**, with the label 4dp beneath. Keep the active label outside the pill in secondary and the inactive icon and label in on-surface-variant. Use label-medium (12/16). Link to each implemented view with its real URL and identify the current link with aria-current="page". At medium widths the flexible bar can put the icon and label side by side in a 40dp-high indicator, with space at the ends. Account for the bottom safe-area inset outside the 64dp bar.

## Navigation rail

Replaces `NavigationDrawer` for **3–5 top-level destinations** on Medium+ screens ([Guidelines](https://m3.material.io/components/navigation-rail/guidelines) · [Specs](https://m3.material.io/components/navigation-rail/specs)): `80–96px` collapsed on `surface`, or `220–360px` expanded with `56px` pills (`surface` standard or `surface-container` modal + `16px` outer corner + `32%` scrim).

## Toolbars

Replaces `BottomAppBar` for contextual page or selection actions ([Guidelines](https://m3.material.io/components/toolbars/guidelines) · [Specs](https://m3.material.io/components/toolbars/specs)): **Docked** (`64px`, `0px`, `surface-container`) or **Floating** (`64px`, finite capsule ends, `16–24px` margin, `level3`) in **Standard** (`surface-container`) or **Vibrant** (`primary-container` + optional `tertiary-container` FAB). Can remain fixed, slide off-screen, or collapse cleanly into a single primary FAB on scroll without stutter. Never show with a bottom navigation bar or FAB menu.

## FABs, Extended FABs, and FAB menu

Use `56px` (`16px` corner), `80px` (`20px`), or `96px` (`28px`) in accented `primary-container` (`level3` → `level4` hover; never `40dp` small or neutral `surface` FABs) ([FAB specs](https://m3.material.io/components/floating-action-button/specs) · [Extended FAB specs](https://m3.material.io/components/extended-fab/specs) · [FAB menu specs](https://m3.material.io/components/fab-menu/specs)). A **FAB menu** (replacing speed dials) springs `2–6` `56px` pill rows upward from a standalone FAB while engaging/morphing the trigger into a `56×56px` close button (`primary`/`secondary`/`tertiary`). Never open from an Extended FAB or combine with a toolbar/navigation rail.

## Lists

Expressive segmented rows with a `2px` gap (`surface` fill, `4px` inner / `16px` outer corners, `56/72/88px` min-heights) morphing hovered (`surface-container-high`) and selected (`aria-current="true"` → `secondary-container` / `on-secondary-container`) rows to `12px` corners with `-3px` inset focus outlines ([Guidelines](https://m3.material.io/components/lists/guidelines) · [Specs](https://m3.material.io/components/lists/specs)).

## Menus

Temporary overlay lists (`16px` radius, `level2`, `4px` padding, `2px` gap) in Standard (`surface-container-low`, `tertiary-container` selected) or Vibrant (`tertiary-container`, `tertiary` selected), items morphing `8px → 12px` with WAI-ARIA `role="menu"` / `role="menuitem"` ([Guidelines](https://m3.material.io/components/menus/guidelines) · [Specs](https://m3.material.io/components/menus/specs)).

## Loading indicator and progress indicators

Use the `48px` morphing 7-shape loading indicator (`38px` silhouette in `primary` / `primary-container`) for unknown `200ms–5s` waits; use flat (`4/8px`) or **wavy** (`10px` height, `3px` amplitude, `40px`/`20px` wavelength, `primary` active stroke + `secondary-container` track + **`4px` trailing stop dot**) progress for known `%` or `> 5s` waits ([Loading specs](https://m3.material.io/components/loading-indicator/specs) · [Progress specs](https://m3.material.io/components/progress-indicators/specs)). Freeze rotation under reduced motion.

## Everyday Web controls

- **Cards and actionable tiles**. See [variants and state pairs](cards-and-tiles.md).
- **Modal bottom sheets**. See [sheet geometry and dismissal](sheets-and-dialogs.md#modal-bottom-sheet).
- **Basic dialogs**. See [dialog surface and confirmation](sheets-and-dialogs.md#basic-dialog).
- **Text fields** ([Guidelines](https://m3.material.io/components/text-fields/guidelines) · [Specs](https://m3.material.io/components/text-fields/specs)): `56px` min-height in **Filled** (`surface-container-highest`, `4px` top corners, `1px → 2px primary` bottom line) or **Outlined** (`1px outline → 2px primary`), with explicit inline error helper text. **Web autofill trap**: override browser `input:-webkit-autofill` backgrounds using `-webkit-box-shadow: 0 0 0 1000px var(--md-sys-color-surface-container-highest) inset;` and `-webkit-text-fill-color: var(--md-sys-color-on-surface);` so Chrome/Edge autofill never paints jarring pale-blue/lavender blocks.
- **Switches**. See [track and thumb states](switches.md).
- **Checkbox & Radio button** ([Checkbox specs](https://m3.material.io/components/checkbox/specs) · [Radio specs](https://m3.material.io/components/radio-button/specs)): `18×18px` (`2px` corner) checkbox and `20×20px` radio inside `40px` state layers and `48×48px` hit targets (`role="radiogroup"` arrow keys).
- **Date & Time pickers** ([Date pickers](https://m3.material.io/components/date-pickers/overview) · [Time pickers](https://m3.material.io/components/time-pickers/overview)): **Docked**, **Modal**, and **Modal input** date pickers plus dial or keyboard time inputs (`surface-container-high`, `28px` modal dialog, `primary` active day/clock highlight); pair accessible native/dialog inputs with M3E text fields and button-group format toggles.
- **Chips, Tabs, Badges, Snackbars, Tooltips, Carousel, Dividers**: `32px` height / `8px` corner interactive Chips (`48px` hit target; [Specs](https://m3.material.io/components/chips/specs)); Primary (`48/64px`, `3px` `primary` pill indicator sliding with `spatial-fast`) & Secondary Tabs ([Specs](https://m3.material.io/components/tabs/specs)); `6px`/`16px` icon Badges ([Specs](https://m3.material.io/components/badges/specs)); `inverse-surface` / `inverse-on-surface` Snackbars animating via `@starting-style` ([Specs](https://m3.material.io/components/snackbar/specs)); `4px` `inverse-surface` Plain / `12px` `surface-container` Rich Tooltips ([Specs](https://m3.material.io/components/tooltips/specs)); `28px` Carousel tiles with `8px` gap + **Show all** access ([Specs](https://m3.material.io/components/carousel/specs)); `1px` `outline-variant` Dividers ([Specs](https://m3.material.io/components/divider/specs)).
