# Sources and provenance

This directory records the design specifications, accessibility standards, authoring references, and third-party software licenses used to build `skills/m3-skill/`.

## Authority and tie-breaker order

1. **Google's code**: [Material Web](https://github.com/material-components/material-web) (`labs/gb`, through the pinned `@material/web` nightly) for component CSS, tokens and behavior, and `@material/material-color-utilities` for color math.
2. **Google's published specs** at `m3.material.io`, read from a local snapshot (site build `2026-11-19_06-20-01`), for components and guidance that the Web code doesn't cover yet.
3. **W3C and WAI** for accessibility behavior.

`architecture_spec.md` and `research_handoff.md` are older notes, not sources.

## Source inventory

See [`sources.json`](sources.json) for the structured list of:

- **Material Design 3 / Material 3 Expressive** foundation, style, layout, and component canonical URLs (including `guidelines` and `specs` links), `m3-clean` snapshot dates (`2026-11-19`) plus live `m3.material.io` verification (`2026-12-04`) covering Interaction States, Content Design, Sliders, Search, Date/Time Pickers, Button/Button-Group motion, and Dialog tonal surfaces, verified Web variants, and interaction states.
- **W3C / WAI accessibility references**: WCAG 2.2, Target Size (Minimum) 2.5.8, and the WAI-ARIA APG Menu Button pattern.
- **Agent Skills specification & authoring guides**: `agentskills.io` format, best practices, description optimization, skill evaluation, and OpenAI's Codex skills guide.
- **Google Fonts & variable-font verification**: `Google Sans Flex` (`opsz,wght,ROND` — no `GRAD` axis), `Roboto Flex` (`GRAD,opsz,wdth,wght`), and `Material Symbols Rounded` (`opsz,wght,FILL,GRAD`), verified returning HTTP 200 live on `2026-12-04`.
- **Bundled dependencies and skill assets**:
  - [`@material/material-color-utilities@0.4.0`](https://github.com/material-foundation/material-color-utilities/tree/main/typescript) (**Apache-2.0**), bundled with `esbuild@0.28.2` from `tools/theme-generator/` into both `skills/m3-skill/scripts/generate-theme.mjs` and `skills/material-3-compose/scripts/generate-compose-theme.mjs` (tested on Node `v23.10.0`, targeting Node `20+`). Full notices included in `skills/m3-skill/LICENSES/` and `skills/material-3-compose/LICENSES/`.
  - `@material/web`, `lit` and `material-shapes-ts`, built by [`tools/material-web/`](../tools/material-web/README.md) into `skills/m3-skill/assets/`. Attribution is in `NOTICE`.
  - **Jetpack Compose Material 3 Expressive (`skills/material-3-compose/`)**: Verified against Google Maven (`compose-bom:2026.12.00`, `material3:1.5.0`, `material3.adaptive:*:1.3.0`, `navigation3:1.2.2`, `graphics-shapes:1.1.0`, `window-core:1.5.1`, `glance:1.2.0`), Android CLI official Knowledge Base, and Google's first-party Android skills (`adaptive`, `edge-to-edge`, `navigation-3`, `styles`, `testing-setup`, `android-cli`).

## Maintenance workflow

1. Update the kit from Google's package: [`tools/material-web/README.md`](../tools/material-web/README.md).
2. Update the affected guide in `skills/m3-skill/references/` or `skills/material-3-compose/references/` and the entry in `sources/sources.json`.
3. Run `node tests/check.mjs` and look at `tests/gallery.html`. For a larger change, run the A/B visual eval in `evals/`.

### Compose updates

1. Check the [pinned BOM](https://dl.google.com/dl/android/maven2/androidx/compose/compose-bom/2026.12.00/compose-bom-2026.12.00.pom), [Material 3 releases](https://developer.android.com/jetpack/androidx/releases/compose-material3) and [Adaptive releases](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive). Use the matching sources and AARs from [Google Maven](https://maven.google.com/). Check both `minCompileSdk` and `minCompileMinorSdk` across the resolved graph. Material 3 1.5.0 declares 37.0, while Compose UI 1.13.1 requires 37.1.
2. Edit the generator source under `tools/theme-generator/src/`. Run `pnpm --dir tools/theme-generator run build`, review both bundle diffs and run `node tests/check.mjs`. This suite checks scripts and fixtures without compiling Kotlin.
3. Generate each starter into a fresh Compose module following [the setup guide](../skills/material-3-compose/references/setup-and-interop.md). Run `./gradlew :app:checkDebugAarMetadata :app:assembleDebug :app:testDebugUnitTest` and follow the [visual verification guide](../skills/material-3-compose/references/verify-and-test.md). Confirm the expressive bar and rail in the component tree. Check 320dp at 1.5×, tablet alignment, and state after recreation and Undo.
