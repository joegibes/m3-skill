# Color and surfaces

Use Google's color tools for every new or changed palette. Generate light and dark roles with Material Color Utilities (bundled in the skill), or export both schemes from Material Theme Builder. When the project already supplies a complete Material theme, load its role sets and preserve its identity. Use the same Google workflow for any new scheme the brief calls for. [Material Web color guide](https://material-web.dev/theming/color/) · [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) · [Material Color Utilities](https://github.com/material-foundation/material-color-utilities)

## Generate, compare and apply the theme

1. **Choose the source.** Use the supplied brand seed when given. Otherwise look at the actual subject, identity and artwork. A trail planner could draw from a printed trail marker, local rock or vegetation. If more than one source makes sense, compare the strongest candidates separately. Preserve exact brand colors in artwork where required.
2. **Map roles onto real content.** Build the main view with Material role tokens. Include the principal value or action, related controls, selected state and surrounding surface so the comparison shows where the color goes. Use the role diagrams below.
3. **Render alternatives.** From a new scaffold's output directory, run the following command with the actual entry page, a six-digit sRGB source and a fresh review directory. The page must link one active stylesheet named `theme.css`. It renders the same page in light and dark with four candidates from Google's generator. Compare Expressive, Vibrant and Tonal Spot under the 2025 specification alongside Expressive under the 2021 specification. The specification changes hue and tone assignments even with the same source and scheme name. For a second source, use a separate review directory.

```sh
uv run "<skill-dir>/scripts/compare-themes.py" --file index.html --seed "<source hex>" --out "<review-dir>"
```

4. **Choose from the rendered screens.** Open `<review-dir>/index.html` to see the eight phone captures together. Inspect the principal subject first, then the controls, selected state and grouped surfaces. Compare a strong accent on a small control with the same family's container across a larger area. In dark mode, see whether a bright panel overwhelms its reading or whether the controls disappear into their surroundings. If every candidate has the same issue, change which component uses which role and compare again. If the hues themselves do not suit the subject, try another product-informed source when the brand permits.
5. **Apply the selected export.** For a new scaffold, copy `<review-dir>/<selected candidate>.css` over the app's `theme.css`. Reload the real application in light and dark and open its main interactive state. Check that the chosen scheme reaches the page, any sheet or dialog, and the controls inside. Keep the source, scheme, specification and visible reason for the choice in the design review.

For a framework app, render its working preview with each generated role set. Reuse the chosen seed, scheme, spec and contrast when emitting Tailwind or JSON, or scope the same CSS using `--root`. Keep the project's theme loading and switching conventions. If the project uses a Material Theme Builder export, compare the exported light and dark roles on the same view and integrate the selected export. If local generation is unavailable, use Theme Builder to export the roles. If neither Google tool is available, report theme generation as incomplete.

## Give color a visible job

Open the two diagrams and trace one key color to its accent, its container and the foreground paired with each. Then follow a system role into a component using the token diagram. For example, a filled button uses primary with on-primary, while a tonal button uses secondary-container with on-secondary-container. Follow the same path for the screen's action, selected control, subject and background. Use the diagram's relationships with the values from the project's generated theme. [Light roles](../vendor/material-web/docs/theming/images/color-scheme-light.webp) · [Dark roles](../vendor/material-web/docs/theming/images/color-scheme-dark.webp) · [Reference, system and component tokens](../vendor/material-web/docs/theming/images/token-types.webp) · [Google's Material color roles](https://m3.material.io/styles/color/roles)

| Screen element | Role assignment to inspect |
| --- | --- |
| Main action or key reading | Use a stronger accent for a small area of emphasis. On a broad panel, compare a paired accent container with a neutral surface carrying an accented reading or indicator. |
| Secondary actions and selection | Give related controls a consistent role. A tonal command can use secondary-container. A connected choice uses secondary-container at rest and secondary when selected, with the corresponding on-role and visible check or shape. |
| Complementary content | Use the tertiary family to distinguish something meaningful, such as a second series or a focal illustration. Choose its area according to its relative importance. |
| Canvas, groups and overlays | Use surface for the canvas, container tiers for groups and on-surface or on-surface-variant for their content. Raised surfaces in dark mode usually step lighter. In a surface-container-high dialog, give unselected controls a distinct fill or outline. |
| Error and status | Pair error or error-container with the matching foreground and a specific message. The bundled generator also provides harmonized custom success and warning pairs. |

Keep recurring meanings consistent across sections and themes. Inspect several active items together. If every active row looks more prominent than the main reading, reduce the area of the state accent while retaining its visible mark. If separate roles all look like the same tint, compare the generated candidates again in the actual layout. [Bundled Material Web color guide](../vendor/material-web/docs/theming/color.md) · [Material Web button variants](../vendor/material-web/docs/components/button.md)

## Generator options

The [offline generator](../scripts/generate-theme.mjs) includes Google's `@material/material-color-utilities@0.4.0` and requires Node.js 20+. It can also emit an individual candidate for a scoped host or framework.

```sh
node "<skill-dir>/scripts/generate-theme.mjs" --seed "<source hex>" --scheme "<selected scheme>" --spec "<selected spec>" --format tailwind --out "./src/m3e-theme.css"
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
