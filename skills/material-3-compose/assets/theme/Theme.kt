package {{PACKAGE}}.ui.theme

import android.app.UiModeManager
import android.content.Context
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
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

/**
 * Resolves the user's system contrast preference on Android 14 (API 34)+.
 * Use this as the default [ContrastTier] when seeded fallback palettes are active.
 */
fun resolveSystemContrastTier(context: Context): ContrastTier {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        return ContrastTier.Standard
    }
    val uiModeManager = context.getSystemService(UiModeManager::class.java) ?: return ContrastTier.Standard
    return when {
        uiModeManager.contrast >= 0.66f -> ContrastTier.High
        uiModeManager.contrast >= 0.33f -> ContrastTier.Medium
        else -> ContrastTier.Standard
    }
}

// Note: On material3:1.5.0+, MaterialExpressiveTheme and MotionScheme are stable.
// If targeting material3:1.4.x, add @OptIn(ExperimentalMaterial3ExpressiveApi::class) here.
@Composable
fun AppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = true,
    contrastTier: ContrastTier? = null,
    useExpressiveMotion: Boolean = true,
    content: @Composable () -> Unit,
) {
    val context = LocalContext.current
    val resolvedContrast = contrastTier ?: resolveSystemContrastTier(context)

    val colorScheme: ColorScheme = when {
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

    val extendedColors: ExtendedColors = if (darkTheme) {
        when (resolvedContrast) {
            ContrastTier.Standard -> DarkExtendedColors
            ContrastTier.Medium -> MediumContrastDarkExtendedColors
            ContrastTier.High -> HighContrastDarkExtendedColors
        }
    } else {
        when (resolvedContrast) {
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
