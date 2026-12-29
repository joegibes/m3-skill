---
name: material-3-compose
description: Build, restyle, or upgrade native Android Jetpack Compose interfaces in Material 3 Expressive (M3E), using real androidx.compose.material3 1.5.0 components, MaterialExpressiveTheme, Material You dynamic color, MotionScheme spring physics, and shape morphing. Use whenever an Android Compose screen, app, dashboard, settings page, or list should look like Material Design, MD3, Material You, Android 16, or Pixel, or mentions Material color roles, dynamic color, MaterialShapes, or Compose Material 3, even if "Expressive" is never said. Not for Web, Flutter, Wear OS, Android Auto, or Android XR Display Glasses.
license: Apache-2.0
---

# Material 3 Expressive for Jetpack Compose

This skill bundles an offline Material Color Utilities (2025 spec) Kotlin theme generator, four starter screens, and a static Compose M3E linter. `<skill>` below is this file's directory.

The kit handles tokens, contrast pairs, and native Compose APIs; you decide what matters most on the screen, what it says, and where the emphasis goes.

## 1. Start

**Always inspect the existing project first** (or read `gradle/libs.versions.toml`, `build.gradle.kts`, `AndroidManifest.xml`, and any existing `*Theme.kt`):

```sh
node "<skill>/scripts/init-compose.mjs" --detect --project-dir .
```

**Generate a theme and optional starter screen** from the product's brand or subject seed color:

```sh
node "<skill>/scripts/init-compose.mjs" --seed "#3B5BA9" --scheme tonal-spot --package com.example.app --out-dir app/src/main/java/com/example/app --starter app
```

| Starter | Use it for |
| --- | --- |
| `app` | Multi-destination app or list-detail workspace with `NavigationSuiteScaffold` |
| `dashboard` | Live hero metric, preset choices, and rows opening an editor sheet |
| `settings` | Primary status area, grouped `SegmentedListItem` preferences, and undoable actions |
| `list` | Filterable collection with `HorizontalFloatingToolbar` (with built-in FAB), sorting, and undo |

Omit `--starter` to generate only the `ui/theme/` files (`Color.kt`, `Theme.kt`, `Shape.kt`, `Type.kt`).

**Reference baseline:** Compose BOM `2026.12.00` (`androidx.compose.material3:material3:1.5.0` stable). Almost all M3E APIs graduated to stable in `1.5.0`—only `LoadingIndicator` / `ContainedLoadingIndicator`, `MaterialShapes` / `toShape()`, two expressive `DropdownMenuItem` overloads, one `SliderDefaults.Thumb` overload, and `PullToRefreshDefaults.LoadingIndicator` still need `@OptIn(ExperimentalMaterial3ExpressiveApi::class)`. On `1.4.x`, apply `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` broadly.

## 2. Build

Reuse the host app's theme entrypoint when one exists; otherwise drop in the generated `AppTheme` wrapping `MaterialExpressiveTheme`.

Things that go wrong most often:

- **No raw colors in UI composables.** Never hardcode `Color(0x...)`, `Color.White`, or `Color.Black` in screens—read `MaterialTheme.colorScheme` in `X`/`onX` pairs and `MaterialTheme.extendedColors` for `success`/`warning`.
- **Guard Material You dynamic color.** Always gate `dynamicLightColorScheme` / `dynamicDarkColorScheme` behind `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` and provide paired seeded light, dark, and contrast fallbacks.
- **Never put `spatialSpec` on color or alpha.** Overshoot muddies colors—use `spatialSpec` for geometry/position and `effectsSpec` for color/alpha.
- **Handle insets once, at the leaf.** Never apply `safeDrawingPadding()` to `NavigationSuiteScaffold` itself. Pass `Scaffold`'s `innerPadding` to `LazyColumn(contentPadding = innerPadding)` (not `Modifier.padding(innerPadding)`), and never combine `contentWindowInsets = WindowInsets.safeDrawing` with `.imePadding()`.
- **Use 2026 M3E and adaptive APIs.** Use `ButtonGroup` for connected choices (not legacy `SingleChoiceSegmentedButtonRow`), `SegmentedListItem` for grouped settings/lists (not stacks of equal cards), and `windowSizeClass.isWidthAtLeastBreakpoint(...)` + `currentWindowAdaptiveInfoV2()` (not deprecated `WindowWidthSizeClass` or `currentWindowAdaptiveInfo()`).
- **Never clip touch targets or focus rings.** Apply `MaterialShapes` / `RoundedPolygon` clips to the inner media/box only, and keep every interactive target at least `48.dp`.

