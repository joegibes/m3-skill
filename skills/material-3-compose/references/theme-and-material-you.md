# Theme and Material You

Configure Material 3 Expressive theming in Jetpack Compose using `MaterialExpressiveTheme`, wallpaper-derived dynamic color on Android 12 (API 31) and later, and paired seeded fallback schemes with contrast tiers.

> **Version note:** Reference baseline is `androidx.compose.material3:material3:1.5.0` (where many expressive APIs graduated to stable). On `1.4.x` (and pre-1.5.0 alpha/beta artifacts), add `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` on composables referencing `MaterialExpressiveTheme` or `MotionScheme`. Always confirm the host project's resolved BOM version before copying signatures.

## Full `MaterialExpressiveTheme` entrypoint

Keep one root theme composable in your app module (for example `ui/theme/AppTheme.kt`). Resolve the color scheme from three inputs: dark mode, dynamic color preference, and contrast tier. Pass the resolved scheme into `MaterialExpressiveTheme` alongside your motion scheme, shapes, and typography.

```kotlin
package com.example.app.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

enum class ContrastTier { Standard, Medium, High }

@OptIn(ExperimentalMaterial3ExpressiveApi::class) // Required on 1.4.x; optional on 1.5.0 stable
@Composable
fun AppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    contrastTier: ContrastTier = ContrastTier.Standard,
    useExpressiveMotion: Boolean = true,
    content: @Composable () -> Unit,
) {
    val context = LocalContext.current

    val colorScheme: ColorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> when (contrastTier) {
            ContrastTier.Standard -> SeededDarkColorScheme
            ContrastTier.Medium -> SeededDarkMediumContrastColorScheme
            ContrastTier.High -> SeededDarkHighContrastColorScheme
        }
        else -> when (contrastTier) {
            ContrastTier.Standard -> SeededLightColorScheme
            ContrastTier.Medium -> SeededLightMediumContrastColorScheme
            ContrastTier.High -> SeededLightHighContrastColorScheme
        }
    }

    val motionScheme = if (useExpressiveMotion) {
        MotionScheme.expressive()
    } else {
        MotionScheme.standard()
    }

    MaterialExpressiveTheme(
        colorScheme = colorScheme,
        motionScheme = motionScheme,
        shapes = ExpressiveShapes,
        typography = AppTypography,
        content = content,
    )
}
```

### Why the `SDK_INT` guard matters

- `dynamicLightColorScheme(context)` and `dynamicDarkColorScheme(context)` read Android's wallpaper tonal palettes, which exist only on API 31 (`Build.VERSION_CODES.S`) and above.
- Calling them without a `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` check crashes or produces missing tokens on Android 11 and earlier.
- When `dynamicColor = false` (for strict brand identity or user preference), the exact same branch selects your paired seeded schemes for the active light/dark mode and contrast tier.

> **Important:** Dynamic color APIs reflect the system palette automatically. If your app exposes a manual contrast picker on API 31+, let the user switch between dynamic color (system contrast) and explicit seeded medium/high-contrast schemes—or read `UiModeManager.contrast` on API 34+ to select higher-contrast fallback palettes when appropriate.

## Paired seeded fallback schemes

Generate light, dark, medium-contrast, and high-contrast schemes from the **same brand seed color** (for example `#3B5BA9`) using [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) or Material Color Utilities so both modes share hue relationships and guaranteed contrast pairings.

