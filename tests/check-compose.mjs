#!/usr/bin/env node
// Sense check for skills/m3-compose: node tests/check-compose.mjs
// Verifies markdown links & anchors, generate-compose-theme.mjs across all schemes & formats,
// init-compose.mjs (--detect and starter scaffolding), and all 14 lint-compose-m3e.mjs rules.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const skill = fileURLToPath(new URL("../skills/m3-compose/", import.meta.url));
const scriptsDir = path.join(skill, "scripts");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "m3-compose-check-"));
const problems = [];

function runScript(script, args, cwd = temp) {
  return spawnSync(process.execPath, [path.join(scriptsDir, script), ...args], {
    encoding: "utf8",
    cwd,
    windowsHide: true,
  });
}

function expectOk(script, args, cwd = temp) {
  const res = runScript(script, args, cwd);
  if (res.status !== 0) {
    problems.push(`${script} ${args.join(" ")} (exit ${res.status})\n${res.stdout}${res.stderr}`);
  }
  return res;
}

function assert(cond, msg) {
  if (!cond) problems.push(msg);
}

// 1. Check all relative markdown links and #anchors in SKILL.md and references/*.md
const refDir = path.join(skill, "references");
const guides = [
  "SKILL.md",
  ...(fs.existsSync(refDir)
    ? fs
        .readdirSync(refDir)
        .filter((n) => n.endsWith(".md"))
        .map((name) => "references/" + name)
    : []),
];

