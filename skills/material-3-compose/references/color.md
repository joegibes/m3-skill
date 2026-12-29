# Color

Color in Material 3 comes from semantic roles derived from one seed color—or from the user's wallpaper via Material You on Android 12+ (API 31+). You choose the seed, the scheme recipe, and which role goes where; never hand-pick hex colors for individual roles.

- [Generate a theme offline](#generate-a-theme-offline)
- [Choose a scheme](#choose-a-scheme)
- [`MaterialExpressiveTheme` and Material You](#materialexpressivetheme-and-material-you)
- [Assign roles (all 48 roles)](#assign-roles-all-48-roles)
- [Dark mode and contrast](#dark-mode-and-contrast)
- [Harmonized status and content colors](#harmonized-status-and-content-colors)
- [Material You verification checklist](#material-you-verification-checklist)

## Generate a theme offline

`init-compose.mjs` creates your full `ui/theme/` package. To regenerate only `Color.kt` from a new seed or scheme:

```sh
node "<skill>/scripts/generate-compose-theme.mjs" --seed "#3B5BA9" --scheme tonal-spot --package com.example.app.ui.theme --out Color.kt
```

It runs Google's Material Color Utilities (`@material/material-color-utilities`, 2025 spec by default; pass `--spec 2021` if matching an older palette, or `--format json` to inspect raw tokens) offline and emits:

- All **6 `ColorScheme`s** (`LightColorScheme`, `DarkColorScheme`, `MediumContrastLightColorScheme`, `MediumContrastDarkColorScheme`, `HighContrastLightColorScheme`, `HighContrastDarkColorScheme`), each populated with all **48 verified `material3:1.5.0` roles** (including all 5 `surfaceContainer*` steps, `surfaceDim`/`surfaceBright`, and all 12 `*Fixed*` roles).
- Harmonized **`ExtendedColors`** (`success`, `warning` with `on*`, `*Container`, and `on*Container`) across all 6 theme/contrast combinations, plus `LocalExtendedColors`.

Never author role hex values by hand—the generator enforces WCAG contrast pairings across every tier.

## Choose a scheme

The scheme controls how faithfully containers follow the seed and how saturated the surfaces feel:

| `--scheme` | Result | Good for |
| --- | --- | --- |
| `tonal-spot` (default) | Keeps the seed hue, calm accents, near-neutral surfaces (Android default) | Most apps |
| `vibrant` | Keeps the hue, punchier accents, noticeably tinted surfaces | Media, games, playful consumer apps |
| `fidelity` | Containers stay close to the exact seed color | Strict brand colors that must read immediately |
| `content` | Like `fidelity`, with a related tertiary pulled from the source | Album covers, photos, media player sub-themes |
| `expressive` | Deliberately shifts hue away from the seed | Personality-led apps without a fixed brand color |
| `neutral` | Near-monochrome surfaces and controls | Photo/video editors and tools where user content supplies the color |

Note: the `expressive` color recipe predates Material 3 Expressive and is **not** required for an M3E app—`tonal-spot` or `vibrant` is usually the right starting point.

## `MaterialExpressiveTheme` and Material You

Keep one root theme composable (`AppTheme` in `ui/theme/Theme.kt`) that resolves dark mode, API 31+ dynamic color, system contrast (`UiModeManager.contrast` on API 34+), and `ExtendedColors`, then passes everything into `MaterialExpressiveTheme` (**stable in `1.5.0`**; add `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` only on `1.4.x`).

```kotlin
package com.example.app.ui.theme

import android.app.UiModeManager
import android.content.Context
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.ui.platform.LocalContext

enum class ContrastTier { Standard, Medium, High }

val MaterialTheme.extendedColors: ExtendedColors
    @Composable
    @ReadOnlyComposable
    get() = LocalExtendedColors.current

private fun resolveSystemContrast(context: Context): ContrastTier {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        return ContrastTier.Standard
    }
    val uiModeManager = context.getSystemService(UiModeManager::class.java)
    val contrast = uiModeManager?.contrast ?: 0f
    return when {
        contrast >= 0.66f -> ContrastTier.High
        contrast >= 0.33f -> ContrastTier.Medium
        else -> ContrastTier.Standard
    }
}

@Composable
fun AppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    contrastTier: ContrastTier? = null,
    useExpressiveMotion: Boolean = true,
    content: @Composable () -> Unit,
) {
    val context = LocalContext.current
    val resolvedContrast = contrastTier ?: resolveSystemContrast(context)

    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> when (resolvedContrast) {
            ContrastTier.Standard -> DarkColorScheme
            ContrastTier.Medium -> MediumContrastDarkColorScheme
            ContrastTier.High -> HighContrastDarkColorScheme
        }
        else -> when (resolvedContrast) {
            ContrastTier.Standard -> LightColorScheme
            ContrastTier.Medium -> MediumContrastLightColorScheme
            ContrastTier.High -> HighContrastLightColorScheme
        }
    }

    val extendedColors = when {
        darkTheme -> when (resolvedContrast) {
            ContrastTier.Standard -> DarkExtendedColors
            ContrastTier.Medium -> MediumContrastDarkExtendedColors
            ContrastTier.High -> HighContrastDarkExtendedColors
        }
        else -> when (resolvedContrast) {
            ContrastTier.Standard -> LightExtendedColors
            ContrastTier.Medium -> MediumContrastLightExtendedColors
            ContrastTier.High -> HighContrastLightExtendedColors
        }
    }

    val motionScheme = if (useExpressiveMotion) {
        MotionScheme.expressive()
    } else {
        MotionScheme.standard()
    }

    CompositionLocalProvider(LocalExtendedColors provides extendedColors) {
        MaterialExpressiveTheme(
            colorScheme = colorScheme,
            motionScheme = motionScheme,
            shapes = ExpressiveShapes,
            typography = AppTypography,
            content = content,
        )
    }
}
```

Always gate `dynamicLightColorScheme` / `dynamicDarkColorScheme` behind `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` (API 31). Dynamic color already reflects Android's system contrast setting on API 34+, while the seeded branch uses `resolveSystemContrast(context)` so medium and high contrast work even when dynamic color is off.

## Assign roles (all 48 roles)

In `material3:1.5.0`, `ColorScheme` natively exposes all 48 roles—including the 5 tonal surface containers, `surfaceDim`/`surfaceBright`, and all 12 fixed accent roles.

| Element | `MaterialTheme.colorScheme.*` role |
| --- | --- |
| Primary action, active slider, active progress | `primary` / `onPrimary` |
| Main hero card or primary metric focal area | `primaryContainer` / `onPrimaryContainer` |
| Selected items, tonal buttons, active nav indicator | `secondaryContainer` / `onSecondaryContainer` |
| Contrasting accent: badge, live dot, second chart series | `tertiary` or `tertiaryContainer` (small areas) |
| Screen canvas | `surface` (`surfaceDim` / `surfaceBright` for subtle anchoring) |
| Recessed wells, inset cards inside a low pane | `surfaceContainerLowest` |
| Elevated cards, grouped sheets, secondary panes | `surfaceContainerLow` |
| Default panes, navigation bars, rails | `surfaceContainer` |
| Dialogs, search bars, floating toolbars, sheets | `surfaceContainerHigh` |
| Unchecked switch tracks, highest-step containers | `surfaceContainerHighest` |
| Primary text, then supporting text and icons | `onSurface`, `onSurfaceVariant` |
| Meaningful boundaries: fields, unselected checkboxes | `outline` |
| Quiet dividers and subtle strokes | `outlineVariant` |
| Snackbars and plain tooltips | `inverseSurface`, `inverseOnSurface`, `inversePrimary` |
| Destructive actions and validation errors | `error` / `onError`, `errorContainer` / `onErrorContainer` |
| Theme-invariant labels/badges (e.g., over photos) | `primaryFixed` / `primaryFixedDim` / `onPrimaryFixed` / `onPrimaryFixedVariant` (same for `secondaryFixed*`, `tertiaryFixed*`) |

Legacy note: `background` and `surfaceVariant` remain on `ColorScheme` for backwards compatibility, but modern M3E UIs should read `surface` and the five `surfaceContainer*` steps instead.

Rules that prevent broken contrast:

- **Pair `X` with `onX`.** Text on `primaryContainer` is `onPrimaryContainer`; text on any `surface*` role is `onSurface` or `onSurfaceVariant`. Never cross-mix roles.
- **No raw colors in UI composables.** Never write `Color(0x...)`, `Color.White`, or `Color.Black` in screens—they break dark mode, dynamic color, and high contrast.
- **Containers are fills.** Never use `*Container` roles for text, icons, or 1dp outlines.
- **Keep one meaning per accent.** If almost every row is "active", tint the leading icon instead of filling every row with `primaryContainer`.

## Dark mode and contrast

- **Dark elevation is lighter, not shadowier.** Step up from `surface` -> `surfaceContainerLow` -> `surfaceContainer` -> `surfaceContainerHigh` -> `surfaceContainerHighest` instead of stacking shadows.
- **Watch large `*Container` blocks in dark mode.** Some seeds produce bright containers in dark mode that overpower the screen; if a hero card feels glaring, place it on `surfaceContainerHigh` and apply `primary` to the key metric instead.
- **Edge-to-edge system bars:** Call `enableEdgeToEdge()` in `ComponentActivity.onCreate()`. When rendering a fully transparent gesture navigation bar on API 29+, disable Android's automatic translucent scrim with `window.isNavigationBarContrastEnforced = false` only after verifying legibility over your bottom chrome.
- **Contrast tiers:** Standard targets WCAG AA (`4.5:1` text / `3:1` large & UI), Medium raises separation (`~5.5:1+`), and High targets `7:1+` body text with crisp outlines. Never rely on hue alone—pair color with an icon, word, or shape.

## Harmonized status and content colors

- **Status (`success`, `warning`, `error`):** `error` is built into `ColorScheme`. Read `success` and `warning` from `MaterialTheme.extendedColors` (`success`, `onSuccess`, `successContainer`, `onSuccessContainer`, and `warning*`). The generator harmonizes them toward the seed so they fit the palette without losing universal green/amber/red meaning.
- **Content-derived sub-themes:** On an album, media player, or photo detail screen, scope a local `MaterialExpressiveTheme(colorScheme = contentScheme)` around just that surface (generated with `--scheme content` or MCU `SchemeContent` on-device). Limit a screen to at most two color sources, and keep app navigation and system snackbars in the app's root theme.

## Material You verification checklist

Before shipping theme changes, verify on a real device or emulator:

- [ ] **API 31+ dynamic color ON (palette A -> palette B):** Switch wallpaper/system palettes between two distinct colors and confirm the same visible filled control updates its `primary` background and `onPrimary` label.
- [ ] **Dark mode with dynamic color:** Toggle dark theme (`adb shell cmd uimode night yes`) and confirm `surfaceContainer*` hierarchy, `onSurfaceVariant`, and selected states stay crisp.
- [ ] **Dynamic color OFF fallback:** Set `dynamicColor = false`, swap system palettes again, and confirm the seeded fallback holds steady.
- [ ] **Pre-API 31 fallback:** Launch on an API 24–30 emulator and verify both light and dark seeded schemes render cleanly without crashes.
- [ ] **Contrast tiers:** Verify `Standard`, `Medium`, and `High` tiers maintain separation and readable borders without clipping.
- [ ] **Static contrast audit:** Run `node "<skill>/scripts/lint-compose-m3e.mjs" app/src/main` to verify every `onX`/`X` pair in `Color.kt`.
