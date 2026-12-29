#!/usr/bin/env node
/**
 * Zero-dependency M3E static linter for Jetpack Compose (.kt) and AndroidManifest.xml files.
 *
 * Usage:
 *   node lint-compose-m3e.mjs <file-or-dir> [--strict] [--json] [--help]
 */

import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".gradle",
  ".idea",
  "build",
  "captures",
  "review",
]);

const COLOR_DEF_FILE_RE = /^(?:.*colors?\.kt|.*colorscheme.*\.kt|.*palette.*\.kt)$/i;
const TEST_FILE_RE = /(?:^|\/)(?:test|androidTest|screenshotTest)\/|(?:Test|Tests|Spec)\.kt$/i;

const SCHEME_CONTRAST_PAIRS = [
  ["onPrimary", "primary", false, false],
  ["onPrimaryContainer", "primaryContainer", false, true],
  ["onSecondary", "secondary", false, false],
  ["onSecondaryContainer", "secondaryContainer", false, true],
  ["onTertiary", "tertiary", false, false],
  ["onTertiaryContainer", "tertiaryContainer", false, true],
  ["onError", "error", false, false],
  ["onErrorContainer", "errorContainer", false, true],
  ["onBackground", "background", false, false],
  ["onSurface", "surface", false, false],
  ["onSurface", "surfaceContainer", false, false],
  ["onSurface", "surfaceContainerLow", false, false],
  ["onSurface", "surfaceContainerHigh", false, false],
  ["onSurface", "surfaceContainerHighest", false, false],
  ["onSurfaceVariant", "surface", true, true],
  ["onSurfaceVariant", "surfaceContainer", true, true],
  ["inverseOnSurface", "inverseSurface", true, false],
  ["onPrimaryFixed", "primaryFixed", false, true],
  ["onPrimaryFixedVariant", "primaryFixed", true, true],
  ["onSecondaryFixed", "secondaryFixed", false, true],
  ["onSecondaryFixedVariant", "secondaryFixed", true, true],
  ["onTertiaryFixed", "tertiaryFixed", false, true],
  ["onTertiaryFixedVariant", "tertiaryFixed", true, true],
];

const EXTENDED_CONTRAST_PAIRS = [
  ["onSuccess", "success", false, false],
  ["onSuccessContainer", "successContainer", false, false],
  ["onWarning", "warning", false, false],
  ["onWarningContainer", "warningContainer", false, false],
];

function printHelp() {
  console.log(`Usage: node lint-compose-m3e.mjs <file-or-dir> [--strict] [--json] [--help]

Rules:
  hardcoded-color               Disallow raw Color(0x...) or named Color.* outside theme palette files
  dynamic-color-unguarded       Require SDK_INT / Build.VERSION_CODES.S / >= 31 guard for dynamic color
  spatial-on-color              Disallow *SpatialSpec inside animateColorAsState (use *EffectsSpec)
  legacy-material2              Disallow androidx.compose.material.* imports (except material.icons.*)
  deprecated-window-size-class  Warn on deprecated WindowWidthSizeClass / windowWidthSizeClass
  legacy-segmented-button       Warn on SingleChoice/MultiChoiceSegmentedButtonRow (prefer connected button group)
  button-group-single-choice    Warn on standard ButtonGroup toggleableItem single-select (prefer connected ToggleButton + Role.RadioButton)
  sheet-default-partial-state   Warn on ModalBottomSheet containing form fields without explicit sheetState
  small-touch-target            Warn on clickable/toggleable/selectable targets sized below 48.dp or clipped to MaterialShapes
  hardcoded-tween-motion        Warn on hardcoded tween() specs in UI code (use MotionScheme)
  hardcoded-font-dp             Disallow .dp on fontSize or lineHeight (must use .sp)
  missing-icon-description      Warn on icon-only buttons/FABs whose Icon uses contentDescription = null
  double-ime-padding            Disallow WindowInsets.safeDrawing padding reapplied to the same Scaffold content
  navsuite-safe-padding         Disallow safeDrawingPadding() on NavigationSuiteScaffold's own modifier
  missing-edge-to-edge          Warn when ComponentActivity calls setContent without enableEdgeToEdge()
  missing-adjust-resize         Warn when AndroidManifest.xml <activity> omits adjustResize
  theme-contrast                Verify WCAG 2.x contrast ratios on ColorScheme & ExtendedColors in Color.kt

Options:
  --strict   Treat warnings as errors (exit 1 on any warning)
  --json     Output machine-readable JSON findings
  --help     Show this help message`);
}

