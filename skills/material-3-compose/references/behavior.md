# Behavior and State Craft

Material 3 Expressive provides visual polish and component physics. Meaning, state integrity, honest labels, loading choreography, and resilient forms belong to your Compose state architecture.

- [Unidirectional Data Flow and state retention](#unidirectional-data-flow-and-state-retention)
- [Commands vs persistent choices](#commands-vs-persistent-choices)
- [Loading, empty, and error states](#loading-empty-and-error-states)
- [Time, timers, and deadlines](#time-timers-and-deadlines)
- [Forms with `TextFieldState`](#forms-with-textfieldstate)
- [Notifications and quick settings](#notifications-and-quick-settings)

## Unidirectional Data Flow and state retention

Keep one immutable UI state object as the single source of truth (`StateFlow<UiState>` in a `ViewModel`, collected via `collectAsStateWithLifecycle()`) and pass lambdas down for events:

- **Hoist state to the lowest common owner:** A screen's filter selection, sheet item, summary metrics, and snackbar messages all read from the same state so they never disagree.
- **Survive rotation, fold/unfold, and process death:** Keep UI-only transient state (selected tab, expanded filter, active search query, open item ID) in **`rememberSaveable`** (or `SavedStateHandle`), not bare `remember`.
- **Always pass stable keys in lazy lists:** Every `LazyColumn`, `LazyRow`, and `LazyVerticalGrid` `items(...)` call should supply **`key = { it.id }`** (and `contentType = { it.kind }` for mixed rows). Without stable keys, inserting or sorting rows resets item animations (`animateItem()`), loses keyboard focus, and scrambles local state.

```kotlin
LazyColumn(
    modifier = Modifier.fillMaxSize().consumeWindowInsets(innerPadding),
    contentPadding = innerPadding,
) {
    itemsIndexed(items = uiState.visibleItems, key = { _, item -> item.id }) { index, item ->
        SegmentedListItem(
            // Stable key ensures smooth reorder/removal animations and preserved focus.
            modifier = Modifier.animateItem(),
            shapes = ListItemDefaults.segmentedShapes(index = index, count = uiState.visibleItems.size),
        ) { Text(item.title) }
    }
}
```

## Commands vs persistent choices

Match control semantics to what actually happens to data:

- **A command** runs once and has **no selected state**: "Clear cache", "Send", "Reset defaults", or one-shot preset actions ("Set all to Quiet"). Use `Button`, `FilledTonalButton`, or `ButtonGroupScope.clickableItem`.
- **A persistent choice** stays active after the tap and after focus moves away: a mode, a sort order, a filter, or a boolean setting. Use `ToggleButton`, `ButtonGroupScope.toggleableItem`, `FilterChip`, or `Switch`.
- **Presets update every setting they promise:** If a "Focus" preset sets notifications to silent and dims badges, update all affected fields in one state reduction—and leave unrelated user preferences untouched.
- **Tell the truth in labels:** Compute status text from actual state, not optimistic assumptions. Show `"Heating"` only when `currentTemp < targetTemp`; show `"Muted"` when volume is `0` even if the speaker toggle is on.

## Loading, empty, and error states

Pick the lightest feedback that fits the wait time and layout certainty:

| State | What to show in Compose |
| --- | --- |
| Under `200ms` | Nothing—a flashing spinner feels slower than waiting |
| Short, unknown (`< 5s`) | `LoadingIndicator` or `ContainedLoadingIndicator` (`@OptIn(ExperimentalMaterial3ExpressiveApi::class)`) inside the content slot; keep top bar and navigation visible |
| Known layout structure | Matching placeholder blocks in final positions, fading into real content with `defaultEffectsSpec()` |
| Known progress or `> 5s` | `LinearWavyProgressIndicator(progress = { fraction })` or `CircularWavyProgressIndicator` paired with concise progress text (`"Uploading 3 of 8"`) |
| Empty, first use | One clear sentence explaining what belongs here + the primary `Button` that creates the first item |
| Empty, no search/filter matches | Name the active filter or query and offer a one-tap `"Clear filters"` action |
| Error | Explain what failed in plain language + `"Retry"` in place. **Never** clear what the user typed |

**Prefer immediate action + Undo over confirmation dialogs.** For reversible destructive actions (archive, remove item, clear completed), apply the change immediately and show a `SnackbarHost` message with `actionLabel = "Undo"` (`SnackbarDuration.Short`) that restores only the affected records by stable ID. Keep later edits and additions. Test remove → add → Undo, and check the result after recreation. Reserve `AlertDialog` for irreversible or high-stakes actions (permanently deleting an account or discarding unsaved work).

```kotlin
suspend fun deleteWithUndo(
    item: TaskItem,
    onRemove: (TaskItem) -> Unit,
    onRestore: (TaskItem) -> Unit,
    snackbarHostState: SnackbarHostState,
) {
    onRemove(item)
    snackbarHostState.currentSnackbarData?.dismiss()
    val result = snackbarHostState.showSnackbar(
        message = "Deleted ${item.title}",
        actionLabel = "Undo",
        withDismissAction = true,
        duration = SnackbarDuration.Short,
    )
    if (result == SnackbarResult.ActionPerformed) {
        onRestore(item)
    }
}
```

## Time, timers, and deadlines

Never decrement a counter inside a `while (true) { delay(1000); seconds-- }` loop—doze mode, process suspension, and configuration changes make counters drift.

- **Store a deadline**, not remaining ticks: use `SystemClock.elapsedRealtime() + durationMs` (monotonic, immune to wall-clock adjustments) for countdowns, or `Instant` / epoch millis for wall-clock alarms.
- **Pausing stores remaining milliseconds** (`remainingMs = (deadlineMs - now).coerceAtLeast(0L)`); resuming computes a fresh deadline from `now + remainingMs`.
- **Re-sync on lifecycle resume:** Run the display tick inside a `LaunchedEffect(isRunning, deadlineMs)` scoped to `Lifecycle.State.STARTED` (or recalculate immediately on `ON_RESUME`) and handle `0L` cleanly without going negative.
- **Format digits with tabular figures** (`fontFeatureSettings = "tnum"`) so countdown widths never jitter horizontally.

```kotlin
import android.os.SystemClock
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import kotlinx.coroutines.delay

@Composable
fun rememberRemainingMillis(deadlineElapsedMs: Long, running: Boolean): Long {
    var remaining by remember(deadlineElapsedMs) {
        mutableLongStateOf((deadlineElapsedMs - SystemClock.elapsedRealtime()).coerceAtLeast(0L))
    }

    LaunchedEffect(deadlineElapsedMs, running) {
        while (running) {
            val left = (deadlineElapsedMs - SystemClock.elapsedRealtime()).coerceAtLeast(0L)
            remaining = left
            if (left == 0L) break
            delay(250L)
        }
    }
    return remaining
}
```

## Forms with `TextFieldState`

In Compose Material 3 `1.5.0`, prefer state-based **`TextField(state = ...)`**, **`OutlinedTextField(state = ...)`**, and **`OutlinedSecureTextField(state = ...)`** backed by **`rememberTextFieldState()`** (all stable—no opt-in needed):

- **Validate on focus loss or submit, not every keystroke:** Showing a red error after the user types one character of an email feels hostile. Once a field is in error, clear the error immediately as soon as the input becomes valid.
- **Explain how to fix it in `supportingText`:** Pair `isError = true` with a specific recovery hint (`"Use at least 8 characters"`), never just `"Invalid input"`.
- **Never silently disable Submit:** If a form has unmet requirements, either show the requirement inline or keep the submit `Button` enabled so tapping it surfaces the inline error and moves focus (`FocusRequester.requestFocus()`) to the first invalid field.
- **Set `keyboardOptions` and `onKeyboardAction`:** Match `KeyboardType` (`Email`, `Number`, `Phone`, `Uri`) and `ImeAction` (`Next`, `Done`, `Search`) to the field, and pair with `Modifier.fitInside(WindowInsetsRulers.Ime.current)` (see [layout.md](layout.md)).

## Notifications and quick settings

- **Unread vs read:** Mark unread rows with an emphasized title weight (`titleMediumEmphasized`) and a small `primary` badge dot; remove both once read. Do not tint every card brightly—that hides which item is actually new.
- **At most three real actions:** Every action button on a notification row or summary card must work in place (for example, opening an inline reply field or executing an immediate toggle). Never ship decorative placeholder buttons.
- **Quick-settings tiles:** Show a concise live state (`"On"`, `"Connected"`, `"Muted"`) inside `FilledTonalToggleButton` or a selectable tile, and keep continuous controls (brightness, volume) as `Slider`s inside the same surface group.
