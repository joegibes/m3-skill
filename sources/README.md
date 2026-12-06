# Sources and provenance

This directory records the design specifications, accessibility standards, authoring references, and third-party software licenses used to build `skills/material-3-expressive/`.

## Authority and tie-breaker order

1. **Official live specifications & platform implementations** (`m3.material.io`, W3C/WAI, and `@material/material-color-utilities`) are the tie-breakers for exact variants, tokens, and color math.
2. **Scoped local documentation snapshot (`m3-clean`, site build `2026-11-19_06-20-01`)** captured 81 Markdown pages and 16 DSDB token extracts from `m3.material.io` when interactive spec tables required JavaScript extraction. Every component and foundation number in `skills/material-3-expressive/references/` was verified against these records before authoring.
3. **Repository code & theme generator**: CSS custom properties match `skills/material-3-expressive/assets/m3e-tokens.css` and `tools/theme-generator/src/generate-theme.mjs` (default `--scheme expressive`, `--format css|tailwind|json`, `--root :root`).

## Source inventory

See [`sources.json`](sources.json) for the structured list of:

- **Material Design 3 / Material 3 Expressive** foundation, style, layout, and component canonical URLs (including `guidelines` and `specs` links), `m3-clean` snapshot dates (`2026-11-19`) plus live `m3.material.io` verification (`2026-12-04`) covering Interaction States, Content Design, Sliders, Search, Date/Time Pickers, Button/Button-Group motion, and Dialog tonal surfaces, verified Web variants, and interaction states.
- **W3C / WAI accessibility references**: WCAG 2.2, Target Size (Minimum) 2.5.8, and the WAI-ARIA APG Menu Button pattern.
- **Agent Skills specification & authoring guides**: `agentskills.io` format, best practices, description optimization, skill evaluation, and OpenAI's Codex skills guide.
- **Google Fonts & variable-font verification**: `Google Sans Flex` (`opsz,wght,ROND` — no `GRAD` axis), `Roboto Flex` (`GRAD,opsz,wdth,wght`), and `Material Symbols Rounded` (`opsz,wght,FILL,GRAD`), verified returning HTTP 200 live on `2026-12-04`.
- **Bundled dependencies and skill assets**:
  - [`@material/material-color-utilities@0.4.0`](https://github.com/material-foundation/material-color-utilities/tree/main/typescript) (**Apache-2.0**), bundled with `esbuild@0.28.2` from `tools/theme-generator/` into `skills/material-3-expressive/scripts/generate-theme.mjs` (tested on Node `v23.10.0`, targeting Node `20+`). Full notice included in `skills/material-3-expressive/LICENSES/material-color-utilities-APACHE-2.0.txt` and `skills/material-3-expressive/LICENSES/THIRD-PARTY-NOTICES.md`.
  - Pure foundation CSS token sheet (`skills/material-3-expressive/assets/m3e-tokens.css`) and Codex metadata (`skills/material-3-expressive/agents/openai.yaml`), distributed under the repository's **Apache-2.0** license as part of this derivative of Material Web. Attribution is in `NOTICE`.

## Maintenance workflow

When an upstream Material specification, accessibility standard, or `@material/material-color-utilities` version changes:

1. Update the affected reference guidance in `skills/material-3-expressive/references/`, `assets/m3e-tokens.css`, or `tools/theme-generator/`.
2. Update the entry and timestamp in `sources/sources.json`.
3. Re-run `node tests/validate-skill.mjs`, `uv run --offline --with playwright python tests/browser-check.py`, and the A/B visual eval in `evals/`.
