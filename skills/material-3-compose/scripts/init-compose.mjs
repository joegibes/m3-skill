#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const STARTERS = {
  app: {
    asset: "starters/AppStarter.kt",
    dest: "ui/screens/AppScreen.kt",
    description: "adaptive navigation suite and responsive list-detail flow",
  },
  dashboard: {
    asset: "starters/DashboardStarter.kt",
    dest: "ui/screens/DashboardScreen.kt",
    description: "hero metric card, preset button group, segmented rows, and editor sheet",
  },
  settings: {
    asset: "starters/SettingsStarter.kt",
    dest: "ui/screens/SettingsScreen.kt",
    description: "status card, preset choices, toggleable segmented rows, sheet, and undo",
  },
  list: {
    asset: "starters/ListStarter.kt",
    dest: "ui/screens/ListScreen.kt",
    description: "flexible top app bar, filter button group, floating toolbar with FAB, and undo",
  },
};

const THEME_TEMPLATES = [
  ["theme/Type.kt", "ui/theme/Type.kt"],
  ["theme/Shape.kt", "ui/theme/Shape.kt"],
  ["theme/Theme.kt", "ui/theme/Theme.kt"],
];

const SKIP_DIRS = new Set([
  ".git",
  ".gradle",
  ".idea",
  "build",
  "node_modules",
  "captures",
  "review",
]);

const HELP = `Usage: node init-compose.mjs --out-dir <directory> [options]
       node init-compose.mjs --detect [--project-dir <directory>]

Scaffolds a Jetpack Compose Material 3 Expressive theme (Color.kt, Type.kt, Shape.kt, Theme.kt)
and optional starter screen using verified material3:1.5.0 APIs. Existing files that differ are
never overwritten. Node 20+.

Options:
  --detect               Inspect an Android/Gradle project and print capabilities as JSON
  --project-dir <dir>    Target project directory for --detect (default: current directory)
  --out-dir <dir>        Target Kotlin source root (e.g. app/src/main/java/com/example/app)
  --package <pkg>        Base Kotlin package name (default: com.example.app)
  --seed <hex>           Theme seed color (default: #3B5BA9)
  --scheme <name>        tonal-spot (default), vibrant, expressive, fidelity, content, neutral
  --spec <year>          Color algorithm spec: 2025 (default) or 2021
  --starter <name>       Also write a starter screen under ui/screens/<Name>Screen.kt:
${Object.entries(STARTERS)
  .map(([name, info]) => `                           ${name.padEnd(10)} ${info.description}`)
  .join("\n")}
  -h, --help             Show this help message`;

