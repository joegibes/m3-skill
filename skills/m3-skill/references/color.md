# Color

Color in Material comes from roles, and the roles come from one seed color. You choose the seed, the scheme, and which role goes where.

- [Generate a theme](#generate-a-theme)
- [Choose a scheme](#choose-a-scheme)
- [Assign roles](#assign-roles)
- [Dark mode and contrast](#dark-mode-and-contrast)
- [Brand, status and content colors](#brand-status-and-content-colors)

## Generate a theme

`init-web.mjs` writes `theme.css`. To change it later:

```sh
node "<skill>/scripts/generate-theme.mjs" --seed "#3B5BA9" --scheme tonal-spot --out theme.css
```

It runs Google's Material Color Utilities offline. Options: `--contrast standard|medium|high`, `--root ".widget"` to limit the theme to one element, `--format css|tailwind|json`, `--spec 2025|2021`. Never write role values by hand; the pairs are calculated to stay readable together. If the user supplies a Material Theme Builder export, use that instead.

## Choose a scheme

The scheme decides how closely colors follow the seed, and how strong they are.

| `--scheme` | Result | Good for |
| --- | --- | --- |
| `tonal-spot` (default) | Keeps the seed's hue, calm accents, near-neutral surfaces. Google's default on Android | Most apps |
| `vibrant` | Keeps the hue, strong accents, clearly tinted surfaces | Media, games, playful products |
| `fidelity` | Containers match the seed closely | An exact brand color that must be recognizable |
| `content` | Like fidelity, related tertiary | Colors taken from a photo or album cover |
| `expressive` | Deliberately moves away from the seed's hue | Personality matters and no brand color does |
| `neutral` | Almost grey | Editors, viewers, tools where content is the color |

`expressive` is a color recipe that is older than Material 3 Expressive, and is not required for it. A blue seed can give mint buttons, or a green app with `--spec 2021`.

When the choice is open, compare on the real page rather than by swatch:

```sh
uv run "<skill>/scripts/compare-themes.py" --file index.html --seed "#3B5BA9" --out ../review/color
```

## Assign roles

See the role diagrams for [light](../assets/figures/color-scheme-light.webp) and [dark](../assets/figures/color-scheme-dark.webp).

| Element | Role |
| --- | --- |
| The one main action, active slider or progress | `primary` |
| The main reading or hero area | `primary-container` |
| Selected items, tonal buttons, active navigation | `secondary-container` |
| A second meaning worth noticing: a badge, a live marker, a contrasting series | `tertiary` or `tertiary-container`, in small areas |
| Page | `surface` |
| Panes and groups on the page | `surface-container`, one step per level of nesting |
| Dialogs, search bars, menus | `surface-container-high`; menus and sheets `-low` |
| Main text, then supporting text and icons | `on-surface`, `on-surface-variant` |
| Boundaries that must be seen: fields, unselected checkboxes | `outline` |
| Decorative lines and quiet borders | `outline-variant` |
| Snackbars and tooltips | `inverse-surface`, `inverse-on-surface`, `inverse-primary` for its action |

Rules that keep it readable:

- Ink matches its fill: `X` takes `on-X`, `X-container` takes `on-X-container`. Other mixes lose contrast in one theme or at a higher contrast setting.
- Container roles are fills. Do not use them for text, icons or thin lines.
- Give each accent one meaning across the whole product. If most rows are "active", color the icon and not the row.
- Keep the same surface role for the same region at every width.
- A component on a colored area needs that area's ink. See the last section of [tokens](tokens.md#change-one-component).
- An unselected toggle is `surface-container` in the filled style, so it disappears on a `surface-container` pane. Use tonal toggles there.

## Dark mode and contrast

`theme.css` holds both themes in `light-dark()` pairs and follows the system. `<html data-theme="dark">` forces one. An element with the id `appearance` becomes a theme button automatically.

- Dark elevation is a lighter surface, not a stronger shadow.
- Check large `*-container` areas in dark. Some schemes keep them bright, which can overpower the page; use a surface with an accented value instead.
- `*-fixed` roles do not change with the theme or the contrast setting. Use them only where that is wanted, such as a label on a photo.
- To follow the system contrast setting, generate a second file with `--contrast high` and link it with `media="(prefers-contrast: more)"`.
- Do not rely on hue alone. Add an icon, a word or a shape to every state.

## Brand, status and content colors

**Brand.** Use the brand color as the seed. If it must appear exactly, try `fidelity`, or keep the exact value for the logo and artwork and let the roles do the interface.

**Status.** `error` is built in. `success` and `warning` are generated as `--md-custom-color-*` and are shifted slightly toward the seed so that they fit. Keep the usual meaning of red, amber and green; do not swap them for theme accents.

**Colors from content.** An album page can take its theme from the cover. Generate with `--scheme content --root ".album"`, and limit it to that area. Use at most two color sources on one screen, and keep navigation and system messages in the app's own theme.

**Colors chosen by the user.** To generate themes in the browser, use the npm package `@material/material-color-utilities`, the same library as the script.

**Newest algorithm.** Google's source also has a 2026 spec with a CMF scheme built from two seed colors. It is not in a published package yet, so the generator uses 2025. For two brand colors today, seed with the main one and set the second as a static color for the few places that need it.

**Charts.** Start series from `primary`, `tertiary` and `secondary`, then label the lines directly. Theme roles are few and related, so do not stretch them over many categories.

Sources: [roles](https://m3.material.io/styles/color/roles), [choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme), [Material Color Utilities](https://github.com/material-foundation/material-color-utilities).