function parseArgs(argv) {
  let target = null;
  let strict = false;
  let json = false;
  let help = false;

  for (const arg of argv) {
    if (arg === "--strict") strict = true;
    else if (arg === "--json") json = true;
    else if (arg === "--help" || arg === "-h") help = true;
    else if (arg.startsWith("-")) {
      console.error(`Unknown option: ${arg}`);
      process.exit(2);
    } else if (!target) {
      target = arg;
    } else {
      console.error(`Unexpected argument: ${arg}`);
      process.exit(2);
    }
  }
  return { target, strict, json, help };
}

function isInspectableFile(filePath) {
  const base = path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();
  return ext === ".kt" || base.toLowerCase() === "androidmanifest.xml";
}

function walkTarget(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    return isInspectableFile(targetPath) ? [targetPath] : [];
  }
  if (!stat.isDirectory()) return [];

  const results = [];
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      results.push(...walkTarget(path.join(targetPath, entry.name)));
    } else if (entry.isFile()) {
      const full = path.join(targetPath, entry.name);
      if (isInspectableFile(full)) results.push(full);
    }
  }
  return results;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/**
 * Strip Kotlin line comments, nested block comments, raw strings, normal strings,
 * and char literals while preserving exact line breaks and string delimiters.
 */
function stripKotlinCommentsAndStrings(src) {
  const out = [];
  const len = src.length;
  let i = 0;

  while (i < len) {
    const ch = src[i];
    const next = i + 1 < len ? src[i + 1] : "";

    // Line comment //
    if (ch === "/" && next === "/") {
      while (i < len && src[i] !== "\n") {
        out.push(" ");
        i += 1;
      }
      continue;
    }

    // Nested block comment /* ... */
    if (ch === "/" && next === "*") {
      let depth = 1;
      out.push(" ", " ");
      i += 2;
      while (i < len && depth > 0) {
        if (src[i] === "/" && src[i + 1] === "*") {
          depth += 1;
          out.push(" ", " ");
          i += 2;
        } else if (src[i] === "*" && src[i + 1] === "/") {
          depth -= 1;
          out.push(" ", " ");
          i += 2;
        } else {
          out.push(src[i] === "\n" ? "\n" : " ");
          i += 1;
        }
      }
      continue;
    }

    // Raw triple-quoted string """ ... """
    if (ch === '"' && src[i + 1] === '"' && src[i + 2] === '"') {
      out.push('"', '"', '"');
      i += 3;
      while (i < len) {
        if (src[i] === '"' && src[i + 1] === '"' && src[i + 2] === '"') {
          out.push('"', '"', '"');
          i += 3;
          break;
        }
        out.push(src[i] === "\n" ? "\n" : " ");
        i += 1;
      }
      continue;
    }

    // Normal string "..."
    if (ch === '"') {
      out.push('"');
      i += 1;
      while (i < len) {
        if (src[i] === "\\") {
          out.push(" ", i + 1 < len && src[i + 1] === "\n" ? "\n" : " ");
          i += 2;
          continue;
        }
        if (src[i] === '"') {
          out.push('"');
          i += 1;
          break;
        }
        out.push(src[i] === "\n" ? "\n" : " ");
        i += 1;
      }
      continue;
    }

    // Char literal '...'
    if (ch === "'") {
      out.push("'");
      i += 1;
      while (i < len) {
        if (src[i] === "\\") {
          out.push(" ", " ");
          i += 2;
          continue;
        }
        if (src[i] === "'") {
          out.push("'");
          i += 1;
          break;
        }
        out.push(src[i] === "\n" ? "\n" : " ");
        i += 1;
      }
      continue;
    }

    out.push(ch);
    i += 1;
  }

  return out.join("");
}

function stripXmlCommentsPreserveLines(xml) {
  return xml.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "));
}

