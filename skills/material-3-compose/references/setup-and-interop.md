# Setup, Dependencies, Opt-Ins, and Interop

Exact verified late-2026 Maven coordinates, `material3:1.5.0` opt-in boundaries, adopting Material 3 Expressive in existing projects, icons strategy, and Compose Styles API scope.

- [Verified Maven versions (`libs.versions.toml` + `build.gradle.kts`)](#verified-maven-versions)
- [Version and opt-in matrix](#version-and-opt-in-matrix)
- [Adopting M3E in existing Compose or View apps](#adopting-m3e-in-existing-compose-or-view-apps)
- [Icons strategy: vector drawables vs `material-icons-extended`](#icons-strategy)
- [Compose Styles API boundary](#compose-styles-api-boundary)

## Verified Maven versions

The templates require **Material 3 1.5.0 or newer**. BOM `2026.12.00` selects `material3:1.5.0` and Compose UI, Foundation and Animation `1.13.1`. Check the owning module before adding anything. Detection reports referenced aliases and direct coordinates separately from the catalog inventory. Confirm resolution with `./gradlew :app:dependencyInsight --configuration debugCompileClasspath --dependency material3-android`.

Material 3 alone requires minSdk 24, compileSdk 37 and AGP 9.1.0. **The complete BOM example requires SDK Platform 37.1** because several Compose 1.13.1 artifacts require minor API level 1. An integer `compileSdk = 37` selects 37.0. Keep targetSdk a separate decision. All four starters compile with AGP 9.5.3, Gradle 9.6.0 and the Compose compiler plugin 2.3.20. Check the resolved graph with `./gradlew :app:checkDebugAarMetadata`.

```kotlin
android {
    compileSdk { version = release(37) { minorApiLevel = 1 } }
    defaultConfig { minSdk = 24 }
    buildFeatures { compose = true }
}
```

For a new module, enable the Kotlin Compose compiler plugin matching the project's Kotlin version. For [Navigation 3](layout.md#multi-pane-canonical-layouts) also apply the Kotlin serialization compiler plugin in the module defining the `@Serializable` keys. Use the same Kotlin version as Compose. For example, if versions are managed at the root:

```kotlin
plugins {
    id("org.jetbrains.kotlin.plugin.compose") version "2.3.20" apply false
    id("org.jetbrains.kotlin.plugin.serialization") version "2.3.20" apply false
}
```

Then add `id("org.jetbrains.kotlin.plugin.compose")` and, for Nav 3, `id("org.jetbrains.kotlin.plugin.serialization")` to the module's plugins block without repeating the versions. Exercise save/restore with a detail key on the back stack. The annotation alone does not generate the serializer.

### `gradle/libs.versions.toml`

```toml
[versions]
compose-bom = "2026.12.00"
activity-compose = "1.13.1"
compose-adaptive = "1.3.0"
navigation3 = "1.2.2"
graphics-shapes = "1.1.0"
window-core = "1.5.1"
glance = "1.2.0"

[libraries]
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "compose-bom" }
androidx-compose-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-compose-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-compose-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-compose-ui-text-google-fonts = { group = "androidx.compose.ui", name = "ui-text-google-fonts" }
androidx-compose-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-compose-material3-adaptive-navigation-suite = { group = "androidx.compose.material3", name = "material3-adaptive-navigation-suite" }

# Prototypes & starter templates only — replace with Material Symbols vector drawables in production
androidx-compose-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }

androidx-compose-material3-adaptive = { group = "androidx.compose.material3.adaptive", name = "adaptive", version.ref = "compose-adaptive" }
androidx-compose-material3-adaptive-layout = { group = "androidx.compose.material3.adaptive", name = "adaptive-layout", version.ref = "compose-adaptive" }
androidx-compose-material3-adaptive-navigation = { group = "androidx.compose.material3.adaptive", name = "adaptive-navigation", version.ref = "compose-adaptive" }
androidx-compose-material3-adaptive-navigation3 = { group = "androidx.compose.material3.adaptive", name = "adaptive-navigation3", version.ref = "compose-adaptive" }

androidx-navigation3-runtime = { group = "androidx.navigation3", name = "navigation3-runtime", version.ref = "navigation3" }
androidx-navigation3-ui = { group = "androidx.navigation3", name = "navigation3-ui", version.ref = "navigation3" }

androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activity-compose" }
androidx-graphics-shapes = { group = "androidx.graphics", name = "graphics-shapes", version.ref = "graphics-shapes" }
androidx-window-core = { group = "androidx.window", name = "window-core", version.ref = "window-core" }

# Optional: Home-screen App Widgets
androidx-glance-appwidget = { group = "androidx.glance", name = "glance-appwidget", version.ref = "glance" }
androidx-glance-material3 = { group = "androidx.glance", name = "glance-material3", version.ref = "glance" }
```

### `app/build.gradle.kts`

```kotlin
dependencies {
    val composeBom = platform(libs.androidx.compose.bom)
    implementation(composeBom)
    androidTestImplementation(composeBom)

    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material3.adaptive.navigation.suite)

    // Prototypes & starter templates only.
    // Prefer exported Material Symbols Rounded vector drawables in production releases.
    implementation(libs.androidx.compose.material.icons.extended)

    // Adaptive breakpoints + multi-pane layouts
    implementation(libs.androidx.compose.material3.adaptive)
    implementation(libs.androidx.compose.material3.adaptive.layout)
    implementation(libs.androidx.window.core)

    // Navigation 3 + adaptive scene strategies (preferred for new multi-pane apps)
    implementation(libs.androidx.navigation3.runtime)
    implementation(libs.androidx.navigation3.ui)
    implementation(libs.androidx.compose.material3.adaptive.navigation3)

    // Optional: non-Nav3 multi-pane scaffolds
    // implementation(libs.androidx.compose.material3.adaptive.navigation)

    // Optional: polygon morphing & downloadable static Google Fonts
    implementation(libs.androidx.graphics.shapes)
    implementation(libs.androidx.compose.ui.text.google.fonts)

    debugImplementation(libs.androidx.compose.ui.tooling)
}
```

## Version and opt-in matrix

Use the resolved version. A BOM declaration alone cannot account for explicit overrides.

| Version | Action |
| --- | --- |
| 1.5.0 | The generated theme, expressive typography and shape scale, button groups, segmented rows, adaptive navigation suite and wavy indicators are public. See the remaining opt-ins below. |
| Earlier stable releases, including 1.4.x | Keep existing controls and adapt the hierarchy, spacing, colors and interaction design unless an upgrade is in scope. On 1.4.0 some expressive APIs are internal and others are absent. An annotation cannot enable the templates. |
| Other releases | Verify the signatures and annotations of the installed artifacts. |

### Exact remaining `@OptIn` declarations in `1.5.0`

**1. Still `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` (ONLY these 5 areas in `1.5.0`):**
- `LoadingIndicator`, `ContainedLoadingIndicator`, `LoadingIndicatorDefaults`
- `MaterialShapes`, `RoundedPolygon.toShape`, `RoundedPolygon.toPath`, `Morph.toPath`
- Expressive `DropdownMenuItem` overloads (2 overloads)
- `SliderDefaults.Thumb` (1 expressive overload)
- `PullToRefreshDefaults.LoadingIndicator`, `loadingIndicatorContainerColor`, `loadingIndicatorColor`

**2. Still `@OptIn(ExperimentalMaterial3Api::class)` in `1.5.0`:**
- `ModalBottomSheet`, `BottomSheetScaffold`, `rememberBottomSheetState`, `rememberBottomSheetScaffoldState`, `SheetState`, `BottomSheetDefaults`
- `AppBarWithSearch`, `TopSearchBar`, `SearchBarDefaults.appBarWithSearchColors` (and deprecated `query`/`expanded` `SearchBar` overloads; `SearchBarState`-based `SearchBar` and `SearchBarDefaults.InputField` are stable)
- `TooltipBox` and `TooltipScope.RichTooltip`

**3. Still `@OptIn(ExperimentalMaterial3AdaptiveApi::class)` (`adaptive-navigation3:1.3.0` / `adaptive:1.3.0`):**
- `rememberListDetailSceneStrategy`, `ListDetailSceneStrategy`, `rememberSupportingPaneSceneStrategy`, `SupportingPaneSceneStrategy`
- `NavigableListDetailPaneScaffold`, `NavigableSupportingPaneScaffold`

## Adopting M3E in existing Compose or View apps

1. **Detect first:** Run `node "<skill>/scripts/init-compose.mjs" --detect` (or inspect `gradle/libs.versions.toml` and existing `*Theme.kt`) before adding dependencies or generating files.
2. **Reuse the existing theme entrypoint:** Upgrade the project's existing `AppTheme` (switching `MaterialTheme` -> `MaterialExpressiveTheme` and adding `motionScheme`, 10-step `ExpressiveShapes`, `*Emphasized` typography, and `LocalExtendedColors`) rather than creating a second competing theme file.
3. **Scope theme changes deliberately.** A nested `MaterialTheme` inherits the current motion scheme and other omitted values. Override only the intended roles for a subtree, such as album artwork.
4. **Material 2 coexistence (`androidx.compose.material.*`):** Never import M2 components (`androidx.compose.material.Button`, `Text`, `Surface`, `Scaffold`) into M3E screens—their `LocalContentColor` and theme locals do not bridge. Migrate screen-by-screen, keeping M2 only on untouched legacy screens until removed. (Note: `androidx.compose.material.icons.*` is separate from M2 UI components, though custom vector drawables are preferred—see below.)
5. **XML Views & Fragments:** If the app still uses XML Views or Fragments, migrate incrementally via `ComposeView` / `AndroidView` and follow the dedicated `migrate-xml-views-to-jetpack-compose` workflow rather than rewriting XML themes blindly. Keep XML themes intact for unmigrated Activities until the migration finishes.

## Icons strategy

- **Recommended for production apps:** Export only the **Material Symbols Rounded** vector drawables (`.xml`) you actually use into `res/drawable/` and render them with `painterResource(R.drawable.ic_...)`. This keeps APK/AAB size tiny, avoids long R8 shrink times, and lets you match Material 3 Expressive's rounded icon geometry and filled/unfilled states cleanly.
- **When `material-icons-extended` is used (prototypes / starter templates):** `androidx.compose.material:material-icons-extended` bundles thousands of vector classes and noticeably slows debug builds and increases APK size unless R8 (`isMinifyEnabled = true`) strips unused icons. It is convenient for rapid prototyping (`Icons.Rounded.*`), but replace it with exported vector drawables before shipping a size-sensitive release.

## Compose Styles API boundary

Android's experimental **Compose Styles API** (`androidx.compose.foundation.style.Style`, `Modifier.styleable`) is an alpha API requiring `compileSdk >= 37` and is designed for **custom non-Material design systems** or custom foundational primitives.

- Do **not** wrap or restyle Material 3 Expressive components (`Button`, `Card`, `SegmentedListItem`, `NavigationSuiteScaffold`) with `androidx.compose.foundation.style.Style`—they already read `MaterialTheme.colorScheme`, `typography`, `shapes`, and `motionScheme`.
- Only reach for the Styles API when building bespoke non-M3 components in a project that explicitly opts into experimental Compose alpha builds.

- **Inset focus rings (`1.5.0` stable):** Provide `LocalRippleThemeConfiguration` (`RippleThemeConfiguration`) when targeting keyboard, D-pad, desktop, or TV accessibility so focused controls render crisp inset focus rings instead of opacity overlays alone.
- **Adaptive `1.3.0` highlights:** `ListDetailPaneScaffold` and `SupportingPaneScaffold` support margins, edge-to-edge, and RTL pane expansion anchors alongside `adaptive-navigation3` scene strategies.

Sources: [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3) · [Compose Material 3 release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3) · [Material 3 Adaptive release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive) · [Compose BOM mapping](https://developer.android.com/develop/ui/compose/bom/bom-mapping).
