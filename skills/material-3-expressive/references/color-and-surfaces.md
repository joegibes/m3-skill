# Color and surfaces

Start with the project's Material roles. For a new theme, use a supplied brand seed, sample a meaningful color in its artwork, or choose a hue associated with the subject. A trail map might take its source from sandstone. Generate both themes from the same seed and scheme with the [offline generator](../scripts/generate-theme.mjs). [Material Web color guide](../vendor/material-web/docs/theming/color.md)

## Give color a visible job

Compose with the generated palettes at the size people will actually see. Give the canvas a quiet surface, distinguish the main content region with another tier, and assign accents to actions, selection or a meaningful focal subject. On a route planner, primary could mark the chosen trail, a secondary container could group route controls and a tertiary accent could identify elevation on the chart. Repeat these meanings throughout the screen. Use the matching on-role for every fill.

Inspect the whole dark screen with several items active. If a full-width accent reads as a luminous panel and its value recedes, move the accent onto the number, indicator or a smaller region. Give the surrounding panel a tonal surface and its on-surface ink. Keep secondary and tertiary accents where they distinguish useful content. If the screen feels washed out, compare generated schemes with the same seed. If two unrelated statuses look selected, fix their role assignments first.

## Choosing a scheme

Select the HCT color scheme that matches both the product's character and the seed hue's behavior under Material's `2025` color spec ([Choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme)):

| Scheme flag (`--scheme`) | Chromatic behavior (`2025` spec) | When to choose it |
| --- | --- | --- |
| **`tonal-spot`** *(balanced M3 default)* | Derives harmonious secondary and tertiary hues close to the seed's temperature with subtly tinted neutrals (`surface`, `surface-container-*`). | Use when quiet neutral surfaces and a restrained accent suit the content. Inspect the actual output for the chosen source. |
| **`expressive`** *(generator CLI default)* | Deliberately rotates secondary/tertiary hues away from the seed **and** increases neutral `chromaMultiplier` (`1.45×–1.75×` under `@material/material-color-utilities@0.4.0` `2025`), heavily tinting `surface` and `surface-container-high`. | Playful consumer campaigns and bold creative apps—works strongly on blue, violet, and warm seeds. **Inspect light-mode `surface`, `primary-container`, and `surface-container-high` dialogs on green/teal/cyan seeds**: if surfaces turn overly bright mint/aqua, switch to `tonal-spot` or `fidelity`, or keep large light stages on `surface-container-low` / `secondary-container`. |
| **`vibrant`** | Maximizes accent chroma across primary, secondary, and tertiary palettes while tinting neutral surfaces (`97/90/88` tones in light mode). | Bold product launches, media players, and high-energy dashboards with saturated focal accents. |
| **`fidelity`** | Keeps primary containers close to the exact brand hex (`primary-container` stays near the seed itself). Note: resolves under **`2021` spec rules**—verify button contrast in both light and dark modes. | Brand-strict identities where `#165B3D` itself should anchor a deep hero stage or primary container. |
| **`content`** / **`neutral`** | Extracts media-faithful palettes (`content`) or near-achromatic neutrals (`neutral`). | Album-art/photo-driven UIs or quiet utilitarian tools. |

For seed `#00736B` at standard contrast, the bundled 2025 generator emits light surface-container-high `#e1eae8` for tonal-spot and `#bcf2f3` for expressive. With tonal-spot, primary-container changes from `#a8f0e7` to `#265b55` in dark mode, while primary-fixed changes from `#a8f0e7` to `#b7ede5`. Expressive yields a light-valued dark primary-container (`#a6faf0`) for this same seed. Inspect the actual generated pair before assigning a large active tile.

## Theme generation CLI

Resolve `scripts/generate-theme.mjs` relative to the directory containing `SKILL.md`, and execute it from the target application directory (bundled offline with `@material/material-color-utilities@0.4.0`, requiring Node.js `20+`):