function readAsset(relPath) {
  const url = new URL("../assets/" + relPath, import.meta.url);
  const filePath = fileURLToPath(url);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing bundled template asset: ${relPath} (${filePath})`);
  }
  return fs.readFileSync(filePath, "utf8").replaceAll("\r\n", "\n");
}

function readIfExists(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return null;
  }
}

function walkFiles(rootDir, predicate, maxDepth = 16) {
  const found = [];
  function visit(dir, depth) {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        visit(path.join(dir, entry.name), depth + 1);
      } else if (entry.isFile()) {
        const full = path.join(dir, entry.name);
        if (predicate(entry.name, full)) found.push(full);
      }
    }
  }
  if (fs.existsSync(rootDir)) visit(rootDir, 0);
  return found;
}

function parseVersionsToml(content) {
  const versions = new Map();
  const libraries = [];
  const plugins = [];
  if (!content) return { versions, libraries, plugins };

  let section = "";
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const secMatch = line.match(/^\[([a-zA-Z0-9_.-]+)\]$/);
    if (secMatch) {
      section = secMatch[1];
      continue;
    }
    if (section === "versions") {
      const m = line.match(/^([a-zA-Z0-9_.-]+)\s*=\s*["']([^"']+)["']/);
      if (m) versions.set(m[1], m[2]);
    } else if (section === "libraries") {
      const m = line.match(/^([a-zA-Z0-9_.-]+)\s*=\s*(.+)$/);
      if (!m) continue;
      const rhs = m[2].trim();
      let coord = null;
      let version = null;
      const strMatch = rhs.match(/^["']([^"']+)["']$/);
      if (strMatch) {
        const parts = strMatch[1].split(":");
        if (parts.length >= 2) coord = `${parts[0]}:${parts[1]}`;
        if (parts.length >= 3) version = parts[2];
      } else if (rhs.startsWith("{")) {
        const modMatch = rhs.match(/\bmodule\s*=\s*["']([^"']+)["']/);
        const grpMatch = rhs.match(/\bgroup\s*=\s*["']([^"']+)["']/);
        const nameMatch = rhs.match(/\bname\s*=\s*["']([^"']+)["']/);
        if (modMatch) coord = modMatch[1];
        else if (grpMatch && nameMatch) coord = `${grpMatch[1]}:${nameMatch[1]}`;

        const verRefMatch = rhs.match(/\bversion\.ref\s*=\s*["']([^"']+)["']/);
        const verMatch = rhs.match(/\bversion\s*=\s*["']([^"']+)["']/);
        if (verRefMatch) version = versions.get(verRefMatch[1]) ?? null;
        else if (verMatch) version = verMatch[1];
      }
      if (coord) libraries.push({ alias: m[1], coord, version });
    } else if (section === "plugins") {
      const m = line.match(/^([a-zA-Z0-9_.-]+)\s*=\s*(.+)$/);
      if (!m) continue;
      const rhs = m[2].trim();
      const idMatch = rhs.match(/\bid\s*=\s*["']([^"']+)["']/);
      const strMatch = rhs.match(/^["']([^:"']+)/);
      const id = idMatch ? idMatch[1] : strMatch ? strMatch[1] : null;
      if (id) plugins.push(id);
    }
  }
  return { versions, libraries, plugins };
}

function parseIntSdk(gradleTexts, tomlVersions, propNames) {
  for (const text of gradleTexts) {
    for (const prop of propNames) {
      // Direct numeric: minSdk = 26, minSdk 26, minSdkVersion(26), minSdkVersion = 26
      const directRe = new RegExp(`\\b${prop}\\s*(?:=|\\()?\\s*(\\d{2})\\b`);
      const dm = text.match(directRe);
      if (dm) return Number.parseInt(dm[1], 10);

      // TOML version ref: minSdk = libs.versions.minSdk.get().toInt()
      const refRe = new RegExp(`\\b${prop}\\s*=\\s*libs\\.versions\\.([a-zA-Z0-9_.]+)\\.get\\(\\)`);
      const rm = text.match(refRe);
      if (rm) {
        const key = rm[1].replaceAll(".", "-");
        const val = tomlVersions.get(rm[1]) ?? tomlVersions.get(key);
        if (val && /^\d+$/.test(val)) return Number.parseInt(val, 10);
      }
    }
  }
  // Fallback: check common version keys in libs.versions.toml
  for (const prop of propNames) {
    const kebab = prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
    const val = tomlVersions.get(prop) ?? tomlVersions.get(kebab);
    if (val && /^\d{2}$/.test(val)) return Number.parseInt(val, 10);
  }
  return null;
}

function compareSemverMajorMinor(verStr, targetMajor, targetMinor) {
  const m = String(verStr ?? "").match(/^(\d+)\.(\d+)/);
  if (!m) return null;
  const maj = Number.parseInt(m[1], 10);
  const min = Number.parseInt(m[2], 10);
  if (maj !== targetMajor) return maj > targetMajor ? 1 : -1;
  if (min !== targetMinor) return min > targetMinor ? 1 : -1;
  return 0;
}

function inferMaterial3FromBom(bomVersion) {
  // Compose BOM 2026.12.00+ maps material3 to 1.5.0+.
  const m = String(bomVersion ?? "").match(/^(\d{4})\.(\d{2})/);
  if (!m) return null;
  const year = Number.parseInt(m[1], 10);
  const month = Number.parseInt(m[2], 10);
  if (year > 2026 || (year === 2026 && month >= 12)) return "1.5.0+";
  return "<1.5.0";
}

function detectProject(target) {
  const dir = path.resolve(target);
  const tomlPath =
    [path.join(dir, "gradle", "libs.versions.toml"), path.join(dir, "libs.versions.toml")].find(
      (p) => fs.existsSync(p)
    ) ?? null;
  const tomlText = tomlPath ? readIfExists(tomlPath) : null;
  const toml = parseVersionsToml(tomlText);

  const gradlePaths = [
    path.join(dir, "app", "build.gradle.kts"),
    path.join(dir, "app", "build.gradle"),
    path.join(dir, "build.gradle.kts"),
    path.join(dir, "build.gradle"),
  ].filter((p) => fs.existsSync(p));
  const gradleTexts = gradlePaths.map((p) => readIfExists(p) ?? "");

  const manifestPaths = [
    path.join(dir, "app", "src", "main", "AndroidManifest.xml"),
    path.join(dir, "src", "main", "AndroidManifest.xml"),
  ].filter((p) => fs.existsSync(p));
  const manifestTexts = manifestPaths.map((p) => readIfExists(p) ?? "");

  const hasSettingsGradle =
    fs.existsSync(path.join(dir, "settings.gradle.kts")) ||
    fs.existsSync(path.join(dir, "settings.gradle"));

  const combinedBuildText = [tomlText ?? "", ...gradleTexts].join("\n");
  const isAndroidProject =
    manifestPaths.length > 0 ||
    /\bcom\.android\.(?:application|library)\b|\bandroid\s*\{|\bcompileSdk\b|\bandroidx\.compose\b/.test(
      combinedBuildText
    ) ||
    (hasSettingsGradle && gradlePaths.length > 0);

  // Extract packageName
  let packageName = null;
  for (const text of gradleTexts) {
    const ns = text.match(/\bnamespace\s*(?:=|\s)\s*["']([a-zA-Z0-9_.]+)["']/);
    if (ns) {
      packageName = ns[1];
      break;
    }
    const appId = text.match(/\bapplicationId\s*(?:=|\s)\s*["']([a-zA-Z0-9_.]+)["']/);
    if (appId) {
      packageName = appId[1];
      break;
    }
  }
  if (!packageName) {
    for (const mText of manifestTexts) {
      const pm = mText.match(/\bpackage\s*=\s*["']([a-zA-Z0-9_.]+)["']/);
      if (pm) {
        packageName = pm[1];
        break;
      }
    }
  }

  const minSdk = parseIntSdk(gradleTexts, toml.versions, ["minSdk", "minSdkVersion"]);
  const targetSdk = parseIntSdk(gradleTexts, toml.versions, ["targetSdk", "targetSdkVersion"]);
  const compileSdk = parseIntSdk(gradleTexts, toml.versions, ["compileSdk", "compileSdkVersion"]);

  // Detect Compose BOM & Material3 version
  let composeBom = null;
  let material3Version = null;
  const detectedLibs = new Set();

  const recordCoord = (coord, ver) => {
    if (!coord) return;
    if (/^androidx\.compose:compose-bom(?:-(?:alpha|beta))?$/.test(coord)) {
      if (ver && !composeBom) composeBom = ver;
    } else if (/^androidx\.compose\.material3:material3(?:-android)?$/.test(coord)) {
      detectedLibs.add("material3");
      if (ver && !material3Version) material3Version = ver;
    } else if (coord === "androidx.compose.material3:material3-adaptive-navigation-suite") {
      detectedLibs.add("material3-adaptive-navigation-suite");
    } else if (/^androidx\.compose\.material3\.adaptive:adaptive-navigation3/.test(coord)) {
      detectedLibs.add("adaptive-navigation3");
    } else if (/^androidx\.compose\.material3\.adaptive:adaptive(?:-layout|-navigation)?$/.test(coord)) {
      detectedLibs.add("adaptive");
    } else if (coord === "androidx.graphics:graphics-shapes") {
      detectedLibs.add("graphics-shapes");
    } else if (/^androidx\.navigation3:navigation3-/.test(coord)) {
      detectedLibs.add("navigation3");
    } else if (/^androidx\.glance:glance-/.test(coord)) {
      detectedLibs.add("glance");
    } else if (/^androidx\.compose\.material:material(?:-android)?$/.test(coord)) {
      detectedLibs.add("material2");
    } else if (coord === "androidx.compose.ui:ui-text-google-fonts") {
      detectedLibs.add("ui-text-google-fonts");
    }
  };

  for (const lib of toml.libraries) {
    recordCoord(lib.coord, lib.version);
  }
  for (const pluginId of toml.plugins) {
    if (pluginId === "com.android.compose.screenshot") detectedLibs.add("compose-screenshot");
  }

  // Scan gradle build files for direct string coordinates & screenshot plugin
  for (const text of gradleTexts) {
    for (const m of text.matchAll(/["']([a-zA-Z0-9_.-]+:[a-zA-Z0-9_.-]+)(?::([^"']+))?["']/g)) {
      recordCoord(m[1], m[2] ?? null);
    }
    if (/\bcom\.android\.compose\.screenshot\b/.test(text)) {
      detectedLibs.add("compose-screenshot");
    }
  }

  // Determine needsExpressiveOptIn
  let needsExpressiveOptIn = null;
  if (material3Version) {
    const cmp = compareSemverMajorMinor(material3Version, 1, 5);
    if (cmp !== null) {
      needsExpressiveOptIn = cmp >= 0 ? "partial-only-loading-and-shapes" : true;
    }
  } else if (composeBom) {
    const inferred = inferMaterial3FromBom(composeBom);
    if (inferred === "1.5.0+") needsExpressiveOptIn = "partial-only-loading-and-shapes";
    else if (inferred === "<1.5.0") needsExpressiveOptIn = true;
  }

  // Scan for *Theme.kt and *Activity.kt
  const themeFiles = walkFiles(dir, (name) => /Theme\.kt$/i.test(name)).map((f) =>
    path.relative(dir, f).split(path.sep).join("/")
  );
  const activityFiles = walkFiles(dir, (name) => /Activity\.kt$/i.test(name));
  const hasEdgeToEdge = activityFiles.some((f) =>
    /\benableEdgeToEdge\s*\(/.test(readIfExists(f) ?? "")
  );

  // Build actionable warnings
  const warnings = [];
  if (detectedLibs.has("material2")) {
    warnings.push(
      "Legacy Material 2 (androidx.compose.material:material) detected; migrate to androidx.compose.material3:material3 (1.5.0+)."
    );
  }
  if (targetSdk !== null && targetSdk < 35) {
    warnings.push(
      `targetSdk is ${targetSdk} (< 35); target SDK 35+ for modern Android edge-to-edge defaults.`
    );
  }
  if (
    manifestTexts.some((txt) => {
      const clean = txt.replace(/<!--[\s\S]*?-->/g, "");
      return /<activity\b/i.test(clean) && !/\badjustResize\b/.test(clean);
    })
  ) {
    warnings.push(
      'AndroidManifest.xml <activity> is missing android:windowSoftInputMode="adjustResize" (needed for edge-to-edge IME insets).'
    );
  }
  if (activityFiles.length > 0 && !hasEdgeToEdge) {
    warnings.push(
      "Activity file(s) found without enableEdgeToEdge(); call enableEdgeToEdge() before setContent."
    );
  }
  if (material3Version && compareSemverMajorMinor(material3Version, 1, 4) < 0) {
    warnings.push(
      `material3 ${material3Version} is below 1.4.0; upgrade to Compose BOM 2026.12.00 (material3 1.5.0) for MaterialExpressiveTheme and expressive components.`
    );
  }

  const orderedLibNames = [
    "material3",
    "material3-adaptive-navigation-suite",
    "adaptive",
    "adaptive-navigation3",
    "graphics-shapes",
    "navigation3",
    "glance",
    "material2",
    "ui-text-google-fonts",
    "compose-screenshot",
  ];
  const libraries = orderedLibNames.filter((name) => detectedLibs.has(name));

  const pkg = packageName ?? "com.example.app";
  const srcHint = packageName
    ? `app/src/main/java/${packageName.replaceAll(".", "/")}`
    : "app/src/main/java/com/example/app";
  const next =
    themeFiles.length > 0
      ? `node <skill>/scripts/generate-compose-theme.mjs --seed "#3B5BA9" --package ${pkg}.ui.theme --out ${path.posix.join(path.posix.dirname(themeFiles[0]), "Color.kt")}`
      : `node <skill>/scripts/init-compose.mjs --seed "#3B5BA9" --package ${pkg} --out-dir ${srcHint} --starter app`;

  return {
    dir,
    isAndroidProject,
    packageName,
    minSdk,
    targetSdk,
    compileSdk,
    composeBom,
    material3Version,
    needsExpressiveOptIn,
    libraries,
    hasEdgeToEdge,
    themeFiles,
    warnings,
    next,
  };
}

function validatePackage(pkg) {
  if (
    !pkg ||
    pkg.length > 200 ||
    !/^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)*$/.test(pkg)
  ) {
    throw new Error(
      `Invalid --package "${pkg}". Provide a dot-separated Kotlin package name such as "com.example.app".`
    );
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      help: { type: "boolean", short: "h" },
      detect: { type: "boolean" },
      "project-dir": { type: "string" },
      "out-dir": { type: "string" },
      package: { type: "string", default: "com.example.app" },
      seed: { type: "string", default: "#3B5BA9" },
      scheme: { type: "string", default: "tonal-spot" },
      spec: { type: "string", default: "2025" },
      starter: { type: "string" },
    },
  });

  if (values.help) {
    console.log(HELP);
    return;
  }

  if (values.detect) {
    const target = values["project-dir"] ?? values["out-dir"] ?? ".";
    console.log(JSON.stringify(detectProject(target), null, 2));
    return;
  }

  if (!values["out-dir"]) {
    throw new Error(HELP);
  }

  validatePackage(values.package);

  if (values.starter !== undefined && !Object.hasOwn(STARTERS, values.starter)) {
    throw new Error(
      `Unknown starter "${values.starter}". Choose one of: ${Object.keys(STARTERS).join(", ")}.`
    );
  }

  const outDir = path.resolve(values["out-dir"]);
  const generator = fileURLToPath(new URL("./generate-compose-theme.mjs", import.meta.url));
  const themePkg = `${values.package}.ui.theme`;

  const generated = spawnSync(
    process.execPath,
    [
      generator,
      "--seed",
      values.seed,
      "--scheme",
      values.scheme,
      "--spec",
      values.spec,
      "--package",
      themePkg,
      "--format",
      "kotlin",
    ],
    { windowsHide: true }
  );
  if (generated.error) throw generated.error;
  if (generated.status !== 0) {
    throw new Error(generated.stderr.toString("utf8").trim() || "generate-compose-theme.mjs failed");
  }

  const files = new Map();
  files.set("ui/theme/Color.kt", generated.stdout.toString("utf8"));

  for (const [assetRel, destRel] of THEME_TEMPLATES) {
    const content = readAsset(assetRel).replaceAll("{{PACKAGE}}", values.package);
    files.set(destRel, content);
  }

  if (values.starter) {
    const starter = STARTERS[values.starter];
    const content = readAsset(starter.asset).replaceAll("{{PACKAGE}}", values.package);
    files.set(starter.dest, content);
  }

  // Non-destructive atomic preflight: abort without touching disk if any existing file differs.
  const pending = [];
  for (const [relPath, content] of files) {
    const dest = path.join(outDir, relPath);
    const data = Buffer.from(content, "utf8");
    if (!fs.existsSync(dest)) {
      pending.push([dest, relPath, data]);
    } else if (!fs.readFileSync(dest).equals(data)) {
      throw new Error(`Existing file differs, nothing written: ${dest}`);
    }
  }

  for (const [dest, , data] of pending) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, data, { flag: "wx" });
  }

  const written = pending.map(([, relPath]) => relPath);
  const unchanged = files.size - written.length;

  console.log(`Scaffolded Compose M3E theme in ${outDir} (package ${values.package}):`);
  for (const relPath of files.keys()) {
    const tag = written.includes(relPath) ? "created" : "unchanged";
    console.log(`  [${tag}] ${relPath}`);
  }
  if (unchanged > 0 && written.length === 0) {
    console.log("All files already up to date.");
  }

  console.log(`
Recommended gradle/libs.versions.toml entries (Compose BOM 2026.12.00 / material3 1.5.0):
  [versions]
  compose-bom = "2026.12.00"
  compose-adaptive = "1.3.0"
  window-core = "1.5.1"
  graphics-shapes = "1.1.0"
  activity-compose = "1.13.1"

  [libraries]
  androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "compose-bom" }
  androidx-compose-material3 = { group = "androidx.compose.material3", name = "material3" }
  androidx-compose-material3-adaptive-navigation-suite = { group = "androidx.compose.material3", name = "material3-adaptive-navigation-suite" }
  androidx-compose-material3-adaptive = { group = "androidx.compose.material3.adaptive", name = "adaptive", version.ref = "compose-adaptive" }
  androidx-window-core = { group = "androidx.window", name = "window-core", version.ref = "window-core" }
  androidx-graphics-shapes = { group = "androidx.graphics", name = "graphics-shapes", version.ref = "graphics-shapes" }
  androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activity-compose" }
  # For starters/prototypes; replace with targeted Material Symbols vector drawables in production
  androidx-compose-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }

Next: run lint-compose-m3e.mjs on your source directory to verify M3E compliance.`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
