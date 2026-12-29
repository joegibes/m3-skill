# Style

Material 3 Expressive exists to break sameness. In Google's studies, users spotted the primary action up to four times faster when size, color, and shape created clear contrast between loud and quiet—not when every element was decorated.

- [Pick the moment](#pick-the-moment)
- [Typography and variable fonts](#typography-and-variable-fonts)
- [Shape craft](#shape-craft)
- [Words and copy craft](#words-and-copy-craft)
- [Images and icons](#images-and-icons)
- [If it looks generic](#if-it-looks-generic)

## Pick the moment

Before writing a screen, finish this sentence: *someone opens this screen to ___*. That one element gets the emphasis. Apply two or three tools below to it, and leave the rest plain:

| Tool | Compose example |
| --- | --- |
| **Size** | Hero reading in `displayLargeEmphasized`, everything else in `titleMedium` and `bodyMedium` |
| **Color** | The single `primaryContainer` focal area on a `surface` / `surfaceContainer` page |
| **Shape** | A `MaterialShapes.Cookie9Sided` artwork frame beside plain `SegmentedListItem` rows |
| **Space** | Generous `24.dp`–`32.dp` breathing room around the focal block, tight `2.dp` gaps inside grouped rows |
| **Motion** | Spring morph via `ButtonDefaults.shapesFor(...)` or `SharedTransitionLayout` when state changes |

Squint at a screenshot. If three different blocks compete for attention (for example, a loud hero card, vibrant filter strip, vibrant toolbar, contrasting FAB, and bright priority badges all at once), pull secondary controls back to `surfaceContainer` / `FilledTonalToggleButton` / `standardFloatingToolbarColors()`. Reserve `error` and `errorContainer` strictly for validation errors and destructive actions—use `tertiaryContainer` or `secondaryContainer` for non-error priority or category tags.

## Typography and variable fonts

### Baseline and emphasized `Typography` slots

In `material3:1.5.0`, `Typography` natively includes all **15 baseline** slots (`displayLarge`..`labelSmall`) and all **15 `*Emphasized`** slots (`displayLargeEmphasized`, `displayMediumEmphasized`, `displaySmallEmphasized`, `headlineLargeEmphasized`, `headlineMediumEmphasized`, `headlineSmallEmphasized`, `titleLargeEmphasized`, `titleMediumEmphasized`, `titleSmallEmphasized`, `bodyLargeEmphasized`, `bodyMediumEmphasized`, `bodySmallEmphasized`, `labelLargeEmphasized`, `labelMediumEmphasized`, `labelSmallEmphasized`)—all **stable** with no opt-in required.

Use emphasized styles for the screen title, the primary metric, and active/unread states. If every line is emphasized, nothing stands out.

### Variable fonts in Compose (`Google Sans Flex` / `Roboto Flex`)

Pair an expressive brand face (`Google Sans Flex`) for display/headline roles with a legible UI face (`Roboto Flex`) for controls and reading text.

> **Important Android caveat:** Downloadable fonts via `GoogleFont.Provider` (`androidx.compose.ui:ui-text-google-fonts`) do **not** support variable font axes (`FontVariation.Settings`) yet. To use variable fonts, bundle the `.ttf` file locally in `res/font/` and guard `FontVariation.Settings` with `Build.VERSION.SDK_INT >= Build.VERSION_CODES.O` (API 26), supplying a static weight fallback for older APIs. Use `GoogleFont.Provider` only when loading static weights.

```kotlin
import android.os.Build
import androidx.compose.ui.text.ExperimentalTextApi
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import com.example.app.R

@OptIn(ExperimentalTextApi::class)
fun brandDisplayFontFamily(): FontFamily =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        FontFamily(
            Font(
                resId = R.font.roboto_flex_variable,
                weight = FontWeight.Bold,
                variationSettings = FontVariation.Settings(
                    FontVariation.weight(700),
                    FontVariation.width(108f),
                ),
            ),
        )
    } else {
        FontFamily(Font(resId = R.font.roboto_bold, weight = FontWeight.Bold))
    }
```

### Type craft rules

- **Always `.sp`, never `.dp`:** Every `fontSize` and `lineHeight` must use `.sp` so system `fontScale` (tested up to `1.5f`–`2.0f`) scales cleanly.
- **Tabular numerals for live or comparable numbers:** Set `fontFeatureSettings = "tnum"` on timers, counters, prices, and tables so digits never jitter horizontally.
- **Units smaller beside numbers:** Render `"21"` in `displayLargeEmphasized` and `"°C"` in `titleLarge` aligned to the baseline.
- **Sentence case everywhere:** No ALL CAPS buttons, tabs, or section headers.
- **Readable measure:** Keep body copy to ~40–60 characters per line (`widthIn(max = 560.dp)` on tablets).

## Shape craft

Contrast makes shape readable: round next to square, large radii next to small.

### 10-step `Shapes` scale

`material3:1.5.0` includes the full expressive corner scale on `Shapes` and `ShapeDefaults` (stable):

| Step | Compose token | Radius | Typical use |
| --- | --- | --- | --- |
| None | `RectangleShape` | `0.dp` | Full-bleed bars, edge-to-edge dividers |
| Extra Small | `ShapeDefaults.ExtraSmall` | `4.dp` | Joined inner corners in `SegmentedListItem`, menus, snackbars |
| Small | `ShapeDefaults.Small` | `8.dp` | Chips, compact tags, pressed square buttons |
| Medium | `ShapeDefaults.Medium` | `12.dp` | Standard cards, small dialogs |
| Large | `ShapeDefaults.Large` | `16.dp` | Grouped list outer ends, FABs, navigation drawers |
| Large Increased | `ShapeDefaults.LargeIncreased` | `20.dp` | Prominent cards, expanded controls |
| Extra Large | `ShapeDefaults.ExtraLarge` | `28.dp` | Outer panes, sheets, large dialogs, carousel items |
| Extra Large Increased | `ShapeDefaults.ExtraLargeIncreased` | `32.dp` | Hero containers |
| Extra Extra Large | `ShapeDefaults.ExtraExtraLarge` | `48.dp` | Expressive stage surfaces |
| Full | `CircleShape` | 50% | Pill buttons, avatars, badges, sliders |

**Concentric nesting math:** Nested rounded corners look right when `innerRadius = (outerRadius - padding).coerceAtLeast(0.dp)` (for example, a `28.dp` outer pane with `12.dp` padding holds `16.dp` inner cards).

### All 35 `MaterialShapes` presets

`MaterialShapes` and `RoundedPolygon.toShape()` still require `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` in `1.5.0`. `toShape()` is `@Composable` (it caches the resulting `Shape` internally)—call it directly inside a composable scope, never inside `remember { ... }`. Use these shapes sparingly—for avatars, album art, or one hero badge, never as wallpaper noise.

All 35 verified presets on `androidx.compose.material3.MaterialShapes`:

- **Geometric:** `Circle`, `Square`, `Slanted`, `Arch`, `Fan`, `Arrow`, `SemiCircle`, `Oval`, `Pill`, `Triangle`, `Diamond`, `ClamShell`, `Pentagon`, `Gem`
- **Sunburst & Cookie:** `Sunny`, `VerySunny`, `Cookie4Sided`, `Cookie6Sided`, `Cookie7Sided`, `Cookie9Sided`, `Cookie12Sided`
- **Organic & Playful:** `Ghostish`, `Clover4Leaf`, `Clover8Leaf`, `Burst`, `SoftBurst`, `Boom`, `SoftBoom`, `Flower`, `Puffy`, `PuffyDiamond`, `PixelCircle`, `PixelTriangle`, `Bun`, `Heart`

```kotlin
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialShapes
import androidx.compose.material3.toShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ExpressiveAvatar(painter: Painter, contentDescription: String) {
    val cookieShape = MaterialShapes.Cookie9Sided.toShape()
    Box(modifier = Modifier.size(72.dp).clip(cookieShape)) {
        Image(
            painter = painter,
            contentDescription = contentDescription,
            contentScale = ContentScale.Crop,
        )
    }
}
```

**Critical clipping rule:** Never apply a `RoundedPolygon` / `MaterialShapes` clip to a clickable button, focusable container, or touch target—it slices off ripples, focus indicators, and hit area. Clip only the inner media `Box` or `Image`, and keep every interactive target at least `48.dp`.

## Words and copy craft

- **Name it once—and state each metric once.** If the top bar says "Alarms", do not add a section heading "Your alarms". Do not repeat the same progress fact in four places ("5 open", "3 of 8 done", "5 left", "38%")—show one primary number and one complementary detail.
- **Lead with the subject.** Supporting lines must add a real fact: `"Ready for pickup"` helps; `"Manage your orders"` is noise.
- **Verb-first buttons.** Label actions with what happens (`"Reserve table"`, `"Archive"`), and repeat that exact verb in any confirmation dialog.
- **Separate target from actual state.** Show `"Set to 21°"` and `"Inside 19° · Heating"` as distinct facts rather than conflating them.
- **Skip filler.** Delete eyebrow labels, marketing taglines, and fabricated dashboard stats.

## Images and icons

- Use real photos or artwork when the user's content calls for it; otherwise, large clean surfaces in theme roles read far better than placeholder stock imagery.
- Use Material Symbols vector drawables or `androidx.compose.material.icons.Icons.Rounded.*`—never hand-draw common UI icons with raw `Canvas` paths.

## If it looks generic

| Symptom | Fix in Compose |
| --- | --- |
| Stack of identical cards | Promote one lead item in its own container size; move the rest into `SegmentedListItem` rows |
| Everything is one pale grey/tint | Step up role contrast: one `primaryContainer` hero block, `surfaceContainer` panes, and a small `tertiary` accent |
| Plain title + paragraph + small button | Use `LargeFlexibleTopAppBar` or a `displayLargeEmphasized` value over a `28.dp` `extraLarge` stage with a `MediumContainerHeight` filled button |
| Hairline `HorizontalDivider`s everywhere | Remove dividers; separate groups with `2.dp` segmented gaps, `16.dp` spacing, and `surfaceContainer*` steps |
| Looks like 2021 Material 3 | Upgrade to `SegmentedListItem`, `ButtonGroup`, `*Emphasized` typography, sized `Button`s, and `28.dp` outer containers |
| Loud, cluttered, or tiring | Pull every secondary block back to `surfaceContainer` and leave emphasis on only one hero moment |