```bash
# Calm light surfaces & harmonious green/teal palettes
node "<skill-dir>/scripts/generate-theme.mjs" --seed "#165B3D" --scheme tonal-spot --out "./src/theme.css"

# Default expressive CLI output (light-dark() on :root + [data-theme] overrides)
node "<skill-dir>/scripts/generate-theme.mjs" --seed "#3B5BA9" --scheme expressive --out "./src/theme.css"

# Tailwind v4 @theme utility integration for React, Next.js, Vue, or Vite
node "<skill-dir>/scripts/generate-theme.mjs" --seed "#3B5BA9" --scheme vibrant --format tailwind --out "./src/m3e-theme.css"

# Scoped embedded host widget (.m3e root isolation)
node "<skill-dir>/scripts/generate-theme.mjs" --seed "#165B3D" --root ".m3e" --out "./widget-theme.css"
```

| Flag | Default | Accepted values and behavior |
| --- | --- | --- |
| `--seed <hex>` | *(required)* | Six-digit sRGB hex string (for example `"#3B5BA9"`). Invalid values fail with exit code `1` without touching any existing `--out` file. |
| `--scheme <name>` | `expressive` | `expressive`, `tonal-spot`, `vibrant`, `fidelity`, `content`, or `neutral`. |
| `--contrast <val>` | `standard` | `standard` (`0.0`), `medium` (`0.5`), `high` (`1.0`), or a numeric float in `[-1.0, 1.0]`. |
| `--spec <ver>` | `2025` | `2025` or `2021` (schemes tied to `2021`, such as `fidelity`, record the resolved spec in the output header). |
| `--format <type>` | `css` | `css` (`light-dark()` + `color-scheme` + `[data-theme="light"|"dark"]`), `tailwind` (`@theme` `--color-*` utilities + system tokens), or `json` (light/dark token map). |
| `--root <selector>` | `:root` | Single compound CSS selector with no commas, braces, or whitespace (for example `:root`, `.m3e`, or `[data-widget]`). |
| `--out <path>` | *(stdout)* | Writes atomically via temp file and rename; omit to print to standard output. `-h` / `--help` prints usage. |

**Fallback when Node.js 20+ is unavailable**: Reuse the project's paired theme generator or user-supplied light/dark token pairs; if neither exists, start from [m3e-tokens.css](../assets/m3e-tokens.css) (`#3B5BA9`) as a visual preview and explicitly report that custom `--seed` palette generation remains pending.

## Pairing foreground, fixed, add-on surface, and status roles

