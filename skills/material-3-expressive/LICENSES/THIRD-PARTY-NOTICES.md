# Third-Party Notices & Attribution

This skill package (`material-3-expressive`) is a derivative work of [Material Web](https://material-web.dev/) ([material-components/material-web](https://github.com/material-components/material-web), Copyright 2018-2023 Google, Inc.) and is distributed under the [Apache License 2.0](APACHE-2.0.txt). The required attribution, including retained upstream copyright notices and a description of modifications, is in [NOTICE](../NOTICE). Third-party software and specification attribution notices below apply to bundled dependencies and design references.

## Bundled Software

### Google Sans Flex and Roboto Flex

The Latin variable WOFF2 subsets distributed by Google Fonts ship unmodified in assets/fonts. Their [Google Sans Flex license](../assets/fonts/googlesansflex-OFL.txt) and [Roboto Flex license](../assets/fonts/robotoflex-OFL.txt) accompany the font files in generated sites. The component stylesheet loads both faces locally. Other scripts use the system fallback stacks or project-provided fonts. [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) · [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex)

### Google Material Web 2.5.0

The complete upstream documentation directory (including images and example code) is reproduced under vendor/material-web/docs from [release v2.5.0](https://github.com/material-components/material-web/tree/b4de401eb665ec63474f39319a4ba8f2145974cc/docs). Google LLC licenses this distribution under the [Apache License 2.0](../vendor/material-web/LICENSE). The offline JavaScript is a bundled transformation of the published all.js entrypoint with its runtime dependencies. The [combined notices](../vendor/material-web/material-web-LICENSES.txt) accompany the generated distribution. Maintainers can rebuild it with npm ci and npm run build in tools/material-web.

The readable Material Web modules under vendor/material-web/source come from the same npm release. Build-only source map comments are omitted.

### Google Material Symbols Rounded

The full Rounded weight-400 icon font ships unmodified from @material-symbols/font-400 version 0.50.0 under the same Apache license as the SVGs. The license is distributed alongside the masks in generated sites.

The 27 SVG paths in assets/icons come from Google's [Material Symbols](https://github.com/google/material-design-icons), distributed in @material-symbols/svg-400 version 0.50.0 under Apache 2.0. The same outlines are encoded as currentColor masks in symbols.css for offline use. The scaffold includes the [license](material-color-utilities-APACHE-2.0.txt) beside the stylesheet.

### `@material/material-color-utilities` (`0.4.0`)

- **Source:** https://github.com/material-foundation/material-color-utilities/tree/main/typescript
- **License:** Apache License, Version 2.0 (full text included in `material-color-utilities-APACHE-2.0.txt` in this directory)
- **Usage:** Bundled into `scripts/generate-theme.mjs` (via `tools/theme-generator/`) to compute deterministic light and dark Material 3 color roles and HCT-harmonized custom status colors offline.

## Design System Attribution

The two unmodified slider measurement diagrams in assets/figures are by Google, from [Material Design 3, Sliders — Specs](https://m3.material.io/components/sliders/specs).

- Color roles, type scale, spacing, shape, motion conversion values, and component behavior guidance reference Google's **Material Design 3 / Material 3 Expressive** documentation (`https://m3.material.io/`, documented by Google under CC BY 4.0) and **WAI-ARIA Authoring Practices Guide** patterns (`https://www.w3.org/WAI/ARIA/apg/`). Component behavior, documentation, and examples in this package are derived from Material Web, as described in [NOTICE](../NOTICE).
