---
name: material-3-expressive
description: >
  Design and build authentic Material 3 Expressive (M3E / MD3 / Material Design 3 / Material You) web interfaces—including web apps, landing pages, dashboards, embedded widgets, and component updates in React, Next.js, Tailwind CSS, Vue, Svelte, or vanilla HTML/CSS/JS. Use when asked for Material Design 3, M3E components (split buttons, button groups, floating toolbars, wavy progress, loading indicators, sliders, search, pickers), HCT dynamic color palettes, or tonal surface theming. Skip for native Android Jetpack Compose, Flutter, or explicitly requested non-Material systems like shadcn/ui.
license: MIT
compatibility: Works across React, Next.js, Tailwind v4, Vue, Svelte, and static HTML/CSS/JS. Loads Google Fonts (Google Sans Flex, Roboto Flex, Material Symbols Rounded) online with clean system fallbacks offline; optional Node.js 20+ runs scripts/generate-theme.mjs.
---

# Material 3 Expressive for the Web

Build Material 3 Expressive web interfaces with unmistakable typographic authority,
stepped tonal surfaces, tactile shape tension, spring-driven choreography, complete
interaction states, and clean native accessibility across React, Next.js, Tailwind CSS
v4, Vue, Svelte, and static HTML/CSS/JS.

## 1. Commit to the Material 3 Expressive aesthetic

### Variable geometric typography and rounded icons (online-first)

- Load `Google Sans Flex` (`opsz,wght,ROND`), `Roboto Flex` (`GRAD,opsz,wdth,wght`),
  and `Material Symbols Rounded` (`opsz,wght,FILL,GRAD`) from Google Fonts by default,
  setting `font-optical-sizing: auto` and purposeful `ROND` (`0..100`) on display headings
  so typography and rounded containers harmonize cleanly, falling back to system sans
  when offline.
- Drive unmistakable hierarchy with heavy emphasized display weights (`600–800`), tight
  display tracking (`-0.02em` to `-0.04em`), `font-variant-numeric: tabular-nums` on
  numbers and live timers, and sentence-case UI labels.
- Do **not** default M3E pages to Georgia or Times serif unless the brief explicitly
  requests serif editorial styling.
- Stick to one icon family (**Material Symbols Rounded**), toggling `"FILL" 0` →
  `"FILL" 1` on selected navigation items and active toggle icons.

### True tonal surface tiers, scheme fit, and confident chromatic blocking

- Replace heavy drop shadows and `1px` gray card borders with M3E's five stepped
  `surface-container` roles (`lowest`, `low`, `default`, `high`, `highest`).
- **Choose the scheme wisely**: Use `--scheme tonal-spot` when calm, near-neutral light
  surfaces and dialogs are wanted—**especially on green, teal, or cyan brand seeds**
  where `2025` `--scheme expressive` turns `surface` and `surface-container-high` dialogs
  bright mint/aqua. Use `--scheme expressive` (CLI default) or `--scheme vibrant` for
  bold rotated accents and tinted editorial blocks, and use `*-fixed` / `*-fixed-dim` or
  `surface-dim` / `surface-bright` roles when cross-theme constancy or guaranteed relative
  surface luminance is needed.
- **Light vs. Dark elevation direction**:
  - In light mode, `surface-container-lowest` (`#ffffff`) lifts cleanly with `level1`
    above `surface`, while `low → highest` step subtly darker.
  - In dark mode, elevated cards, panels, and dialogs **MUST step lighter** than the
    outer canvas (`surface` outer shell → `surface-container-low` / `surface-container` /
    `surface-container-high` panes). Never place darker `surface` panes inside a lighter
    `surface-container` shell, and never use `#000000` `surface-container-lowest` inner
    wells inside dark cards.
- Spend `primary-container`, `secondary-container`, and contrasting `tertiary-container`
  boldly on focal hero blocks, vibrant toolbars, and primary accents instead of
  washed-out monochrome tints.

### Expressive shape tension, 35-shape silhouettes, and flicker-free button scale

- Contrast generous outer containers (`24px`–`32px`, or `48px` hero stages) with crisp
  `4px`–`8px` inner corners inside segmented lists and connected button groups.
- **Static pills vs. morphing interactive controls**: Reserve `9999px`
  (`--md-sys-shape-corner-full`) strictly for static, non-animating pills. For **any**
  control that morphs `border-radius` on press, toggle, or selection, use exact finite
  half-height (`calc(var(--_h) / 2)` — `16px` XS, `20px` S, `28px` M, `48px` L, `68px` XL;
  never `border-radius: 50%` and **never animate `border-radius` to/from `9999px`**), so
  Google's expressive overshoot spring produces smooth bounce instead of clamping negative
  values into `0px` square-corner flicker.
- Use purposeful **M3E 35-shape masks** (`arch`, `4/7/12-sided cookie`, `4-leaf clover`,
  `soft burst` via `clipPathUnits="objectBoundingBox"`) on hero artwork, portraits,
  avatars, or callout badges—never wrap dense paragraphs or data tables in abstract masks.
- Apply M3E's exact button heights—**XS `32px`**, **S `40px` default** (`16px`
  horizontal padding, not legacy `24px`), **M `56px`**, **L `96px`**, **XL `136px`**—at
  **intrinsic label widths** (`inline-flex`), plus full interaction states (`8%` hover,
  `10%` focus, `10%` pressed, `16%` dragged, `12%` disabled container / `38%` disabled
  content).

### Spring physics and live Web choreography

- Pair Google Web expressive curves (`spatial` overshoots on geometry/size/position;
  `effects` settles smoothly on color/opacity/shadow; split-button chevron rotates
  `180°` with crisp `standard` `350ms` motion).