Material color roles work in strict foreground/background pairs ([Color roles](https://m3.material.io/styles/color/roles)). Never mix an `on-*` role with a mismatched container—especially under `medium`/`high` contrast or in dark mode. Choose the fill and its paired foreground by purpose and by the area they occupy.

| Background token (`--md-sys-color-*` / `--md-custom-color-*`) | Foreground token (`text` & `icons`) | Typical use |
| --- | --- | --- |
| `primary` | `on-primary` | Filled primary CTA, checked switch track, active primary tab bar |
| `primary-container` | `on-primary-container` | Chromatic hero banners, default FABs, vibrant toolbars, contained loading indicator |
| `primary-fixed` / `primary-fixed-dim` | `on-primary-fixed` / `on-primary-fixed-variant` | Fixed roles retain a similar tone across themes. The stock 2025 primary-fixed is #aabfff in light and #acc0fb in dark. Container roles can change lightness substantially. Use the generated pair for each mode. |
| `secondary` | `on-secondary` | Selected tonal/connected toggle buttons, focus ring (`--md-sys-focus-color`), active vertical navigation label |
| `secondary-container` | `on-secondary-container` | Tonal buttons, unselected tonal button groups, active navigation pills, selected list rows, selected filter chips |
| `tertiary` / `tertiary-container` | `on-tertiary` / `on-tertiary-container` | Contrasting editorial accents, vibrant menus, vibrant toolbar paired FAB |
| `error` / `error-container` | `on-error` / `on-error-container` | Validation errors, error badges, destructive confirmations |
| `surface` / `surface-container-*` | `on-surface` & `on-surface-variant` | Page canvas, cards, sheets, lists, quiet metadata and supporting copy |
| `surface-dim` | `on-surface` & `on-surface-variant` | **Add-on dim surface**: guaranteed dimmer/receding surface in both light and dark modes (secondary panes, navigation backdrops) |
| `surface-bright` | `on-surface` & `on-surface-variant` | **Add-on bright surface**: guaranteed brighter surface in both light and dark modes (focal reading surfaces, high-emphasis panes) |
| `inverse-surface` | `inverse-on-surface` (action: `inverse-primary`) | Snackbars, plain tooltips, selected outlined toggle buttons |
| `success` / `success-container` | `on-success` / `on-success-container` | Positive trend badges and verified status (low-chroma, HCT-harmonized toward seed) |
| `warning` / `warning-container` | `on-warning` / `on-warning-container` | Caution banners and pending states (low-chroma, HCT-harmonized toward seed) |

**Do not rely on color alone**: Pair error colors with explicit inline corrective text, and pair selection fills with a persistent shape morph, `FILL 1` or checkmark icon, or ARIA state. Keep header theme-switch buttons low-emphasis (`standard` or subtle `tonal` icon toggles—never blinding white `inverse-surface` fills in dark mode).

## Light vs. dark tonal surface tiers

**Tonal surface stepping** uses subtle luminance differences across five `surface-container-*` tiers so cards, rails, and nested panels separate cleanly without heavy drop shadows or `1px` border-soup ([Elevation](https://m3.material.io/styles/elevation)). Because **light and dark modes step in opposite luminance directions**, treat elevated panes and `surface-container-lowest` carefully:

| Visual layer | Light mode role | Dark mode role (`2025` spec) |
| --- | --- | --- |
| **App shell / outer page canvas** | `surface` or `surface-container-low` | **`surface`** (darkest base layer) |
| **Elevated cards and modal bottom sheets** | `surface-container-low` | `surface-container-low` |
| **Navigation bars, standard toolbars, bento cards** | `surface-container` | **`surface-container`** (steps lighter) |
| **Dialogs, hovered menu/list rows, search bars** | `surface-container-high` | **`surface-container-high`** (steps lighter still) |
| **Filled cards, filled text fields, off switch track** | `surface-container-highest` | **`surface-container-highest`** (brightest neutral container) |
| **Recessed wells inside cards** | `surface-container-low` or `surface-container` | **`surface` / `surface-dim`** inside `surface-container-low`, or step upward to `surface-container-high` |

For raised regions in dark mode, choose a lighter container tier than the surrounding canvas. A recessed data well can sit lower, but inspect the actual generated color: a pure black inset in an otherwise tinted card can look like a hole. Keep one continuous surface when alignment already groups the data.

## Preventing same-tier collisions inside dialogs and panels

Material specifies `surface-container-high` as the background for basic dialogs ([Dialogs specs](https://m3.material.io/components/dialogs/specs)) and contained search bars ([Search guidelines](https://m3.material.io/components/search/guidelines)):

- **Dialog button visibility rule**: Because the `<dialog>` container itself sits at `surface-container-high`, **never style unselected toggle buttons or button-group items inside a dialog with `background-color: var(--md-sys-color-surface-container-high)`**—they blend invisibly into the dialog surface! Use one of three unmistakable separation patterns instead:
  - **Tonal group**: Unselected in `secondary-container` / `on-secondary-container`, selected in `secondary` / `on-secondary` (or `primary` / `on-primary`).
  - **Contrast-stepped surface group**: Unselected in `surface-container-lowest` (light) / `surface-container-highest` (dark) with `on-surface`, selected in `secondary` / `on-secondary`.
  - **Outlined group**: Transparent/low fill with `1px solid var(--md-sys-color-outline-variant)` border on unselected items, shifting to `secondary` or `secondary-container` borderless fill on selection.
- **Search bar placement rule**: Never place a `surface-container-high` search bar directly on top of a `surface-container` panel—keep at least two surface steps (`surface` or `surface-container-lowest` behind a `surface-container-high` bar) so the input target stays unmistakable.

## Outlines and scrims

- Use level 1 shadow on elevated cards and outline-variant on outlined cards. Keep the same variant roles across modes.
- **`--md-sys-color-outline`**: Reserved for boundaries defining interactive targets needing `3:1` contrast (outlined text fields, unchecked switch tracks, radios, checkboxes).
- **`--md-sys-color-scrim`**: Apply at `32%` opacity (`rgb(0 0 0 / 0.32)`) behind modal dialogs, modal sheets, and modal expanded navigation rails.