function findMatchingDelim(text, openIndex, openChar, closeChar) {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    if (text[i] === openChar) depth += 1;
    else if (text[i] === closeChar) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function removeBraceBlocks(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "{") {
      const end = findMatchingDelim(text, i, "{", "}");
      if (end === -1) break;
      out += text.slice(i, end + 1).replace(/[^\n]/g, " ");
      i = end + 1;
    } else {
      out += text[i];
      i += 1;
    }
  }
  return out;
}

function extractFunctionScopes(clean) {
  const scopes = [];
  const funRe = /(?:@[A-Za-z_]\w*(?:\([^)]*\))?\s*)*(?:(?:private|internal|public|protected|override|inline|suspend|open|final)\s+)*\bfun\s+(?:<[^>]+>\s*)?[A-Za-z_][\w.]*\s*\(/g;
  let m;
  while ((m = funRe.exec(clean)) !== null) {
    const parenOpen = clean.indexOf("(", m.index + m[0].length - 1);
    const parenClose = findMatchingDelim(clean, parenOpen, "(", ")");
    if (parenClose === -1) continue;
    // Look ahead for '{' or '=' (expression body), stopping at abstract/interface declarations
    let j = parenClose + 1;
    let foundBody = false;
    while (j < clean.length) {
      if (clean[j] === "{" || clean[j] === "=") {
        foundBody = true;
        break;
      }
      if (clean[j] === ";" || (clean[j] === "\n" && /^\n\s*(?:@|fun\b|class\b|interface\b|object\b|val\b|var\b|\})/.test(clean.slice(j, j + 40)))) {
        break;
      }
      j += 1;
    }
    if (!foundBody) continue;
    if (clean[j] === "{") {
      const braceClose = findMatchingDelim(clean, j, "{", "}");
      if (braceClose === -1) continue;
      scopes.push({
        start: m.index,
        end: braceClose + 1,
        text: clean.slice(m.index, braceClose + 1),
      });
    } else {
      // Expression-bodied function: take until next top-level `fun ` or EOF
      const nextFun = clean.indexOf("\nfun ", j);
      const end = nextFun === -1 ? clean.length : nextFun;
      scopes.push({
        start: m.index,
        end,
        text: clean.slice(m.index, end),
      });
    }
  }
  return scopes;
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function relativeLuminance(hex) {
  const [r8, g8, b8] = hexToRgb(hex);
  const lin = (c8) => {
    const c = c8 / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r8) + 0.7152 * lin(g8) + 0.0722 * lin(b8);
}

function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

