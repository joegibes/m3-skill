# Type, shape and motion

Use this guide to load Google's variable fonts and rounded symbols online-first, write clear UI copy, map Material's 30-style type scale, avoid Web capsule and `9999px` overshoot-flicker traps, apply all six interaction states cleanly, use the 35-shape library on media, and implement Google Web spring choreography.

## Online-first typography, variable axes, and content writing

The component stylesheet loads Latin variable subsets of Google Sans Flex and Roboto Flex locally. Use the brand role for the subject and the plain role for controls. It also includes the [offline Material Symbols Rounded masks](../assets/icons/symbols.css). Use the following optional Google Fonts setup for other scripts, axes or symbols required by the product. Keep system fallbacks for uncovered glyphs. [Typography overview](https://m3.material.io/styles/typography/overview) · [Icons overview](https://m3.material.io/styles/icons)

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght,ROND@6..144,1..1000,0..100&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto+Flex:GRAD,opsz,wdth,wght@-200..150,8..144,25..151,100..1000&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-25..200&display=swap">
```

- **Variable-font axis rules and traps**:
  - Google describes six design axes for the Google Sans Flex family, including grade. The published Google Fonts file lists ROND, opsz, slnt, wdth and wght. The request above exposes only its requested axes. Use ROND on display type when loaded; apply GRAD only with a font file and request that support it. [Family design](https://design.google/library/google-sans-flex-font) · [Distributed font metadata](https://github.com/google/fonts/blob/main/ofl/googlesansflex/METADATA.pb)
  - **`Roboto Flex`** exposes `GRAD, opsz, wdth, wght, slnt` (supporting `GRAD -200..150` for subtle dark-mode optical grade tuning).
  - **Google Fonts CSS2 strips omitted axes** from the delivered `.woff2` binary—always keep every axis you animate or set inside the `<link>` query.
- **Voice, script sizing, and UI writing** ([Content design](https://m3.material.io/foundations/content-design/overview)):
  - Drive clear hierarchy with emphasized display weights (`600–800`), tight display tracking (`-0.02em` to `-0.04em`), `font-variant-numeric: tabular-nums` on timers, prices, and metrics, a `40–60ch` prose measure, and script-friendly `line-height` tokens (`1.25–1.5`) so tall accents or non-Latin scripts never clip. Do **not** default M3E pages to Georgia or Times serif unless explicitly requested.
  - Write concise, specific-verb button labels (*Reserve tasting flight*, *Save draft*) and echo the same verb in confirmations and snackbars; pair error borders with brief corrective inline text; write descriptive `alt` text for meaningful imagery and `aria-hidden="true"` on decorative SVGs.
- **Single rounded icon family**: The bundled SVG paths give the same glyph at first render without a font download. For a larger vocabulary or variable fill, Use **Material Symbols Rounded** consistently across the interface, toggling `font-variation-settings: "FILL" 0` → `"FILL" 1` on active icons ([Material Symbols guide](https://developers.google.com/fonts/docs/material_symbols)). **Note on animating `FILL`**: CSS smoothly interpolates `font-variation-settings: "FILL"` **only when keeping the same icon glyph** (or cross-fading two stacked `<span>` icons); swapping `textContent` between two different ligature names snaps glyphs instantly even with a transition declared.

Give the subject or principal reading one display or headline role. Set section names in title type, values in body type and controls in label type. Keep a unit close to its number and line up labels for comparison. Show shape hierarchy through a generous group perimeter, tighter interior corners and a distinct selected silhouette. Use these differences on useful content and controls. Omit subtitles and ornamental glyphs.

## The 30-style M3E type scale

Material 3 Expressive defines **30 type styles**: 15 **baseline** styles (`--md-sys-typescale-<role>-{size, line-height, weight, tracking}`) plus 15 **emphasized** weight variants (`--md-sys-typescale-emphasized-<role>-weight`) defined in [m3e-tokens.css](../assets/m3e-tokens.css) ([Type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens)):

- **Brand typeface (`--md-ref-typeface-brand`)**: Assigned to `display-large/medium/small` (`57px`, `45px`, `36px`; `400 → 600`), `headline-large/medium/small` (`32px`, `28px`, `24px`; `400 → 600`), `title-large` (`22px`; `400 → 600`), as well as **Large (`96px`)** and **Extra-large (`136px`)** buttons and Large Extended FABs. Use `clamp()` on large display headlines so they fit cleanly at `360px` phone width.
- **Plain typeface (`--md-ref-typeface-plain`)**: Assigned to `title-medium/small` (`16px`, `14px`; `500 → 700`), `body-large/medium/small` (`16px`, `14px`, `12px`; `400 → 500`), `label-large/medium/small` (`14px`, `12px`, `11px`; `500 → 700`), and **XS–M** component labels.

## Corner scale, capsules, and the `9999px` CSS overshoot-flicker trap

Material 3 Expressive pairs generous outer containers (`24–48px`) with crisp inner corners (`4–12px`) across its 10-step corner scale (`none` `0px`, `extra-small` `4px`, `small` `8px`, `medium` `12px`, `large` `16px`, `large-increased` `20px`, `extra-large` `28px`, `extra-large-increased` `32px`, `extra-extra-large` `48px`, `full` `9999px`; [Shape overview](https://m3.material.io/styles/shape/overview)):

- **Why `9999px` flickers square on click (CRITICAL CSS MATH)**:
  - Native Compose resolves `CircleShape` to exact `height / 2` pixels (`20px` on a `40px` S button) before running a spring.
  - On the Web, using `--md-sys-shape-corner-full` (`9999px`) **while animating `border-radius` with Google's expressive overshoot curve `cubic-bezier(0.42, 1.67, 0.21, 0.90)`** (~`1.30×` peak overshoot) breaks visually: animating `9999px → 12px` keeps the corner visibly round (> `20px`) for ~99% of the curve, then plunges past `0px` to `9999 + (12 - 9999) * 1.30 = -2984px` (clamped by CSS to **`0px` — a sharp 90° square flash!**) before snapping back to `12px`. Reversing `12px → 9999px` snaps to a pill in frame 1 with zero visible spring!
  - **Mandatory Web rule**: Reserve `9999px` strictly for **static** pills that never animate `border-radius`. On **every morphing button, icon button, switch, chip, and connected/standard button-group item**, set `--_h` and declare the resting round corner using finite half-height **`calc(var(--_h) / 2)`** (`16px` XS, `20px` S, `28px` M, `48px` L, `68px` XL). Then `20px → 8px` (pressed) or `20px → 12px` (selected) overshoots smoothly to `~9.6px` and settles to `12px` with **zero `0px` square flicker** in both directions!
- **Never use `border-radius: 50%` on non-square controls**: Percentages scale height and width separately and turn buttons into ovals. Always use `calc(var(--_h) / 2)` (morphing) or `9999px` (static).
- **Optical inner roundness & unclipped outer controls**: Compute concentric inner wells via `max(0px, calc(var(--outer-radius) - var(--padding)))`. Never put `overflow: hidden` on interactive controls (it clips `:focus-visible` and `48×48px` `::after` targets); clip inner decorative effects inside a child element (`overflow: hidden; border-radius: inherit; pointer-events: none`) instead.

## Interaction states foundation

Every interactive component in Material 3 honors six distinct states ([Interaction states](https://m3.material.io/foundations/interaction/states)):

| State | Container / content opacity & visual feedback |
| --- | --- |
| **Enabled** | Base role colors (`--md-sys-color-*`), resting corner radius |
| **Disabled** | **Container at `12%` opacity** (`--md-sys-state-disabled-container-opacity: 0.12` on `on-surface`) and **content (label & icon) at `38%` opacity** (`--md-sys-state-disabled-opacity: 0.38`), `pointer-events: none` / `disabled`, no elevation shadow |
| **Hover** | `8%` `currentColor` state-layer overlay on `::before` (`--md-sys-state-hover-opacity: 0.08`) |
| **Focus** | `10%` state-layer overlay (`--md-sys-state-focus-opacity: 0.10`) **plus** `3px` `:focus-visible` outline (`2px` outer offset, or `-3px` inset on full-bleed rows) |
| **Pressed** | `10%` state-layer overlay (`--md-sys-state-pressed-opacity: 0.10`) **plus** immediate finite-radius corner morph (`8px`/`12px`/`16px`) and optional bounded ripple inside a `pointer-events: none` inner layer |
| **Dragged** | `16%` state-layer overlay (`--md-sys-state-dragged-opacity: 0.16`) plus lifted elevation (`level3–4`) on reorderable cards or sheet drag handles |

## Motion physics and Web spring choreography

Material 3 Expressive uses spring physics defined by **stiffness** (speed/tension) and **damping** (bounce decay; `1.0` = zero bounce) ([Motion overview](https://m3.material.io/styles/motion/overview)). Motion splits into **Spatial** (size, position, rotation, `border-radius`—uses expressive overshoot bounce by default) and **Effects** (color, opacity, shadow—`damping = 1.0`, **never overshoots**). Pair each token in [m3e-tokens.css](../assets/m3e-tokens.css) with its matched duration:

| Motion token | Expressive (`cubic-bezier` · duration) | Standard (`cubic-bezier` · duration) | Intended use |
| --- | --- | --- | --- |
| `--md-sys-motion-spatial-fast` | `cubic-bezier(0.42, 1.67, 0.21, 0.90)` · `350ms` | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` · `350ms` | Button corner morphs, switch handles, connected/standard button groups, checkmark reveal |
| `--md-sys-motion-spatial-default` | `cubic-bezier(0.38, 1.21, 0.22, 1.00)` · `500ms` | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` · `500ms` | Navigation indicators, tabs lateral slide, dialogs/sheets enter/exit, progress fills |
| `--md-sys-motion-spatial-slow` | `cubic-bezier(0.39, 1.29, 0.35, 0.98)` · `650ms` | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` · `750ms` | Large hero container transforms and full-screen transitions |
| `--md-sys-motion-effects-fast` | `cubic-bezier(0.31, 0.94, 0.34, 1.00)` · `150ms` | `cubic-bezier(0.31, 0.94, 0.34, 1.00)` · `150ms` | State-layer hover/press opacity, color fills, `FILL` axis transition, backdrop scrims |
| `--md-sys-motion-effects-default` | `cubic-bezier(0.34, 0.80, 0.34, 1.00)` · `200ms` | `cubic-bezier(0.34, 0.80, 0.34, 1.00)` · `200ms` | Overlay opacity fades, menu reveals, label cross-fades |
| `--md-sys-motion-effects-slow` | `cubic-bezier(0.34, 0.88, 0.34, 1.00)` · `300ms` | `cubic-bezier(0.34, 0.88, 0.34, 1.00)` · `300ms` | Full-screen content refreshes |

### Concrete Web choreography recipes

Implement these official M3E animations cleanly on the Web (omitting `9999px` and `display: none` so transitions actually run):

1. **Connected button group (`role="radiogroup"` or `aria-pressed`) — morph + animated checkmark (NO `display: none`)**:
   - Individual segments keep intrinsic horizontal padding + `2px` gap and transition `border-radius` on `--md-sys-motion-spatial-fast` (`8px ↔ 20px` for S; `4px` when `:active`—all finite values via `calc(var(--_h) / 2)`, never `9999px`) plus `background-color, color` on `effects-fast`. Connected groups **never** shift neighbor widths.
   - Animate the leading checkmark slot cleanly in-flow using `width: 0; opacity: 0; transform: scale(0.4); margin-inline-end: -6px; overflow: hidden;` → `width: 16px; opacity: 1; transform: scale(1); margin-inline-end: 0;` transitioned with `spatial-fast` (`width`, `margin-inline-end`, `transform`) + `effects-fast` (`opacity`). **Never toggle `display: none → inline-block`**, which cancels all CSS entry/exit animation and snaps abruptly!
2. **Standard button group — `+15%` neighbor-push spring on press**:
   - Measure natural button widths (`getBoundingClientRect().width`), lock resting `flex-basis` when interactive, and on `pointerdown` / `keydown` (`Space`/`Enter`) expand the pressed button `+15%` while subtracting `-7.5%` from each of its two immediate neighbors (or `-15%` from its single adjacent neighbor, clamped to `>= 40px` / label min-width), animated on `width, flex-basis, border-radius var(--md-sys-motion-duration-spatial-fast) var(--md-sys-motion-spatial-fast)`. Release smoothly on `pointerup`, `pointercancel`, `keyup`, and `blur`. Disable width expansion when `prefers-reduced-motion: reduce` is active.
3. **Dialogs, sheets, menus, and snackbars — `@starting-style` + `allow-discrete` Enter & Exit** ([Transitions](https://m3.material.io/styles/motion/transitions)):
   - Do **not** use instant `[hidden]` swaps or slow overlapping cross-fades. On native `<dialog>` and popovers/snackbars, use `@starting-style` plus `transition-behavior: allow-discrete` (`overlay`, `display`, `transform`, `opacity`):
     - **Basic dialog**: open from `opacity: 0; transform: translateY(-12px) scaleY(0.94);` → settled `none`, with `::backdrop` fading `rgb(0 0 0 / 0)` → `rgb(0 0 0 / 0.32)` on `effects-fast` (`150ms`) and content on `spatial-default` / `spatial-fast` (`250–350ms` enter, crisp `150ms` exit, avoiding Z-axis zoom).
     - **Bottom sheets & Snackbars**: enter along Y (`translateY(20px)` + `opacity: 0` → `none`) using `spatial-default` (`500ms` sheet) or `spatial-fast` (`350ms` snackbar).
4. **Tabs & Navigation indicators — Lateral & Top-level transitions**:
   - Slide active `primary`/`secondary` tab indicators horizontally along `transform: translateX(...)` / `scaleX(...)` using `--md-sys-motion-spatial-fast`, and slide peer tab panels subtly laterally (`translateX(±16px)` + `effects-fast` fade; revert to subtle opacity fade under reduced motion). Split-button trailing chevrons always use **standard** fast spatial motion (`--md-sys-motion-standard-spatial-fast`, `350ms`) for crisp `180°` rotation without bounce.
5. **Switch & Card feedback**:
   - Switches transition handle size (`16px → 24px → 28px` pressed) and `inset-inline-start` across `spatial-fast`.
   - Selectable cards morph border radius (`28px → 20px` on light spring) and transition state/background colors cleanly on `effects-default`, animating any check badge via scale/opacity (`transform` + `opacity`), never snapping `display: none`.
   - Under `@media (prefers-reduced-motion: reduce)`, [m3e-tokens.css](../assets/m3e-tokens.css) collapses motion durations to `0.01ms`; keep final shapes, colors, and status updates immediate and disable ambient loader rotation and neighbor width pushes.
