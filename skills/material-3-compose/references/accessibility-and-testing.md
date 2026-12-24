# Accessibility and Testing

Verify every Compose Material 3 Expressive screen for touch ergonomics, contrast, TalkBack navigation, automated Compose UI tests, and Material You dynamic-color behavior before shipping.

## Minimum 48dp touch targets

Every interactive control (buttons, icon buttons, toggles, switches, chips, overflow triggers) must offer at least a **48dp × 48dp** touch target even if its visible glyph or container is smaller (for example an XS button or 24dp icon):

```kotlin
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.ui.Modifier

// Ensures at least 48.dp × 48.dp hit area without inflating visual icon bounds
Box(modifier = Modifier.minimumInteractiveComponentSize().clickable { onAction() }) {
    Icon(Icons.Rounded.MoreVert, contentDescription = "More options")
}
```

- Material 3 components apply `minimumInteractiveComponentSize()` automatically in most slots. Watch out for custom `Row`/`Box` clickable wrappers, tiny text links, and `ButtonDefaults.ExtraSmallContainerHeight` layouts—leave clear vertical/horizontal spacing so adjacent hit targets never overlap.
- Clip visual organic shapes (such as `RoundedPolygon` morphs) on an inner graphic node so touch bounds and focus rings remain full-sized and predictable.

## Contrast requirements (WCAG AA)

Measure rendered foreground/background pairs across **both light and dark themes** (and medium/high contrast tiers if exposed):

| Element type | Minimum contrast ratio | Notes |
| --- | --- | --- |
| Normal text (< 18sp regular / < 14sp bold) | **4.5:1** | Use paired `onSurface`, `onPrimary`, `onPrimaryContainer` roles |
| Large text (>= 18sp regular / >= 14sp bold) | **3.0:1** | Display/headline titles and large metrics |
| Essential non-text UI cues | **3.0:1** | Input borders, switch tracks, active indicators, focus rings |

Never communicate status by color alone: pair errors with clear text instructions, selected toggles with a distinct shape/icon/label change, and active switches with thumb position + icon or state description.

## Semantics and `contentDescription`

Provide clear, concise accessibility information so TalkBack announces **what** a control does, its **role**, and its **current state**:

- **Icon-only buttons:** Give a verb-first `contentDescription` (for example `"Add reminder"`, `"Delete draft"`). Never say `"Add icon"` or `"Button"`—TalkBack appends the role automatically.
- **Decorative icons paired with text:** Set `contentDescription = null` so TalkBack avoids reading duplicate labels.
- **Dynamic state descriptions:** Attach `stateDescription` when binary on/off needs clearer wording (for example `"Expanded"` / `"Collapsed"` on a `SplitButtonLayout` trailing trigger or `"Active"` / `"Muted"` on a custom toggle).
- **Explicit roles:** Use `Role.Switch`, `Role.RadioButton`, `Role.Checkbox`, or `Role.Tab` on custom clickable wrappers; standard Material 3 composables set these for you.

```kotlin
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role

@Composable
fun AccessibleSettingRow(
    title: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
) {
    Row(
        modifier = Modifier
            .toggleable(
                value = checked,
                role = Role.Switch,
                onValueChange = onCheckedChange,
            ),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(title, modifier = Modifier.weight(1f))
        // Pass null onCheckedChange so the entire row acts as one merged toggle target.
        Switch(checked = checked, onCheckedChange = null)
    }
}
```

## TalkBack traversal and grouping

- **Merge multi-line cards/rows:** Use `Modifier.semantics(mergeDescendants = true) {}` on non-interactive summary rows (title + subtitle + metric) so users swipe once per card instead of three separate stops.
- **Control logical order:** When visual layout puts a floating badge or toolbar out of reading order, group siblings with `isTraversalGroup = true` and assign `traversalIndex` only where needed.
- **Headings:** Mark section titles with `Modifier.semantics { heading() }` so TalkBack users can jump rapidly between screen regions.
- **Replacing noisy labels:** Use `clearAndSetSemantics { ... }` only when combining several visual text fragments into one natural sentence (for example `"72 degrees Fahrenheit, target 70"`). Do **not** hide interactive children inside `clearAndSetSemantics`.
- **Test with TalkBack enabled** and verify keyboard/D-pad `Tab` navigation keeps focus rings visible outside clipped containers or sticky bars.

