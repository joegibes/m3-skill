# Verification, Accessibility, and Testing

Check every Compose Material 3 Expressive screen across four layers before shipping: static lint, accessibility & semantics, automated UI + screenshot tests, and live emulator/device verification (including Material You dynamic-color switching).

- [Static lint check](#static-lint-check)
- [Accessibility, touch targets, and semantics](#accessibility-touch-targets-and-semantics)
- [Automated Compose UI tests & `DeviceConfigurationOverride`](#automated-compose-ui-tests)
- [Compose Preview Screenshot Testing & headless component trees](#compose-preview-screenshot-testing-and-headless-component-trees)
- [Live device verification with `android` CLI & Material You protocol](#live-device-verification-and-material-you-protocol)

Render the requested screen, inspect an actual image, exercise the primary action, then inspect the changed state. Check the return path and persistence. Correct problems and repeat the render and interaction. For a focused change, test the affected screen and adjacent state first.

## Static lint check

Run the bundled linter on your UI source directory (and `AndroidManifest.xml` when present):

```sh
node "<skill>/scripts/lint-compose-m3e.mjs" --strict app/src/main/java/com/example/app
```

This static scan uses heuristics. Check findings against actual control flow and confirm with Android Lint, compilation and UI tests. Investigate each reported error (hardcoded colors, unguarded dynamic color, spatial specs in animateColorAsState, legacy M2 imports, `.dp` font sizes, double IME padding, `safeDrawingPadding()` on `NavigationSuiteScaffold`, WCAG contrast failures in `Color.kt`) and review warnings (deprecated `WindowWidthSizeClass`, legacy segmented buttons, raw `tween(`, missing icon `contentDescription`, missing `enableEdgeToEdge()`).

## Accessibility, touch targets, and semantics

### Minimum 48dp touch targets

Every interactive control must expose at least a **`48.dp × 48.dp`** hit target, even when its visible icon or extra-small button looks smaller:

```kotlin
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material3.Icon
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

@Composable
fun CompactActionTrigger(onOpenMenu: () -> Unit) {
    Box(
        modifier = Modifier
            .clickable(onClick = onOpenMenu)
            .minimumInteractiveComponentSize(),
    ) {
        Icon(Icons.Rounded.MoreVert, contentDescription = "More options")
    }
}
```

- Keep organic `MaterialShapes` / `RoundedPolygon` clips on an inner visual node so hit targets and focus rings stay full-sized.
- Leave clean spacing around `ButtonDefaults.ExtraSmallContainerHeight` buttons so adjacent 48dp touch zones never collide.

### Contrast (WCAG AA)

| Element | Minimum ratio | How to keep it compliant |
| --- | --- | --- |
| Body & normal text (`< 18sp` regular / `< 14sp` bold) | **4.5:1** | Pair `X` with `onX` from `MaterialTheme.colorScheme` / `extendedColors` |
| Large text (`>= 18sp` regular / `>= 14sp` bold) | **3.0:1** | Display/headline titles and hero metrics |
| Essential non-text UI cues | **3.0:1** | Text-field outlines, switch tracks, active indicators, focus rings |

Never convey state by color alone—pair errors with helper text, checked toggles with shape/icon changes, and active modes with labels.

### Semantics and TalkBack / keyboard traversal

- **Icon-only controls:** Always give a verb-first `contentDescription` (`"Add note"`, `"Archive message"`). Never append `"button"` or `"icon"`—TalkBack announces the role automatically.
- **Decorative icons next to text:** Set `contentDescription = null` so TalkBack doesn't repeat the label.
- **Full-row switches:** Make the whole row `Modifier.toggleable(value = checked, role = Role.Switch, onValueChange = onCheckedChange)` and pass `Switch(checked = checked, onCheckedChange = null)` so TalkBack focuses one clean target instead of two.
- **Headings & grouping:** Mark section headers with `Modifier.semantics { heading() }`. Merge non-interactive multi-line summary cards with `Modifier.semantics(mergeDescendants = true) {}`. Use `isTraversalGroup = true` when floating toolbars or overlays need explicit focus ordering.
- **`stateDescription` & `clearAndSetSemantics`:** Attach `stateDescription` when binary on/off needs clearer wording (`"Expanded"` / `"Collapsed"`). Use `clearAndSetSemantics` only to combine fragmented visual metrics into one natural phrase—never hide interactive children inside it.
- **Keyboard & D-pad:** Tab through the screen and confirm every interactive control shows a clear focus indicator outside clipped containers.

## Automated Compose UI tests

This `src/androidTest/` example uses the generated `settings` starter and `ui-test-junit4` from the Compose BOM. Adjust the package import. For `src/test/`, use the Robolectric runner with Android resources enabled.

- **Prefer semantic matchers** (`onNodeWithText`, `onNodeWithContentDescription`, `assertIsToggleable`, `assertIsOff`) over `testTag` so tests assert real accessibility labels. Use `testTag` only when a semantic matcher would require more than three chained predicates.
- **Use `DeviceConfigurationOverride`** to test dark mode, large fonts (`1.5f`), wide tablet windows, and RTL deterministically without mutating device settings.
- **Use `StateRestorationTester`** to prove selections, open items, and typed input survive process death and configuration changes.

```kotlin
import com.example.app.ui.screens.SettingsApp
import androidx.compose.ui.test.DarkMode
import androidx.compose.ui.test.DeviceConfigurationOverride
import androidx.compose.ui.test.FontScale
import androidx.compose.ui.test.ForcedSize
import androidx.compose.ui.test.LayoutDirection
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.junit4.StateRestorationTester
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.then
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.LayoutDirection as ComposeLayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Rule
import org.junit.Test

class AdaptiveScreenBehaviorTest {
    @get:Rule
    val composeTestRule = createComposeRule()

    @Test
    fun tabletDarkLargeFontRtl_showsCallPreference() {
        composeTestRule.setContent {
            DeviceConfigurationOverride(
                DeviceConfigurationOverride.ForcedSize(DpSize(1280.dp, 800.dp))
                    .then(DeviceConfigurationOverride.DarkMode(true))
                    .then(DeviceConfigurationOverride.FontScale(1.5f))
                    .then(DeviceConfigurationOverride.LayoutDirection(ComposeLayoutDirection.Rtl)),
            ) {
                SettingsApp(initialDynamicColor = false)
            }
        }
        composeTestRule.onNodeWithText("Allow priority calls").assertIsDisplayed()
    }

    @Test
    fun toggleChoice_survivesStateRestoration() {
        val restorationTester = StateRestorationTester(composeTestRule)
        restorationTester.setContent {
            SettingsApp(initialDynamicColor = false)
        }

        composeTestRule.onNodeWithText("Allow priority calls").performClick()
        restorationTester.emulateSavedInstanceStateRestore()
        composeTestRule.onNodeWithText("Allow priority calls").assertIsOff()
    }
}
```

## Compose Preview Screenshot Testing and headless component trees

Catch visual regressions across form factors, themes, and font scales on the host JVM (no emulator needed) with **AGP test suites** (AGP `9.5+` + Compose Screenshot Engine `0.0.1-alpha16+`; note that the legacy standalone `com.android.compose.screenshot` Gradle plugin was discontinued in `0.0.1-alpha17`):

1. Enable screenshot test suites in root `gradle.properties`:

```properties
android.experimental.enableScreenshotTest=true
android.experimental.testSuiteSupport=true
```

2. Register a suite in module `build.gradle.kts` under `android.testOptions`:

```kotlin
android {
    testOptions {
        screenshotTests.create("screenshotTest") {
            engineVersion = "0.0.1-alpha18"
            targetVariants.add("debug")
            dependencies {
                implementation(libs.androidx.compose.ui.tooling)
                implementation("com.android.tools.screenshot:screenshot-validation-api:0.0.1-alpha18")
            }
        }
    }
}
```

3. Place `@PreviewTest` composables inside `src/screenshotTest/kotlin/...` with a reusable annotation. The six cases below are a smoke test. Add light and dark cases at both normal and 1.5× text for each relevant size, including a 320dp phone. Explicitly render the screen inside the test.

```kotlin
import android.content.res.Configuration
import androidx.compose.runtime.Composable
import androidx.compose.ui.tooling.preview.Devices
import androidx.compose.ui.tooling.preview.Preview
import com.android.tools.screenshot.PreviewTest

@Preview(name = "Phone", device = Devices.PHONE, showBackground = true)
@Preview(
    name = "Phone Dark",
    device = Devices.PHONE,
    uiMode = Configuration.UI_MODE_NIGHT_YES,
    showBackground = true,
)
@Preview(name = "Phone 1.5x Font", widthDp = 320, heightDp = 640, fontScale = 1.5f, showBackground = true)
@Preview(name = "Foldable", device = Devices.FOLDABLE, showBackground = true)
@Preview(name = "Tablet", device = Devices.TABLET, showBackground = true)
@Preview(name = "Desktop", device = Devices.DESKTOP, showBackground = true)
annotation class FormFactorPreviews

@PreviewTest
@FormFactorPreviews
@Composable
fun MainScreenScreenshotTest() {
    com.example.app.ui.theme.AppTheme(dynamicColor = false) { com.example.app.ui.screens.AppScreen() }
}
```

4. Record and validate baselines with Gradle (inspect HTML diff reports at `{module}/build/reports/tests/{taskName}/index.html`):

```sh
./gradlew updateDebugScreenshotTestDefaultTestSuite   # Generate or refresh reference PNGs (after visual review)
./gradlew testDebugScreenshotTestDefaultTestSuite     # Diff current renders against baselines + HTML report
```

*(On pre-AGP-9.5 projects still pinned to the legacy `com.android.compose.screenshot:0.0.1-alpha16` plugin, use `./gradlew updateScreenshotTest` and `./gradlew validateScreenshotTest`.)*

### Headless Compose Preview & component-tree inspection (`android` CLI)

Without booting an emulator, list `@Preview` functions and dump composable bounds, `sourceLocation`, `semantics` (`text`, `contentDescription`, `role`, `toggleableState`, `heading`, `error`), `modifiers`, and `parameters` as JSON:

```sh
android preview list 'gradle://.?:app@debug' --format=json
android preview render --component-tree 'gradle://.?:app@debug' --fqn com.example.app.ui.screens.AppScreenKt.AppScreenPhonePreview --output review
```

Substitute the actual module, variant and returned `methodFqn`. Inspect the PNG and component tree together. For the app starter expect `ShortNavigationBar` on a compact phone and `WideNavigationRail` on a tall expanded tablet. Check unselected group boundaries, long labels, and large type. Use `--no-image` only for additional tree checks.

In Antigravity with the `android-cli-plugin` installed, open the **Android Compose Preview** sidecar pane to render and visually inspect `@Preview` images alongside their component trees, or open **Android Device Hub** to mirror an emulator or USB device.

## Live device verification and Material You protocol

Prefer a disposable emulator. Use an explicit serial. On shared devices, obtain permission before changing system settings or wallpaper and record the original values first. If the exact state cannot be restored, use an emulator instead.

When verifying edge-to-edge rendering, IME behavior, animations, or Material You dynamic color on a real device or emulator, use the **`android` CLI** and `adb`:

### 1. Boot, install, inspect hierarchy, and capture screenshots

```sh
android emulator start <avd-name>
android run --device <serial>
android layout --device <serial> --pretty                    # JSON accessibility/UI tree (add --full or --flat)
android layout --device <serial> --diff                      # Incremental diff after an interaction
android screen capture --device <serial> --output screen.png # Inspect the PNG visually
android screen capture --device <serial> --annotate --output marked.png
adb -s <serial> shell $(android screen resolve --screenshot marked.png --string "input tap #7")
```

For shell-based tests, record night mode (`adb -s <serial> shell cmd uimode night`) and animation scale (`adb -s <serial> shell settings get global animator_duration_scale`). Save the original wallpaper/palette choice too. Use a cleanup handler or `finally` block to restore the original mode and scale, including on failure. If the original setting was absent (`null`), delete the override instead of writing a default.

```sh
adb -s <serial> shell cmd uimode night yes
adb -s <serial> shell settings put global animator_duration_scale 0
```

### 2. Material You dynamic-color switching protocol

Run this end-to-end checklist whenever modifying theme code or primary control surfaces:

1. **API 31+ dynamic color ON — Palette A:** Enable `dynamicColor = true`, choose a distinct system wallpaper palette (e.g., cool blue), launch the app, and record the rendered `primary` color on a primary filled control via screenshot.
2. **API 31+ dynamic color ON — Palette B:** Switch the device to a contrasting wallpaper palette (e.g., warm coral/amber), return to the app, and inspect the **same control**. Confirm its background updates to the new `primary` and keeps legible `onPrimary` contrast.
3. **Dark mode pass:** Run `adb -s <serial> shell cmd uimode night yes` with dynamic color still on. Confirm surface container steps (`surfaceContainerLowest`..`Highest`), labels, and selected `ButtonGroup` / `SegmentedListItem` states stay distinct.
4. **Dynamic color OFF fallback:** Set `dynamicColor = false`, change the wallpaper palette a third time, and verify the control **retains** your seeded fallback `primary`.
5. **Pre-API 31 fallback:** Launch on an API 24–30 emulator in both light and dark modes; confirm zero crashes and clean seeded theme rendering.
6. **Reduced motion pass:** Set `animator_duration_scale` to `0`, toggle controls, open `ModalBottomSheet` and `FloatingActionButtonMenu`, and confirm every final state is clear without animation. Restore and verify the original animation scale, night mode and palette afterward.

Sources: [Accessibility in Compose](https://developer.android.com/develop/ui/compose/accessibility) · [Testing Compose layouts](https://developer.android.com/develop/ui/compose/testing) · [Screenshot testing with AGP test suites](https://developer.android.com/studio/preview/compose-screenshot-testing-with-testsuites).
