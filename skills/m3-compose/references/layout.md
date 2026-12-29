# Layout, Adaptive Scaffolds, and Edge-to-Edge

Design every Compose screen phone-first, then add a second pane or adaptive columns as window width grows—never by stretching a single form across a tablet. Draw edge-to-edge under system bars while honoring safe insets, IME rulers, foldable hinges, and predictive back.

- [Breakpoints with `currentWindowAdaptiveInfoV2()`](#breakpoints-with-currentwindowadaptiveinfov2)
- [Adaptive navigation](#adaptive-navigation)
- [Multi-pane canonical layouts](#multi-pane-canonical-layouts)
- [Adaptive grids and feeds](#adaptive-grids-and-feeds)
- [Edge-to-edge, insets, and IME](#edge-to-edge-insets-and-ime)
- [Spacing, line length, hinges, and predictive back](#spacing-line-length-hinges-and-predictive-back)

## Breakpoints with `currentWindowAdaptiveInfoV2()`

Never branch on `isTablet` flags, raw screen pixels, or deprecated `WindowWidthSizeClass` / `currentWindowAdaptiveInfo()`. Read the reactive window size class through **`currentWindowAdaptiveInfoV2()`** (`androidx.compose.material3.adaptive:adaptive:1.3.0`) and test breakpoints largest-to-smallest with **`isWidthAtLeastBreakpoint(...)`** (`androidx.window:window-core:1.5.1`):

| Size class | Width | Constant (`WindowSizeClass.*`) | Margins | Panes | Navigation |
| --- | --- | --- | --- | --- | --- |
| Compact | `< 600.dp` | (default) | `16.dp` | 1 | `ShortNavigationBar` (bottom) |
| Medium | `600–839.dp` | `WIDTH_DP_MEDIUM_LOWER_BOUND` (`600`) | `24.dp` | 1, or 2 equal | `WideNavigationRail` (collapsed) |
| Expanded | `840–1199.dp` | `WIDTH_DP_EXPANDED_LOWER_BOUND` (`840`) | `24.dp` | 2 (`24.dp` gap) | `WideNavigationRail` |
| Large | `1200–1599.dp` | `WIDTH_DP_LARGE_LOWER_BOUND` (`1200`) | `24.dp` | 2 | `WideNavigationRail` (expandable) |
| Extra Large | `>= 1600.dp` | `WIDTH_DP_EXTRA_LARGE_LOWER_BOUND` (`1600`) | `24.dp` | 2, at most 3 | `WideNavigationRail` (expanded) |

```kotlin
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.runtime.Composable
import androidx.window.core.layout.WindowSizeClass

@Composable
fun AdaptiveBreakpointExample() {
    val windowSizeClass = currentWindowAdaptiveInfoV2().windowSizeClass

    when {
        windowSizeClass.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_EXTRA_LARGE_LOWER_BOUND) -> {
            // >= 1600.dp: expanded rail + 2–3 panes
        }
        windowSizeClass.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_LARGE_LOWER_BOUND) -> {
            // 1200–1599.dp: expandable rail + 2 panes
        }
        windowSizeClass.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_EXPANDED_LOWER_BOUND) -> {
            // 840–1199.dp: rail + 2 panes (List-Detail or Supporting Pane)
        }
        windowSizeClass.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_MEDIUM_LOWER_BOUND) -> {
            // 600–839.dp: collapsed rail, 1–2 panes
        }
        else -> {
            // < 600.dp: bottom ShortNavigationBar, single pane
        }
    }
}
```

## Adaptive navigation

Use `NavigationSuiteScaffold` with **navigationItems** and **NavigationSuiteItem**. The older `navigationSuiteItems` overload defaults to `NavigationBar` and `NavigationRail`. The 1.5.0 expressive default chooses a compact short bar at compact widths, a medium short bar for other tabletop or compact-height windows, and a collapsed wide rail otherwise. An expanded rail at larger widths is an explicit design choice. Keep destination selection and back stacks in the navigation owner.

Control visibility on full-screen detail views or downward scroll using **`rememberNavigationSuiteScaffoldState()`**—and always restore visibility when expanding to a multi-pane tablet layout:

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteItem
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffoldDefaults
import androidx.compose.material3.adaptive.navigationsuite.rememberNavigationSuiteScaffoldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect

enum class TopDestination(val label: String) { Home("Home"), Settings("Settings") }

@Composable
fun AppNavigationShell(
    current: TopDestination,
    showNavChrome: Boolean,
    onSelect: (TopDestination) -> Unit,
    content: @Composable () -> Unit,
) {
    val suiteType = NavigationSuiteScaffoldDefaults.navigationSuiteType(currentWindowAdaptiveInfoV2())
    val navScaffoldState = rememberNavigationSuiteScaffoldState()

    LaunchedEffect(showNavChrome) {
        if (showNavChrome) navScaffoldState.show() else navScaffoldState.hide()
    }

    NavigationSuiteScaffold(
        state = navScaffoldState,
        navigationSuiteType = suiteType,
        navigationItems = {
            TopDestination.entries.forEach { dest ->
                NavigationSuiteItem(
                    navigationSuiteType = suiteType,
                    selected = dest == current,
                    onClick = { onSelect(dest) },
                    icon = {
                        Icon(
                            imageVector = when (dest) {
                                TopDestination.Home -> Icons.Rounded.Home
                                TopDestination.Settings -> Icons.Rounded.Settings
                            },
                            contentDescription = null,
                        )
                    },
                    label = { Text(dest.label) },
                )
            }
        },
        content = content,
    )
}
```

Never stack a bottom navigation bar together with a bottom floating toolbar on the same screen. When customizing navigation directly outside `NavigationSuiteScaffold`, use `ShortNavigationBar` + `ShortNavigationBarItem` on compact windows and `WideNavigationRail` + `WideNavigationRailItem` (`rememberWideNavigationRailState()`) on medium/expanded windows (both stable in `1.5.0`).

## Multi-pane canonical layouts

Choose the pattern that matches your app's navigation stack:

### Recommended for Navigation 3 apps: `SceneStrategy` (`adaptive-navigation3:1.3.0`)

Apply the [Kotlin serialization plugin](setup-and-interop.md#verified-maven-versions) for saved navigation keys. In Navigation 3 apps, do **not** wrap screens in `ListDetailPaneScaffold` or `SupportingPaneScaffold`. Pass **`rememberListDetailSceneStrategy`** or **`rememberSupportingPaneSceneStrategy`** (`@OptIn(ExperimentalMaterial3AdaptiveApi::class)`) to `NavDisplay(sceneStrategies = ...)` and tag each `entry(...)` with pane metadata:

```kotlin
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfoV2
import androidx.compose.material3.adaptive.layout.calculatePaneScaffoldDirective
import androidx.compose.material3.adaptive.navigation3.ListDetailSceneStrategy
import androidx.compose.material3.adaptive.navigation3.rememberListDetailSceneStrategy
import androidx.compose.runtime.Composable
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay
import kotlinx.serialization.Serializable

@Serializable data object InboxListKey : NavKey
@Serializable data class MessageDetailKey(val id: String) : NavKey

@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
fun InboxAdaptiveNav3(
    listScreen: @Composable (onOpen: (String) -> Unit) -> Unit,
    detailScreen: @Composable (id: String, showBack: Boolean, onBack: () -> Unit) -> Unit,
) {
    val backStack = rememberNavBackStack(InboxListKey)
    val adaptiveInfo = currentWindowAdaptiveInfoV2()
    val directive = calculatePaneScaffoldDirective(adaptiveInfo)
    val listDetailStrategy = rememberListDetailSceneStrategy<NavKey>(directive = directive)
    val isMultiPane = directive.maxHorizontalPartitions > 1

    NavDisplay(
        backStack = backStack,
        onBack = { backStack.removeLastOrNull() },
        sceneStrategies = listOf(listDetailStrategy),
        entryProvider = entryProvider {
            entry<InboxListKey>(
                metadata = ListDetailSceneStrategy.listPane(
                    detailPlaceholder = { Text("Select a message to read") },
                ),
            ) {
                listScreen { id -> backStack.add(MessageDetailKey(id)) }
            }
            entry<MessageDetailKey>(
                metadata = ListDetailSceneStrategy.detailPane(),
            ) { key ->
                detailScreen(
                    key.id,
                    !isMultiPane, // Hide Back arrow when both panes are visible
                ) { backStack.removeLastOrNull() }
            }
        },
    )
}
```

For an editor + inspector or player + queue, swap in **`rememberSupportingPaneSceneStrategy<NavKey>(directive = directive)`** with `SupportingPaneSceneStrategy.mainPane()`, `SupportingPaneSceneStrategy.supportingPane()`, and optional `.extraPane()`.

**Two mandatory multi-pane rules:**
1. **Deactivate full-screen mode** on detail screens when two panes are visible side by side.
2. **Hide the detail Back arrow** when both list and detail panes are visible together; show it only in single-pane compact layout.

### For non-Navigation 3 apps: `NavigableListDetailPaneScaffold` / `SupportingPaneScaffold`

If the app is not yet on Navigation 3, use `NavigableListDetailPaneScaffold` with `rememberListDetailPaneScaffoldNavigator<String>()` and `AnimatedPane` (from `androidx.compose.material3.adaptive:adaptive-navigation:1.3.0`), or `NavigableSupportingPaneScaffold` for supporting panes. Verify resizing in both directions: opening item 2 on a phone, widening to a tablet, and narrowing again must keep item 2 selected and return cleanly to row 2 on a single Back press.

## Adaptive grids and feeds

Never leave a single-column `LazyColumn` stretched across a tablet for card collections or media feeds:

- **Uniform grids:** `LazyVerticalGrid(columns = GridCells.Adaptive(minSize = 240.dp), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp))`
- **Variable-height feeds (photos, notes):** `LazyVerticalStaggeredGrid(columns = StaggeredGridCells.Adaptive(minSize = 240.dp), ...)`
- **Fixed non-lazy layouts (Compose 1.11+ experimental):** For fixed multi-cell grids, flexible wrapping rows, or input-capability queries (mouse vs touch, hardware keyboard), Compose 1.11+ introduces experimental **`Grid`** (`@OptIn(ExperimentalGridApi::class)`), **`FlexBox`**, and **`MediaQuery`**. Confirm with the team before adopting experimental layout APIs in production.

## Edge-to-edge, insets, and IME

Target SDK 35+ enforces edge-to-edge by default. Follow these rules in every `Activity` and screen:

### 1. Activity and Manifest setup

- Call **`enableEdgeToEdge()`** before `setContent { ... }` in every `ComponentActivity.onCreate()`.
- Set **`android:windowSoftInputMode="adjustResize"`** in `AndroidManifest.xml` for every `Activity` that hosts text input (never deprecated `SOFT_INPUT_ADJUST_RESIZE`).
- When a screen displays a bottom bar or `NavigationSuiteScaffold` bottom navigation bar extending to the bottom edge, set **`window.isNavigationBarContrastEnforced = false`** on SDK 29+ so Android doesn't paint a gray translucent scrim over your bar:

```kotlin
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.isNavigationBarContrastEnforced = false
        }
        super.onCreate(savedInstanceState)
        setContent {
            // AppTheme { ... }
        }
    }
}
```

### 2. Lists inside `Scaffold`

Forward `Scaffold`'s `innerPadding` to `LazyColumn`'s **`contentPadding`** and consume it—**never** apply `Modifier.padding(innerPadding)` to a scrollable list or its parent, because that clips items instead of letting them scroll smoothly behind translucent system bars:

```kotlin
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
fun EdgeToEdgeListScreen(items: List<String>) {
    Scaffold { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .consumeWindowInsets(innerPadding),
            contentPadding = innerPadding,
        ) {
            // items(items, key = { it }) { ... }
        }
    }
}
```

When a scrollable list has no top app bar and glides directly behind the status bar, draw a subtle **`StatusBarProtection`** gradient scrim over the top inset (`WindowInsets.statusBars.getTop(density) * 1.2f`, fading from `MaterialTheme.colorScheme.surfaceContainer` to `Color.Transparent`) so status bar icons stay legible.

### 3. Critical `NavigationSuiteScaffold` inset rule

`NavigationSuiteScaffold` handles insets for its **own** navigation bar or rail only—it does **not** pass `PaddingValues` to your content lambda.

- **NEVER** put `Modifier.safeDrawingPadding()` on `NavigationSuiteScaffold` itself (it clips the rail/bar and breaks edge-to-edge).
- **ALWAYS** apply insets inside each individual screen (e.g., via each screen's own `Scaffold`, `LazyColumn(contentPadding = ...)`, or `Modifier.safeDrawingPadding()` on non-scaffold content).

### 4. Keyboard (IME) handling without double padding

`WindowInsets.safeDrawing` includes IME. When applying scaffold padding, consume it before descendants apply IME padding. Separate scaffolds can use independent strategies.

- **Preferred (`ui:1.13.1` / `foundation-layout:1.13.1` stable):** Use **`Modifier.fitInside(WindowInsetsRulers.Ime.current)`** (`androidx.compose.ui.layout.WindowInsetsRulers` + `androidx.compose.foundation.layout.fitInside`). It places content cleanly above the IME regardless of upstream inset consumption and avoids jank:

```kotlin
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fitInside
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.WindowInsetsRulers

@Composable
fun EditorWithImeRuler(fields: @Composable () -> Unit) {
    Scaffold { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .consumeWindowInsets(innerPadding)
                .fitInside(WindowInsetsRulers.Ime.current)
                .verticalScroll(rememberScrollState()),
        ) {
            fields()
        }
    }
}
```

- **Alternative:** Use default `Scaffold()` (whose default `contentWindowInsets` excludes IME) + `.consumeWindowInsets(innerPadding).imePadding().verticalScroll(...)` (`imePadding()` must come **before** `verticalScroll()`).

### 5. Full-screen dialogs

Whenever a `Dialog` uses `usePlatformDefaultWidth = false` and `Modifier.fillMaxSize()`, also set **`decorFitsSystemWindows = false`** in `DialogProperties` so it draws edge-to-edge cleanly behind system bars.

## Spacing, line length, hinges, and predictive back

- **8dp spacing scale:** Put spacing on parents (`Arrangement.spacedBy`, `padding`), not hardcoded inside reusable child components: `4.dp` tight/joined gaps, `8.dp` related controls, `16.dp` compact screen margins and card padding, `24.dp` group separation and medium/expanded margins, `32.dp`+ hero breathing room.
- **Readable line length on tablets:** Constrain lone prose, forms, and settings columns to `Modifier.widthIn(max = 640.dp)` centered or start-aligned so labels and switches never drift 1000dp apart.
- **Foldables and tabletop posture:** Read `currentWindowAdaptiveInfoV2().windowPosture` (`isTabletop`, `hingeList`). Never center dialogs or key buttons across a book-mode hinge; in tabletop posture, place media/preview above the horizontal hinge and controls below it.
- **Predictive back:** `NavDisplay` (Nav 3) and `NavigableListDetailPaneScaffold` support predictive back automatically. For in-screen overlays (an expanded `FloatingActionButtonMenu`, search overlay, or selection mode), register `BackHandler(enabled = expanded) { expanded = false }`, or `PredictiveBackHandler` with `progress.collect { ... }` inside `try / catch (_: CancellationException)` for continuous drag-back previews.

Sources: [Adaptive layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive) · [Window insets & edge-to-edge](https://developer.android.com/develop/ui/compose/system/insets) · [Predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture).