for (const name of guides) {
  const text = fs.readFileSync(path.join(skill, name), "utf8");
  for (const [, target, anchor] of text.matchAll(/\]\((?!https?:|mailto:)([^)#\s]*)(?:#([^)]*))?\)/g)) {
    const file = target ? path.resolve(skill, path.dirname(name), target) : path.join(skill, name);
    if (!fs.existsSync(file)) {
      problems.push(`${name}: missing link target ${target}`);
      continue;
    }
    if (anchor) {
      const anchors = [...fs.readFileSync(file, "utf8").matchAll(/^#+\s+(.+)$/gm)].map((m) =>
        m[1]
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-")
      );
      if (!anchors.includes(anchor)) {
        problems.push(`${name}: no heading #${anchor} in ${target || name}`);
      }
    }
  }
}

// 2. Test generate-compose-theme.mjs across all 6 schemes, specs 2025/2021, kotlin & json, plus strict lint
const ALL_SCHEMES = ["tonal-spot", "vibrant", "fidelity", "expressive", "content", "neutral"];
const REQUIRED_VALS = [
  "LightColorScheme",
  "DarkColorScheme",
  "MediumContrastLightColorScheme",
  "MediumContrastDarkColorScheme",
  "HighContrastLightColorScheme",
  "HighContrastDarkColorScheme",
  "LightExtendedColors",
  "DarkExtendedColors",
  "MediumContrastLightExtendedColors",
  "MediumContrastDarkExtendedColors",
  "HighContrastLightExtendedColors",
  "HighContrastDarkExtendedColors",
  "LocalExtendedColors",
];

for (const scheme of ALL_SCHEMES) {
  const outKt = path.join(temp, "themes", scheme, "Color.kt");
  expectOk("generate-compose-theme.mjs", [
    "--seed",
    "#3B5BA9",
    "--scheme",
    scheme,
    "--package",
    "com.example.check.ui.theme",
    "--out",
    outKt,
  ]);
  if (fs.existsSync(outKt)) {
    const kt = fs.readFileSync(outKt, "utf8");
    assert(kt.includes("package com.example.check.ui.theme"), `${scheme}: missing package declaration`);
    assert(!/\bshadow\s*=/.test(kt), `${scheme}: emitted invalid ColorScheme param 'shadow'`);
    for (const sym of REQUIRED_VALS) {
      assert(kt.includes(`val ${sym}`), `${scheme}: missing val ${sym}`);
    }
    for (const fixedRole of [
      "primaryFixed =",
      "primaryFixedDim =",
      "onPrimaryFixed =",
      "onPrimaryFixedVariant =",
      "secondaryFixed =",
      "tertiaryFixed =",
      "surfaceContainerLowest =",
      "surfaceContainerHighest =",
      "surfaceTint =",
    ]) {
      assert(kt.includes(fixedRole), `${scheme}: missing role ${fixedRole}`);
    }
    expectOk("lint-compose-m3e.mjs", [outKt, "--strict"]);
  }
}

// Spec 2021 + JSON format check
const jsonRes = expectOk("generate-compose-theme.mjs", [
  "--seed",
  "#00736B",
  "--scheme",
  "vibrant",
  "--spec",
  "2021",
  "--format",
  "json",
]);
if (jsonRes.status === 0) {
  try {
    const parsed = JSON.parse(jsonRes.stdout);
    assert(parsed.meta?.spec === "2021", `Expected spec 2021, got ${parsed.meta?.spec}`);
    assert(Object.keys(parsed.schemes ?? {}).length === 6, "JSON must have 6 color schemes");
    assert(Object.keys(parsed.schemes?.light ?? {}).length === 48, "JSON light scheme must have 48 roles");
    assert(Object.keys(parsed.extendedColors ?? {}).length === 6, "JSON must have 6 extendedColors tiers");
    assert(Object.keys(parsed.extendedColors?.light ?? {}).length === 8, "JSON extendedColors must have 8 roles");
  } catch (e) {
    problems.push(`generate-compose-theme.mjs --format json produced invalid JSON: ${e.message}`);
  }
}

// 3. Test init-compose.mjs --detect on modern & legacy fixture Android projects
const modernProj = path.join(temp, "fixture-modern");
fs.mkdirSync(path.join(modernProj, "gradle"), { recursive: true });
fs.mkdirSync(path.join(modernProj, "app", "src", "main", "java", "com", "example", "demo", "ui", "theme"), {
  recursive: true,
});
fs.writeFileSync(
  path.join(modernProj, "gradle", "libs.versions.toml"),
  `[versions]
compose-bom = "2026.12.00"
material3 = "1.5.0"
adaptive = "1.3.0"
graphics-shapes = "1.1.0"
nav3 = "1.2.2"
agp = "9.2.0"

[libraries]
compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "compose-bom" }
material3 = { group = "androidx.compose.material3", name = "material3", version.ref = "material3" }
nav-suite = { module = "androidx.compose.material3:material3-adaptive-navigation-suite" }
adaptive = { group = "androidx.compose.material3.adaptive", name = "adaptive", version.ref = "adaptive" }
adaptive-nav3 = { group = "androidx.compose.material3.adaptive", name = "adaptive-navigation3", version.ref = "adaptive" }
shapes = { group = "androidx.graphics", name = "graphics-shapes", version.ref = "graphics-shapes" }
nav3-ui = { group = "androidx.navigation3", name = "navigation3-ui", version.ref = "nav3" }
unused = { module = "androidx.compose.material:material", version = "1.7.0" }
google-fonts = { group = "androidx.compose.ui", name = "ui-text-google-fonts" }

[plugins]
android-app = { id = "com.android.application", version.ref = "agp" }
screenshot = { id = "com.android.compose.screenshot", version = "0.0.1-alpha10" }
`
);
fs.writeFileSync(
  path.join(modernProj, "app", "build.gradle.kts"),
  `plugins {
    alias(libs.plugins.android.app)
    alias(libs.plugins.screenshot)
}
dependencies {
    implementation(platform(libs.compose.bom))
    implementation(libs.material3)
    implementation(libs.nav.suite)
    implementation(libs.adaptive)
    implementation(libs.adaptive.nav3)
    implementation(libs.shapes)
    implementation(libs.nav3.ui)
    implementation(libs.google.fonts)
    // implementation(libs.unused)
}
android {
    namespace = "com.example.demo"
    compileSdk { version = release(37) { minorApiLevel = 1 } }
    defaultConfig {
        applicationId = "com.example.demo"
        minSdk = 26
        targetSdk = 36
    }
}
`
);
fs.writeFileSync(
  path.join(modernProj, "app", "src", "main", "AndroidManifest.xml"),
  `<manifest><application><activity android:name=".MainActivity" android:windowSoftInputMode="adjustResize" /></application></manifest>\n`
);
fs.writeFileSync(
  path.join(modernProj, "app", "src", "main", "java", "com", "example", "demo", "MainActivity.kt"),
  `package com.example.demo
class MainActivity : ComponentActivity() {
    override fun onCreate(s: Bundle?) { enableEdgeToEdge(); setContent {} }
}
`
);
fs.writeFileSync(
  path.join(modernProj, "app", "src", "main", "java", "com", "example", "demo", "ui", "theme", "DemoTheme.kt"),
  `package com.example.demo.ui.theme\n`
);

const detectModern = expectOk("init-compose.mjs", ["--detect", "--project-dir", modernProj]);
if (detectModern.status === 0) {
  const info = JSON.parse(detectModern.stdout);
  assert(info.isAndroidProject === true, "detect(modern): isAndroidProject should be true");
  assert(info.packageName === "com.example.demo", `detect(modern): packageName=${info.packageName}`);
  assert(info.minSdk === 26 && info.targetSdk === 36 && info.compileSdk === 37 && info.compileSdkMinor === 1 && info.agpVersion === "9.2.0", "detect(modern): SDK versions mismatch");
  assert(info.composeBom === "2026.12.00", `detect(modern): composeBom=${info.composeBom}`);
  assert(info.material3Version === "1.5.0", `detect(modern): material3Version=${info.material3Version}`);
  assert(
    info.needsExpressiveOptIn === "selected-apis",
    `detect(modern): needsExpressiveOptIn=${info.needsExpressiveOptIn}`
  );
  for (const lib of [
    "material3",
    "material3-adaptive-navigation-suite",
    "adaptive",
    "adaptive-navigation3",
    "graphics-shapes",
    "navigation3",
    "ui-text-google-fonts",
    "compose-screenshot",
  ]) {
    assert(info.libraries.includes(lib), `detect(modern): missing library ${lib}`);
  }
  assert(info.hasEdgeToEdge === true, "detect(modern): hasEdgeToEdge should be true");
  assert(info.themeFiles.length === 1, "detect(modern): expected 1 themeFile");
  assert(!info.libraries.includes("material2") && info.catalogAliases.includes("unused"), "Unused alias counted as a dependency");
  assert(info.warnings.length === 0, `detect(modern): unexpected warnings: ${info.warnings.join("; ")}`);
}

// Follow the suggested existing-project workflow in a custom package.
const themeDir = path.dirname(path.join(modernProj, JSON.parse(detectModern.stdout).themeFiles[0]));
fs.writeFileSync(path.join(themeDir, "DemoTheme.kt"), "package com.demo.design\n");
const palette = path.join(themeDir, "Color.kt");
const original = "package com.demo.design\nval Brand = 42\n";
fs.writeFileSync(palette, original);
const detect = dir => JSON.parse(expectOk("init-compose.mjs", ["--detect", "--project-dir", dir]).stdout);
const existing = detect(modernProj);
assert(existing.themePackage === "com.demo.design" && !existing.next.includes("--out"), "Unsafe theme suggestion");
const suggestion = existing.next.match(/"[^"]+\/generate-compose-theme.mjs" --seed "(#[\da-f]+)" --package ([\w.]+)$/i);
assert(suggestion && suggestion[2] === existing.themePackage, "Incorrect theme package");
const args = ["--seed", suggestion[1], "--package", suggestion[2]];
const generated = expectOk("generate-compose-theme.mjs", args, themeDir).stdout;
assert(generated.includes("package com.demo.design"), "Generated palette package mismatch");
const outputArgs = [...args, "--out", palette];
assert(runScript("generate-compose-theme.mjs", outputArgs).status === 1, "Overwrote palette without --force");
assert(fs.readFileSync(palette, "utf8") === original, "Lost user changes");
expectOk("generate-compose-theme.mjs", [...outputArgs, "--force"]);
expectOk("generate-compose-theme.mjs", outputArgs);
assert(fs.readFileSync(palette, "utf8") === generated, "Forced replacement failed");
fs.writeFileSync(path.join(themeDir, "OtherTheme.kt"), "package com.demo.design");
assert(detect(modernProj).next === null, "Ambiguous theme recommendation");
assert(runScript("init-compose.mjs", ["--detect", "--project-dir", path.join(temp, "absent")]).status !== 0, "Missing directory accepted");
assert(!detect(temp).next, "Recommended scaffolding outside Android project");
for (const pkg of ["com.when.app", "app.class", "com.__.app"]) {
  assert(runScript("init-compose.mjs", ["--package", pkg, "--out-dir", path.join(temp, pkg)]).status !== 0, "Accepted " + pkg);
  assert(runScript("generate-compose-theme.mjs", ["--seed", "#abcdef", "--package", pkg]).status !== 0, "Generator accepted " + pkg);
}
const incompatible = path.join(temp, "sdk36");
fs.mkdirSync(incompatible);
fs.writeFileSync(path.join(incompatible, "build.gradle.kts"), `plugins { id("com.android.application") version "9.0.1" }
android { compileSdk = 36
 defaultConfig { minSdk = 23 } }
dependencies { implementation("androidx.compose.material3:material3:1.4.0") }`);
const old = detect(incompatible);
for (const key of ["AGP", "minSdk", "compileSdk", "material3"]) {
  assert(old.warnings.some(w => w.includes(key)), "Missing compatibility warning for " + key);
}

fs.writeFileSync(path.join(incompatible, "build.gradle.kts"), "android { compileSdk = 37 }");
assert(detect(incompatible).warnings.some(w => w.includes("37.1")), "Missed SDK minor version");

// Legacy fixture (Material 2, targetSdk 33, missing adjustResize, material3 1.4.0)
const legacyProj = path.join(temp, "fixture-legacy");
fs.mkdirSync(path.join(legacyProj, "app", "src", "main"), { recursive: true });
fs.writeFileSync(
  path.join(legacyProj, "app", "build.gradle"),
  `android {
    namespace 'com.example.legacy'
    compileSdk 34
    defaultConfig { minSdk 24; targetSdk 33 }
}
dependencies {
    implementation 'androidx.compose.material:material:1.7.0'
    implementation 'androidx.compose.material3:material3:1.4.0'
    implementation 'androidx.glance:glance-appwidget:1.2.0'
}
`
);
fs.writeFileSync(
  path.join(legacyProj, "app", "src", "main", "AndroidManifest.xml"),
  `<manifest><application><activity android:name=".MainActivity" /></application></manifest>\n`
);
const detectLegacy = expectOk("init-compose.mjs", ["--detect", "--project-dir", legacyProj]);
if (detectLegacy.status === 0) {
  const info = JSON.parse(detectLegacy.stdout);
  assert(info.needsExpressiveOptIn === null && !info.next, `detect(legacy): expected needsExpressiveOptIn=true, got ${info.needsExpressiveOptIn}`);
  assert(info.libraries.includes("material2"), "detect(legacy): expected material2 detected");
  assert(info.libraries.includes("glance"), "detect(legacy): expected glance detected");
  assert(info.warnings.length >= 3, `detect(legacy): expected >=3 warnings, got ${info.warnings.length}`);
}

// 4. Test init-compose.mjs scaffolding dynamically for all available starters
const startersDir = path.join(skill, "assets", "starters");
const themeAssetsDir = path.join(skill, "assets", "theme");
let testedStarters = 0;
if (fs.existsSync(themeAssetsDir) && fs.existsSync(startersDir)) {
  const starterFiles = fs.readdirSync(startersDir).filter((f) => f.endsWith("Starter.kt"));
  for (const file of starterFiles) {
    const name = file.replace(/Starter\.kt$/, "").toLowerCase();
    const outDir = path.join(temp, "scaffold", name);
    expectOk("init-compose.mjs", [
      "--seed",
      "#3B5BA9",
      "--scheme",
      "tonal-spot",
      "--package",
      `com.example.${name}`,
      "--starter",
      name,
      "--out-dir",
      outDir,
    ]);
    // Verify no leftover {{PACKAGE}} placeholders
    const expectedFiles = [
      path.join(outDir, "ui", "theme", "Color.kt"),
      path.join(outDir, "ui", "theme", "Type.kt"),
      path.join(outDir, "ui", "theme", "Shape.kt"),
      path.join(outDir, "ui", "theme", "Theme.kt"),
      path.join(outDir, "ui", "screens", `${file.replace(/Starter\.kt$/, "")}Screen.kt`),
    ];
    for (const f of expectedFiles) {
      assert(fs.existsSync(f), `init-compose (${name}): missing ${f}`);
      if (fs.existsSync(f)) {
        assert(!fs.readFileSync(f, "utf8").includes("{{PACKAGE}}"), `init-compose (${name}): unreplaced {{PACKAGE}} in ${f}`);
      }
    }
    expectOk("lint-compose-m3e.mjs", [outDir, "--strict"]);
    testedStarters += 1;
  }

  // Test idempotency + non-destructive refusal on first starter
  if (testedStarters > 0) {
    const first = fs
      .readdirSync(startersDir)
      .find((f) => f.endsWith("Starter.kt"))
      .replace(/Starter\.kt$/, "")
      .toLowerCase();
    const outDir = path.join(temp, "scaffold", first);
    expectOk("init-compose.mjs", [
      "--seed",
      "#3B5BA9",
      "--scheme",
      "tonal-spot",
      "--package",
      `com.example.${first}`,
      "--starter",
      first,
      "--out-dir",
      outDir,
    ]);
    const colorFile = path.join(outDir, "ui", "theme", "Color.kt");
    fs.appendFileSync(colorFile, "\n// local user edit\n");
    const conflict = runScript("init-compose.mjs", [
      "--seed",
      "#3B5BA9",
      "--package",
      `com.example.${first}`,
      "--starter",
      first,
      "--out-dir",
      outDir,
    ]);
    assert(conflict.status !== 0, "init-compose: should refuse to overwrite modified file");
  }
}

// 5. Negative tests for EVERY SINGLE ONE of the 14 lint-compose-m3e.mjs rules
const badDir = path.join(temp, "lint-negative");
fs.mkdirSync(badDir, { recursive: true });
fs.writeFileSync(
  path.join(badDir, "BadScreen.kt"),
  `package com.example.bad

import androidx.compose.material.Button
import androidx.compose.material.icons.Icons
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

class BadActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { BadScreen() }
    }
}

@Composable
fun BadTheme(context: Context) {
    val scheme = dynamicLightColorScheme(context)
    MaterialExpressiveTheme(colorScheme = scheme) {}
}

@Composable
fun BadScreen(windowSizeClass: WindowSizeClass) {
    val bg by animateColorAsState(
        targetValue = Color(0xFF123456),
        animationSpec = MaterialTheme.motionScheme.defaultSpatialSpec(),
    )
    val fg = Color.White
    val alpha by animateFloatAsState(1f, animationSpec = tween(300))
    val isWide = windowSizeClass.windowWidthSizeClass == WindowWidthSizeClass.Expanded

    SingleChoiceSegmentedButtonRow {}

    ButtonGroup(overflowIndicator = {}) {
        toggleableItem(checked = true, label = "One", onCheckedChange = { checked -> if (checked) {} })
    }

    ModalBottomSheet(onDismissRequest = {}) {
        OutlinedTextField(value = "", onValueChange = {})
    }

    Box(modifier = Modifier.size(30.dp).clip(MaterialShapes.Cookie6Sided.toShape()).clickable {}) {}

    NavigationSuiteScaffold(
        modifier = Modifier.safeDrawingPadding(),
        navigationItems = {},
    ) {
        Scaffold(contentWindowInsets = WindowInsets.safeDrawing) { padding ->
            Column(modifier = Modifier.padding(padding).imePadding()) {
                Text("Bad font", fontSize = 16.dp, lineHeight = 22.dp)
                IconButton(onClick = {}) {
                    Icon(Icons.Rounded.Add, contentDescription = null)
                }
                FloatingActionButton(onClick = {}) {
                    Icon(Icons.Rounded.Edit, null)
                }
                ToggleFloatingActionButton(checked = false, onCheckedChange = {}) {
                    Icon(Icons.Rounded.Add, contentDescription = null)
                }
            }
        }
    }
}

@Composable
fun NestedDoubleIme() {
    fun helper() {
        val x = 1
    }
    Scaffold(contentWindowInsets = WindowInsets.safeDrawing) { padding ->
        Column(modifier = Modifier.padding(padding).imePadding()) {
            helper()
        }
    }
}
`
);
fs.writeFileSync(
  path.join(badDir, "LegacyAppCompatActivity.kt"),
  `package com.example.bad
class LegacyAppCompatActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {}
    }
}
`
);
fs.writeFileSync(
  path.join(badDir, "AndroidManifest.xml"),
  `<manifest><application><activity android:name=".BadActivity" /></application></manifest>\n`
);
fs.writeFileSync(
  path.join(badDir, "Color.kt"),
  `package com.example.bad.ui.theme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.Color

val LightColorScheme = lightColorScheme(
    primary = Color(0xFF888888),
    onPrimary = Color(0xFF999999),
)
val HighContrastLightColorScheme = lightColorScheme(
    primary = Color(0xFF4D5E8B),
    onPrimary = Color(0xFFDDDDDD),
)
val LightExtendedColors = ExtendedColors(
    success = Color(0xFF88AA88),
    onSuccess = Color(0xFF99BB99),
    successContainer = Color(0xFFD8F5DD),
    onSuccessContainer = Color(0xFF0A3316),
    warning = Color(0xFF7A4E00),
    onWarning = Color(0xFFFFFFFF),
    warningContainer = Color(0xFFFFE0B2),
    onWarningContainer = Color(0xFF332000),
)
`
);

const negRun = runScript("lint-compose-m3e.mjs", [badDir, "--json"]);
assert(negRun.status === 1, `lint negative run expected exit 1, got ${negRun.status}`);
const negReport = JSON.parse(negRun.stdout);
const triggeredRules = new Map();
for (const f of negReport.findings) {
  triggeredRules.set(f.rule, f.severity);
}

const EXPECTED_RULES = [
  ["hardcoded-color", "error"],
  ["dynamic-color-unguarded", "error"],
  ["spatial-on-color", "error"],
  ["legacy-material2", "error"],
  ["deprecated-window-size-class", "warning"],
  ["legacy-segmented-button", "warning"],
  ["button-group-single-choice", "warning"],
  ["sheet-default-partial-state", "warning"],
  ["small-touch-target", "warning"],
  ["hardcoded-tween-motion", "warning"],
  ["hardcoded-font-dp", "error"],
  ["missing-icon-description", "warning"],
  ["double-ime-padding", "error"],
  ["navsuite-safe-padding", "error"],
  ["missing-edge-to-edge", "warning"],
  ["missing-adjust-resize", "warning"],
  ["theme-contrast", "error"],
];

for (const [rule, expectedSeverity] of EXPECTED_RULES) {
  assert(
    triggeredRules.get(rule) === expectedSeverity,
    `lint negative: expected rule '${rule}' (${expectedSeverity}), got ${triggeredRules.get(rule) ?? "NOT TRIGGERED"}`
  );
}

// Regression checks on negative findings:
// - ToggleFloatingActionButton counted in missing-icon-description (3 total: IconButton, FAB, ToggleFAB)
const iconDescFindings = negReport.findings.filter((f) => f.rule === "missing-icon-description");
assert(
  iconDescFindings.length === 3,
  `lint negative: expected 3 missing-icon-description findings (incl. ToggleFloatingActionButton), got ${iconDescFindings.length}`
);
// - AppCompatActivity also triggers missing-edge-to-edge (2 total: ComponentActivity + AppCompatActivity)
const e2eFindings = negReport.findings.filter((f) => f.rule === "missing-edge-to-edge");
assert(
  e2eFindings.length === 2,
  `lint negative: expected 2 missing-edge-to-edge findings (ComponentActivity + AppCompatActivity), got ${e2eFindings.length}`
);
// - Nested local fun must NOT duplicate double-ime-padding findings (2 total: 1 in BadScreen + 1 in NestedDoubleIme)
const imeFindings = negReport.findings.filter((f) => f.rule === "double-ime-padding");
assert(
  imeFindings.length === 2,
  `lint negative: expected 2 double-ime-padding findings without nested-scope duplicates, got ${imeFindings.length}`
);

// 6. Positive (clean) tests verifying ZERO false positives under --strict
const goodDir = path.join(temp, "lint-positive");
fs.mkdirSync(path.join(goodDir, "test"), { recursive: true });
fs.writeFileSync(
  path.join(goodDir, "GoodScreen.kt"),
  `package com.example.good

import androidx.compose.material.icons.Icons
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.sp

// Comment mentioning Color(0xFF123456), Color.White, tween(200), WindowWidthSizeClass
class GoodActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        setContent { GoodScreen() }
    }
}

@Composable
fun GoodTheme(context: Context, dynamicColor: Boolean = true) {
    val scheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> dynamicLightColorScheme(context)
        else -> LightColorScheme
    }
    MaterialExpressiveTheme(colorScheme = scheme) {}
}

@RequiresApi(Build.VERSION_CODES.TIRAMISU)
@Composable
fun TiramisuDynamicTheme(context: Context) {
    val scheme = dynamicDarkColorScheme(context)
    MaterialExpressiveTheme(colorScheme = scheme) {}
}

@RequiresApi(33)
@Composable
fun Api33DynamicTheme(context: Context) {
    val scheme = dynamicLightColorScheme(context)
    MaterialExpressiveTheme(colorScheme = scheme) {}
}

@Composable
fun GoodScreen(windowSizeClass: WindowSizeClass) {
    val note = "Color(0xFF123456) Color.Red tween(150)"
    val bg by animateColorAsState(
        targetValue = MaterialTheme.colorScheme.primaryContainer,
        animationSpec = MaterialTheme.motionScheme.defaultEffectsSpec(),
    )
    val transparent = Color.Transparent
    val unspecified = Color.Unspecified
    val isExpanded = windowSizeClass.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_EXPANDED_LOWER_BOUND)

    NavigationSuiteScaffold(
        navigationItems = {},
    ) {
        Scaffold(contentWindowInsets = WindowInsets.safeDrawing.exclude(WindowInsets.ime)) { padding ->
            Column(modifier = Modifier.consumeWindowInsets(padding).imePadding()) {
                Text(note, fontSize = 16.sp, lineHeight = 24.sp)
                IconButton(onClick = {}) {
                    Icon(Icons.Rounded.Add, contentDescription = "Add item")
                }
                FilledTonalIconButton(onClick = {}) {
                    Icon(Icons.Rounded.Check, contentDescription = null)
                    Text("Done")
                }
            }
        }
    }
}
`
);
fs.writeFileSync(
  path.join(goodDir, "test", "GoodScreenTest.kt"),
  `package com.example.good
fun testAnim() { val spec = tween<Float>(300) }
`
);
fs.writeFileSync(
  path.join(goodDir, "AppColors.kt"),
  `package com.example.good.ui.theme
import androidx.compose.ui.graphics.Color
val BrandSeed = Color(0xFF3B5BA9)
`
);
fs.writeFileSync(
  path.join(goodDir, "Colors.kt"),
  `package com.example.good.ui.theme
import androidx.compose.ui.graphics.Color
val AccentSeed = Color(0xFF00736B)
`
);
fs.writeFileSync(
  path.join(goodDir, "AndroidManifest.xml"),
  `<manifest><application><activity android:name=".GoodActivity" android:windowSoftInputMode="adjustResize" /></application></manifest>\n`
);

expectOk("lint-compose-m3e.mjs", [goodDir, "--strict"]);

const probe = path.join(temp, "Scopes.kt");
fs.writeFileSync(probe, `fun unsafe(c: Context) {
  if (Build.VERSION.SDK_INT >= 23) dynamicLightColorScheme(c)
  if (Build.VERSION.SDK_INT >= 31) { dynamicDarkColorScheme(c) }
  dynamicDarkColorScheme(c)
}
fun combined(c: Context, enabled: Boolean) {
  if (Build.VERSION.SDK_INT >= 31 && enabled) dynamicLightColorScheme(c)
  if (Build.VERSION.SDK_INT >= 31) fallback else dynamicDarkColorScheme(c)
}
fun independent() {
  Scaffold(contentWindowInsets = WindowInsets.safeDrawing) { p -> First(Modifier.padding(p)) }
  Scaffold { p -> Second(Modifier.padding(p).imePadding()) }
  Scaffold(contentWindowInsets = WindowInsets.safeDrawing) { p ->
    Third(Modifier.padding(p).consumeWindowInsets(p).imePadding())
  }
}`);
const findings = JSON.parse(runScript("lint-compose-m3e.mjs", [probe, "--json"]).stdout).findings;
assert(findings.length === 3 && findings.every(f => f.rule === "dynamic-color-unguarded") &&
  findings.map(f => f.line).join() === "2,4,8", "Incorrect scope handling: " + JSON.stringify(findings));
assert(testedStarters === 4, "Expected four starter templates");
fs.rmSync(temp, { recursive: true, force: true });
console.log(
  problems.length
    ? problems.join("\n\n")
    : `OK (compose): ${guides.length} guides, ${ALL_SCHEMES.length} schemes, ${testedStarters} starters, ${EXPECTED_RULES.length} lint rules verified`
);
process.exitCode = problems.length ? 1 : 0;
