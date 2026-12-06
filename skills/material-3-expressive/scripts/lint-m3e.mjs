#!/usr/bin/env node
/**
 * Zero-dependency M3E static linter for HTML, CSS, JS/TS, and JSX/TSX files.
 *
 * Usage:
 *   node lint-m3e.mjs <file-or-dir> [--strict] [--json] [--help]
 */

import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "fonts",
  "icons",
  "review",
  "captures",
]);

const INSPECT_EXTS = new Set([".html", ".css", ".js", ".jsx", ".ts", ".tsx"]);
const TOKEN_FILENAMES = new Set(["m3e-tokens.css", "theme.css", "m3e-theme.css"]);

const CONTRAST_PAIRS = [
  ["on-primary", "primary", false],
  ["on-primary-container", "primary-container", false],
  ["on-secondary", "secondary", false],
  ["on-secondary-container", "secondary-container", false],
  ["on-tertiary", "tertiary", false],
  ["on-tertiary-container", "tertiary-container", false],
  ["on-error", "error", false],
  ["on-error-container", "error-container", false],
  ["on-surface", "surface", false],
  ["on-surface", "surface-container", false],
  ["on-surface", "surface-container-low", false],
  ["on-surface", "surface-container-high", false],
  ["on-surface", "surface-container-highest", false],
  ["on-surface-variant", "surface", true],
  ["on-surface-variant", "surface-container", true],
  ["inverse-on-surface", "inverse-surface", true],
];

