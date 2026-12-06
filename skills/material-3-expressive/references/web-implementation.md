# Web implementation and verification

Use this guide to integrate the tokens, preserve working controls and refine the rendered screen.

## Multi-stack integration

When updating an existing application, preserve its working components, design tokens, and event handlers, applying only the Material 3 Expressive roles, shapes, and states you need in the host framework's native idiom:

- **Static HTML and vanilla CSS**:
  - Run `node "<skill-dir>/scripts/init-web.mjs" --detect` in existing workspaces first; for blank or vanilla projects, run `init-web.mjs` (optionally with `--components cards,switches,sliders,sheets` to include only needed CSS partials).
  - Load [m3e-tokens.css](../assets/m3e-tokens.css), the generated theme, and [m3e-components.css](../assets/m3e-components.css) as in the initialized page. The component stylesheet loads the [bundled font faces](../assets/fonts/type.css) from relative paths.
  - Color roles use Baseline CSS `light-dark(...)` driven by `color-scheme: light dark` and explicit `[data-theme="light"]` / `[data-theme="dark"]` overrides on `:root` (or your widget root).
- **Tailwind CSS v4, React, Next.js, Vue, and Svelte**:
  - Run `generate-theme.mjs --format tailwind` to emit both `--md-sys-color-*` custom properties and a Tailwind v4 `@theme` block mapping `--color-*` utilities. For React + Tailwind v4, install Light-DOM M3E TSX components from the static shadcn registry at `https://joegibes.github.io/m3-skill/r/` (see [external libraries](external-libraries.md)).
  - Load fonts via `next/font/google` or `<link>`, and bind `aria-pressed`, `aria-checked`, and `aria-expanded` directly to component state (`useState`, signals, reactive props) rather than mutating DOM attributes globally.
- **Embedded host widgets (`--root .m3e`)**:
  - Generate isolated color tokens with `--root .m3e` (or a host-safe wrapper selector), scope base resets (`box-sizing`, margin resets, `:focus-visible`) strictly inside `.m3e`, and apply `container-type: inline-size` on the widget root so `@container` rules adapt cleanly between `280px` and `400px` host slots regardless of browser viewport width.
  - Support host theme matching or toggling via `[data-theme="light"]` / `[data-theme="dark"]` on `.m3e`, and verify that ordinary host buttons beside the widget keep their original appearance and keyboard behavior unchanged.
- **Optional Web Components**:
  - When custom elements fit the codebase, consider community MIT Material 3 Expressive components ([`@m3e/web`](https://github.com/matraic/m3e)) or baseline M3 [`@material/web`](https://github.com/material-components/material-web) (note that `@material/web` is in maintenance mode and omits Material 3 Expressive spring physics, split buttons, and shape morphing).

## Native semantics and WAI-ARIA keyboard behavior

Start with native HTML elements (`<button type="button">` for commands, `<a href="...">` for destinations, native `<input type="checkbox">` and `<input type="radio">` inside switches, checkboxes, and radios, and `<dialog>` with `showModal()` for native `Escape` dismissal and `::backdrop` scrims):

- **Split buttons (WAI-ARIA Menu Button pattern)**:
  - Give the leading command button and trailing menu trigger separate accessible names (for example `"Send"` and `"More send options"`), with `aria-haspopup="menu"` and `aria-expanded="false"|"true"` on the trigger ([WAI Menu Button APG](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)).
  - Put `role="menu"` on the popup menu and `role="menuitem"` on each enabled option: `Enter`, `Space`, or `ArrowDown` on the trigger opens the menu and moves focus to the first enabled item; `ArrowUp` opens to the last item; `ArrowDown`/`ArrowUp`/`Home`/`End` navigate items; `Escape` or activating an item closes the menu and **restores keyboard focus directly to the trigger**; `Tab` closes the menu without trapping focus.
- **Connected button groups**:
  - Use a labeled group of same-name native radios for an exclusive choice. Their checked state and arrow-key behavior already track the value.
  - Multi-select toggle groups use `aria-pressed="true"|"false"` on each button, where arrow keys move focus across options until `Space` or `Enter` toggles the focused button ([Material button-group accessibility](https://m3.material.io/components/button-groups/accessibility)).

## Time and changing records

Store event times as timestamps. A list, focal reading and detail view should render the same record against the same clock. For an offline demo, create a sample schedule once and let elapsed time drive it. Refresh reads the current data again. A refresh click does not advance the clock.

```js
function upcoming(records, now = Date.now()) {
  return records
    .filter(record => record.dueAt > now)
    .sort((a, b) => a.dueAt - b.dueAt)
    .map(record => ({ ...record, minutesLeft: Math.ceil((record.dueAt - now) / 60_000) }));
}
```

Update time-dependent views while open and when the document becomes visible again. When a chosen action schedules a reminder, keep its trigger time separate from the event. Deliver it once when the clock crosses that time. Canceling or disabling it removes the pending reminder. During browser review, advance across the deadline without touching Refresh. Check the list, open detail and promised event, then navigate away and back.

## Control layout

Give compact controls room for a 48px touch target. Keep focus rings outside clipped state layers. Let labels take their natural height and change the row layout when the longest selected label and icon no longer fit. Use logical spacing properties and retain reduced-motion behavior from the component recipes.

## Refine the rendered screen

1. Capture the actual interface at 390×844 and at desktop width (for example 1440×900), in light and dark. Open the principal overlay or selected detail and capture that state too. For a widget, also inspect its narrowest supported host slot.
2. Look at the captures side by side. Identify the subject, the main value or action, and the related content that sits together on a surface below the title. Compare the controls with the [component catalog](components.md) and [external libraries](external-libraries.md) for label alignment, proportions, shape and spacing. Inspect the longest choice in its selected state, where the checkmark takes space. Remove subtitles and decorative marks.
3. Make at least one concrete visual improvement based on what the captures show. For example, strengthen the tonal difference between a sheet and its control group, or reflow a clipped preset row. Capture the same sizes, themes and interaction states again. Compare the result with the first captures and continue if the issue remains.