## Compose UI tests

Write fast, deterministic tests with `createComposeRule()` (`androidx.compose.ui.test.junit4`) to verify toggle states, clicks, split-button separation, and semantic labels:

```kotlin
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.assertIsToggleable
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import org.junit.Rule
import org.junit.Test

class ExpressiveControlsTest {
    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun toggleButton_exposesToggleSemanticsAndFlipsState() {
        composeTestRule.setContent {
            // AppTheme { var saved by remember { mutableStateOf(false) }; ToggleControlsExample(...) }
        }

        val toggle = composeTestRule.onNodeWithText("Save")
        toggle.assertIsToggleable()
        toggle.assertIsOff()

        toggle.performClick()

        val activeToggle = composeTestRule.onNodeWithText("Saved")
        activeToggle.assertIsToggleable()
        activeToggle.assertIsOn()
    }

    @Test
    fun splitButton_trailingTriggerOpensMenuWithoutFiringPrimary() {
        var primaryCalls = 0
        composeTestRule.setContent {
            // AppTheme { SendSplitButton(onSendNow = { primaryCalls++ }, onSchedule = {}) }
        }

        composeTestRule
            .onNodeWithContentDescription("More send options")
            .performClick()

        composeTestRule.onNodeWithText("Schedule send").assertExists()
        assert(primaryCalls == 0) { "Opening options menu must not fire primary action" }
    }
}
```

Use `testTag` sparingly for structural assertions (for example checking a container color tag in dynamic-color tests); prefer user-facing matchers (`onNodeWithText`, `onNodeWithContentDescription`) so tests verify real accessibility labels.

## Material You dynamic-color switching verification protocol

Run this end-to-end protocol whenever touching theme code or primary control surfaces:

1. **Test setup:** Build and install the app on an API 31+ device or emulator. Ensure system wallpaper/color theming is accessible (Settings → Wallpaper & style → Colors, or `adb` overlay color switching).
2. **Dynamic ON — Palette A:**
   - Enable `dynamicColor = true`.
   - Select a distinct wallpaper palette (e.g., cool blue/teal).
   - Launch the app and record the resolved `MaterialTheme.colorScheme.primary` (hex or screenshot sample) from a primary filled control.
3. **Dynamic ON — Palette B:**
   - Switch to a clearly contrasting palette (e.g., warm amber/coral).
   - Return to the app and inspect the **exact same control**.
   - **Pass criteria:** The control background shifts to the new palette's `primary` role and keeps legible `onPrimary` contrast.
4. **Dark mode check:**
   - Toggle system dark theme with dynamic color still on.
   - Verify labels, checked toggles, selected `ButtonGroup` items, and `surfaceContainer*` elevation steps remain distinct and legible.
5. **Dynamic OFF fallback check:**
   - Set `dynamicColor = false` (via app setting or build flag).
   - Switch the system palette a third time.
   - **Pass criteria:** The control retains your app's seeded fallback `primary` and ignores the wallpaper change.
6. **Legacy Android fallback check:**
   - Run on an API 24–30 emulator/device in both light and dark modes.
   - **Pass criteria:** Zero crashes, both seeded themes render cleanly, and no dynamic color API is invoked below API 31.
7. **Reduced motion pass:**
   - Set **Animator duration scale** to **Off** (or `adb shell settings put global animator_duration_scale 0`).
   - Toggle controls, open a `SplitButtonLayout` menu, expand `FloatingActionButtonMenu`, and verify every final state, icon, and shape communicates clearly without animation.
   - Restore `animator_duration_scale` to `1` when finished.

Official documentation: [Accessibility in Compose](https://developer.android.com/develop/ui/compose/accessibility) · [Testing your Compose layout](https://developer.android.com/develop/ui/compose/testing) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
