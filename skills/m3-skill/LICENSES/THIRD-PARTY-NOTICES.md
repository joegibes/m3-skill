# Third-Party Notices & Attribution

This skill package (`m3-skill`) is a derivative work of [Material Web](https://material-web.dev/) ([material-components/material-web](https://github.com/material-components/material-web), Copyright 2018-2023 Google, Inc.) and is distributed under the [Apache License 2.0](APACHE-2.0.txt). The required attribution, including retained upstream copyright notices and a description of modifications, is in [NOTICE](../NOTICE). Third-party software and specification attribution notices below apply to bundled dependencies and design references.

## Bundled Software

### Google Sans Flex and Roboto Flex

The Latin variable WOFF2 subsets distributed by Google Fonts ship unmodified in assets/fonts. Their [Google Sans Flex license](../assets/fonts/googlesansflex-OFL.txt) and [Roboto Flex license](../assets/fonts/robotoflex-OFL.txt) accompany the font files in generated sites. The component stylesheet loads both faces locally. Other scripts use the system fallback stacks or project-provided fonts. [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) · [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex)

### Google Material Web (`2.5.1-nightly.86a9ab8.0`)

`assets/material-web.css`, the slider section of `assets/m3e.css`, and the component behavior in `assets/m3e.js` come from [Material Web](https://github.com/material-components/material-web) (`labs/gb`), Copyright Google LLC, [Apache License 2.0](APACHE-2.0.txt). [NOTICE](../NOTICE) lists the changes. The color role diagrams in `assets/figures/` are unmodified, from the same project's documentation.

### lit

Bundled into `assets/m3e.js` as a dependency of Material Web. Copyright Google LLC, [BSD 3-Clause License](lit-BSD-3-Clause.txt).

### Material shapes

`assets/shapes.css` and the loading indicator in `assets/m3e.css` are sampled from the AndroidX `MaterialShapes` geometry (Copyright The Android Open Source Project) through [material-shapes-ts](https://www.npmjs.com/package/material-shapes-ts) 0.3.0, [Apache License 2.0](APACHE-2.0.txt).

### Google Material Symbols Rounded

`assets/fonts/material-symbols-rounded.woff2` is Google's [Material Symbols](https://github.com/google/material-design-icons) variable font, [Apache License 2.0](APACHE-2.0.txt).

### `@material/material-color-utilities` (`0.4.0`)

- **Source:** https://github.com/material-foundation/material-color-utilities/tree/main/typescript
- **License:** Apache License, Version 2.0 (full text included in `material-color-utilities-APACHE-2.0.txt` in this directory)
- **Usage:** Bundled into `scripts/generate-theme.mjs` (via `tools/theme-generator/`) to compute deterministic light and dark Material 3 color roles and HCT-harmonized custom status colors offline.

## Design System Attribution

- Color roles, type scale, spacing, shape, motion conversion values, and component behavior guidance reference Google's **Material Design 3 / Material 3 Expressive** documentation (`https://m3.material.io/`, documented by Google under CC BY 4.0) and **WAI-ARIA Authoring Practices Guide** patterns (`https://www.w3.org/WAI/ARIA/apg/`). Component behavior, documentation, and examples in this package are derived from Material Web, as described in [NOTICE](../NOTICE).
