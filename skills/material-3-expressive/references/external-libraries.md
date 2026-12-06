# External libraries and frameworks

**Only read this guide when `init-web.mjs --detect` finds an existing framework or third-party UI library in the workspace. Blank-canvas and vanilla web projects need zero manual setup — use the offline Light-DOM kit via `init-web.mjs` directly.**

## Stack matrix

| Detected stack | Recommended integration | Notes |
| --- | --- | --- |
| **React + Tailwind v4** | Run `generate-theme.mjs --format tailwind` and install Light-DOM M3E TSX components from the static shadcn registry at `https://joegibes.github.io/m3-skill/r/` | Example: `npx shadcn@latest add https://joegibes.github.io/m3-skill/r/m3e-theme.json https://joegibes.github.io/m3-skill/r/m3e-button.json` (or configure `@m3e` in `components.json`). Compatible with the official `shadcn` MCP. |
| **Web Components / Lit** | Prefer **`@m3e/web`** ([matraic/m3e](https://github.com/matraic/m3e), full M3E custom elements + `@m3e/react`) over maintenance-mode `@material/web` | `@material/web` lacks M3E spring physics, split buttons, shape morphing, cards, nav bars, sheets, and pickers. If the repo already uses `@material/web`, preserve its `<md-*>` form elements and style exclusively via `--md-sys-*` tokens & `::part()` (never Tailwind classes across Shadow DOM). |
| **Pure CSS CDN prototyping** | **`beercss`** | Light DOM; avoid mixing with Tailwind Preflight. |
| **Svelte 5** | **`m3-svelte`** | Native Svelte 5 M3 components; bind state directly to props. |
| **Angular** | **`@angular/material`** | Use M3 theme mixins and preserve existing Angular Material form controls. |
| **Vue** | **`vuetify`** (`blueprint: md3`) | Enable the `md3` blueprint and map generated palette roles cleanly. |
| **Native Android / Cross-platform** | **Jetpack Compose Material3** / **Flutter Material 3** | Use platform M3E components rather than web CSS primitives. |

## Integrating into an existing codebase

1. Preserve the host app's routing, state management, and existing accessible form controls.
2. Generate tokens in the host's native format (`--format tailwind` for Tailwind v4, `--format css --root .m3e` for scoped embedded widgets, or `--format json` for JS/TS theme objects).
3. Load [m3e-tokens.css](../assets/m3e-tokens.css) or the generated theme before component styles so `light-dark()` and `[data-theme="light"|"dark"]` work consistently.
4. Use [app-owned contracts](app-owned.md) for loading, empty, and error states, and run `lint-m3e.mjs` on modified files.
