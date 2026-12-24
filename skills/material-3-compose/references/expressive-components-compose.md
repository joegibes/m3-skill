# Expressive Components in Compose

Map each user action to its native Jetpack Compose Material 3 composable.

> **Version & opt-in note:** Reference baseline is `androidx.compose.material3:material3:1.5.0` (stable), where many Material 3 Expressive APIs graduated out of experimental. On `1.4.x` (and pre-1.5.0 alpha/beta artifacts), add `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` and/or `@OptIn(ExperimentalMaterial3Api::class)` as shown below. **Always check the host project's resolved BOM/library version** before copying signatures—parameter defaults and overload names can vary between `1.4.x` and `1.5.0`.

## Component API mapping table

| User intent | Component / Kotlin API | Key defaults / companion | Typical version / opt-in |
| --- | --- | --- | --- |
| Primary or sized command (XS–XL) | `Button`, `ElevatedButton`, `FilledTonalButton`, `OutlinedButton`, `TextButton` | `ButtonDefaults.ExtraSmallContainerHeight`..`ExtraLargeContainerHeight`, `ButtonDefaults.shapes()` | Core 1.0+; XS–XL & `shapes` in 1.4+ (opt-in on 1.4.x, stable in 1.5.0) |
| Toggleable labeled action with shape morph | `ToggleButton`, `ElevatedToggleButton`, `OutlinedToggleButton`, `TonalToggleButton` | `ToggleButtonDefaults.shapes()`, `ToggleButtonDefaults.toggleButtonColors()` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Compact toggleable icon action | `IconToggleButton`, `FilledIconToggleButton`, `FilledTonalIconToggleButton`, `OutlinedIconToggleButton` | `IconButtonDefaults.shapes()` (morphing overloads) | Core 1.0+; morphing shapes in 1.4+ |
| Main command + alternatives menu | `SplitButtonLayout` | `SplitButtonDefaults.LeadingButton`, `SplitButtonDefaults.TrailingButton`, `SplitButtonDefaults.Spacing` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Related commands (neighbor push) or connected toggles | `ButtonGroup` (`clickableItem`, `toggleableItem`, `customItem`) | `expandedRatio`, `ButtonGroupDefaults.ExpandedRatio`, `ButtonGroupDefaults.OverflowIndicator` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Contextual floating actions | `HorizontalFloatingToolbar`, `VerticalFloatingToolbar` | `FloatingToolbarDefaults.StandardFloatingActionButton`, `floatingToolbarVerticalNestedScroll` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Expandable create / action FAB menu | `FloatingActionButtonMenu` + `ToggleFloatingActionButton` + `FloatingActionButtonMenuItem` | `ToggleFloatingActionButtonDefaults.animateIcon`, `rememberFloatingActionButtonMenuState` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Brief indeterminate wait | `LoadingIndicator`, `ContainedLoadingIndicator` | `LoadingIndicatorDefaults.IndeterminateIndicatorPolygons` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Expressive determinate / indeterminate progress | `LinearWavyProgressIndicator`, `CircularWavyProgressIndicator` | `progress = { value }`, `wavelength`, `amplitude` | 1.4+ (`ExperimentalMaterial3ExpressiveApi` on 1.4.x; stable in 1.5.0) |
| Compact bottom top-level navigation | `ShortNavigationBar` + `ShortNavigationBarItem` | `ShortNavigationBarArrangement` | 1.4+ (stable in 1.5.0) |
| Medium/expanded collapsible navigation rail | `WideNavigationRail` + `WideNavigationRailItem` | `rememberWideNavigationRailState`, `WideNavigationRailValue` | 1.4+ (stable in 1.5.0) |
| Dismissible modal or persistent sheet | `ModalBottomSheet`, `BottomSheetScaffold` | `rememberModalBottomSheetState`, `rememberBottomSheetScaffoldState` | Core 1.0+ (`ExperimentalMaterial3Api` on many overloads) |
| Search entry and results | `SearchBar` + `SearchBarDefaults.InputField` | `rememberSearchBarState` (1.4+) or `expanded`/`onExpandedChange` | Core 1.1+ (`ExperimentalMaterial3Api`) |
| Continuous or stepped value input | `Slider`, `RangeSlider` | `SliderDefaults`, custom track/thumb slots | Core 1.0+ (expressive track/stop indicators in 1.3+/1.4+) |
| Immediate binary on/off setting | `Switch` | `SwitchDefaults.colors()`, `thumbContent` | Core 1.0+ |

> **Legacy note:** For new expressive designs, prefer `ButtonGroup` (connected toggle items) over `SingleChoiceSegmentedButtonRow` / `MultiChoiceSegmentedButtonRow`. Keep segmented buttons only when matching an existing non-expressive screen.

## Idiomatic Kotlin snippets

### Sized buttons (XS–XL)

Scale button height, padding, and typography together through `ButtonDefaults`:

