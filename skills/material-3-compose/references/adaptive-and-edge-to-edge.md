# Adaptive Layout and Edge-to-Edge

Design Compose screens to grow cleanly from narrow phones to foldables, tablets, and desktop windows—drawing edge-to-edge under system bars while honoring safe insets, spacing rhythm, hinges, and predictive back.

> **Dependencies:** Add `androidx.compose.material3.adaptive:adaptive`, `adaptive-layout`, `adaptive-navigation`, and `androidx.compose.material3:material3-adaptive-navigation-suite` (aligned to your Compose BOM / latest compatible stable release). Apply `@OptIn(ExperimentalMaterial3AdaptiveApi::class)` where required by your resolved version.

## Window size classes with `currentWindowAdaptiveInfo()`

Stop branching on `isTablet` booleans or raw pixel counts. Read the current window class and posture reactively through `currentWindowAdaptiveInfo()` so split-screen, fold/unfold, and desktop resizing all update seamlessly:

```kotlin
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfo
import androidx.compose.runtime.Composable
import androidx.window.core.layout.WindowWidthSizeClass

@Composable
fun AdaptiveBreakpointExample() {
    val adaptiveInfo = currentWindowAdaptiveInfo()
    val widthClass = adaptiveInfo.windowSizeClass.windowWidthSizeClass

    when (widthClass) {
        WindowWidthSizeClass.COMPACT -> { /* Single pane, ShortNavigationBar */ }
        WindowWidthSizeClass.MEDIUM -> { /* WideNavigationRail or split where readable */ }
        WindowWidthSizeClass.EXPANDED -> { /* Multi-pane ListDetail / SupportingPane */ }
    }
}
```

## Adaptive navigation with `NavigationSuiteScaffold`

`NavigationSuiteScaffold` automatically switches navigation chrome between a bottom navigation bar (`COMPACT`), navigation rail (`MEDIUM` / `EXPANDED`), or custom `ShortNavigationBar` / `WideNavigationRail` without duplicating route state:

```kotlin
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.runtime.Composable

enum class AppDestination(val label: String) {
    Home("Home"),
    Settings("Settings"),
}

@Composable
fun AppNavigationShell(
    current: AppDestination,
    onSelect: (AppDestination) -> Unit,
    content: @Composable () -> Unit,
) {
    NavigationSuiteScaffold(
        navigationSuiteItems = {
            AppDestination.entries.forEach { destination ->
                item(
                    selected = destination == current,
                    onClick = { onSelect(destination) },
                    icon = {
                        Icon(
                            imageVector = when (destination) {
                                AppDestination.Home -> Icons.Rounded.Home
                                AppDestination.Settings -> Icons.Rounded.Settings
                            },
                            contentDescription = destination.label,
                        )
                    },
                    label = { Text(destination.label) },
                )
            }
        },
        content = content,
    )
}
```

Use `NavigationSuiteScaffoldDefaults.calculateFromAdaptiveInfo(currentWindowAdaptiveInfo())` when you want to customize layout type (for example forcing a `WideNavigationRail` on expanded screens).

## Canonical multi-pane scaffolds

### `ListDetailPaneScaffold`

Use for collections where selecting a row opens its detail view. On compact windows, show one pane at a time; on medium/expanded windows, place list and detail side by side while preserving the selected item:

```kotlin
import androidx.compose.material3.adaptive.ExperimentalMaterial3AdaptiveApi
import androidx.compose.material3.adaptive.layout.AnimatedPane
import androidx.compose.material3.adaptive.layout.ListDetailPaneScaffoldRole
import androidx.compose.material3.adaptive.navigation.NavigableListDetailPaneScaffold
import androidx.compose.material3.adaptive.navigation.rememberListDetailPaneScaffoldNavigator
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3AdaptiveApi::class)
@Composable
fun ItemsListDetail(
    listPane: @Composable (onItemClick: (String) -> Unit) -> Unit,
    detailPane: @Composable (itemId: String?, onBack: () -> Unit) -> Unit,
) {
    val navigator = rememberListDetailPaneScaffoldNavigator<String>()
    val scope = rememberCoroutineScope()

    NavigableListDetailPaneScaffold(
        navigator = navigator,
        listPane = {
            AnimatedPane {
                listPane { id ->
                    scope.launch {
                        navigator.navigateTo(ListDetailPaneScaffoldRole.Detail, id)
                    }
                }
            }
        },
        detailPane = {
            AnimatedPane {
                val selectedId = navigator.currentDestination?.contentKey
                detailPane(selectedId) {
                    scope.launch { navigator.navigateBack() }
                }
            }
        },
    )
}
```