Expressive means emphasis, not decoration. Choose one or two hero moments on the screen for the biggest emphasized type, strongest color role, or most distinct shape, and leave everything else quiet. Skip filler: eyebrow labels, taglines, captions that restate the heading, and invented stats.

## 3. Read what the task needs

| When | Read |
| --- | --- |
| Choosing controls or writing flagship M3E composables | [components](references/components.md) |
| App bars, text fields, search, carousels, cards, sheets, dialogs, sliders, pickers, surface routing | [components-more](references/components-more.md) |
| `generate-compose-theme.mjs`, `MaterialExpressiveTheme`, Material You, 48 roles, contrast, status colors | [color](references/color.md) |
| Hero moments, emphasized type, variable fonts, 10-step shapes, 35 `MaterialShapes`, copy craft | [style](references/style.md) |
| `MotionScheme` springs, `SharedTransitionLayout`, `Morph` polygons, button shapes, scroll, reduced motion | [motion](references/motion.md) |
| `currentWindowAdaptiveInfoV2()`, breakpoints, `NavigationSuiteScaffold`, Nav 3 `SceneStrategy`, insets, foldables, back | [layout](references/layout.md) |
| UDF state, `rememberSaveable`, loading/empty/error/undo, timers, `TextFieldState` forms | [behavior](references/behavior.md) |
| 2026 `libs.versions.toml`, `1.4.x` vs `1.5.0` opt-in matrix, M2/XML migration, Compose Styles boundary | [setup-and-interop](references/setup-and-interop.md) |
| Accessibility, `DeviceConfigurationOverride`, `@PreviewTest` screenshots, `android` CLI, Material You checks | [verify-and-test](references/verify-and-test.md) |

**Surface routing:**
- **Home-screen widgets:** Jetpack Glance (`GlanceTheme`, `androidx.glance.appwidget`).
- **Wear OS:** `androidx.wear.compose.material3` (`jetpack-compose-m3` skill).
- **Android XR Display Glasses:** Jetpack Compose Glimmer (`androidx.xr.glimmer`, never `MaterialTheme`).
- **Android Auto:** Android for Cars App Library.
- **XML Views migration:** `migrate-xml-views-to-jetpack-compose` skill.
- **Web / Flutter:** Dedicated platform skills.

## 4. Check before you finish

```sh
node "<skill>/scripts/lint-compose-m3e.mjs" app/src/main
./gradlew assembleDebug testDebugUnitTest
```

Run your AGP screenshot test suite (`./gradlew testDebugScreenshotTestDefaultTestSuite`, or `./gradlew validateScreenshotTest` on pre-AGP-9.5 projects) when configured, or inspect `@Preview` bounds and semantics headlessly with `android preview render --component-tree --no-image`. On a device or emulator, capture live state with `android screen capture --output ...`, inspect semantics with `android layout --device <serial> --pretty --diff`, check `@PreviewTest` `FormFactorPreviews` (phone/foldable/tablet/desktop × light/dark × `fontScale = 1.5f`), swap system wallpaper palettes to confirm Material You updates, and verify with `adb shell settings put global animator_duration_scale 0`.

Look at the rendered screens and ask:

- Does the most important thing stand out first, in both light and dark themes?
- Is anything clipped, crowded, misaligned, or left with an empty hole at phone, foldable, or tablet width?
- Can you tell apart commands, selected items, and plain content?
- Is there any line you could delete without losing a fact?
