---
name: material-3-compose
description: Use for native Android Jetpack Compose interfaces that need Material 3 Expressive components, motion and Material You dynamic color. Covers MaterialExpressiveTheme, MotionScheme spring physics, shape morphing, adaptive scaffolds, and Compose Material 3 (1.4+/1.5.0). Web and Flutter use their own platform skills.
license: Apache-2.0
---

# Material 3 Expressive for Jetpack Compose

Build native Android screens with real `androidx.compose.material3` components, wallpaper-derived Material You color, spring physics from `MotionScheme`, and morphing corner geometry. Keep every color, font style, shape, and motion spec anchored in the app's theme so dynamic palettes, dark mode, contrast tiers, and reduced-motion settings work automatically.

## 1. Inspect the project before writing code

Open the app's Gradle version catalog (`gradle/libs.versions.toml`), module `build.gradle.kts`, and existing theme file before adding composables or dependencies. Record four facts:

1. **Resolved Material 3 version and BOM** (`androidx.compose.material3:material3`). Use stable `1.5.0` as your reference baseline—where many Material 3 Expressive APIs graduated out of experimental—and confirm exact signatures against the project's resolved version. On `1.4.x` (and pre-1.5.0 builds), apply `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` and `@OptIn(ExperimentalMaterial3Api::class)` where required.
2. **`minSdk` and target SDK.** API 31 (`Build.VERSION_CODES.S`) gates wallpaper dynamic color; older versions rely on your paired seeded fallback schemes.
3. **Existing theme entrypoint.** Reuse the app's existing `ColorScheme`, `Typography`, `Shapes`, and dark-theme parameters instead of nesting a second theme or hardcoding hex values.
4. **Adaptive, shapes, and Glance dependencies.** Check for `androidx.compose.material3.adaptive`, `androidx.graphics:graphics-shapes`, and `androidx.glance:glance-appwidget`.

## 2. Configure MaterialExpressiveTheme and Material You

Wrap your root UI in `MaterialExpressiveTheme` (or `MaterialTheme` on pre-expressive `1.3.x` builds if the project cannot upgrade) with four coordinated inputs:

- **Color scheme:** Guard `dynamicLightColorScheme(context)` and `dynamicDarkColorScheme(context)` behind `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` when dynamic color is enabled. Always provide paired seeded `lightColorScheme` / `darkColorScheme` fallbacks (and optional medium/high contrast tiers) so the app stays cohesive with dynamic color off or on Android 11 and below.
- **Motion scheme:** Pick `MotionScheme.expressive()` once for consumer or expressive apps, or `MotionScheme.standard()` for restrained utility workflows.
- **Typography:** Bind body, label, title, headline, and display styles—including emphasized styles for primary values and headings—through `Typography`.
- **Shapes:** Supply the expressive 10-step shape scale (`none` through `full`, including `largeIncreased`, `extraLargeIncreased`, and `extraExtraLarge` on `Shapes`).

Read foreground and background colors strictly from `MaterialTheme.colorScheme` (including all five `surfaceContainer*` elevation roles and fixed roles where supported). Follow [theme and Material You](references/theme-and-material-you.md) for the complete entrypoint, contrast tiers, and fallback patterns, and [motion and shapes](references/motion-and-shapes.md) for spring specs, `RoundedPolygon` / `Morph` shapes, `ButtonShapes`, and animator-scale compliance.

## 3. Pick native M3E components and adaptive scaffolds

Map each user action to the matching Jetpack Compose Material 3 composable rather than building custom lookalikes:

- Use sized `Button` (XS–XL), `ToggleButton`, `IconToggleButton`, `SplitButtonLayout`, and `ButtonGroup` for commands and related choices.
- Use `HorizontalFloatingToolbar` / `VerticalFloatingToolbar` for contextual screen actions and `FloatingActionButtonMenu` with `ToggleFloatingActionButton` for expandable create actions.
- Use `LoadingIndicator` / `ContainedLoadingIndicator` for brief indeterminate waits and `LinearWavyProgressIndicator` / `CircularWavyProgressIndicator` for expressive progress.
- Use `ShortNavigationBar` and `WideNavigationRail` for top-level navigation, and `ModalBottomSheet`, `BottomSheetScaffold`, `SearchBar`, `Slider`, and `Switch` for standard flows.