Verify resize behavior in both directions:
1. On a compact phone, open the second item.
2. Widen the window: confirm row 2 stays highlighted and its detail remains open.
3. Narrow the window again and press Back once: confirm the list returns focused on row 2 without extra Back entries added by resizing.

### `SupportingPaneScaffold`

Use `SupportingPaneScaffold` when a primary canvas or document needs optional contextual tools, comments, or metadata beside it on wide windows (and beneath or toggled on compact windows).

## Edge-to-edge and `WindowInsets.safeDrawing`

Modern Android targets enforce edge-to-edge rendering by default. Opt in explicitly inside `ComponentActivity.onCreate`:

```kotlin
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        setContent {
            // AppTheme { ... }
        }
    }
}
```

Consume insets thoughtfully so backgrounds bleed behind system bars while interactive controls stay clear of cutouts, gestures, and the keyboard:

- Pass `contentWindowInsets = WindowInsets.safeDrawing` to root `Scaffold`s (or apply `Modifier.windowInsetsPadding(WindowInsets.safeDrawing)` on non-`Scaffold` full-screen roots).
- For scrollable lists inside a `Scaffold`, forward `innerPadding` to `LazyColumn(contentPadding = innerPadding)` instead of adding opaque top/bottom spacer bars—items glide smoothly behind translucent bars while first and last rows rest cleanly inside safe bounds.
- Use `Modifier.imePadding()` on editor bottom bars or input sheets so text fields rise above the software keyboard without clipping.
- **Avoid double padding:** Once a parent consumes `WindowInsets.safeDrawing`, children should not re-apply `statusBarsPadding()` or `navigationBarsPadding()` on the same axis.

## 8dp spacing scale

Apply padding and gaps on **parent layouts** (`Arrangement.spacedBy`, `padding`) rather than baking margins into reusable child components:

| Token | Value | Typical use |
| --- | --- | --- |
| Fine | `4.dp` | Tight icon-to-label nudges, joined corner gaps |
| Base | `8.dp` | Related controls inside a group, compact vertical rhythm |
| Standard | `16.dp` | Screen horizontal margin (compact), card internal padding |
| Group | `24.dp` | Separation between distinct sections or medium-screen margins |
| Region | `32.dp`+ | Generous expanded-screen gutters and hero breathing room |

Keep maximum readable line lengths constrained on wide windows so prose and forms never stretch across an entire tablet screen.

## Foldable hinges and postures

`currentWindowAdaptiveInfo().windowPosture` exposes hinge state (`isTabletop`, `hingeList`) powered by Jetpack WindowManager:

- Never center dialogs, buttons, or key text across a vertical **book-mode** hinge—let `ListDetailPaneScaffold` / `SupportingPaneScaffold` split cleanly at the hinge bounds.
- In **tabletop posture** (half-opened horizontal fold), keep primary media or preview content in the upper pane and controls in the lower pane.
- Test on a foldable emulator with fold/unfold states to verify scroll state and selections survive configuration changes via `rememberSaveable`.

## Predictive back handling

Android's predictive back lets users peek at the previous screen before committing the gesture. Pair Compose navigation with `BackHandler` or `PredictiveBackHandler` (`androidx.activity.compose`):

- Prefer `NavigableListDetailPaneScaffold` and Navigation Compose transitions, which integrate predictive back automatically.
- For custom overlays (for example an expanded `FloatingActionButtonMenu` or in-place editor mode), add `BackHandler(enabled = expanded) { expanded = false }` so Back closes the overlay instead of exiting the app.
- Use `PredictiveBackHandler` when driving a continuous drag-back preview animation (such as shrinking/translating a custom detail card) tied to `progress.collect { backEvent -> ... }` inside a `try / catch (_: CancellationException)`.

Official documentation: [Build adaptive layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive) · [Display content edge-to-edge](https://developer.android.com/develop/ui/compose/system/insets) · [Support predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture).