function checkThemeContrast(clean, relFile, findings) {
  const blockRe =
    /\bval\s+([A-Za-z_]\w*)\s*(?::\s*[A-Za-z_]\w*\s*)?=\s*(lightColorScheme|darkColorScheme|ExtendedColors)\s*\(/g;
  let bm;
  while ((bm = blockRe.exec(clean)) !== null) {
    const valName = bm[1];
    const fnName = bm[2];
    const openIdx = bm.index + bm[0].length - 1;
    const closeIdx = findMatchingDelim(clean, openIdx, "(", ")");
    if (closeIdx === -1) continue;

    const body = clean.slice(openIdx + 1, closeIdx);
    const bodyBase = openIdx + 1;
    const roles = new Map();

    const roleRe = /\b([a-zA-Z_]\w*)\s*=\s*Color\(\s*0x([0-9a-fA-F]{8})\s*\)/g;
    let rm;
    while ((rm = roleRe.exec(body)) !== null) {
      const argb = rm[2].toUpperCase();
      if (!argb.startsWith("FF")) continue; // Ignore non-opaque colors
      roles.set(rm[1], {
        hex: `#${argb.slice(2).toLowerCase()}`,
        line: lineNumberAt(clean, bodyBase + rm.index),
      });
    }

    if (roles.size === 0) continue;

    const isHigh = /HighContrast/i.test(valName);
    const isMedium = /MediumContrast/i.test(valName);
    const pairs = fnName === "ExtendedColors" ? EXTENDED_CONTRAST_PAIRS : SCHEME_CONTRAST_PAIRS;

    for (const [fgName, bgName, allowLargeFallback, isContainerOrVariant] of pairs) {
      const fg = roles.get(fgName);
      const bg = roles.get(bgName);
      if (!fg || !bg) continue;

      const ratio = contrastRatio(fg.hex, bg.hex);
      if (isHigh) {
        if (ratio < 7.0) {
          findings.push({
            file: relFile,
            line: fg.line,
            severity: "error",
            rule: "theme-contrast",
            message: `${valName}: ${fgName} (${fg.hex}) on ${bgName} (${bg.hex}) contrast ${ratio.toFixed(2)}:1 < 7.0:1 (high contrast)`,
          });
        }
      } else if (isMedium) {
        const threshold = isContainerOrVariant ? 4.5 : 5.5;
        if (ratio < threshold) {
          findings.push({
            file: relFile,
            line: fg.line,
            severity: "error",
            rule: "theme-contrast",
            message: `${valName}: ${fgName} (${fg.hex}) on ${bgName} (${bg.hex}) contrast ${ratio.toFixed(2)}:1 < ${threshold.toFixed(1)}:1 (medium contrast)`,
          });
        }
      } else {
        if (ratio < 3.0) {
          findings.push({
            file: relFile,
            line: fg.line,
            severity: "error",
            rule: "theme-contrast",
            message: `${valName}: ${fgName} (${fg.hex}) on ${bgName} (${bg.hex}) contrast ${ratio.toFixed(2)}:1 < 3.0:1`,
          });
        } else if (ratio < 4.5) {
          findings.push({
            file: relFile,
            line: fg.line,
            severity: allowLargeFallback ? "warning" : "error",
            rule: "theme-contrast",
            message: `${valName}: ${fgName} (${fg.hex}) on ${bgName} (${bg.hex}) contrast ${ratio.toFixed(2)}:1 < 4.5:1`,
          });
        }
      }
    }
  }
}

// Heuristic only. Android Lint's NewApi check handles full control flow.
function hasDynamicColorGuard(before) {
  const api31 = String.raw`(?:(?:Build\.)?VERSION_CODES\.(?:S|S_V2|TIRAMISU|UPSIDE_DOWN_CAKE|VANILLA_ICE_CREAM|BAKLAVA|CINNAMON_BUN)|3[1-9]|[4-9]\d)\b`;
  const sdk = String.raw`\bSDK_INT\b`;
  if (new RegExp("@RequiresApi\\s*\\(\\s*(?:(?:api|value)\\s*=\\s*)?" + api31 + "\\s*\\)").test(before)) return true;
  const check = sdk + "\\s*>=\\s*" + api31;
  const earlyReturn = sdk + "\\s*<\\s*" + api31 + "\\s*\\)\\s*\\{?\\s*return\\b";
  if (new RegExp(earlyReturn).test(before)) return true;
  const helpers = [...before.matchAll(new RegExp("\\bval\\s+(\\w+)\\s*=\\s*" + check, "g"))];
  const conditions = [check, ...helpers.map(m => "\\b" + m[1] + "\\b")];
  for (const condition of conditions) {
    const branches = new RegExp(condition + "\\s*(?:&&[^|(){}]+)?(?:\\)|->)\\s*", "g");
    for (const branch of before.matchAll(branches)) {
      const body = before.slice(branch.index + branch[0].length);
      if (body.startsWith("{")) {
        if (findMatchingDelim(body, 0, "{", "}") === -1) return true;
      } else if (!/[;\n}]|\belse\b/.test(body.replace(/if\s*\([^)]*\).*?\belse\b/g, ""))) {
        return true;
      }
    }
  }
  return false;
}

