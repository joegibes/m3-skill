# More components

Everyday Material 3 and Material 3 Expressive controls with verified `material3:1.5.0` signatures, opt-in status, and platform surface routing.

- [App bars](#app-bars) · [Search](#search) · [Text fields](#text-fields)
- [Cards](#cards) · [Sheets and dialogs](#sheets-and-dialogs)
- [Sliders, switches, and chips](#sliders-switches-and-chips)
- [Carousels](#carousels)
- [Menus, tabs, pickers, and feedback](#menus-tabs-pickers-and-feedback)
- [Surface routing](#surface-routing)

Flagship M3E controls and the "Which control" decision table: [components](components.md).

## App bars

`TopAppBar`, `CenterAlignedTopAppBar`, `MediumFlexibleTopAppBar`, and `LargeFlexibleTopAppBar` handle top chrome. In `1.5.0`, `MediumFlexibleTopAppBar` and `LargeFlexibleTopAppBar` are **stable** and accept an optional `subtitle` slot alongside `title`, `navigationIcon`, `actions`, and `scrollBehavior`.

Attach `Modifier.nestedScroll(scrollBehavior.nestedScrollConnection)` to `Scaffold` so the bar collapses and shifts surface color on scroll (`exitUntilCollapsedScrollBehavior()` for medium/large headers, `enterAlwaysScrollBehavior()` for compact lists). In `1.5.0`, `enterAlwaysScrollBehavior` and `pinnedScrollBehavior` also accept a `ScrollableState` directly so initially scrolled lists and RTL layouts report start state accurately.

```kotlin
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.material3.LargeFlexibleTopAppBar
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll

@Composable
fun LibraryScaffold(content: @Composable (PaddingValues) -> Unit) {
    val scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior()

    Scaffold(
        modifier = Modifier.nestedScroll(scrollBehavior.nestedScrollConnection),
        topBar = {
            LargeFlexibleTopAppBar(
                title = { Text("Library") },
                scrollBehavior = scrollBehavior,
            )
        },
        content = content,
    )
}
```

Keep the app bar focused on the destination. Put supporting information beside the content it describes.

## Search

Combine `rememberSearchBarState()`, `SearchBarDefaults.InputField`, `ExpandedFullScreenSearchBar` (all **stable in `1.5.0`** for `SearchBarState` overloads, along with `SearchBar`), and `AppBarWithSearch` (`@OptIn(ExperimentalMaterial3Api::class)` — alongside `TopSearchBar`, `appBarWithSearchColors`, and deprecated `query`/`expanded` overloads). Render results as **contained** rounded groups (`SegmentedListItem` with `24.dp` outer margins narrowing to `12.dp` when active) rather than flat edge-to-edge rows separated by dividers.

```kotlin
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.AppBarWithSearch
import androidx.compose.material3.ExpandedFullScreenSearchBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.SearchBarDefaults
import androidx.compose.material3.SearchBarValue
import androidx.compose.material3.Text
import androidx.compose.material3.rememberSearchBarState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ContainedSearchHeader(
    onSearch: (String) -> Unit,
    resultsContent: @Composable () -> Unit,
) {
    val searchBarState = rememberSearchBarState()
    val textFieldState = rememberTextFieldState()
    val scope = rememberCoroutineScope()

    val inputField = @Composable {
        SearchBarDefaults.InputField(
            searchBarState = searchBarState,
            textFieldState = textFieldState,
            onSearch = { query ->
                onSearch(query)
                scope.launch { searchBarState.animateToCollapsed() }
            },
            placeholder = { Text("Search tracks") },
            leadingIcon = {
                if (searchBarState.currentValue == SearchBarValue.Expanded) {
                    IconButton(onClick = { scope.launch { searchBarState.animateToCollapsed() } }) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Close search")
                    }
                } else {
                    Icon(Icons.Rounded.Search, contentDescription = null)
                }
            },
        )
    }

    AppBarWithSearch(state = searchBarState, inputField = inputField)
    ExpandedFullScreenSearchBar(state = searchBarState, inputField = inputField) {
        resultsContent()
    }
}
```

## Text fields

State-based `TextField(state = ...)`, `OutlinedTextField(state = ...)`, `SecureTextField(state = ...)`, and `OutlinedSecureTextField(state = ...)` are all **stable in `1.5.0`** (no opt-in needed). Prefer `TextFieldState` over legacy `value`/`onValueChange` strings to avoid IME race conditions and cursor jumps; see [behavior](behavior.md) for form validation patterns.

```kotlin
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.OutlinedSecureTextField
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun SignInFields(emailError: String?) {
    val emailState = rememberTextFieldState()
    val passwordState = rememberTextFieldState()

    OutlinedTextField(
        state = emailState,
        label = { Text("Email") },
        isError = emailError != null,
        supportingText = { Text(emailError ?: "Used for receipts only") },
        lineLimits = TextFieldLineLimits.SingleLine,
    )
    OutlinedSecureTextField(
        state = passwordState,
        label = { Text("Password") },
    )
}
```

Use `isError = true` together with a concrete fix in `supportingText`—never rely on red border color alone. In `1.5.0`, `TextFieldDefaults.roundedShape`, `TextFieldDefaults.tonalColors()`, and `TextFieldLabelPosition.Inside` / `Cutout` provide expressive styling, and `SecureTextField` defaults to `TextObfuscationMode.System`.

## Cards

`Card` (filled), `ElevatedCard`, and `OutlinedCard` are stable core controls.

- **One primary tap target per card:** If the whole card is clickable (`Card(onClick = ...)`), do not nest competing action buttons inside it.
- **No card stacks for settings or records:** A list of uniform settings or records belongs in `SegmentedListItem` ([components](components.md#segmented-list-item)), not a vertical stack of equal cards.
- **Match container step:** Use `CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow)` (or `surfaceContainer`) so cards separate cleanly from `surface` without extra borders.

## Sheets and dialogs

- **`ModalBottomSheet`** (`@ExperimentalMaterial3Api`): Temporary editors or options dismissed by scrim tap or Back. Always leave scrim dismiss enabled for sheets. In `1.5.0`, sheets respect `MaterialTheme.motionScheme` and control partial expansion explicitly via `rememberBottomSheetState` rather than layout-height heuristics—for multi-field form or editor sheets, pass `rememberBottomSheetState(initialValue = SheetValue.Hidden, enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded))` to `ModalBottomSheet(sheetState = ...)` so primary save actions do not open hidden below the fold (`skipPartiallyExpanded` only existed on the deprecated `rememberModalBottomSheetState`).
- **`BottomSheetScaffold`** (`@ExperimentalMaterial3Api`): Persistent sheet anchored alongside primary content (maps, now-playing drawers).
- **`AlertDialog`** (stable): Serious or irreversible confirmations. Name the action on the confirm button ("Delete album"), never "OK". Prefer executing immediately with an Undo `Snackbar` whenever an action is reversible.
- **Full-screen dialog:** Use `Dialog(onDismissRequest = ..., properties = DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false))` with an internal `Scaffold` and close/save top bar for complex multi-field creation on phones.

## Sliders, switches, and chips

- **`Slider`, `RangeSlider`, and `VerticalSlider`:** All **stable in `1.5.0`** (only one expressive `SliderDefaults.Thumb` overload still requires `@ExperimentalMaterial3ExpressiveApi`). Prefer stateful `SliderState` (`rememberSliderState`) and `RangeSliderState` (`startValue`, `endValue`, `trackRange`—replacing legacy `activeRangeStart`/`activeRangeEnd`); when passing `onValueChange`, update `state.value = it`. Always display the numeric value and unit next to the label ("Volume · 60%"). `VerticalSlider(state = sliderState, onValueChange = ...)` supports `topToBottom = true` or `false` for mixers and equalizers.
- **`Switch`:** Immediate on/off settings only (if the screen has a "Save" button, use `Checkbox`). Pass `thumbContent` for a crisp check/close icon, and make the whole row toggleable with `Modifier.toggleable(value, role = Role.Switch, onValueChange = ...)` while passing `onCheckedChange = null` to `Switch`.
- **`FilterChip`, `InputChip`, `AssistChip`, `SuggestionChip`:** Optional filters and shortcuts—never use chips for a screen's primary command.

```kotlin
import androidx.compose.material3.VerticalSlider
import androidx.compose.material3.rememberSliderState
import androidx.compose.runtime.Composable

@Composable
fun GainSlider(onGainChange: (Float) -> Unit) {
    val state = rememberSliderState(value = 0.5f, trackRange = 0f..1f)
    VerticalSlider(
        state = state,
        // When onValueChange is supplied, SliderState does not mutate value automatically.
        onValueChange = {
            state.value = it
            onGainChange(it)
        },
        topToBottom = false,
    )
}
```

## Carousels

`HorizontalMultiBrowseCarousel` and `HorizontalUncontainedCarousel` are **stable in `1.5.0`** (no `@ExperimentalMaterial3Api` required).

- Always leave part of the next item peeking into view (`preferredItemWidth`).
- Never auto-advance carousels.
- Never hide essential content inside a carousel—always provide a "Show all" control nearby.

```kotlin
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.carousel.HorizontalMultiBrowseCarousel
import androidx.compose.material3.carousel.rememberCarouselState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun TripsCarousel(
    itemCount: Int,
    itemContent: @Composable (Int, Modifier) -> Unit,
) {
    val state = rememberCarouselState { itemCount }
    HorizontalMultiBrowseCarousel(
        state = state,
        preferredItemWidth = 220.dp,
        itemSpacing = 8.dp,
        modifier = Modifier
            .fillMaxWidth()
            .height(200.dp),
    ) { index ->
        itemContent(index, Modifier.maskClip(MaterialTheme.shapes.extraLarge))
    }
}
```

## Menus, tabs, pickers, and feedback

- **Menus:** `DropdownMenu` and `ExposedDropdownMenuBox` + `Modifier.menuAnchor(ExposedDropdownMenuAnchorType.PrimaryNotEditable)` are **stable in `1.5.0`**. For M3E segmented/grouped menus, use `DropdownMenuPopup`, `DropdownMenuGroup(shapes = MenuDefaults.groupShape(index, count), containerColor = MenuDefaults.groupStandardContainerColor / groupVibrantContainerColor)`, and `CheckableDropdownMenuItem` (all **stable in `1.5.0`**; only two expressive `DropdownMenuItem` overloads still carry `@ExperimentalMaterial3ExpressiveApi`).
- **Tabs:** `PrimaryTabRow` (top-level sections) and `SecondaryTabRow` (sub-sections within a pane) are **stable in `1.5.0`**.
- **Badges:** `BadgedBox(badge = { Badge { Text("3") } }) { ... }` or empty `Badge()` with a semantic description for an unread dot.
- **Pickers:** `DatePicker`, `TimePicker`, and `VibrantTimePickerDialog` are **stable in `1.5.0`**. Keep text-input mode accessible (`showModeToggle = true`) and never force a calendar grid for birthdates.
- **Snackbar:** Host one `SnackbarHost(hostState)` on `Scaffold`. Keep messages to one concise line with an optional single-word action ("Undo"). Never place blocking or actionable errors inside a disappearing snackbar.
- **Tooltips:** `TooltipBox` + `RichTooltip` (`@ExperimentalMaterial3Api`) for explanations that need a title or action. Support tap/long-press triggers—never hover-only.
- **Pull-to-refresh:** `PullToRefreshBox` is **stable in `1.5.0`**; swap in the expressive morphing indicator via `PullToRefreshDefaults.LoadingIndicator` (`@OptIn(ExperimentalMaterial3ExpressiveApi::class)`).

## Surface routing

Not every Android surface uses phone/tablet Compose Material 3:

| Surface | Use instead | Key rule |
| --- | --- | --- |
| **Home-screen widgets** | Jetpack Glance (`androidx.glance:glance-appwidget:1.2.0`, `glance-material3:1.2.0`) | App Widgets render as `RemoteViews`; wrap in `GlanceTheme` (Material You on API 31+ with fallback `ColorProviders`). Never place `androidx.compose.material3` composables in a widget. |
| **Wear OS** | `androidx.wear.compose.material3` (`jetpack-compose-m3` skill) | Uses `AppScaffold`, `ScreenScaffold`, `TransformingLazyColumn`, and rotary input. |
| **Android XR Display Glasses** | Jetpack Compose Glimmer (`androidx.xr.glimmer`, `display-glasses-with-jetpack-compose-glimmer` skill) | **Never** use `MaterialTheme` or M3 components; requires `GlimmerTheme`, additive pure-black root background, and `>= 18sp` text. |
| **Android Auto** | Android for Cars App Library | Distraction-optimized driving templates only. |
| **Custom non-M3 design system** | Compose Styles API (`androidx.compose.foundation.style.Style`, experimental) | Only for building custom non-M3 styleable primitives—do not mix it with M3E components. See [setup-and-interop](setup-and-interop.md). |
