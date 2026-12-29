---
name: m3-compose
description: Build, restyle or fix native Android Jetpack Compose screens and apps using Material 3 Expressive. Use for Compose UI requests involving Material Design, MD3, Material You, Pixel styling, dynamic color, motion or expressive controls, even without the word Expressive. Excludes web, Flutter, Glance widgets, Wear OS, Android Auto and XR display glasses.
license: Apache-2.0
---

# Material 3 Expressive for Jetpack Compose

This skill bundles an offline Material Color Utilities (2025 spec) Kotlin theme generator, four starter screens, and a static Compose M3E linter. `<skill>` below is this file's directory.

The kit handles tokens, contrast pairs, and native Compose APIs; you decide what matters most on the screen, what it says, and where the emphasis goes.

## 1. Choose the scope

**Focused UI change.** Inspect the screen and its state owner. Open only the relevant guide below. Preserve unrelated screens, theme and dependencies. Test the changed interaction.

**Existing project.** Find the owning module, theme and resolved dependencies. With Node 20+ you can start with:

```sh
node "<skill>/scripts/init-compose.mjs" --detect --project-dir .
```

Detection is a static hint. Check the module's Gradle files and actual theme package before applying suggestions. For an existing theme, generate colors to stdout and merge only the needed roles. Never replace a hand-written palette or add a competing theme.

**New project.** Start from an Android Compose application module. Check [setup](references/setup-and-interop.md) before generating. Templates require Material 3 **1.5.0+** (BOM `2026.12.00`), minSdk 24+, and a compatible toolchain. Material 3 requires compileSdk 37 and AGP 9.1.0 at minimum. The **full BOM example requires compileSdk 37.1**. If an older app must keep its dependencies, adapt the design to its available controls. Opt-ins cannot expose missing or internal APIs.

Use the app's package, source directory and a seed from its brand, content or subject:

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

Call the generated screen inside `AppTheme` in `setContent`. For Settings, `SettingsApp()` owns both the theme and the dynamic color choice. In an existing app pass that choice and its change handler to `SettingsScreen` instead.

## 2. Build

Replace example data and actions with real ones. **Every visible control works and does what its label says.** Omit controls you cannot make functional. Derive summaries and selected presets from current state.

Things that go wrong most often:

- **No raw colors in UI composables.** Never hardcode `Color(0x...)`, `Color.White`, or `Color.Black` in screens—read `MaterialTheme.colorScheme` in `X`/`onX` pairs and `MaterialTheme.extendedColors` for `success`/`warning`.
- **Guard Material You dynamic color.** Always gate `dynamicLightColorScheme` / `dynamicDarkColorScheme` behind `Build.VERSION.SDK_INT >= Build.VERSION_CODES.S` and provide paired seeded light, dark, and contrast fallbacks.
- **Never put `spatialSpec` on color or alpha.** Overshoot muddies colors—use `spatialSpec` for geometry/position and `effectsSpec` for color/alpha.
- **Handle insets once, at the leaf.** Never apply `safeDrawingPadding()` to `NavigationSuiteScaffold` itself. Pass `Scaffold`'s `innerPadding` to `LazyColumn(contentPadding = innerPadding)` (not `Modifier.padding(innerPadding)`), and consume padding before descendants handle IME insets.
- **Use 2026 M3E and adaptive APIs.** Use a **connected button group** (`Row` with `ButtonGroupDefaults.ConnectedSpaceBetween` + `ToggleButton`/`FilledTonalToggleButton` + `ButtonGroupDefaults.connectedLeading/Middle/TrailingButtonShapes()` + `Role.RadioButton`) for single-choice controls replacing legacy `SingleChoiceSegmentedButtonRow` (reserve standard `ButtonGroup` for related actions, multi-select, or overflow-aware command bars). Use `SegmentedListItem` for grouped settings/lists (not stacks of equal cards), and `windowSizeClass.isWidthAtLeastBreakpoint(...)` + `currentWindowAdaptiveInfoV2()` (not deprecated `WindowWidthSizeClass` or `currentWindowAdaptiveInfo()`).
- **Check grouped surfaces.** Default segmented rows use `surface`. On a matching canvas, choose `ListItemDefaults.segmentedColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)` so gaps and corners remain visible.
- **Never clip touch targets or focus rings.** Apply `MaterialShapes` / `RoundedPolygon` clips to the inner media/box only, and keep every interactive target at least `48.dp`.

Expressive means emphasis, not decoration. Choose one or two hero moments on the screen for the biggest emphasized type, strongest color role, or most distinct shape, and leave everything else quiet—default to `standardFloatingToolbarColors()` when a hero card is already on screen, reserve `error`/`errorContainer` strictly for errors and destructive actions (never priority tags), and state each metric once. Skip filler: eyebrow labels, taglines, captions that restate the heading, and invented stats.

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
| 2026 `libs.versions.toml`, version requirements and opt-ins, M2/XML migration, Compose Styles boundary | [setup-and-interop](references/setup-and-interop.md) |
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

Render actual images at the intended widths in light and dark. Include a narrow phone with large text for responsive changes. Follow [verification](references/verify-and-test.md) for Android CLI previews, screenshot tests and device checks. A component tree complements the images. Report any checks you could not run.

Look at the rendered screens and ask:

- Does the most important thing stand out first, in both light and dark themes?
- Is anything clipped, crowded, misaligned, or left with an empty hole at phone, foldable, or tablet width?
- Can you tell apart commands, selected items, and plain content?
- Is there any line you could delete without losing a fact?

Try the main action, inspect its resulting state, reopen the editor or detail, and check Back and Undo where relevant. Fix defects, re-render the affected sizes and themes, and repeat the interaction before finishing.