Open the [Compose expressive component guide](references/expressive-components-compose.md) for the full API table, opt-in status, and Kotlin snippets.

For layout structure, size against window classes via `currentWindowAdaptiveInfo()` and compose canonical patterns with `NavigationSuiteScaffold`, `ListDetailPaneScaffold`, and `SupportingPaneScaffold`. Enable `enableEdgeToEdge()`, consume `WindowInsets.safeDrawing`, space parents on the 8dp grid, respect foldable hinges, and wire predictive back with `BackHandler` / `PredictiveBackHandler`. See [adaptive layout and edge-to-edge](references/adaptive-and-edge-to-edge.md).

**Surface routing:**
- **Android home-screen widgets:** Route to Jetpack Glance (`GlanceTheme`, `androidx.glance.appwidget.*`) rather than standard Compose Material 3 composables. See the [Glance routing note](references/expressive-components-compose.md#android-home-screen-widgets-jetpack-glance).
- **Wear OS and Android Auto:** Leave them to Wear Compose (`androidx.wear.compose.material3`) and Android for Cars App Library rather than phone/tablet M3E components.
- **Web and Flutter:** Defer to their dedicated platform skills instead of this Compose guide.

## 4. Verify theming, accessibility, and motion

Before shipping a screen or component update, verify every runtime condition covered in [accessibility and testing](references/accessibility-and-testing.md):

1. **Dynamic color switching (API 31+):** With dynamic color on, switch between two clearly different system palettes and verify the same visible control's resolved `primary` background updates after each switch. Turn dynamic color off, switch palettes again, and confirm the seeded fallback holds. Verify both light and dark fallbacks on a pre-API 31 device or emulator.
2. **Contrast and surface roles:** Check 4.5:1 for normal text and 3:1 for large text and essential UI cues in both light and dark modes (plus high contrast if offered).
3. **Touch targets and semantics:** Confirm interactive elements meet the 48dp minimum (`Modifier.minimumInteractiveComponentSize()`), carry clear `contentDescription` / `stateDescription`, and traverse logically under TalkBack.
4. **Compose UI tests:** Cover toggle, click, and state assertions with `createComposeRule`, `assertIsToggleable`, `assertIsOn`, and `performClick`.
5. **Reduced motion:** Set system animator duration scale to `0` (or animations disabled) and confirm state, labels, and final shapes still communicate clearly without relying on motion.

## References

- [Theme and Material You](references/theme-and-material-you.md) — `MaterialExpressiveTheme`, API 31+ dynamic color, seeded fallback schemes, contrast tiers, and surface container roles.
- [Motion and shapes](references/motion-and-shapes.md) — `MotionScheme`, spatial/effects spring specs, 10-step `Shapes`, `androidx.graphics.shapes`, morphing button shapes, and animator scale handling.
- [Expressive components in Compose](references/expressive-components-compose.md) — API mapping table, Kotlin snippets, opt-in guidance, and Jetpack Glance widget routing.
- [Adaptive layout and edge-to-edge](references/adaptive-and-edge-to-edge.md) — `currentWindowAdaptiveInfo()`, adaptive scaffolds, `enableEdgeToEdge()`, insets, 8dp spacing, foldable hinges, and predictive back.
- [Accessibility and testing](references/accessibility-and-testing.md) — 48dp targets, contrast, TalkBack semantics, Compose UI tests, and Material You verification protocol.

Official upstream references: [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3) · [Compose Material 3 release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3) · [Material 3 Adaptive](https://developer.android.com/develop/ui/compose/layouts/adaptive) · [Glance theming](https://developer.android.com/develop/ui/compose/glance/theme).
