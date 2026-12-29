# Motion

Material 3 Expressive components (`Button`, `ToggleButton`, `ButtonGroup`, `FloatingActionButtonMenu`, `HorizontalFloatingToolbar`, switches, sheets, and dialogs) already animate with springs out of the box. Read this guide when animating custom state, wiring screen and shared-element transitions, morphing polygons, or coordinating scroll-linked chrome.

- [Springs and `MotionScheme`](#springs-and-motionscheme)
- [Shared elements and screen transitions](#shared-elements-and-screen-transitions)
- [Polygon morphing with `graphics-shapes`](#polygon-morphing-with-graphics-shapes)
- [Morphing button shapes](#morphing-button-shapes)
- [Scroll-linked chrome](#scroll-linked-chrome)
- [Reduced motion and performance](#reduced-motion-and-performance)

## Springs and `MotionScheme`

Pick **one** `MotionScheme` at your root `MaterialExpressiveTheme` (see [color.md](color.md)) so every control and custom animation shares coherent physics. On `material3:1.5.0`, `MaterialExpressiveTheme` and `MotionScheme` are stable—no `@OptIn` needed.

| Scheme | Feel | When to pick |
| --- | --- | --- |
| `MotionScheme.expressive()` | Lively spring with noticeable bounce on spatial motion | Consumer apps, creative tools, media players, dashboards |
| `MotionScheme.standard()` | Crisp, calmly damped spring with minimal bounce | Dense productivity tools, enterprise forms, data-entry utilities |

`MaterialTheme.motionScheme` exposes **six** `FiniteAnimationSpec` accessors split into two jobs. Mixing them up is the most common motion bug:

- **Spatial** (`*SpatialSpec<T>()`): position, size, rotation, and corner radius. Allowed to overshoot and settle.
- **Effects** (`*EffectsSpec<T>()`): color, alpha, and elevation tint. Critically damped—**never** use a spatial spec on color or opacity, because RGB/alpha overshoot looks like a muddy flicker.

| Speed | Use for | Spatial accessor | Effects accessor |
| --- | --- | --- | --- |
| `fast` | Small controls: buttons, switches, chips, icons | `fastSpatialSpec<T>()` | `fastEffectsSpec<T>()` |
| `default` | Part of the screen: cards, toolbars, expanding rows | `defaultSpatialSpec<T>()` | `defaultEffectsSpec<T>()` |
| `slow` | Full-screen movement: sheets, panes, large reveals | `slowSpatialSpec<T>()` | `slowEffectsSpec<T>()` |

Read specs from `MaterialTheme.motionScheme` instead of hardcoding `tween(...)`:

```kotlin
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun SelectableTile(
    selected: Boolean,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    val motion = MaterialTheme.motionScheme

    val cornerRadius by animateDpAsState(
        targetValue = if (selected) 24.dp else 12.dp,
        animationSpec = motion.fastSpatialSpec(),
        label = "tileCorner",
    )
    val containerColor by animateColorAsState(
        targetValue = if (selected) {
            MaterialTheme.colorScheme.primaryContainer
        } else {
            MaterialTheme.colorScheme.surfaceContainerLow
        },
        animationSpec = motion.defaultEffectsSpec(),
        label = "tileColor",
    )

    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(cornerRadius),
        color = containerColor,
        content = content,
    )
}
```

## Shared elements and screen transitions

Choose screen transitions from the relationship between the two destinations:

| Going | Pattern | What happens |
| --- | --- | --- |
| Between top-level navigation destinations | **Top crossfade** | `fadeIn` / `fadeOut` with `defaultEffectsSpec()`. No sliding—top-level tabs are not spatial neighbors |
| Into a detail screen and back | **Forward / back shared axis** | Short horizontal slide + fade (`defaultSpatialSpec()` for offset, `fastEffectsSpec()` for alpha) |
| Between sibling tabs or pager pages | **Horizontal slide** | `HorizontalPager` or paired full-width slide with no fade |
| From a card, image, or FAB into its detail view | **Container transform** | `SharedTransitionLayout` + `Modifier.sharedBounds()` / `Modifier.sharedElement()` |

### `SharedTransitionLayout`: `sharedElement` vs `sharedBounds`

Wrap your transition root (such as `NavDisplay`, `NavHost`, or `AnimatedContent`) in `SharedTransitionLayout` so both screens share one `SharedTransitionScope` and pass the active `AnimatedVisibilityScope`:

- **`Modifier.sharedElement(rememberSharedContentState(key), animatedVisibilityScope)`**: Use when both screens render the **exact same content** (a hero photo, avatar, or icon) and only its size and position change.
- **`Modifier.sharedBounds(rememberSharedContentState(key), animatedVisibilityScope)`**: Use for **container transforms** where the outer container morphs smoothly while the inner contents differ between start and end screens (a compact card expanding into a full detail screen).
- **Keys:** Prefer immutable `data class` keys—such as `data class SharedMediaKey(val id: String, val type: SharedType)`—over raw strings, and always include the item's stable ID inside lazy lists.

### Navigation 3 (`LocalNavAnimatedContentScope`) and predictive back

In **Navigation 3** (`androidx.navigation3:navigation3-ui:1.2.2`), wrap `NavDisplay` in `SharedTransitionLayout` and read `LocalNavAnimatedContentScope.current` inside each destination—Navigation 3 handles predictive back automatically:

```kotlin
import androidx.compose.animation.ExperimentalSharedTransitionApi
import androidx.compose.animation.SharedTransitionLayout
import androidx.compose.animation.SharedTransitionScope
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation3.ui.LocalNavAnimatedContentScope
import androidx.navigation3.ui.NavDisplay

enum class SharedElementType { Container, Image, Title }
data class SharedItemKey(val id: String, val type: SharedElementType)

@OptIn(ExperimentalSharedTransitionApi::class)
@Composable
fun SharedTransitionNavHost(
    backStack: List<Any>,
    onBack: () -> Unit,
    entryProvider: (Any) -> androidx.navigation3.runtime.NavEntry<Any>,
) {
    SharedTransitionLayout {
        NavDisplay(
            backStack = backStack,
            onBack = onBack,
            entryProvider = entryProvider,
        )
    }
}

// Inside a list card or detail screen rendered by NavDisplay:
@OptIn(ExperimentalSharedTransitionApi::class)
@Composable
fun SharedTransitionScope.SharedCoverImage(
    itemId: String,
    contentDescription: String,
    modifier: Modifier = Modifier,
) {
    val animatedVisibilityScope = LocalNavAnimatedContentScope.current
    val sharedState = rememberSharedContentState(
        key = SharedItemKey(itemId, SharedElementType.Image),
    )
    // Apply Modifier.sharedElement(sharedState, animatedVisibilityScope) to the image node,
    // and Modifier.sharedBounds(...) to the enclosing card/detail container.
}
```

In **Navigation 2** (`navigation-compose:2.8.0+`), wrap `NavHost` in `SharedTransitionLayout` and pass each `composable<Route> { ... }` lambda's `AnimatedContentScope` receiver to the screen. When targeting API 34 or lower, set `android:enableOnBackInvokedCallback="true"` in `AndroidManifest.xml` for predictive back.

### Known shared-element limitations

- **No View or popup interop:** `AndroidView`, `Dialog`, and `ModalBottomSheet` live in separate windows or View trees and cannot participate in `SharedTransitionLayout`. Use `AnimatedVisibility` or sheet transitions instead.
- **`ContentScale` snaps:** `ContentScale` does not interpolate smoothly between `Crop` and `Fit`; keep the same `ContentScale` on both sides or crossfade inside `sharedBounds`.
- **Arbitrary shape clips:** Clipping to two unrelated custom shapes does not morph automatically—animate a `RoundedCornerShape` corner radius or use `Morph` from `graphics-shapes`.

## Polygon morphing with `graphics-shapes`

For avatars, status badges, hero media masks, and custom loading states, pair `androidx.graphics:graphics-shapes:1.1.0` (`RoundedPolygon`, `Morph`) with Material 3's 35 `MaterialShapes` presets.

> **Opt-in note:** Even on `material3:1.5.0`, `MaterialShapes`, `RoundedPolygon.toShape()`, `RoundedPolygon.toPath()`, and `Morph.toPath()` still require `@OptIn(ExperimentalMaterial3ExpressiveApi::class)`.

For a static expressive mask, call `MaterialShapes.Cookie9Sided.toShape()` directly. For animated morphing between two shapes, wrap `Morph` in a `Shape` and drive `progress` with a spatial spring:

```kotlin
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.toPath
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.center
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.graphics.shapes.Morph

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
class MorphPolygonShape(
    private val morph: Morph,
    private val progress: Float,
) : Shape {
    override fun createOutline(
        size: Size,
        layoutDirection: LayoutDirection,
        density: Density,
    ): Outline {
        val path = morph.toPath(progress = progress)
        val matrix = Matrix().apply { scale(size.width, size.height) }
        path.transform(matrix)
        path.translate(size.center - path.getBounds().center)
        return Outline.Generic(path)
    }
}

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun PlayingArtBadge(isPlaying: Boolean, modifier: Modifier = Modifier) {
    val morph = remember {
        Morph(start = MaterialShapes.Circle, end = MaterialShapes.Cookie9Sided)
    }
    val progress by animateFloatAsState(
        targetValue = if (isPlaying) 1f else 0f,
        animationSpec = MaterialTheme.motionScheme.slowSpatialSpec(),
        label = "artMorph",
    )

    // Clip only the inner visual graphic — keep clickable targets and focus rings outside.
    Box(
        modifier = modifier
            .size(72.dp)
            .clip(MorphPolygonShape(morph, progress))
            .background(MaterialTheme.colorScheme.primaryContainer),
    )
}
```

When building your own `RoundedPolygon(...)` outside `MaterialShapes`, always call `.normalized()` so its coordinates fit cleanly inside `[0f, 1f]` before scaling to `size.width` / `size.height`.

## Morphing button shapes

Expressive buttons show press and toggle states physically by morphing their corner radius instead of relying on ripples or tint alone (all stable in `material3:1.5.0`):

- **Command buttons:** `Button(onClick = ..., shapes = ButtonDefaults.shapesFor(height))` (or `ButtonDefaults.shapes()` for default `MinHeight`). Morphs on press and springs back on release.
- **Toggle buttons:** `ToggleButton`, `FilledTonalToggleButton`, `ElevatedToggleButton`, and `OutlinedToggleButton` accept `shapes = ToggleButtonDefaults.shapesFor(buttonSize)` (takes `ToggleButtonSize.ExtraSmall`..`ExtraLarge` or `Dp`). Keeps its checked shape after release so selection stays visible without color alone.
- **Icon toggle buttons:** `IconToggleButton`, `FilledIconToggleButton`, `FilledTonalIconToggleButton`, and `OutlinedIconToggleButton` accept `shapes = IconButtonDefaults.toggleableShapes()` or `IconButtonDefaults.shapes()` for non-toggleable icon buttons.

```kotlin
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledTonalToggleButton
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleButtonDefaults
import androidx.compose.material3.ToggleButtonSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun MorphingActionRow(
    pinned: Boolean,
    onPinnedChange: (Boolean) -> Unit,
    onPublish: () -> Unit,
) {
    val height = ButtonDefaults.MediumContainerHeight
    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Button(
            onClick = onPublish,
            modifier = Modifier.heightIn(min = height),
            shapes = ButtonDefaults.shapesFor(height),
            contentPadding = ButtonDefaults.contentPaddingFor(height),
        ) {
            Text("Publish")
        }

        FilledTonalToggleButton(
            checked = pinned,
            onCheckedChange = onPinnedChange,
            buttonSize = ToggleButtonSize.Medium,
            shapes = ToggleButtonDefaults.shapesFor(ToggleButtonSize.Medium),
        ) {
            Text(if (pinned) "Pinned" else "Pin")
        }
    }
}
```

## Scroll-linked chrome

Attach scroll behaviors to `Scaffold(modifier = Modifier.nestedScroll(...))` so chrome responds smoothly to reading direction:

- **`TopAppBarDefaults.exitUntilCollapsedScrollBehavior()`**: Collapses a `MediumFlexibleTopAppBar` or `LargeFlexibleTopAppBar` as you scroll down and keeps it compact until you reach the top again. Best for content-heavy feeds and lists.
- **`TopAppBarDefaults.enterAlwaysScrollBehavior()`**: Hides the bar on downward scroll and brings it back immediately on upward scroll. Best when users frequently reach for search or navigation mid-scroll.
- **`FloatingToolbarDefaults.floatingToolbarVerticalNestedScroll(...)`**: Collapses or expands a `HorizontalFloatingToolbar` as the list scrolls—or pair `HorizontalFloatingToolbar` with `FloatingToolbarDefaults.exitAlwaysScrollBehavior(exitDirection = FloatingToolbarExitDirection.Bottom)` to slide it out cleanly on scroll down.

```kotlin
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.FloatingToolbarDefaults
import androidx.compose.material3.FloatingToolbarDefaults.floatingToolbarVerticalNestedScroll
import androidx.compose.material3.HorizontalFloatingToolbar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier

@Composable
fun ScrollAwareToolbarHost(
    listContent: @Composable (Modifier) -> Unit,
    toolbarContent: @Composable () -> Unit,
) {
    var toolbarExpanded by rememberSaveable { mutableStateOf(true) }

    Box(Modifier.fillMaxSize()) {
        listContent(
            Modifier.floatingToolbarVerticalNestedScroll(
                expanded = toolbarExpanded,
                onExpand = { toolbarExpanded = true },
                onCollapse = { toolbarExpanded = false },
            ),
        )
        HorizontalFloatingToolbar(
            expanded = toolbarExpanded,
            modifier = Modifier.align(Alignment.BottomCenter),
            colors = FloatingToolbarDefaults.vibrantFloatingToolbarColors(),
            content = { toolbarContent() },
        )
    }
}
```

## Reduced motion and performance

- **Respect `MotionDurationScale`:** Compose animation APIs (`animate*AsState`, `Animatable`, `AnimatedContent`, `updateTransition`) automatically scale with Android's `Settings.Global.ANIMATOR_DURATION_SCALE`. Never drive UI transitions with manual `withFrameNanos` loops or `delay()` counters.
- **Check reduced motion for decorative loops:** Ambient pulses, rotating badges, or wavy decorative motion should pause when animators are turned off:

```kotlin
import android.animation.ValueAnimator
import android.os.Build
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalInspectionMode

@Composable
fun isReducedMotionEnabled(): Boolean {
    if (LocalInspectionMode.current) return false
    return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !ValueAnimator.areAnimatorsEnabled()
}
```

On API 24–25, let Compose handle duration scaling. Re-check on lifecycle `ON_RESUME` if the screen stays alive across Settings toggles.
- **Meaning without motion:** With `adb shell settings put global animator_duration_scale 0`, every selected toggle, open menu, and progress indicator must still communicate its final state through shape, icon, and text.
- **One or two expressive moments per screen:** Animate the focal interaction (a hero card expansion, a checked button morph, a wavy active progress bar) and keep surrounding chrome calm. Use `graphicsLayer { ... }` for scale/translation/alpha transforms so animations skip relayout and recomposition.

Sources: [Material 3 motion specs](https://m3.material.io/styles/motion/overview) · [Shared element transitions](https://developer.android.com/develop/ui/compose/animation/shared-elements) · [Shapes in Compose](https://developer.android.com/develop/ui/compose/graphics/draw/shapes).