function printHelp() {
  console.log(`Usage: node lint-m3e.mjs <file-or-dir> [--strict] [--json] [--help]

Rules:
  hardcoded-color    Disallow raw hex/rgb/rgba/hsl colors outside token files
  pill-9999px        Disallow 9999px border-radius or rounded-full on interactive buttons
  transition-all     Disallow transition: all in CSS; specify concrete properties
  icon-button-label  Require aria-label, aria-labelledby, or title on icon-only <button>
  theme-contrast     Verify WCAG 2.x contrast ratios on light-dark() theme tokens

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

function walkTarget(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    const ext = path.extname(targetPath).toLowerCase();
    return INSPECT_EXTS.has(ext) ? [targetPath] : [];
  }
  if (!stat.isDirectory()) return [];

  const results = [];
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      results.push(...walkTarget(path.join(targetPath, entry.name)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (INSPECT_EXTS.has(ext)) {
        results.push(path.join(targetPath, entry.name));
      }
    }
  }
  return results;
}

function stripCssCommentsPreserveLines(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (match) =>
    match.replace(/[^\n]/g, " ")
  );
}

function stripHtmlCommentsPreserveLines(html) {
  return html.replace(/<!--[\s\S]*?-->/g, (match) =>
    match.replace(/[^\n]/g, " ")
  );
}

function stripSvgBlocksPreserveLines(text) {
  return text.replace(/<svg\b[\s\S]*?<\/svg>/gi, (match) =>
    match.replace(/[^\n]/g, " ")
  );
}

function maskDataUriSvg(text) {
  return text.replace(/data:image\/svg\+xml[^)"'\s]*/gi, (match) =>
    match.replace(/[^\n]/g, " ")
  );
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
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
  const linearize = (c8) => {
    const c = c8 / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r8) + 0.7152 * linearize(g8) + 0.0722 * linearize(b8);
}

function contrastRatio(hexA, hexB) {
  const lA = relativeLuminance(hexA);
  const lB = relativeLuminance(hexB);
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
}

const RAW_COLOR_RE =
  /(?<![a-zA-Z0-9_-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-fA-F_-])|\b(?:rgba?|hsla?)\(\s*[^)]+\)/gi;

function checkCssDeclarationsForHardcodedColors(cleanCss, file, findings, baseLineOffset = 0) {
  // Match property: value pairs inside CSS rule blocks (or inline style declarations)
  // Avoid matching selectors like #id by only scanning property values after ':'
  const masked = maskDataUriSvg(cleanCss);
  const declRe = /([a-zA-Z-][a-zA-Z0-9_-]*)\s*:\s*([^;{}]+)/g;
  let m;
  while ((m = declRe.exec(masked)) !== null) {
    const prop = m[1].toLowerCase();
    // Skip CSS custom property definitions if somehow present, or check all standard CSS properties
    if (prop.startsWith("--")) continue;
    const val = m[2];
    RAW_COLOR_RE.lastIndex = 0;
    let cm;
    while ((cm = RAW_COLOR_RE.exec(val)) !== null) {
      const absIdx = m.index + m[0].indexOf(val) + cm.index;
      findings.push({
        file,
        line: baseLineOffset + lineNumberAt(masked, absIdx),
        severity: "error",
        rule: "hardcoded-color",
        message: `Raw color '${cm[0]}' in '${prop}'; use a semantic token like var(--md-sys-color-*)`,
      });
    }
  }
}

function checkCssCommonRules(cleanCss, file, findings, baseLineOffset = 0) {
  const pillRe = /border-radius\s*:\s*999\d*px\b/gi;
  let m;
  while ((m = pillRe.exec(cleanCss)) !== null) {
    findings.push({
      file,
      line: baseLineOffset + lineNumberAt(cleanCss, m.index),
      severity: "error",
      rule: "pill-9999px",
      message: "Avoid '9999px' border-radius (M3E springs can overshoot into square flicker); use finite 'calc(var(--_h) / 2)' or '20px'",
    });
  }

  const transRe = /transition\s*:\s*all\b/gi;
  while ((m = transRe.exec(cleanCss)) !== null) {
    findings.push({
      file,
      line: baseLineOffset + lineNumberAt(cleanCss, m.index),
      severity: "error",
      rule: "transition-all",
      message: "Avoid 'transition: all'; specify concrete spatial or effects properties",
    });
  }
}

function checkThemeContrast(rawCss, file, findings) {
  const clean = stripCssCommentsPreserveLines(rawCss);
  const tokens = new Map();
  const tokenRe =
    /--md-sys-color-([a-z0-9-]+)\s*:\s*light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)\s*;/g;
  let m;
  while ((m = tokenRe.exec(clean)) !== null) {
    tokens.set(m[1], {
      light: m[2].toLowerCase(),
      dark: m[3].toLowerCase(),
      line: lineNumberAt(clean, m.index),
    });
  }

  if (tokens.size === 0) return;

  for (const [fgName, bgName, allowLargeFallback] of CONTRAST_PAIRS) {
    const fg = tokens.get(fgName);
    const bg = tokens.get(bgName);
    if (!fg || !bg) continue;

    for (const mode of ["light", "dark"]) {
      const ratio = contrastRatio(fg[mode], bg[mode]);
      if (ratio < 3.0) {
        findings.push({
          file,
          line: fg.line,
          severity: "error",
          rule: "theme-contrast",
          message: `${mode} ${fgName} (${fg[mode]}) on ${bgName} (${bg[mode]}) contrast ${ratio.toFixed(2)}:1 < 3.0:1`,
        });
      } else if (ratio < 4.5) {
        findings.push({
          file,
          line: fg.line,
          severity: allowLargeFallback ? "warning" : "error",
          rule: "theme-contrast",
          message: `${mode} ${fgName} (${fg[mode]}) on ${bgName} (${bg[mode]}) contrast ${ratio.toFixed(2)}:1 < 4.5:1`,
        });
      }
    }
  }
}

function isIconOnlyInnerHtml(innerHtml) {
  const trimmed = innerHtml.trim();
  if (!trimmed) return false;
  // Remove known icon-only elements; if nothing meaningful remains, it's icon-only
  const withoutIcons = trimmed
    .replace(/<span\b[^>]*class\s*=\s*["'][^"']*\bm3e-symbol\b[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, "")
    .replace(/<md-icon\b[^>]*>[\s\S]*?<\/md-icon>/gi, "")
    .replace(/<i\b[^>]*class\s*=\s*["'][^"']*(?:material-icons|material-symbols|icon)[^"']*["'][^>]*>[\s\S]*?<\/i>/gi, "")
    .trim();
  return withoutIcons === "";
}

function lintHtmlFile(raw, relFile, findings) {
  const clean = stripHtmlCommentsPreserveLines(raw);

  // 1. Check <style> blocks
  const styleBlockRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let sm;
  while ((sm = styleBlockRe.exec(clean)) !== null) {
    const baseLine = lineNumberAt(clean, sm.index) - 1;
    const cssClean = stripCssCommentsPreserveLines(sm[1]);
    checkCssDeclarationsForHardcodedColors(cssClean, relFile, findings, baseLine);
    checkCssCommonRules(cssClean, relFile, findings, baseLine);
  }

  // 2. Check inline style="..." attributes (outside <svg> blocks)
  const noSvg = stripSvgBlocksPreserveLines(clean);
  const inlineStyleRe = /\bstyle\s*=\s*(["'])([\s\S]*?)\1/gi;
  let im;
  while ((im = inlineStyleRe.exec(noSvg)) !== null) {
    const baseLine = lineNumberAt(noSvg, im.index) - 1;
    checkCssDeclarationsForHardcodedColors(im[2], relFile, findings, baseLine);
    checkCssCommonRules(im[2], relFile, findings, baseLine);
  }

  // 3. Check rounded-full on interactive buttons
  const roundedBtnRe = /<(?:button|a)\b[^>]*\bclass\s*=\s*["'][^"']*\brounded-full\b[^"']*["'][^>]*>/gi;
  let rm;
  while ((rm = roundedBtnRe.exec(noSvg)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(noSvg, rm.index),
      severity: "error",
      rule: "pill-9999px",
      message: "Avoid 'rounded-full' (9999px) on interactive buttons; use finite 'rounded-[20px]' or 'calc(var(--_h) / 2)'",
    });
  }

  // 4. Check icon-only <button> elements lacking accessible name
  const btnRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  let bm;
  while ((bm = btnRe.exec(clean)) !== null) {
    const attrs = bm[1];
    const inner = bm[2];
    if (!isIconOnlyInnerHtml(inner)) continue;
    const hasAccessibleName = /\b(?:aria-label|aria-labelledby|title)\s*=\s*(?:"[^"]+"|'[^']+')/i.test(attrs);
    if (!hasAccessibleName) {
      findings.push({
        file: relFile,
        line: lineNumberAt(clean, bm.index),
        severity: "error",
        rule: "icon-button-label",
        message: "Icon-only <button> is missing an accessible name (add aria-label, aria-labelledby, or title)",
      });
    }
  }
}

function lintScriptOrTsxFile(raw, relFile, findings) {
  const pillRe = /border-radius\s*:\s*999\d*px\b/gi;
  let m;
  while ((m = pillRe.exec(raw)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(raw, m.index),
      severity: "error",
      rule: "pill-9999px",
      message: "Avoid '9999px' border-radius; use finite 'calc(var(--_h) / 2)' or '20px'",
    });
  }

  const roundedBtnRe = /<(?:button|Button|a)\b[^>]*\bclass(?:Name)?\s*=\s*["'`{][^"'`}]+?\brounded-full\b/gi;
  while ((m = roundedBtnRe.exec(raw)) !== null) {
    findings.push({
      file: relFile,
      line: lineNumberAt(raw, m.index),
      severity: "error",
      rule: "pill-9999px",
      message: "Avoid 'rounded-full' (9999px) on interactive button classes; use finite 'rounded-[20px]'",
    });
  }
}

function lintFile(filePath, cwd) {
  const relFile = path.relative(cwd, filePath).split(path.sep).join("/") || path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const base = path.basename(filePath).toLowerCase();
  const raw = fs.readFileSync(filePath, "utf8");
  const findings = [];

  if (ext === ".css") {
    const clean = stripCssCommentsPreserveLines(raw);
    if (TOKEN_FILENAMES.has(base)) {
      checkThemeContrast(raw, relFile, findings);
    } else {
      checkCssDeclarationsForHardcodedColors(clean, relFile, findings);
    }
    checkCssCommonRules(clean, relFile, findings);
  } else if (ext === ".html") {
    lintHtmlFile(raw, relFile, findings);
  } else {
    lintScriptOrTsxFile(raw, relFile, findings);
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
      `lint-m3e: scanned ${files.length} file(s) — ${errors} error(s), ${warnings} warning(s)`
    );
  }

  const shouldFail = errors > 0 || (strict && warnings > 0);
  process.exit(shouldFail ? 1 : 0);
}

main();