- Implement authentic M3E Web transitions rather than instant state jumps: smooth
  finite-radius button corner morphs, **standard button-group `+15%` neighbor width
  push**, **connected button-group smooth checkmark reveal** (width + opacity + scale,
  never `display: none`), **`@starting-style` + `transition-behavior: allow-discrete`**
  enter/exit transitions on dialogs/sheets/menus/snackbars, switch handle `16 → 24 →
  28px` swelling, and lateral tab/navigation indicator motion.
- Keep post-focus state changes unmistakable via persistent corner morphs, container
  fills, `FILL 1` symbols, and synchronized ARIA attributes.

## 2. Concrete anti-slop guardrails (check before shipping)

- **No eyebrow kickers or decorative metadata pill walls**:
  - Start every section directly with `<h1>` or `<h2>`.
  - Never stack non-interactive rounded pills (dates, venues, free entry, seat counts,
    categories) under headlines or inside cards. Render non-interactive metadata as crisp,
    quiet `on-surface-variant` typography, reserving chips and pills for interactive
    controls or concise semantic status indicators.
- **No duplicate controls mirroring the same state**:
  - Never treat M3E components as a showcase checklist. Provide **one clear control per
    user decision**—if selectable cards already choose an item, do not place a redundant
    connected button group right above those cards.
- **No conflicting actionable cards + nested toggle buttons (and no border-soup)**:
  - Follow Material's Cards contract: either make the card itself the single accessible
    selector with a non-interactive status mark inside, or make the card non-clickable
    with an explicit inner action button—never nest a fighting toggle button inside an
    already-clickable card.
  - Prefer borderless elevated/tonal separation (`surface-container-lowest` + `level1` in
    light mode, `surface-container` in dark mode) over `1px` gray card borders.
- **No same-tier invisible controls inside overlays or panels**:
  - Never place `surface-container-high` unselected buttons, chips, or search bars directly
    on a `surface-container-high` dialog or `surface-container` panel. Step surface tiers
    clearly (`secondary-container`, `surface-container-lowest`/`highest`, or `outlined`)
    and override browser `:-webkit-autofill` backgrounds inside filled inputs.
- **No prompt-leakage, `50/50` split-hero reflex, nested card cages, or duplicate nav CTAs**:
  - Match the opening viewport to the product, place supplied artwork cleanly without a
    second card frame, keep at most one primary CTA per focal section, and use quiet
    low-emphasis header theme toggles (`standard` or `tonal`, never bright white fills in
    dark mode).

## 3. Workflow

1. **Inspect context, stack, and content**:
   - On an existing screen or reference, inspect the live view across target widths and
     states to capture type hierarchy, surface stepping, and control emphasis while keeping
     working framework code intact.
   - On a new surface, tailor layout, hero vs. workspace opening, and color scheme
     (`tonal-spot` / `expressive` / `vibrant` / `fidelity`) to the actual seed, subject,
     and wording.
2. **Generate tokens and load M3E foundations**:
   - Include [m3e-tokens.css](assets/m3e-tokens.css) (or Tailwind v4 `@theme`), run
     [scripts/generate-theme.mjs](scripts/generate-theme.mjs) for custom seeds, and load
     `Google Sans Flex`, `Roboto Flex`, and `Material Symbols Rounded` in `<head>`.
3. **Compose expressive layout and tonal surface hierarchy**:
   - Apply M3E scaffold breakpoints, canonical layouts (`Feed`, `List-detail` resize
     persistence, `Supporting pane`), Bento pacing, or `container-type: inline-size`
     widgets while preserving clean light/dark tonal tiers and single-control clarity.
4. **Implement authentic M3E controls and Web choreography**:
   - Pick only the controls required for the task ([Buttons](references/components.md#buttons),
     [Split buttons](references/components.md#split-buttons), [Standard](references/components.md#standard-button-groups)
     and [Connected button groups](references/components.md#connected-button-groups),
     toolbars, segmented lists, sliders, search, pickers, wavy progress, switches) with
     finite-radius spring morphs, real transition choreography, and WAI-ARIA keyboard
     contracts.
5. **Render, interact, and visually audit every state**:
   - Open the built UI at `360px` and `1280px` (or `280px`/`400px` embed slots) in light
     mode, dark mode, keyboard navigation, and `prefers-reduced-motion: reduce`.
   - **Actively exercise interactions**: open every `<dialog>`, menu, and sheet; press and
     click buttons, toggles, and groups to verify smooth finite-radius bounce (zero `0px`
     corner flicker), visible contrast inside `surface-container-high` dialogs, autofill-safe
     inputs, and persistent ARIA/visual state; fix every defect before finishing, or report
     explicitly if no browser tool is available.

## 4. Reference index

| Decision | Open |
| --- | --- |
| Visual priority, no-duplication clarity, breakpoints, `List-detail` resize rules, Bento & embeds | [Layout and composition](references/layout-and-composition.md) |
| Seed themes, `2025` scheme selection, `*-fixed` & add-on surface roles, overlay contrast separation | [Color and surfaces](references/color-and-surfaces.md) |
| Variable fonts & content writing, finite-radius CSS overshoot fix, interaction states, Web spring choreography | [Type, shape and motion](references/type-shape-and-motion.md) |
| All M3E components (`Sliders`, `Search`, `Pickers`, `Button groups`, `Cards`, `Dialogs`), specs & traps | [Components by purpose](references/components.md) |
| React/Next/Tailwind/Static/Embed integration, targets, focus, contrast, autofill, RTL & live overlay audit | [Web implementation](references/web-implementation.md) |

Foundation tokens: [m3e-tokens.css](assets/m3e-tokens.css) · Theme generator: [generate-theme.mjs](scripts/generate-theme.mjs).
For native Android Jetpack Compose, use the `material-3-compose` skill if installed, or
see [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3).