```kotlin
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun SizedButtonsExample(onClick: () -> Unit) {
    // Swap ExtraSmallContainerHeight for SmallContainerHeight, MediumContainerHeight,
    // LargeContainerHeight, or ExtraLargeContainerHeight (ensure >= 48.dp touch target).
    val height = ButtonDefaults.MediumContainerHeight
    Button(
        onClick = onClick,
        modifier = Modifier.heightIn(min = height),
        shapes = ButtonDefaults.shapesFor(height),
        contentPadding = ButtonDefaults.contentPaddingFor(height),
    ) {
        Icon(
            imageVector = Icons.Rounded.Add,
            contentDescription = null,
            modifier = Modifier.size(ButtonDefaults.iconSizeFor(height)),
        )
        Spacer(Modifier.size(ButtonDefaults.iconSpacingFor(height)))
        Text("New item")
    }
}
```

### `ToggleButton` and `IconToggleButton`

Use toggle buttons when a command also displays persistent selected state:

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.FilledIconToggleButton
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleButton
import androidx.compose.material3.ToggleButtonDefaults
import androidx.compose.runtime.Composable

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ToggleControlsExample(
    saved: Boolean,
    onSavedChange: (Boolean) -> Unit,
) {
    ToggleButton(
        checked = saved,
        onCheckedChange = onSavedChange,
        shapes = ToggleButtonDefaults.shapes(),
    ) {
        Text(if (saved) "Saved" else "Save")
    }

    FilledIconToggleButton(
        checked = saved,
        onCheckedChange = onSavedChange,
    ) {
        Icon(
            imageVector = if (saved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
            contentDescription = if (saved) "Remove bookmark" else "Bookmark item",
        )
    }
}
```

### `SplitButtonLayout`

The leading button always executes the primary action; the trailing trigger only toggles the alternatives menu and exposes expanded state:

```kotlin
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.Send
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.SplitButtonDefaults
import androidx.compose.material3.SplitButtonLayout
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun SendSplitButton(
    onSendNow: () -> Unit,
    onSchedule: () -> Unit,
) {
    var menuExpanded by rememberSaveable { mutableStateOf(false) }

    Box {
        SplitButtonLayout(
            leadingButton = {
                SplitButtonDefaults.LeadingButton(onClick = onSendNow) {
                    Icon(
                        imageVector = Icons.Rounded.Send,
                        contentDescription = null,
                        modifier = Modifier.size(SplitButtonDefaults.LeadingIconSize),
                    )
                    Spacer(Modifier.size(ButtonDefaults.IconSpacing))
                    Text("Send")
                }
            },
            trailingButton = {
                SplitButtonDefaults.TrailingButton(
                    checked = menuExpanded,
                    onCheckedChange = { menuExpanded = it },
                    modifier = Modifier.semantics {
                        stateDescription = if (menuExpanded) "Expanded" else "Collapsed"
                    },
                ) {
                    Icon(
                        imageVector = Icons.Rounded.KeyboardArrowDown,
                        contentDescription = "More send options",
                        modifier = Modifier
                            .size(SplitButtonDefaults.TrailingIconSize)
                            .graphicsLayer { rotationZ = if (menuExpanded) 180f else 0f },
                    )
                }
            },
        )
        DropdownMenu(
            expanded = menuExpanded,
            onDismissRequest = { menuExpanded = false },
        ) {
            DropdownMenuItem(
                text = { Text("Schedule send") },
                onClick = {
                    menuExpanded = false
                    onSchedule()
                },
            )
        }
    }
}
```

### `ButtonGroup` (neighbor-push & connected toggle groups)

Use `ButtonGroup` with `expandedRatio` for tactile neighbor compression, and `toggleableItem` for related selectable modes:

```kotlin
import androidx.compose.material3.ButtonGroup
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.runtime.Composable

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ViewModeButtonGroup(
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
) {
    val modes = listOf("Day", "Week", "Month")

    ButtonGroup(
        expandedRatio = ButtonGroupDefaults.ExpandedRatio,
        overflowIndicator = { menuState ->
            ButtonGroupDefaults.OverflowIndicator(menuState = menuState)
        },
    ) {
        modes.forEachIndexed { index, label ->
            toggleableItem(
                checked = selectedIndex == index,
                onCheckedChange = { if (it) onSelect(index) },
                label = label,
            )
        }
    }
}
```

> **Note:** Check the exact `toggleableItem` / `clickableItem` overloads in your resolved Material 3 version (`label: String` vs `label: @Composable () -> Unit`). For standard (non-toggle) groups, use `clickableItem(onClick = ..., label = ...)`.

### `HorizontalFloatingToolbar` and `VerticalFloatingToolbar`

Float contextual actions above scrolling content without occupying a full navigation bar. Use `VerticalFloatingToolbar` along the side edge on wide layouts or compact landscape screens.

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.FormatBold
import androidx.compose.material.icons.rounded.FormatItalic
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.FloatingToolbarDefaults
import androidx.compose.material3.HorizontalFloatingToolbar
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun EditorFloatingToolbar(
    expanded: Boolean,
    onBold: () -> Unit,
    onItalic: () -> Unit,
    onEdit: () -> Unit,
) {
    HorizontalFloatingToolbar(
        expanded = expanded,
        floatingActionButton = {
            FloatingToolbarDefaults.StandardFloatingActionButton(onClick = onEdit) {
                Icon(Icons.Rounded.Edit, contentDescription = "Edit")
            }
        },
    ) {
        IconButton(onClick = onBold) {
            Icon(Icons.Rounded.FormatBold, contentDescription = "Bold")
        }
        IconButton(onClick = onItalic) {
            Icon(Icons.Rounded.FormatItalic, contentDescription = "Italic")
        }
    }
}
```

### `FloatingActionButtonMenu` + `ToggleFloatingActionButton`

Replace custom speed-dial stacks with the native `FloatingActionButtonMenu` (keep 2–6 concise actions):

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.NoteAdd
import androidx.compose.material.icons.rounded.PhotoCamera
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.FloatingActionButtonMenu
import androidx.compose.material3.FloatingActionButtonMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleFloatingActionButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun CreateFabMenu(
    onNewNote: () -> Unit,
    onScanPhoto: () -> Unit,
) {
    var expanded by rememberSaveable { mutableStateOf(false) }

    FloatingActionButtonMenu(
        expanded = expanded,
        button = {
            ToggleFloatingActionButton(
                checked = expanded,
                onCheckedChange = { expanded = !expanded },
            ) {
                Icon(
                    imageVector = if (expanded) Icons.Rounded.Close else Icons.Rounded.Add,
                    contentDescription = if (expanded) "Close actions menu" else "Open create menu",
                )
            }
        },
    ) {
        FloatingActionButtonMenuItem(
            onClick = {
                expanded = false
                onNewNote()
            },
            icon = { Icon(Icons.Rounded.NoteAdd, contentDescription = null) },
            text = { Text("New note") },
        )
        FloatingActionButtonMenuItem(
            onClick = {
                expanded = false
                onScanPhoto()
            },
            icon = { Icon(Icons.Rounded.PhotoCamera, contentDescription = null) },
            text = { Text("Scan photo") },
        )
    }
}
```

### `LoadingIndicator` and wavy progress indicators

Use `LoadingIndicator` / `ContainedLoadingIndicator` for brief indeterminate waits, and `LinearWavyProgressIndicator` / `CircularWavyProgressIndicator` for expressive progress (determinate or indeterminate):

```kotlin
import androidx.compose.material3.CircularWavyProgressIndicator
import androidx.compose.material3.ContainedLoadingIndicator
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.LinearWavyProgressIndicator
import androidx.compose.material3.LoadingIndicator
import androidx.compose.runtime.Composable

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ExpressiveProgressExample(progress: Float) {
    LoadingIndicator()
    ContainedLoadingIndicator()
    LinearWavyProgressIndicator(progress = { progress })
    CircularWavyProgressIndicator(progress = { progress })
}
```

Always pair indicators with a readable status label or percentage when reduced motion is active or the wait lasts longer than a couple of seconds.

### `ShortNavigationBar` and `WideNavigationRail`

Use `ShortNavigationBar` for 3–5 top-level destinations on compact viewports and `WideNavigationRail` on medium/expanded screens (or wrap both via `NavigationSuiteScaffold`; see [adaptive layout and edge-to-edge](adaptive-and-edge-to-edge.md)).

### Standard flows: sheets, search, slider, and switch

- **`ModalBottomSheet` & `BottomSheetScaffold`:** Use `ModalBottomSheet` for temporary choices or detail editors dismissed by scrim tap/Back; use `BottomSheetScaffold` when the sheet anchors persistently beside primary content. Keep inner scrolling nested cleanly with `WindowInsets`.
- **`SearchBar`:** Place the query inside `SearchBarDefaults.InputField`, expose a clear action once non-empty, and keep suggestions directly beneath the input.
- **`Slider`:** Label the value and units clearly (for example `"Volume · 65%"`). Add step ticks for discrete options.
- **`Switch`:** Reserve switches for immediate on/off preferences—never for actions that require pressing "Save" to take effect. Pair with a full-row toggleable click target for accessibility.

## Android home-screen widgets (Jetpack Glance)

Do **not** place standard `androidx.compose.material3` composables inside Android App Widgets. App Widgets render as `RemoteViews`, so route all widget requests to **Jetpack Glance**:

- Wrap widget content in `GlanceTheme` (`androidx.glance.GlanceTheme`), which automatically pulls Material You dynamic colors on API 31+ with fallback `ColorProviders`.
- Use Glance layout primitives (`Column`, `Row`, `Box`, `Button`, `Text`, `CheckBox`, `Switch`) from `androidx.glance.*` and `androidx.glance.appwidget.*`.
- Keep widget interactions focused on single taps, concise state, and deep links back into the main app.

## Other Android form factors

- **Wear OS:** Use `androidx.wear.compose.material3` for rotary input, curved text, and round-screen scaling.
- **Android Auto / Automotive OS:** Use the Android for Cars App Library templates for distraction-optimized driving UI.
- **Web and Flutter:** Defer to their dedicated platform skills instead of Jetpack Compose APIs.

Official documentation: [Compose Material 3 API reference](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary) · [Compose Material 3 release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3) · [Glance theming](https://developer.android.com/develop/ui/compose/glance/theme).
