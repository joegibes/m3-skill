# M3 Expressive Theme Generator Builder

Maintainer build workspace for `skills/material-3-expressive/scripts/generate-theme.mjs`.

## Pinned Dependencies

- `@material/material-color-utilities` `0.4.0` (Apache-2.0)
- `esbuild` `0.28.2`

## Tested Runtime

- Node.js `v23.10.0` (bundle target: `node20` ESM)

## CLI Options (`generate-theme.mjs`)

- `--seed <hex>` — Required six-digit sRGB hex color (e.g. `"#3B5BA9"`).
- `--scheme <name>` — `expressive` (default), `tonal-spot`, `fidelity`, `vibrant`, `content`, or `neutral`.
- `--contrast <val>` — `standard` (`0.0`, default), `medium` (`0.5`), `high` (`1.0`), or a numeric contrast level in `[-1.0, 1.0]`.
- `--spec <ver>` — Color algorithm spec: `2025` (default) or `2021`.
- `--format <type>` — Output format:
  - `css` (default): Baseline CSS `light-dark()` tokens on `--root` plus `[data-theme="light"]` / `[data-theme="dark"]` blocks.
  - `tailwind`: The same CSS root blocks plus a Tailwind v4 `@theme` block mapping `--color-*` utilities to `--md-sys-color-*` and `--md-custom-color-*` variables.
  - `json`: Deterministic JSON (`meta`, `light`, `dark`) containing all 45 `--md-sys-color-*` and 8 `--md-custom-color-*` tokens.
- `--root <selector>` — Single compound CSS root selector without commas, braces, or whitespace (default: `:root`).
- `--out <path>` — Atomically write output to `<path>`; omit to write to stdout.

## Rebuild Instructions

```bash
pnpm --dir tools/theme-generator install --frozen-lockfile
pnpm --dir tools/theme-generator run build
# or, when dependencies are already installed:
node tools/theme-generator/build.mjs
```

This bundles `src/generate-theme.mjs` and `@material/material-color-utilities` into a single standalone, zero-dependency ESM file at `skills/material-3-expressive/scripts/generate-theme.mjs`.
