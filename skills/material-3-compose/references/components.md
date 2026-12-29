# Components

Native `androidx.compose.material3` controls for Material 3 Expressive. Every signature below is verified against `androidx.compose.material3:material3:1.5.0` (Compose BOM `2026.12.00`).

> **Opt-in status:** Almost all expressive controls below graduated to **stable in `1.5.0`** (no `@OptIn` needed). Only `LoadingIndicator` / `ContainedLoadingIndicator` (plus `MaterialShapes` and a few overloads noted in [setup-and-interop](setup-and-interop.md)) still require `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` in `1.5.0`. If the project is still on `1.4.x`, add `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` to expressive composables.

- [Which control](#which-control)
- [Sized buttons](#sized-buttons) · [Toggle buttons](#toggle-buttons) · [Icon toggle buttons](#icon-toggle-buttons)
- [Split button](#split-button) · [Button group](#button-group)
- [Segmented list item](#segmented-list-item)
- [Floating toolbars](#floating-toolbars) · [FAB menu](#fab-menu)
- [Loading and wavy progress](#loading-and-wavy-progress)
- [Short navigation bar and wide rail](#short-navigation-bar-and-wide-rail)

App bars, search, text fields, cards, sheets, dialogs, sliders, carousels, menus, tabs, pickers, and surface routing: [more components](components-more.md).

## Which control

| The person wants to | Use |
| --- | --- |
| Run a command | `Button` (filled, tonal, elevated, outlined, text); `IconButton` if the icon is unmistakable |
| Run the main command of a screen | `FloatingActionButton`, `ExtendedFloatingActionButton`, or one large filled `Button` |
| Run a primary command with variants | `SplitButtonLayout` |
| Pick one (or several) of 2–5 short options | `ButtonGroup` with `toggleableItem` — replaces legacy `SingleChoiceSegmentedButtonRow` |
| Pick one of many, or options with explanations | `SegmentedListItem` (selectable) with `RadioButton`, or `ExposedDropdownMenuBox` |
| Turn a setting on or off immediately | `Switch` inside a full-row `SegmentedListItem` |
| Mark items in a form that needs "Save" | `Checkbox` |
| Filter results or trigger optional shortcuts | `FilterChip`, `AssistChip`, `SuggestionChip`, `InputChip` |
| Set a value where position matters more than exact digits | `Slider`, `RangeSlider`, or `VerticalSlider` with the value shown |
| Enter exact text or numbers | `TextField` / `OutlinedTextField` (`rememberTextFieldState()`) |
| Scan grouped settings or records | `SegmentedListItem` — never a stack of identical cards |
| Browse subjects with images or summaries | `Card` / `ElevatedCard` / `OutlinedCard` |
| Make a quick choice near the trigger | `DropdownMenu` |
| Edit details while keeping context | `ModalBottomSheet` (dismissible) or `BottomSheetScaffold` (persistent) |
| Confirm something serious or destructive | `AlertDialog` — or better, act immediately with an Undo `Snackbar` |
| Show 2–6 create actions from one FAB | `FloatingActionButtonMenu` + `ToggleFloatingActionButton` |
| Show contextual actions for the current view | `HorizontalFloatingToolbar` / `VerticalFloatingToolbar` (replaces bottom app bar) |

A setting has one control. Never offer the same choice as both buttons and cards.

## Sized buttons

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`).

Scale height, morphing corner shapes, padding, icon size, and icon spacing together via `ButtonDefaults`. Heights: `ExtraSmallContainerHeight` (32dp — touch target still pads to 48dp), `MinHeight` (Small, 40dp default), `MediumContainerHeight` (56dp), `LargeContainerHeight` (96dp), `ExtraLargeContainerHeight` (136dp — reserve L/XL for a single hero action).

```kotlin
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
fun CreateActionButton(onClick: () -> Unit) {
    val height = ButtonDefaults.MediumContainerHeight
    Button(
        onClick = onClick,
        modifier = Modifier.heightIn(min = height),
        shapes = ButtonDefaults.shapesFor(height),
        contentPadding = ButtonDefaults.contentPaddingFor(height, hasStartIcon = true),
    ) {
        Icon(
            imageVector = Icons.Rounded.Add,
            contentDescription = null,
            modifier = Modifier.size(ButtonDefaults.iconSizeFor(height)),
        )
        Spacer(Modifier.size(ButtonDefaults.iconSpacingFor(height)))
        Text("New workout")
    }
}
```

Use `Button` (filled) for the one primary action in a region; `FilledTonalButton`, `ElevatedButton`, `OutlinedButton`, and `TextButton` for secondary emphasis.

## Toggle buttons

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`).

Variants are `ToggleButton`, `ElevatedToggleButton`, `FilledTonalToggleButton`, and `OutlinedToggleButton`. Size them with `ToggleButtonSize` (`ExtraSmall`, `Small`, `Medium`, `Large`, `ExtraLarge`) and configure colors/shapes via each variant's defaults object (`ToggleButtonDefaults`, `ElevatedToggleButtonDefaults`, `FilledTonalToggleButtonDefaults`, `OutlinedToggleButtonDefaults` — calling `.colors()` and `.shapesFor(buttonSize)`).

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.BookmarkBorder
import androidx.compose.material3.FilledTonalToggleButton
import androidx.compose.material3.FilledTonalToggleButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.ToggleButtonSize
import androidx.compose.runtime.Composable

@Composable
fun SaveToggleButton(
    saved: Boolean,
    onSavedChange: (Boolean) -> Unit,
) {
    FilledTonalToggleButton(
        checked = saved,
        onCheckedChange = onSavedChange,
        buttonSize = ToggleButtonSize.Small,
        shapes = FilledTonalToggleButtonDefaults.shapesFor(ToggleButtonSize.Small),
        colors = FilledTonalToggleButtonDefaults.colors(),
        icon = {
            Icon(
                imageVector = if (saved) Icons.Rounded.Bookmark else Icons.Rounded.BookmarkBorder,
                contentDescription = null,
            )
        },
    ) {
        Text(if (saved) "Saved" else "Save")
    }
}
```

Note: an unselected filled `ToggleButton` uses `surfaceContainer`, so it disappears on a `surfaceContainer` pane—use `FilledTonalToggleButton` or `OutlinedToggleButton` there.

## Icon toggle buttons

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x` for morphing `shapes` and sized containers).

Variants: `IconToggleButton`, `FilledIconToggleButton`, `FilledTonalIconToggleButton`, `OutlinedIconToggleButton`. Size containers with `IconButtonDefaults.extraSmallContainerSize(widthOption)` through `extraLargeContainerSize(widthOption)` (`IconButtonWidthOption.Narrow`, `Uniform`, `Wide`), and morph toggle shapes with `IconButtonDefaults.toggleableShapes()` (use `IconButtonDefaults.shapes()` for non-toggle `IconButton`). Always supply a clear `contentDescription` on icon-only buttons.

```kotlin
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material3.FilledTonalIconToggleButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
fun FavoriteIconToggle(
    favorited: Boolean,
    onFavoritedChange: (Boolean) -> Unit,
) {
    FilledTonalIconToggleButton(
        checked = favorited,
        onCheckedChange = onFavoritedChange,
        shapes = IconButtonDefaults.toggleableShapes(),
        modifier = Modifier.size(IconButtonDefaults.mediumContainerSize()),
    ) {
        Icon(
            imageVector = if (favorited) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
            contentDescription = if (favorited) "Remove from favorites" else "Add to favorites",
        )
    }
}
```

## Split button

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`).

`SplitButtonLayout` pairs a leading primary command with a trailing menu trigger separated by `SplitButtonDefaults.Spacing`. The leading button executes immediately; the trailing button only opens the alternatives menu and exposes expanded state.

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

## Button group

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`).

`ButtonGroup` **replaces legacy `SingleChoiceSegmentedButtonRow` and `MultiChoiceSegmentedButtonRow`** for new expressive screens. The pressed button expands (`expandedRatio`) while neighbors compress gracefully, and items that don't fit collapse into the mandatory `overflowIndicator`.

Use `toggleableItem` for selectable choices, `clickableItem` for related commands, or `customItem(buttonGroupContent, menuContent)` when an item needs custom content.

```kotlin
import androidx.compose.material3.ButtonGroup
import androidx.compose.material3.ButtonGroupDefaults
import androidx.compose.runtime.Composable

@Composable
fun PeriodButtonGroup(
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
) {
    val periods = listOf("Day", "Week", "Month")

    ButtonGroup(
        expandedRatio = ButtonGroupDefaults.ExpandedRatio,
        overflowIndicator = { menuState ->
            ButtonGroupDefaults.OverflowIndicator(menuState = menuState)
        },
    ) {
        periods.forEachIndexed { index, label ->
            toggleableItem(
                checked = selectedIndex == index,
                label = label,
                onCheckedChange = { checked -> if (checked) onSelect(index) },
                weight = 1f,
            )
        }
    }
}
```

Keep 2–5 concise labels. If the longest label wraps awkwardly on a 360dp phone, switch to a selectable `SegmentedListItem` group.

## Segmented list item

Stable in `1.5.0`.

`SegmentedListItem` is the native M3E grouped list control: each row has its own filled container separated by `2.dp` gaps, rounded outer ends via `ListItemDefaults.segmentedShapes(index, count)`, and tuned surface colors via `ListItemDefaults.segmentedColors()`. It comes in **four overloads**: static, clickable (`onClick`), selectable (`selected`, `onClick`), and toggleable (`checked`, `onCheckedChange`).

Note: the toggleable `SegmentedListItem(checked, onCheckedChange, ...)` overload hardcodes `Role.Checkbox` and applies `selectedContainerColor`—use it with `Checkbox`. For `Switch` rows, use the **static** overload with `Modifier.clip(shapes.shape).toggleable(value, role = Role.Switch, onValueChange = ...)` and `Switch(..., onCheckedChange = null)` so TalkBack announces `"Switch"` and the ripple clips cleanly.

```kotlin
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.ListItemDefaults
import androidx.compose.material3.SegmentedListItem
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp

@Composable
fun SettingsGroup(
    wifiEnabled: Boolean,
    onWifiToggle: (Boolean) -> Unit,
    autoBackup: Boolean,
    onAutoBackupChange: (Boolean) -> Unit,
    onOpenNetwork: () -> Unit,
) {
    val wifiShapes = ListItemDefaults.segmentedShapes(index = 0, count = 3)
    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
        SegmentedListItem(
            shapes = wifiShapes,
            colors = ListItemDefaults.segmentedColors(),
            modifier = Modifier
                .clip(wifiShapes.shape)
                .toggleable(value = wifiEnabled, role = Role.Switch, onValueChange = onWifiToggle),
            supportingContent = { Text("Home 5 GHz") },
            trailingContent = {
                // onCheckedChange = null keeps the whole row as one accessible Switch target.
                Switch(checked = wifiEnabled, onCheckedChange = null)
            },
        ) {
            Text("Wi-Fi")
        }
        SegmentedListItem(
            checked = autoBackup,
            onCheckedChange = onAutoBackupChange,
            shapes = ListItemDefaults.segmentedShapes(index = 1, count = 3),
            colors = ListItemDefaults.segmentedColors(),
            trailingContent = {
                Checkbox(checked = autoBackup, onCheckedChange = null)
            },
        ) {
            Text("Back up over Wi-Fi")
        }
        SegmentedListItem(
            onClick = onOpenNetwork,
            shapes = ListItemDefaults.segmentedShapes(index = 2, count = 3),
            colors = ListItemDefaults.segmentedColors(),
            trailingContent = {
                Icon(Icons.Rounded.ChevronRight, contentDescription = null)
            },
        ) {
            Text("Network details")
        }
    }
}
```

For rows with multiple independent controls, use the **static** `SegmentedListItem(shapes = ...)` overload and place real buttons in `trailingContent`.

## Floating toolbars

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`).

`HorizontalFloatingToolbar` and `VerticalFloatingToolbar` hold contextual actions for the current view and replace the legacy bottom app bar. Never display a floating toolbar at the same time as a bottom navigation bar.

- Colors: pair `FloatingToolbarDefaults.standardFloatingToolbarColors()` with `StandardFloatingActionButton` (default), or `vibrantFloatingToolbarColors()` with `VibrantFloatingActionButton` (higher emphasis).
- Scroll collapse: attach `Modifier.floatingToolbarVerticalNestedScroll(expanded, onExpand, onCollapse)` or pass `scrollBehavior = FloatingToolbarDefaults.exitAlwaysScrollBehavior(exitDirection)`.
- Two overloads: standalone (with optional `leadingContent` / `trailingContent`) or paired with an adjacent `floatingActionButton`.

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.FormatBold
import androidx.compose.material.icons.rounded.FormatItalic
import androidx.compose.material3.FloatingToolbarDefaults
import androidx.compose.material3.HorizontalFloatingToolbar
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
fun EditorFloatingToolbar(
    expanded: Boolean,
    onBold: () -> Unit,
    onItalic: () -> Unit,
    onEdit: () -> Unit,
    modifier: Modifier = Modifier,
) {
    HorizontalFloatingToolbar(
        expanded = expanded,
        modifier = modifier,
        colors = FloatingToolbarDefaults.vibrantFloatingToolbarColors(),
        floatingActionButton = {
            FloatingToolbarDefaults.VibrantFloatingActionButton(onClick = onEdit) {
                Icon(Icons.Rounded.Edit, contentDescription = "Edit document")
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

## FAB menu

Stable in `1.5.0` (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`).

Use `FloatingActionButtonMenu` + `ToggleFloatingActionButton` + `FloatingActionButtonMenuItem` for 2–6 related create actions. There is **no** `rememberFloatingActionButtonMenuState()`—hold `expanded: Boolean` in `rememberSaveable` and wire `BackHandler(enabled = expanded)` so system back closes the menu cleanly. Do not combine a FAB menu with a floating toolbar or navigation rail header.

```kotlin
import androidx.activity.compose.BackHandler
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.NoteAdd
import androidx.compose.material.icons.rounded.PhotoCamera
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

@Composable
fun CreateFabMenu(
    onNewNote: () -> Unit,
    onScanReceipt: () -> Unit,
) {
    var expanded by rememberSaveable { mutableStateOf(false) }

    BackHandler(enabled = expanded) { expanded = false }

    FloatingActionButtonMenu(
        expanded = expanded,
        button = {
            ToggleFloatingActionButton(
                checked = expanded,
                onCheckedChange = { expanded = !expanded },
            ) {
                Icon(
                    imageVector = if (expanded) Icons.Rounded.Close else Icons.Rounded.Add,
                    contentDescription = if (expanded) "Close create menu" else "Open create menu",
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
                onScanReceipt()
            },
            icon = { Icon(Icons.Rounded.PhotoCamera, contentDescription = null) },
            text = { Text("Scan receipt") },
        )
    }
}
```

## Loading and wavy progress

- **`LoadingIndicator` / `ContainedLoadingIndicator`:** **Still requires `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` in `1.5.0`!** Use for brief waits of unknown duration (morphs across `LoadingIndicatorDefaults.IndeterminateIndicatorPolygons`, or determinate with `progress = { value }`).
- **`LinearWavyProgressIndicator` / `CircularWavyProgressIndicator`:** **Stable in `1.5.0`** (`@ExperimentalMaterial3ExpressiveApi` on `1.4.x`). Great for media playback or one primary upload—avoid putting waves on many rows at once.

```kotlin
import androidx.compose.material3.CircularWavyProgressIndicator
import androidx.compose.material3.ContainedLoadingIndicator
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.LinearWavyProgressIndicator
import androidx.compose.material3.LoadingIndicator
import androidx.compose.runtime.Composable

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun BriefWaitIndicator(contained: Boolean) {
    if (contained) ContainedLoadingIndicator() else LoadingIndicator()
}

@Composable
fun UploadWavyProgress(progress: Float) {
    LinearWavyProgressIndicator(progress = { progress })
    CircularWavyProgressIndicator(progress = { progress })
}
```

Pair progress indicators with readable text ("Uploading 65%") when reduced motion is active or the wait lasts more than a couple of seconds.

## Short navigation bar and wide rail

Stable in `1.5.0`.

- **`ShortNavigationBar` + `ShortNavigationBarItem`:** Compact bottom navigation for 3–5 top-level destinations.
- **`WideNavigationRail` + `WideNavigationRailItem`:** Medium and expanded screens; holds `state = rememberWideNavigationRailState()`, expands from a compact rail to icon-beside-label (`railExpanded = state.targetValue == WideNavigationRailValue.Expanded`), replacing legacy navigation drawers.

For apps that adapt across phone, foldable, tablet, and desktop widths, wrap navigation in `NavigationSuiteScaffold` instead of switching manually—see [layout](layout.md). Single-screen utilities need no navigation bar at all.
