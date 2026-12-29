package {{PACKAGE}}.ui.theme

import androidx.compose.material3.ShapeDefaults
import androidx.compose.material3.Shapes

// Note: On material3:1.5.0+, the 10-step Shapes scale (including LargeIncreased,
// ExtraLargeIncreased, and ExtraExtraLarge) is stable.
// Pair with RectangleShape (0.dp) and CircleShape (50%) for the full 10-step scale.
val ExpressiveShapes = Shapes(
    extraSmall = ShapeDefaults.ExtraSmall,
    small = ShapeDefaults.Small,
    medium = ShapeDefaults.Medium,
    large = ShapeDefaults.Large,
    largeIncreased = ShapeDefaults.LargeIncreased,
    extraLarge = ShapeDefaults.ExtraLarge,
    extraLargeIncreased = ShapeDefaults.ExtraLargeIncreased,
    extraExtraLarge = ShapeDefaults.ExtraExtraLarge,
)
