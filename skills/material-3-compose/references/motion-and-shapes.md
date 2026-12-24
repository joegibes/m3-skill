# Motion and Shapes

Material 3 Expressive replaces fixed cubic-bezier durations with physics-based springs from `MotionScheme` and expands corner geometry into a 10-step scale plus morphable polygon shapes via `androidx.graphics.shapes`.

> **Version note:** Reference baseline is `androidx.compose.material3:material3:1.5.0` (stable). On `1.4.x` builds, add `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` where required for `MotionScheme`, `ShapeDefaults.*Increased`, `MaterialShapes`, `ButtonShapes`, and `ToggleButtonShapes`. Verify exact parameter names against your project's resolved BOM version.

## `MotionScheme`: expressive vs standard

Choose **one** `MotionScheme` at your root `MaterialExpressiveTheme` so every component shares coherent physics:

| Scheme | Feel | When to pick |
| --- | --- | --- |
| `MotionScheme.expressive()` | Lively spring with noticeable bounce/overshoot on spatial movement | Consumer apps, creative tools, editorial surfaces, interactive dashboards |
| `MotionScheme.standard()` | Damped, crisp spring with minimal bounce | Dense productivity utilities, enterprise forms, data-entry workflows |

Even in an expressive app, individual components may intentionally use standard timing when functional clarity wins—for example, a quick chevron rotation or subtle opacity fade.

## Spatial vs effects specs

`MaterialTheme.motionScheme` exposes **six** `FiniteAnimationSpec` accessors split across two jobs:

| Category | Accessor | Purpose | Recommended use |
| --- | --- | --- | --- |
| **Spatial** (allows gentle bounce) | `fastSpatialSpec<T>()` | Small, immediate geometry shifts | Button press morphs, switch thumbs, icon selection |
| | `defaultSpatialSpec<T>()` | Medium layout or container shifts | Floating toolbars, cards expanding, bottom bar indicators |
| | `slowSpatialSpec<T>()` | Large screen-level movement | Modal sheets, pane transitions, full-screen expands |
| **Effects** (critically damped, no overshoot) | `fastEffectsSpec<T>()` | Instant color or alpha feedback | Ripple/state tint, small label fades |
| | `defaultEffectsSpec<T>()` | Standard color/elevation/alpha | Card container color shifts, icon crossfades |
| | `slowEffectsSpec<T>()` | Calm atmospheric transitions | Scrim fades, theme crossfades |

Never animate color or opacity with a bouncy spatial spec—overshoot on RGB/alpha looks muddy. Read specs from `MaterialTheme.motionScheme` instead of hardcoding `tween(300)`:

```kotlin
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ExpressiveSelectionState(selected: Boolean) {
    val motionScheme = MaterialTheme.motionScheme

    val cornerRadius: Dp by animateDpAsState(
        targetValue = if (selected) 24.dp else 12.dp,
        animationSpec = motionScheme.fastSpatialSpec(),
        label = "selectionCorner",
    )
    val containerColor by animateColorAsState(
        targetValue = if (selected) {
            MaterialTheme.colorScheme.primaryContainer
        } else {
            MaterialTheme.colorScheme.surfaceContainerLow
        },
        animationSpec = motionScheme.defaultEffectsSpec(),
        label = "selectionColor",
    )
    // Apply cornerRadius to RoundedCornerShape(cornerRadius) and containerColor to Surface.
}
```

## 10-step expressive `Shapes` scale

Material 3 Expressive defines 10 conceptual corner steps from square (`0.dp`) to pill/circle (`50%`). Compose's `Shapes` data class holds the 8 corner-radius token fields, while `RectangleShape` (`none`) and `CircleShape` (`full`) complete the scale:

| Step | Default token | Compose reference | Typical usage |
| --- | --- | --- | --- |
| 1. `none` | `0.dp` | `RectangleShape` | Full-bleed edge-to-edge panes, dividers |
| 2. `extraSmall` | `4.dp` | `ShapeDefaults.ExtraSmall` | Menus, snackbars, text field bottoms |
| 3. `small` | `8.dp` | `ShapeDefaults.Small` | Chips, small icon badges, compact tiles |
| 4. `medium` | `12.dp` | `ShapeDefaults.Medium` | Standard cards, dropdown containers |
| 5. `large` | `16.dp` | `ShapeDefaults.Large` | Navigation drawers, standard sheets |
| 6. `largeIncreased` | `20.dp` | `ShapeDefaults.LargeIncreased` | Expressive grouped cards, list section containers |
| 7. `extraLarge` | `28.dp` | `ShapeDefaults.ExtraLarge` | Dialogs, bottom sheets, large FABs |
| 8. `extraLargeIncreased` | `32.dp` | `ShapeDefaults.ExtraLargeIncreased` | Hero cards, prominent focal surfaces |
| 9. `extraExtraLarge` | `48.dp` | `ShapeDefaults.ExtraExtraLarge` | Expressive banners, full-width display panes |
| 10. `full` | `50%` | `CircleShape` | Stadium buttons, FABs, pills, avatars |

Configure the `Shapes` object once and pass it to `MaterialExpressiveTheme`:

```kotlin
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.ShapeDefaults
import androidx.compose.material3.Shapes

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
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
```

For grouped list items or connected button rows, give outer items larger outer corners (for example `largeIncreased` or `full`) and smaller inner joined edges (for example `small`), creating cohesive visual grouping without extra borders.

## Polygon morphing with `androidx.graphics.shapes`

For avatars, decorative badges, hero media masks, and expressive loading indicators, use `androidx.graphics:graphics-shapes` (`RoundedPolygon`, `Morph`) alongside `MaterialShapes` presets in Compose Material 3:

```kotlin
// build.gradle.kts:
// implementation("androidx.graphics:graphics-shapes:1.0.1") // verify latest compatible version

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.asComposePath
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.graphics.shapes.Morph
import androidx.graphics.shapes.toPath

class MorphPolygonShape(
    private val morph: Morph,
    private val progress: Float,
) : Shape {
    override fun createOutline(
        size: Size,
        layoutDirection: LayoutDirection,
        density: Density,
    ): Outline {
        val path = morph.toPath(progress = progress).asComposePath()
        val matrix = Matrix().apply { scale(size.width, size.height) }
        path.transform(matrix)
        return Outline.Generic(path)
    }
}

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun MorphingBadge(active: Boolean) {
    val morph = remember {
        Morph(
            start = MaterialShapes.Circle,
            end = MaterialShapes.Cookie9Sided,
        )
    }
    val progress by animateFloatAsState(
        targetValue = if (active) 1f else 0f,
        animationSpec = MaterialTheme.motionScheme.defaultSpatialSpec(),
        label = "badgeMorph",
    )

    Box(
        modifier = Modifier
            .size(64.dp)
            .clip(MorphPolygonShape(morph, progress)),
    )
}
```

> **Note:** Remember to call `.normalized()` on `RoundedPolygon` instances when constructing custom polygons outside `MaterialShapes` so coordinates sit cleanly inside `[0f, 1f]` before scaling to `size.width`/`size.height`. Keep hit targets and focus outlines outside clipped organic shapes so touch bounds remain generous and rectangular/circular.

## Morphing button shapes: `ButtonShapes` & `ToggleButtonShapes`

Expressive buttons communicate press and selection physically by morphing corner geometry rather than relying solely on ripples or tint shifts:

- **`ButtonShapes(shape, pressedShape)`**: A command button uses its resting shape (typically pill/round or medium square), softens or tightens while pressed, and springs back on release.
- **`ToggleButtonShapes(shape, pressedShape, checkedShape)`**: A toggle button retains its `checkedShape` after release and even after focus moves elsewhere, so state stays legible without color alone.

```kotlin
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleButton
import androidx.compose.material3.ToggleButtonDefaults
import androidx.compose.runtime.Composable

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ShapeMorphingButtons(
    starred: Boolean,
    onStarChange: (Boolean) -> Unit,
    onSave: () -> Unit,
) {
    Button(
        onClick = onSave,
        shapes = ButtonDefaults.shapes(),
    ) {
        Text("Save draft")
    }

    ToggleButton(
        checked = starred,
        onCheckedChange = onStarChange,
        shapes = ToggleButtonDefaults.shapes(),
    ) {
        Text(if (starred) "Starred" else "Star")
    }
}
```

When writing custom `ButtonShapes` or `ToggleButtonShapes`, ensure the visual corner radii pair cleanly with the button height (use `CircleShape` or `50%` corner percent for wide stadium buttons rather than a fixed oversized `dp` radius that distorts narrower states).

## Respecting animator duration scale and reduced motion

Compose animations honor Android's system `Settings.Global.ANIMATOR_DURATION_SCALE` automatically via `MotionDurationScale` inside the coroutine context. Verify your custom code stays compliant:

1. **Never bypass `MotionDurationScale`.** Avoid custom `withFrameNanos` loops or manual `Timer` interpolation for UI state transitions. Always use Compose animation APIs (`animate*AsState`, `AnimatedContent`, `updateTransition`, `Animatable`) or `MotionScheme` specs.
2. **Check reduced motion explicitly for decorative continuous motion.** Ambient pulses, wavy indicator motion, or continuous rotation can be toned down when animators are disabled:

   ```kotlin
   import android.animation.ValueAnimator
   import androidx.compose.runtime.Composable
   import androidx.compose.ui.platform.LocalInspectionMode

   @Composable
   fun rememberReducedMotion(): Boolean {
       if (LocalInspectionMode.current) return false
       return !ValueAnimator.areAnimatorsEnabled()
   }
   ```

   For a settings change while the app stays alive, re-read `Settings.Global.ANIMATOR_DURATION_SCALE` via a `ContentObserver` or on lifecycle `ON_RESUME`.
3. **Never rely on motion alone for meaning.** With animator duration scale set to `0`, labels, icons, checked shapes, and progress percentages must still immediately reflect the new state.

Official documentation: [Material 3 motion specs](https://m3.material.io/styles/motion/overview) · [Shapes in Compose](https://developer.android.com/develop/ui/compose/graphics/draw/shapes) · [Material 3 shapes guide](https://m3.material.io/styles/shape/overview).