function lintKotlinFile(raw, relFile, findings) {
  const clean = stripKotlinCommentsAndStrings(raw);
  const base = path.basename(relFile);
  const isColorDefFile = COLOR_DEF_FILE_RE.test(base);
  const isTestFile = TEST_FILE_RE.test(relFile);

  // 14. theme-contrast (checked on Color.kt / *ColorScheme*.kt / files defining ColorScheme or ExtendedColors)
  if (isColorDefFile || /\b(?:lightColorScheme|darkColorScheme|ExtendedColors)\s*\(/.test(clean)) {
    checkThemeContrast(clean, relFile, findings);
  }

  // 1. hardcoded-color
  if (!isColorDefFile) {
    const rawColorRe =
      /\bColor\s*\(\s*0x[0-9a-fA-F_]+\s*\)|\bColor\.(?:White|Black|Red|Blue|Green|Gray|DarkGray|LightGray|Yellow|Cyan|Magenta)\b/g;
    let m;
    while ((m = rawColorRe.exec(clean)) !== null) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, m.index),
        severity: "error",
        rule: "hardcoded-color",
        message: `Hardcoded color '${m[0]}'; read colors from MaterialTheme.colorScheme or LocalExtendedColors`,
      });
    }
  }

  // 2. dynamic-color-unguarded
  const scopes = extractFunctionScopes(clean);
  const dynamicCallRe = /\bdynamic(?:Light|Dark)ColorScheme\s*\(/g;
  let dm;
  while ((dm = dynamicCallRe.exec(clean)) !== null) {
    const enclosing = scopes.findLast((s) => dm.index >= s.start && dm.index < s.end);
    const before = clean.slice(enclosing?.start ?? 0, dm.index);
    if (!hasDynamicColorGuard(before)) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, dm.index),
        severity: "error",
        rule: "dynamic-color-unguarded",
        message: `Unchecked ${dm[0].slice(0, -1)}; guard Material You dynamic color behind Build.VERSION.SDK_INT >= Build.VERSION_CODES.S`,
      });
    }
  }

  // 3. spatial-on-color
  const animColorRe = /\banimateColorAsState\s*\(/g;
  let acm;
  while ((acm = animColorRe.exec(clean)) !== null) {
    const openIdx = acm.index + acm[0].length - 1;
    const closeIdx = findMatchingDelim(clean, openIdx, "(", ")");
    if (closeIdx === -1) continue;
    const argsText = clean.slice(openIdx + 1, closeIdx);
    const spatialMatch = argsText.match(/\b\w*SpatialSpec\b/);
    if (spatialMatch) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, openIdx + 1 + spatialMatch.index),
        severity: "error",
        rule: "spatial-on-color",
        message: `animateColorAsState uses '${spatialMatch[0]}'; color animations must use an *EffectsSpec (e.g. MaterialTheme.motionScheme.defaultEffectsSpec())`,
      });
    }
  }

  // 4. legacy-material2
  const m2Re = /^\s*import\s+androidx\.compose\.material\.(?!icons(?:\.|\s|$))([^\s;]+)/gm;
  let m2;
  while ((m2 = m2Re.exec(clean)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(clean, m2.index),
      severity: "error",
      rule: "legacy-material2",
      message: `Legacy Material 2 import 'androidx.compose.material.${m2[1]}'; use androidx.compose.material3`,
    });
  }

  // 5. deprecated-window-size-class
  const wscRe = /\b(?:WindowWidthSizeClass|windowWidthSizeClass)\b/g;
  let wscm;
  while ((wscm = wscRe.exec(clean)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(clean, wscm.index),
      severity: "warning",
      rule: "deprecated-window-size-class",
      message: `'${wscm[0]}' is deprecated in window-core 1.5+; use windowSizeClass.isWidthAtLeastBreakpoint(WindowSizeClass.WIDTH_DP_*_LOWER_BOUND)`,
    });
  }

  // 6. legacy-segmented-button
  const segRe = /\b(?:SingleChoiceSegmentedButtonRow|MultiChoiceSegmentedButtonRow)\b/g;
  let segm;
  while ((segm = segRe.exec(clean)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(clean, segm.index),
      severity: "warning",
      rule: "legacy-segmented-button",
      message: `'${segm[0]}' is legacy M3; prefer a connected button group (ToggleButton + ButtonGroupDefaults.connected*ButtonShapes + Role.RadioButton)`,
    });
  }

  // 6b. button-group-single-choice
  const bgRe = /\bButtonGroup\s*\(/g;
  let bgm;
  while ((bgm = bgRe.exec(clean)) !== null) {
    const openParen = bgm.index + bgm[0].length - 1;
    const closeParen = findMatchingDelim(clean, openParen, "(", ")");
    if (closeParen === -1) continue;
    let j = closeParen + 1;
    while (j < clean.length && /\s/.test(clean[j])) j += 1;
    if (clean[j] !== "{") continue;
    const closeBrace = findMatchingDelim(clean, j, "{", "}");
    if (closeBrace === -1) continue;
    const body = clean.slice(j + 1, closeBrace);
    if (/\btoggleableItem\s*\(/.test(body) && /\bif\s*\(\s*(?:it|checked|selected)\s*\)/.test(body)) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, bgm.index),
        severity: "warning",
        rule: "button-group-single-choice",
        message:
          "Standard ButtonGroup with single-select toggleableItem uses wide gaps and checkbox semantics; use a connected button group (Row + ButtonGroupDefaults.ConnectedSpaceBetween + ToggleButton/FilledTonalToggleButton + connected*ButtonShapes + Role.RadioButton)",
      });
    }
  }

  // 6c. sheet-default-partial-state
  const sheetRe = /\bModalBottomSheet\s*\(/g;
  let shm;
  while ((shm = sheetRe.exec(clean)) !== null) {
    const openParen = shm.index + shm[0].length - 1;
    const closeParen = findMatchingDelim(clean, openParen, "(", ")");
    if (closeParen === -1) continue;
    const args = removeBraceBlocks(clean.slice(openParen + 1, closeParen));
    if (/\bsheetState\s*=/.test(args)) continue;
    let j = closeParen + 1;
    while (j < clean.length && /\s/.test(clean[j])) j += 1;
    if (clean[j] !== "{") continue;
    const closeBrace = findMatchingDelim(clean, j, "{", "}");
    if (closeBrace === -1) continue;
    const body = clean.slice(j + 1, closeBrace);
    if (/\b(?:OutlinedTextField|TextField|Slider)\s*\(/.test(body)) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, shm.index),
        severity: "warning",
        rule: "sheet-default-partial-state",
        message:
          "ModalBottomSheet with form inputs omits sheetState; in material3:1.5.0 pass rememberBottomSheetState(initialValue = SheetValue.Hidden, enabledValues = setOf(SheetValue.Hidden, SheetValue.Expanded)) so Save stays visible on open",
      });
    }
  }

  // 6d. small-touch-target
  const modChainRe = /\bModifier\b(?:\s*\.\s*[A-Za-z_]\w*(?:\s*\([^;{}\n]*\)|\s*\{[^;\n]*\}))+/g;
  let mcm;
  while ((mcm = modChainRe.exec(clean)) !== null) {
    const chain = mcm[0];
    if (!/\.(?:clickable|toggleable|selectable)\s*(?:\(|\{)/.test(chain)) continue;
    const smallSize = chain.match(/\.size\s*\(\s*(\d+(?:\.\d+)?)\.dp\s*\)/);
    if (smallSize && Number(smallSize[1]) < 48) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, mcm.index + smallSize.index),
        severity: "warning",
        rule: "small-touch-target",
        message: `Interactive modifier chain uses .size(${smallSize[1]}.dp) (< 48.dp minimum touch target)`,
      });
    }
    const shapeClip = chain.match(/\.clip\s*\([^)]*MaterialShapes\./);
    if (shapeClip) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, mcm.index + shapeClip.index),
        severity: "warning",
        rule: "small-touch-target",
        message: "Do not clip an interactive touch target to MaterialShapes; apply the clip only to an inner visual container",
      });
    }
  }

  // 7. hardcoded-tween-motion
  if (!isTestFile) {
    const tweenRe = /\btween\s*(?:<[^>]+>\s*)?\(/g;
    let tw;
    while ((tw = tweenRe.exec(clean)) !== null) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, tw.index),
        severity: "warning",
        rule: "hardcoded-tween-motion",
        message: "Hardcoded tween() animation spec; prefer MaterialTheme.motionScheme.defaultSpatialSpec() or defaultEffectsSpec()",
      });
    }
  }

  // 8. hardcoded-font-dp
  const fontDpRe = /\b(fontSize|lineHeight)\s*=\s*[^,\n)]*?\.\s*dp\b/g;
  let fdm;
  while ((fdm = fontDpRe.exec(clean)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(clean, fdm.index),
      severity: "error",
      rule: "hardcoded-font-dp",
      message: `Typography '${fdm[1]}' uses .dp instead of .sp; use .sp so text scales with user font settings`,
    });
  }

  // 9. missing-icon-description
  const iconBtnRe =
    /\b(IconButton|IconToggleButton|FilledIconButton|FilledTonalIconButton|OutlinedIconButton|FilledIconToggleButton|FilledTonalIconToggleButton|OutlinedIconToggleButton|FloatingActionButton|SmallFloatingActionButton|LargeFloatingActionButton|ToggleFloatingActionButton)\s*\(/g;
  let ibm;
  while ((ibm = iconBtnRe.exec(clean)) !== null) {
    const openParen = ibm.index + ibm[0].length - 1;
    const closeParen = findMatchingDelim(clean, openParen, "(", ")");
    if (closeParen === -1) continue;

    // Include optional trailing lambda { ... }
    let endIdx = closeParen + 1;
    let j = closeParen + 1;
    while (j < clean.length && /\s/.test(clean[j])) j += 1;
    if (clean[j] === "{") {
      const closeBrace = findMatchingDelim(clean, j, "{", "}");
      if (closeBrace !== -1) endIdx = closeBrace + 1;
    }

    const callSlice = clean.slice(openParen, endIdx);
    if (/\bText\s*\(/.test(callSlice)) continue;

    const iconRe = /\bIcon\s*\(/g;
    let im;
    while ((im = iconRe.exec(callSlice)) !== null) {
      const iOpen = im.index + im[0].length - 1;
      const iClose = findMatchingDelim(callSlice, iOpen, "(", ")");
      if (iClose === -1) continue;
      const iconArgs = callSlice.slice(iOpen + 1, iClose);
      const hasNamedNull = /\bcontentDescription\s*=\s*null\b/.test(iconArgs);
      let hasPositionalNull = false;
      if (!hasNamedNull && !/\bcontentDescription\s*=/.test(iconArgs)) {
        // Split top-level args of Icon(painter/imageVector, contentDescription, ...)
        let depth = 0;
        const parts = [];
        let start = 0;
        for (let k = 0; k < iconArgs.length; k += 1) {
          const ch = iconArgs[k];
          if (ch === "(" || ch === "{" || ch === "[") depth += 1;
          else if (ch === ")" || ch === "}" || ch === "]") depth -= 1;
          else if (ch === "," && depth === 0) {
            parts.push(iconArgs.slice(start, k).trim());
            start = k + 1;
          }
        }
        parts.push(iconArgs.slice(start).trim());
        if (parts.length >= 2 && parts[1] === "null") {
          hasPositionalNull = true;
        }
      }
      if (hasNamedNull || hasPositionalNull) {
        findings.push({
          file: relFile,
          line: lineNumberAt(clean, openParen + im.index),
          severity: "warning",
          rule: "missing-icon-description",
          message: `${ibm[1]} contains an Icon with contentDescription = null and no Text label; provide a localized contentDescription`,
        });
      }
    }
  }

  // 10. double-ime-padding
  // Inspect only the nearest Scaffold content lambda, not sibling layouts.
  const scaffolds = [];
  for (const call of clean.matchAll(/\bScaffold\s*(?=[({])/g)) {
    let start = call.index + call[0].length;
    let args = "";
    if (clean[start] === "(") {
      const close = findMatchingDelim(clean, start, "(", ")");
      if (close < 0) continue;
      args = removeBraceBlocks(clean.slice(start + 1, close));
      start = close + 1;
      while (/\s/.test(clean[start])) start++;
    }
    if (clean[start] !== "{") continue;
    const end = findMatchingDelim(clean, start, "{", "}");
    const safe = /\bcontentWindowInsets\s*=\s*WindowInsets\.safeDrawing\b(?!\s*\.)/.test(args);
    scaffolds.push({ start, end, safe });
  }
  for (const ime of clean.matchAll(/\.imePadding\s*\(/g)) {
    const owner = scaffolds.findLast(s => s.start < ime.index && ime.index < s.end);
    if (!owner?.safe) continue;
    const prefix = clean.slice(owner.start, ime.index);
    const padding = prefix.match(/^\{\s*(\w+)\s*->/)?.[1];
    if (!padding || !new RegExp("\\.padding\\(\\s*" + padding + "\\s*\\)").test(prefix)) continue;
    if (new RegExp("\\.consumeWindowInsets\\(\\s*" + padding + "\\s*\\)").test(prefix)) continue;
    findings.push({
      file: relFile,
      line: lineNumberAt(clean, ime.index),
      severity: "error",
      rule: "double-ime-padding",
      message: "safeDrawing includes IME. Consume applied Scaffold padding before adding IME padding, or exclude IME.",
    });
  }

  // 11. navsuite-safe-padding
  const navSuiteRe = /\bNavigationSuiteScaffold\s*\(/g;
  let nsm;
  while ((nsm = navSuiteRe.exec(clean)) !== null) {
    const openIdx = nsm.index + nsm[0].length - 1;
    const closeIdx = findMatchingDelim(clean, openIdx, "(", ")");
    if (closeIdx === -1) continue;
    // Strip nested lambda bodies inside parens (e.g. navigationItems = { ... })
    const topLevelArgs = removeBraceBlocks(clean.slice(openIdx + 1, closeIdx));
    const safeMatch = topLevelArgs.match(/\.safeDrawingPadding\s*\(/);
    if (safeMatch) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, openIdx + 1 + safeMatch.index),
        severity: "error",
        rule: "navsuite-safe-padding",
        message: "Do not apply safeDrawingPadding() to NavigationSuiteScaffold's modifier; it consumes system bar insets internally",
      });
    }
  }

  // 12. missing-edge-to-edge
  if (/:\s*(?:ComponentActivity|AppCompatActivity|FragmentActivity)\b/.test(clean) && /\bsetContent\s*(?:\(|\{)/.test(clean)) {
    if (!/\benableEdgeToEdge\s*\(/.test(clean)) {
      const scMatch = clean.match(/\bsetContent\s*(?:\(|\{)/);
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, scMatch ? scMatch.index : 0),
        severity: "warning",
        rule: "missing-edge-to-edge",
        message: "Activity calls setContent without enableEdgeToEdge(); call enableEdgeToEdge() before setContent",
      });
    }
  }
}

function lintManifestFile(raw, relFile, findings) {
  const clean = stripXmlCommentsPreserveLines(raw);
  const actRe = /<activity\b[^>]*>/gi;
  let m;
  while ((m = actRe.exec(clean)) !== null) {
    if (!/\badjustResize\b/.test(m[0])) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, m.index),
        severity: "warning",
        rule: "missing-adjust-resize",
        message: '<activity> is missing android:windowSoftInputMode="adjustResize" (required for edge-to-edge IME insets)',
      });
    }
  }
}

function lintFile(filePath, cwd) {
  const relFile = path.relative(cwd, filePath).split(path.sep).join("/") || path.basename(filePath);
  const raw = fs.readFileSync(filePath, "utf8");
  const findings = [];

  if (path.basename(filePath).toLowerCase() === "androidmanifest.xml") {
    lintManifestFile(raw, relFile, findings);
  } else {
    lintKotlinFile(raw, relFile, findings);
  }

  return findings;
}

function main() {
  const { target, strict, json, help } = parseArgs(process.argv.slice(2));
  if (help || !target) {
    printHelp();
    process.exit(help ? 0 : 2);
  }

  const resolvedTarget = path.resolve(target);
  if (!fs.existsSync(resolvedTarget)) {
    console.error(`Target not found: ${target}`);
    process.exit(2);
  }

  const cwd = process.cwd();
  const files = walkTarget(resolvedTarget);
  const findings = [];
  for (const file of files) {
    findings.push(...lintFile(file, cwd));
  }

  const errors = findings.filter((f) => f.severity === "error").length;
  const warnings = findings.filter((f) => f.severity === "warning").length;

  if (json) {
    console.log(
      JSON.stringify(
        {
          filesScanned: files.length,
          errors,
          warnings,
          findings,
        },
        null,
        2
      )
    );
  } else {
    for (const f of findings) {
      console.log(`${f.file}:${f.line} [${f.rule}] ${f.severity}: ${f.message}`);
    }
    console.log(
      `lint-compose-m3e: scanned ${files.length} file(s) — ${errors} error(s), ${warnings} warning(s)`
    );
  }

  const shouldFail = errors > 0 || (strict && warnings > 0);
  process.exit(shouldFail ? 1 : 0);
}

main();
