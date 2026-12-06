# Cards and actionable tiles

| Variant | Container | Foreground | Edge |
| --- | --- | --- | --- |
| Elevated | surface-container-low | on-surface | Level 1 shadow |
| Filled | surface-container-highest | on-surface | Tonal separation |
| Outlined | surface | on-surface | 1dp outline-variant |

Start with 12dp corners and 16dp content padding. Reuse an existing card implementation if it provides the needed states. For the CSS recipe, choose `data-variant="elevated|filled|outlined"` on `.m3e-card`. A card may contain distinct actions or act as one large target. Avoid nesting one interactive control inside another. A button that opens a settings sheet can use card geometry and a status label. [Google card specifications](https://m3.material.io/components/cards/specs)

## Encode state once

The [settings tile](../assets/recipes/settings.html) starts off on its neutral elevated surface. The button opens an editor; its `data-active` describes the model. A toggle card uses `aria-pressed` instead. The recipe maps active or selected to primary-container with on-primary-container in both themes. This is an application choice. Keep the two roles together on the same state selector. The labels inherit the ink. Add a word or icon indicating the state.

Map the system roles through local fill and ink properties, then apply background and color once. A dark-theme selector that overrides only background can leave light-theme state ink on a neutral surface. Inspect the computed label color and the actual card background in the mobile shell after switching modes.

Set `box-shadow: var(--md-sys-elevation-level1)` on elevated cards. CSS light-dark() accepts colors. To vary a shadow by theme, vary its color inside a valid shadow or change the shadow token in a theme selector. Wrapping whole shadow lists in light-dark() can make the computed shadow none.

## State synchronization

[Settings behavior](../assets/recipes/settings.js) keeps enabled and level in one model. Opening the sheet leaves both untouched. Turning off disables the slider while retaining its last value. The input, output, thumb position and tile status all update in render(). Toggle on, adjust, dismiss, switch theme and reopen. The stored value should appear in all four places.

## Compose a dashboard from live values

Give the main reading the largest type. Present additional requested measurements in labeled data fields. Put the trailing appearance button on the same line as the screen title. Omit subtitles.

Place frequent named commands together, then group related device tiles on a common grid. Each tile needs its name, current state and one tap outcome. An icon next to the name belongs to that same hit target. Give the icon its own button only if it performs a separate action. Let ordinary items recede onto surface-container roles. Use a paired accent for the priority reading or an important changed state. The hierarchy should still hold when every device is off.
