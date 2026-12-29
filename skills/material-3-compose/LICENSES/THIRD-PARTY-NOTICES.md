# Third-Party Notices & Attribution

This skill package (`material-3-compose`) is distributed under the [Apache License 2.0](APACHE-2.0.txt). See [NOTICE](../NOTICE) for package attribution details. Third-party software and specification notices below apply to bundled dependencies and design references.

## Bundled Software

### `@material/material-color-utilities` (`0.4.0`)

- **Source:** https://github.com/material-foundation/material-color-utilities/tree/main/typescript
- **License:** Apache License, Version 2.0 (full text included in [material-color-utilities-APACHE-2.0.txt](material-color-utilities-APACHE-2.0.txt))
- **Usage:** Bundled into `scripts/generate-compose-theme.mjs` (via `tools/theme-generator/`) to compute deterministic light, dark, medium-contrast, and high-contrast Jetpack Compose `ColorScheme` values and HCT-harmonized `ExtendedColors` offline.

## Design System & API Attribution

- Color roles, type scale, spacing, shape, motion physics, adaptive layouts, and component guidance reference Google's **Material Design 3 / Material 3 Expressive** documentation (`https://m3.material.io/`, documented by Google under CC BY 4.0) and the public APIs of **Jetpack Compose Material 3** (`androidx.compose.material3`), **Material 3 Adaptive** (`androidx.compose.material3.adaptive`), **AndroidX Graphics Shapes** (`androidx.graphics.shapes`), **Navigation 3** (`androidx.navigation3`), and **Jetpack Glance** (`androidx.glance`).
