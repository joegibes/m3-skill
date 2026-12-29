# Color

## Generate a theme

Reuse the product's Material theme or Theme Builder export when available. Otherwise `init-web.mjs` generates `theme.css`. For a palette change alone, regenerate that file with Google's bundled Material Color Utilities:

```sh
node "<skill>/scripts/generate-theme.mjs" --seed "#3B5BA9" --scheme tonal-spot --out theme.css
```

Omit `--out` to preview before replacing a customized file. Options include `--contrast standard|medium|high`, `--root ".widget"`, `--format css|tailwind|json` and `--spec 2025|2021`. Check the generated header for the spec the scheme actually uses.

## Choose a scheme

| Scheme | Purpose |
| --- | --- |
| `tonal-spot` (default) | Keep the seed hue with calm accents and near-neutral surfaces |
| `vibrant` | Give the seed hue more intensity and tint the surfaces |
| `fidelity` | Keep containers close to a brand color |
| `content` | Derive related accents from a photo or album cover |
| `expressive` | Deliberately shift away from the seed hue |
| `neutral` | Let colorful content dominate an editor or viewer |

Material 3 Expressive works with any scheme. In particular, `expressive` can turn a blue seed into mint buttons. Reserve exact brand colors for artwork when the generated roles differ.

To compare schemes on a static page with a single linked `theme.css`:

```sh
uv run "<skill>/scripts/compare-themes.py" --file index.html --seed "#3B5BA9" --out ../review/color
```

## Assign roles

Use `--md-sys-color-*` [tokens](tokens.md). See the [light](../assets/figures/color-scheme-light.webp) and [dark](../assets/figures/color-scheme-dark.webp) role diagrams.

| Element | Fill | Text and icons |
| --- | --- | --- |
| Main action, active track | `primary` | `on-primary` |
| Focal reading or image backdrop | `primary-container` | `on-primary-container` |
| Selected navigation, tonal action | `secondary-container` | `on-secondary-container` |
| Occasional contrasting accent | `tertiary-container` | `on-tertiary-container` |
| Page | `surface` | `on-surface` or `on-surface-variant` |
| Group or pane | `surface-container` | Same as page |
| Menu or sheet | `surface-container-low` | Same as page |
| Dialog or search bar | `surface-container-high` | Same as page |
| Snackbar | `inverse-surface` | `inverse-on-surface`, action in `inverse-primary` |

- Use `outline` for essential boundaries and `outline-variant` for quiet dividers. Container colors make poor text and thin lines.
- A filled toggle in its off state can disappear on a `surface-container` pane. Try a tonal toggle. On an accent fill, [adjust the component's own colors](tokens.md#change-one-component).
- Use `error` for errors. The generator also provides `--md-custom-color-*` roles for success and warning. Pair each status with a word, icon or shape.
- For charts, start with primary, tertiary and secondary. Label series directly. For many categories, use a dedicated chart palette.

## Dark mode and contrast

Generated CSS uses `light-dark()` and follows the system. Set `data-theme="dark"` or `"light"` on the theme root to override it. A button with `id="appearance"` present when `m3e.js` starts controls the document theme.

- Check the generated values even for `*-fixed` roles. The default 2025 palette can vary them by theme and contrast.
- Dark elevation uses lighter surfaces. If a large accent container overwhelms the page, move the accent to the value and use a surface behind it.
- For increased contrast, load a second stylesheet generated with `--contrast high` after the default with `media="(prefers-contrast: more)"`.

## Colors from artwork

For a section themed from artwork, generate with `--scheme content --root ".album"`. Keep navigation and system messages in the app theme. For seeds chosen at runtime, use `@material/material-color-utilities` in the browser.

Sources: [roles](https://m3.material.io/styles/color/roles), [choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme), [Material Color Utilities](https://github.com/material-foundation/material-color-utilities).
