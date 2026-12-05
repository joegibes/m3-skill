# Third-Party Notices & Attribution

This skill package (`material-3-expressive`) is distributed under the repository's **MIT License** (see the repository root `LICENSE`). Third-party software and specification attribution notices below apply to bundled dependencies and design references.

## Bundled Software

### `@material/material-color-utilities` (`0.4.0`)

- **Source:** https://github.com/material-foundation/material-color-utilities/tree/main/typescript
- **License:** Apache License, Version 2.0 (full text included in `material-color-utilities-APACHE-2.0.txt` in this directory)
- **Usage:** Bundled into `scripts/generate-theme.mjs` (via `tools/theme-generator/`) to compute deterministic light and dark Material 3 color roles and HCT-harmonized custom status colors offline.

## Design System Attribution

- Color roles, type scale, spacing, shape, motion conversion values, and component behavior guidance reference Google's **Material Design 3 / Material 3 Expressive** documentation (`https://m3.material.io/`, documented by Google under CC BY 4.0) and **WAI-ARIA Authoring Practices Guide** patterns (`https://www.w3.org/WAI/ARIA/apg/`). All skill prose and CSS/JS code in this package are authored independently rather than copied verbatim from specification prose.