```kotlin
package com.example.app.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.Color

// Example paired fallback generated from a #3B5BA9 cobalt seed.
// Replace with your project's exported tonal palette for all 3 contrast tiers.
val SeededLightColorScheme = lightColorScheme(
    primary = Color(0xFF3B5BA9),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFDAE2FF),
    onPrimaryContainer = Color(0xFF001946),
    secondary = Color(0xFF585E71),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFDCE2F9),
    onSecondaryContainer = Color(0xFF151B2C),
    tertiary = Color(0xFF735572),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFFED7F9),
    onTertiaryContainer = Color(0xFF2B122C),
    error = Color(0xFFBA1A1A),
    onError = Color(0xFFFFFFFF),
    errorContainer = Color(0xFFFFDAD6),
    onErrorContainer = Color(0xFF410002),
    background = Color(0xFFFAF8FF),
    onBackground = Color(0xFF1A1B21),
    surface = Color(0xFFFAF8FF),
    onSurface = Color(0xFF1A1B21),
    surfaceVariant = Color(0xFFE1E2EC),
    onSurfaceVariant = Color(0xFF44474F),
    outline = Color(0xFF757780),
    outlineVariant = Color(0xFFC5C6D0),
    surfaceContainerLowest = Color(0xFFFFFFFF),
    surfaceContainerLow = Color(0xFFF4F3FA),
    surfaceContainer = Color(0xFFEEEDF4),
    surfaceContainerHigh = Color(0xFFE8E7EF),
    surfaceContainerHighest = Color(0xFFE2E2E9),
)

val SeededDarkColorScheme = darkColorScheme(
    primary = Color(0xFFB2C5FF),
    onPrimary = Color(0xFF002B73),
    primaryContainer = Color(0xFF1F428F),
    onPrimaryContainer = Color(0xFFDAE2FF),
    secondary = Color(0xFFC0C6DC),
    onSecondary = Color(0xFF2A3042),
    secondaryContainer = Color(0xFF404659),
    onSecondaryContainer = Color(0xFFDCE2F9),
    tertiary = Color(0xFFE0BBDD),
    onTertiary = Color(0xFF412742),
    tertiaryContainer = Color(0xFF5A3D59),
    onTertiaryContainer = Color(0xFFFED7F9),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
    background = Color(0xFF121318),
    onBackground = Color(0xFFE2E2E9),
    surface = Color(0xFF121318),
    onSurface = Color(0xFFE2E2E9),
    surfaceVariant = Color(0xFF44474F),
    onSurfaceVariant = Color(0xFFC5C6D0),
    outline = Color(0xFF8F9099),
    outlineVariant = Color(0xFF44474F),
    surfaceContainerLowest = Color(0xFF0C0E13),
    surfaceContainerLow = Color(0xFF1A1B21),
    surfaceContainer = Color(0xFF1E1F25),
    surfaceContainerHigh = Color(0xFF282A2F),
    surfaceContainerHighest = Color(0xFF33343A),
)

// Define SeededLightMediumContrastColorScheme, SeededLightHighContrastColorScheme,
// SeededDarkMediumContrastColorScheme, and SeededDarkHighContrastColorScheme
// from the same seed export using higher-separation foreground/background tones.
```

Keep contrast-tier rules consistent:

| Contrast tier | Target separation | Typical usage |
| --- | --- | --- |
| `Standard` | WCAG AA (4.5:1 text / 3:1 large & UI) | Default app chrome and content |
| `Medium` | Stronger tonal separation (~5.5:1–6:1 text) | Environments with glare or mild low-vision preference |
| `High` | High-contrast separation (7:1+ body text, crisp outlines) | Users enabling high text contrast or accessibility mode |

Never mix a light `primary` with a dark `onPrimary`, or borrow a foreground from a different container role. Always pair `X` with `onX`.

## Surface container roles and elevation

Compose Material 3 replaces heavy tint-only elevation overlays with **five tonal surface container roles**. Pick the surface step that matches spatial hierarchy and read text with `onSurface` or `onSurfaceVariant`:

| Role (`MaterialTheme.colorScheme.*`) | Light tone direction | Dark tone direction | Typical UI placement |
| --- | --- | --- | --- |
| `surfaceContainerLowest` | Brightest (white) | Deepest | Recessed inputs, hero content wells, inset cards inside a low pane |
| `surfaceContainerLow` | Subtle lift | Subtle lift | Elevated cards, grouped list sheets, secondary panes |
| `surfaceContainer` | Default chrome | Default chrome | Navigation bars, docked rails, default containers |
| `surfaceContainerHigh` | Distinct lift | Distinct lift | Floating toolbars, dialogs, menus, modal sheets |
| `surfaceContainerHighest` | Strongest lift | Strongest lift | Highest-emphasis containers, switches (unchecked track), tooltips |

Use `surface` for the screen background and `surfaceDim` / `surfaceBright` when a pane needs subtle brightness anchoring across light and dark modes.

## Fixed accent roles

The Material 3 color specification defines **fixed roles** (`primaryFixed`, `primaryFixedDim`, `onPrimaryFixed`, `onPrimaryFixedVariant`, and matching `secondary*` / `tertiary*` roles) that keep the same tone in **both light and dark themes**—ideal for badges, tinted headers, or brand-consistent chips that sit on imagery or shouldn't invert when dark mode toggles.

Check your resolved `androidx.compose.material3.ColorScheme` signature:

- **Compose Material 3 1.4+ / 1.5.0:** Confirm whether `primaryFixed`, `secondaryFixed`, `tertiaryFixed` and their `Dim` / `on*` counterparts are exposed directly on your project's `ColorScheme`.
- **When absent on older versions:** Provide them via a small immutable `data class ExtendedColors` supplied with `CompositionLocalProvider` alongside `MaterialExpressiveTheme`, so consumers still read semantic roles instead of raw hex values.

```kotlin
// Example CompositionLocal wrapper for fixed roles when needed alongside older Material 3 versions.
@Immutable
data class FixedAccentColors(
    val primaryFixed: Color,
    val primaryFixedDim: Color,
    val onPrimaryFixed: Color,
    val onPrimaryFixedVariant: Color,
)
```

## Typography and emphasized roles

Pair `MaterialExpressiveTheme` with a complete `Typography` definition. Use standard roles (`bodyLarge`, `bodyMedium`, `labelLarge`, `titleMedium`, `headlineSmall`, `displayMedium`) for hierarchy and **emphasized** variants (heavier weight or tighter tracking) for the single primary metric, title, or active selection a user scans first.

- On Material 3 `1.4+` / `1.5.0`, inspect `Typography` for built-in `*Emphasized` slots (such as `displayLargeEmphasized`, `titleLargeEmphasized`, `labelLargeEmphasized`).
- Where a project targets an older `Typography` constructor, keep emphasized styles in a helper object backed by the same `FontFamily` so weights stay consistent and scalable with system `fontScale`.
- Always specify font sizes in `sp`, never `dp`, so user font-scaling works without clipping.

## Material You device verification checklist

Run this check on real hardware or an API 31+ emulator before shipping theme changes:

- [ ] **API 31+ dynamic color ON (palette A):** Enable wallpaper/system dynamic color, open the app, record the resolved `MaterialTheme.colorScheme.primary`, and screenshot a primary filled control (for example a `Button` or `FloatingActionButtonMenu` toggle).
- [ ] **API 31+ dynamic color ON (palette B):** Switch the device to a clearly different wallpaper/system palette, return to the app, and confirm the **same visible control** updates its background and paired `onPrimary` label.
- [ ] **Dark mode contrast:** Toggle system dark theme with dynamic color on and verify primary, container, `surfaceContainer*`, and `onSurfaceVariant` pairs remain readable with unmistakable checked/selected states.
- [ ] **Dynamic color OFF fallback:** Disable `dynamicColor` in app settings (or your theme flag), switch the system palette again, and verify the control **holds** your seeded fallback `primary` rather than following the wallpaper.
- [ ] **Pre-API 31 fallback:** Launch on an API 24–30 emulator/device and verify both light and dark seeded fallback themes render without crashes or missing color tokens.
- [ ] **Contrast tiers:** If exposed, switch between `Standard`, `Medium`, and `High` contrast tiers and confirm outlines, borders, and body inks gain separation without clipping.

Official documentation: [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3) · [Material color roles](https://m3.material.io/styles/color/roles) · [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/).
