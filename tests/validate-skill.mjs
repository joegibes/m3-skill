#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const SKILL_NAME = "material-3-expressive";
const SKILL_DIR = path.join(REPO_ROOT, "skills", SKILL_NAME);

const EXPECTED_SYS_COLOR_TOKENS = [
  "--md-sys-color-primary",
  "--md-sys-color-on-primary",
  "--md-sys-color-primary-container",
  "--md-sys-color-on-primary-container",
  "--md-sys-color-primary-fixed",
  "--md-sys-color-primary-fixed-dim",
  "--md-sys-color-on-primary-fixed",
  "--md-sys-color-on-primary-fixed-variant",
  "--md-sys-color-secondary",
  "--md-sys-color-on-secondary",
  "--md-sys-color-secondary-container",
  "--md-sys-color-on-secondary-container",
  "--md-sys-color-secondary-fixed",
  "--md-sys-color-secondary-fixed-dim",
  "--md-sys-color-on-secondary-fixed",
  "--md-sys-color-on-secondary-fixed-variant",
  "--md-sys-color-tertiary",
  "--md-sys-color-on-tertiary",
  "--md-sys-color-tertiary-container",
  "--md-sys-color-on-tertiary-container",
  "--md-sys-color-tertiary-fixed",
  "--md-sys-color-tertiary-fixed-dim",
  "--md-sys-color-on-tertiary-fixed",
  "--md-sys-color-on-tertiary-fixed-variant",
  "--md-sys-color-error",
  "--md-sys-color-on-error",
  "--md-sys-color-error-container",
  "--md-sys-color-on-error-container",
  "--md-sys-color-surface",
  "--md-sys-color-surface-dim",
  "--md-sys-color-surface-bright",
  "--md-sys-color-surface-container-lowest",
  "--md-sys-color-surface-container-low",
  "--md-sys-color-surface-container",
  "--md-sys-color-surface-container-high",
  "--md-sys-color-surface-container-highest",
  "--md-sys-color-on-surface",
  "--md-sys-color-on-surface-variant",
  "--md-sys-color-outline",
  "--md-sys-color-outline-variant",
  "--md-sys-color-inverse-surface",
  "--md-sys-color-inverse-on-surface",
  "--md-sys-color-inverse-primary",
  "--md-sys-color-scrim",
  "--md-sys-color-shadow",
];

const EXPECTED_CUSTOM_COLOR_TOKENS = [
  "--md-custom-color-success",
  "--md-custom-color-on-success",
  "--md-custom-color-success-container",
  "--md-custom-color-on-success-container",
  "--md-custom-color-warning",
  "--md-custom-color-on-warning",
  "--md-custom-color-warning-container",
  "--md-custom-color-on-warning-container",
];

const ALL_EXPECTED_COLOR_TOKENS = [
  ...EXPECTED_SYS_COLOR_TOKENS,
  ...EXPECTED_CUSTOM_COLOR_TOKENS,
];

const RECIPES = ["commands", "dashboard", "inline-actions", "panel", "selection", "settings"].map(name => "assets/recipes/" + name + ".html");

const results = [];

function record(name, fn) {
  try {
    const detail = fn();
    results.push({ name, status: "PASS", detail: detail || "ok" });
  } catch (err) {
    results.push({
      name,
      status: "FAIL",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function normalizeNewlines(text) {
  return text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function parseFrontmatter(markdownText) {
  const text = normalizeNewlines(markdownText);
  if (!text.startsWith("---\n")) {
    throw new Error("SKILL.md must start with YAML frontmatter '---'");
  }
  const endIdx = text.indexOf("\n---\n", 4);
  const eofEndIdx = text.endsWith("\n---") ? text.length - 4 : -1;
  const closeIdx = endIdx !== -1 ? endIdx : eofEndIdx;
  if (closeIdx === -1) {
    throw new Error("SKILL.md is missing closing YAML frontmatter '---'");
  }

  const yamlText = text.slice(4, closeIdx);
  const lines = yamlText.split("\n");
  const data = {};
  let currentKey = null;
  let multilineMode = null;
  let multilineLines = [];

  function flushMultiline() {
    if (currentKey && multilineMode !== null) {
      const joined =
        multilineMode === ">"
          ? multilineLines.map((l) => l.trim()).join(" ").trim()
          : multilineLines.join("\n").trimEnd();
      data[currentKey] = joined;
    }
    currentKey = null;
    multilineMode = null;
    multilineLines = [];
  }

  for (const line of lines) {
    if (multilineMode !== null) {
      if (line === "" || /^[ \t]+/.test(line)) {
        multilineLines.push(line.replace(/^[ \t]{2}/, ""));
        continue;
      }
      flushMultiline();
    }

    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }

    const match = line.match(/^([A-Za-z0-9_-]+):(.*)$/);
    if (!match) {
      throw new Error(`Invalid YAML frontmatter line: ${line}`);
    }
    const key = match[1];
    let rawVal = match[2].trim();

    if (rawVal === "|" || rawVal === ">") {
      currentKey = key;
      multilineMode = rawVal;
      multilineLines = [];
      continue;
    }

    if (
      (rawVal.startsWith('"') && rawVal.endsWith('"') && rawVal.length >= 2) ||
      (rawVal.startsWith("'") && rawVal.endsWith("'") && rawVal.length >= 2)
    ) {
      rawVal = rawVal.slice(1, -1);
    }
    data[key] = rawVal;
  }
  flushMultiline();
  return data;
}

function walkFiles(dirPath) {
  const out = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function getMarkdownFiles() {
  // Upstream catalog Markdown includes Eleventy directives and upstream-only anchors.
  return walkFiles(SKILL_DIR).filter(file => file.endsWith(".md") && !file.startsWith(path.join(SKILL_DIR, "vendor") + path.sep));
}

function installedTarget(fromFile, target, skillDir = SKILL_DIR) {
  assert(!path.isAbsolute(target) && !target.includes("\\") && !/^[a-z][a-z0-9+.-]*:/i.test(target),
    `Expected a relative package path in ${fromFile}: ${target}`);
  const resolved = path.resolve(path.dirname(fromFile), target);
  const relative = path.relative(fs.realpathSync(skillDir), fs.realpathSync(resolved));
  assert(relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative),
    `Link escapes installed skill: ${target}`);
  assert(fs.statSync(resolved).isFile(), `Missing package dependency: ${target}`);
  return resolved;
}

function stripFencedCodeBlocks(markdownText) {
  const lines = normalizeNewlines(markdownText).split("\n");
  const out = [];
  let fence = null;
  for (const line of lines) {
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (!fence) {
      if (fenceMatch) {
        fence = fenceMatch[1][0].repeat(fenceMatch[1].length);
        out.push("");
      } else {
        out.push(line);
      }
    } else {
      const closeRe = new RegExp(`^\\s{0,3}${fence[0]}{${fence.length},}\\s*$`);
      if (closeRe.test(line)) {
        fence = null;
      }
      out.push("");
    }
  }
  return out.join("\n");
}

function cleanHeadingInlineMarkdown(rawHeading) {
  let s = rawHeading.trim();
  s = s.replace(/\s+#+\s*$/, "");
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  s = s.replace(/`([^`]*)`/g, "$1");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/(\*\*|__)(.*?)\1/g, "$2");
  s = s.replace(/(^|\s)\*([^*\n]+)\*(?=\s|$|[.,;:!?])/g, "$1$2");
  s = s.replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,;:!?])/g, "$1$2");
  return s.trim();
}

function extractGitHubHeadingSlugs(markdownText) {
  const stripped = stripFencedCodeBlocks(markdownText);
  const slugs = new Set();
  const counts = new Map();

  for (const line of stripped.split("\n")) {
    const match = line.match(/^\s{0,3}(#{1,6})[ \t]+(.+?)\s*$/);
    if (!match) continue;
    const cleaned = cleanHeadingInlineMarkdown(match[2]);
    const base = cleaned
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}_ -]/gu, "")
      .replace(/ /g, "-");
    if (!base) continue;

    const seen = counts.get(base) || 0;
    const slug = seen === 0 ? base : `${base}-${seen}`;
    counts.set(base, seen + 1);
    slugs.add(slug);
  }
  return slugs;
}

function extractMarkdownLinks(markdownText) {
  const stripped = stripFencedCodeBlocks(markdownText);
  const links = [];
  const linkRe = /!?\[((?:\\.|[^\]])*)\]\(([^)\n]+)\)/g;
  let match;
  while ((match = linkRe.exec(stripped)) !== null) {
    let rawTarget = match[2].trim();
    const quotedTitleMatch = rawTarget.match(/^(\S+)\s+["'][^"']*["']$/);
    if (quotedTitleMatch) {
      rawTarget = quotedTitleMatch[1];
    }
    if (rawTarget.startsWith("<") && rawTarget.endsWith(">")) {
      rawTarget = rawTarget.slice(1, -1).trim();
    }
    if (!rawTarget || /^(?:https?:|mailto:|tel:|data:)/i.test(rawTarget)) {
      continue;
    }
    links.push(rawTarget);
  }
  return links;
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractRuleBlock(cleanCss, selector) {
  const re = new RegExp(`(?:^|\\n)${escapeRegExp(selector)}\\s*\\{([\\s\\S]*?)\\n\\}`);
  const match = cleanCss.match(re);
  return match ? match[1] : null;
}

function extractSingleLineBlock(cleanCss, selector) {
  const re = new RegExp(`(?:^|\\n)${escapeRegExp(selector)}\\s*\\{([\\s\\S]*?)\\}`);
  const match = cleanCss.match(re);
  return match ? match[1] : null;
}

function parseLightDarkTokens(blockBody) {
  const map = new Map();
  const tokenRe = /(--md-(?:sys|custom)-color-[a-z0-9-]+)\s*:\s*light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)\s*;/g;
  let m;
  while ((m = tokenRe.exec(blockBody)) !== null) {
    map.set(m[1], { light: m[2].toLowerCase(), dark: m[3].toLowerCase() });
  }
  return map;
}

function parseTailwindMappings(blockBody) {
  const map = new Map();
  const re = /(--color-[a-z0-9-]+)\s*:\s*var\(\s*(--md-(?:sys|custom)-color-[a-z0-9-]+)\s*\)\s*;/g;
  let m;
  while ((m = re.exec(blockBody)) !== null) {
    map.set(m[1], m[2]);
  }
  return map;
}

function hexToRgb(hex) {
  assert(/^#[0-9a-fA-F]{6}$/.test(hex), `Expected 6-digit hex, got '${hex}'`);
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

function labChroma(hex) {
  const [r8, g8, b8] = hexToRgb(hex);
  const linearize = (c8) => {
    const c = c8 / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const r = linearize(r8);
  const g = linearize(g8);
  const b = linearize(b8);
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1.0;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  const a = 500 * (fx - fy);
  const bStar = 200 * (fy - fz);
  return Math.hypot(a, bStar);
}

function hsvSaturation(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

function runGenerator(scriptPath, args, cwd) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd,
    encoding: "utf8",
    windowsHide: true,
  });
}

// 1. SKILL.md YAML frontmatter (agentskills.io real hard limits ONLY) + agents/openai.yaml
record("1. SKILL.md frontmatter & agents/openai.yaml", () => {
  const skillMdPath = path.join(SKILL_DIR, "SKILL.md");
  assert(fs.existsSync(skillMdPath), `Missing ${skillMdPath}`);
  const fm = parseFrontmatter(fs.readFileSync(skillMdPath, "utf8"));

  const parentDir = path.basename(SKILL_DIR);
  assert(typeof fm.name === "string" && fm.name.length > 0, "Frontmatter 'name' is missing");
  assert(
    fm.name === parentDir,
    `Frontmatter 'name' (${fm.name}) must match parent directory (${parentDir})`
  );
  assert(
    fm.name.length >= 1 && fm.name.length <= 64,
    `Frontmatter 'name' length (${fm.name.length}) must be 1-64 characters`
  );
  assert(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.name),
    `Frontmatter 'name' (${fm.name}) violates lowercase hyphen regex`
  );

  assert(
    typeof fm.description === "string" && fm.description.trim().length > 0,
    "Frontmatter 'description' must be non-empty"
  );
  assert(
    fm.description.length <= 1024,
    `Frontmatter 'description' length (${fm.description.length}) exceeds 1024 characters`
  );
  if (fm.compatibility !== undefined) {
    assert(
      typeof fm.compatibility === "string" && fm.compatibility.trim().length > 0,
      "Frontmatter 'compatibility' must be non-empty if present"
    );
    assert(
      fm.compatibility.length <= 500,
      `Frontmatter 'compatibility' length (${fm.compatibility.length}) exceeds 500 characters`
    );
  }

  assert(fm.license === "Apache-2.0", `Frontmatter 'license' must be 'Apache-2.0', got '${fm.license}'`);

  const openaiYamlPath = path.join(SKILL_DIR, "agents", "openai.yaml");
  assert(fs.existsSync(openaiYamlPath), "Missing agents/openai.yaml");
  const openaiYaml = normalizeNewlines(fs.readFileSync(openaiYamlPath, "utf8"));
  for (const key of ["display_name:", "short_description:", "allow_implicit_invocation: true"]) {
    assert(openaiYaml.includes(key), `agents/openai.yaml missing '${key}'`);
  }

  return `name=${fm.name}, desc=${fm.description.length}c, compat=${fm.compatibility?.length ?? 0}c, openai.yaml ok`;
});

// The inventory corresponds to the two flows exercised in browser-check.py.
record("2. Component recipes & direct routes", () => {
  const files = walkFiles(SKILL_DIR);
  const markup = walkFiles(path.join(SKILL_DIR, "assets")).filter(file => /\.html?$/i.test(file))
    .map(file => path.relative(SKILL_DIR, file).split(path.sep).join("/")).sort();
  assert(JSON.stringify(markup) === JSON.stringify(RECIPES), "Unexpected recipe inventory: " + markup);
  const icons = path.join(SKILL_DIR, "assets", "icons");
  const masks = fs.readFileSync(path.join(icons, "symbols.css"), "utf8");
  for (const svg of fs.readdirSync(icons).filter(name => name.endsWith(".svg"))) {
    const symbol = fs.readFileSync(path.join(icons, svg), "utf8").trim();
    const name = path.basename(svg, ".svg");
    const mask = masks.split("\n").find(line => line.includes(`[data-icon="${name}"]`));
    assert(mask && decodeURIComponent(mask.split("data:image/svg+xml,")[1].split('")')[0]) === symbol, "Icon mask differs from " + svg);
  }
  const router = extractMarkdownLinks(fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8"))
    .map(target => target.split("#")[0]);
  const guides = files.filter(file => file.startsWith(path.join(SKILL_DIR, "references") + path.sep));
  for (const file of [...guides, ...RECIPES.map(name => path.join(SKILL_DIR, name))]) {
    const target = path.relative(SKILL_DIR, file).split(path.sep).join("/");
    assert(router.includes(target), "Missing direct SKILL.md route to " + target);
  }
  return `${RECIPES.length} browser recipes, ${guides.length} directly routed guides`;
});

// 3. Relative Markdown links & #anchor headings
record("3. Relative Markdown links & #anchors", () => {
  const mdFiles = getMarkdownFiles();
  const slugCache = new Map();

  function getSlugs(filePath) {
    if (!slugCache.has(filePath)) {
      const content = fs.readFileSync(filePath, "utf8");
      slugCache.set(filePath, extractGitHubHeadingSlugs(content));
    }
    return slugCache.get(filePath);
  }

  let checkedLinks = 0;
  let checkedAnchors = 0;

  for (const mdFile of mdFiles) {
    const content = fs.readFileSync(mdFile, "utf8");
    const links = extractMarkdownLinks(content);
    for (const target of links) {
      const hashIdx = target.indexOf("#");
      const filePart = hashIdx === -1 ? target : target.slice(0, hashIdx);
      const anchorPart = hashIdx === -1 ? null : target.slice(hashIdx + 1);

      const resolvedTarget =
        filePart === "" ? mdFile : installedTarget(mdFile, decodeURIComponent(filePart));
      assert(
        fs.existsSync(resolvedTarget) && fs.statSync(resolvedTarget).isFile(),
        `Broken link in ${path.relative(REPO_ROOT, mdFile)}: '${target}' -> missing file '${path.relative(REPO_ROOT, resolvedTarget)}'`
      );
      checkedLinks += 1;

      if (anchorPart !== null && anchorPart.length > 0) {
        assert(
          resolvedTarget.endsWith(".md"),
          `Anchor '#${anchorPart}' in ${path.relative(REPO_ROOT, mdFile)} targets non-Markdown file '${filePart}'`
        );
        const slugs = getSlugs(resolvedTarget);
        const decodedAnchor = decodeURIComponent(anchorPart).toLowerCase();
        assert(
          slugs.has(decodedAnchor),
          `Broken anchor in ${path.relative(REPO_ROOT, mdFile)}: '${target}' -> heading '#${anchorPart}' not found in ${path.relative(REPO_ROOT, resolvedTarget)}`
        );
        checkedAnchors += 1;
      }
    }
  }

  assert(checkedLinks > 0, "Expected at least one relative Markdown link to check");
  return `${mdFiles.length} files, ${checkedLinks} links (${checkedAnchors} anchors)`;
});

// 4. Pure foundation token integrity (assets/m3e-tokens.css)
const tokensCssPath = path.join(SKILL_DIR, "assets", "m3e-tokens.css");
const tokensCssRaw = fs.readFileSync(tokensCssPath, "utf8");

record("4. Foundation token integrity (assets/m3e-tokens.css)", () => {
  const cleanCss = stripCssComments(normalizeNewlines(tokensCssRaw));

  const rootBlock = extractRuleBlock(cleanCss, ":root");
  assert(rootBlock !== null, "assets/m3e-tokens.css missing ':root {' block");
  assert(
    /\bcolor-scheme\s*:\s*light\s+dark\s*;/.test(rootBlock),
    "assets/m3e-tokens.css :root missing 'color-scheme: light dark;'"
  );

  const colorMap = parseLightDarkTokens(rootBlock);
  for (const token of ALL_EXPECTED_COLOR_TOKENS) {
    assert(
      colorMap.has(token),
      `assets/m3e-tokens.css missing light-dark(...) color token '${token}'`
    );
  }
  assert(
    colorMap.size === ALL_EXPECTED_COLOR_TOKENS.length,
    `Expected exactly ${ALL_EXPECTED_COLOR_TOKENS.length} color tokens in :root, found ${colorMap.size}`
  );

  const lightOverride = extractSingleLineBlock(cleanCss, ':root[data-theme="light"]');
  assert(
    lightOverride && /\bcolor-scheme\s*:\s*light\s*;/.test(lightOverride),
    'assets/m3e-tokens.css missing :root[data-theme="light"] { color-scheme: light; }'
  );

  const darkOverride = extractSingleLineBlock(cleanCss, ':root[data-theme="dark"]');
  assert(
    darkOverride && /\bcolor-scheme\s*:\s*dark\s*;/.test(darkOverride),
    'assets/m3e-tokens.css missing :root[data-theme="dark"] { color-scheme: dark; }'
  );

  const motionStandardBlock = extractRuleBlock(cleanCss, ':root[data-motion="standard"]');
  assert(
    motionStandardBlock && motionStandardBlock.includes("--md-sys-motion-spatial-fast"),
    'assets/m3e-tokens.css missing :root[data-motion="standard"] motion overrides'
  );

  const reducedMotionMatch = cleanCss.match(
    /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{([\s\S]*?\n[ \t]*\})\s*\}/
  );
  assert(reducedMotionMatch, "assets/m3e-tokens.css missing @media (prefers-reduced-motion: reduce)");
  for (const durToken of [
    "--md-sys-motion-duration-spatial-fast",
    "--md-sys-motion-duration-spatial-default",
    "--md-sys-motion-duration-spatial-slow",
    "--md-sys-motion-duration-effects-fast",
    "--md-sys-motion-duration-effects-default",
    "--md-sys-motion-duration-effects-slow",
    "--md-sys-motion-duration-standard-spatial-fast",
  ]) {
    const durRe = new RegExp(`${escapeRegExp(durToken)}\\s*:\\s*0\\.01ms\\s*;`);
    assert(
      durRe.test(reducedMotionMatch[1]),
      `prefers-reduced-motion block missing '${durToken}: 0.01ms;'`
    );
  }

  const definedVars = new Set();
  const defRe = /(--md-[a-zA-Z0-9_-]+)\s*:/g;
  let match;
  while ((match = defRe.exec(cleanCss)) !== null) {
    definedVars.add(match[1]);
  }
  assert(!/\.m3e-[\w-]+/.test(cleanCss), "Component selectors belong in the component stylesheet");
  for (const [role, family] of [["brand", "Google Sans Flex"], ["plain", "Roboto Flex"]]) {
    assert(rootBlock.includes(`--md-ref-typeface-${role}: "${family}"`), `Unexpected ${role} typeface`);
  }
  const components = stripCssComments(fs.readFileSync(path.join(SKILL_DIR, "assets", "m3e-components.css"), "utf8"));
  const undefinedRefs = [];
  let refCount = 0;
  const combinedCss = cleanCss + components;
  const varRe = /var\(\s*(--md-[a-zA-Z0-9_-]+)\s*(?:,|\))/g;
  while ((match = varRe.exec(combinedCss)) !== null) {
    refCount += 1;
    if (!definedVars.has(match[1])) {
      undefinedRefs.push(match[1]);
    }
  }
  assert(
    undefinedRefs.length === 0,
    `Undefined CSS variable references in m3e-tokens.css: ${[...new Set(undefinedRefs)].join(", ")}`
  );

  return `53 light-dark colors (45 sys + 8 custom), theme/motion/reduced-motion blocks, ${definedVars.size} defined vars, ${refCount} refs (0 undefined)`;
});

// 5. Standalone install & scripts/generate-theme.mjs
record("5. Standalone install & scripts/generate-theme.mjs", () => {
  const installTmp = fs.mkdtempSync(path.join(os.tmpdir(), "m3e-skill-install-"));
  const projectTmp = fs.mkdtempSync(path.join(os.tmpdir(), "m3e-project-cwd-"));

  try {
    const installedSkillDir = path.join(installTmp, SKILL_NAME);
    fs.cpSync(SKILL_DIR, installedSkillDir, { recursive: true });
    const installedGenerator = path.join(installedSkillDir, "scripts", "generate-theme.mjs");
    assert(fs.existsSync(installedGenerator), "Copied skill is missing scripts/generate-theme.mjs");

    for (const recipe of RECIPES) {
      const file = path.join(installedSkillDir, recipe);
      for (const [, target] of fs.readFileSync(file, "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
        installedTarget(file, target, installedSkillDir);
      }
    }
    const setup = path.join(installedSkillDir, "scripts", "init-web.mjs");
    for (const profile of ["app", "editorial"]) {
      const dest = profile + " styles";
      const args = ["--profile", profile, "--out-dir", dest, "--seed", "#00736B"];
      const run = runGenerator(setup, args, projectTmp);
      assert(run.status === 0, run.stderr);
      const names = ["m3e-tokens.css", "theme.css", "m3e-components.css"];
      const links = names.map(name => `<link rel="stylesheet" href="${encodeURIComponent(dest)}/${name}">`);
      assert(normalizeNewlines(run.stdout).trim() === links.join("\n"), "Incorrect setup link order or URL");
      for (const name of [names[0], names[2]]) {
        assert(fs.readFileSync(path.join(projectTmp, dest, name)).equals(fs.readFileSync(path.join(installedSkillDir, "assets", name))), "Incorrect copied asset");
      }
      const theme = fs.readFileSync(path.join(projectTmp, dest, "theme.css"), "utf8");
      const expected = runGenerator(installedGenerator, ["--seed", "#00736B", "--scheme", "expressive"], projectTmp);
      assert(expected.status === 0 && expected.stdout === theme, "Incorrect profile theme for " + profile);
      assert(runGenerator(setup, args, projectTmp).status === 0, "Identical setup retry failed");
      const conflict = runGenerator(setup, [...args.slice(0, -1), "#ffffff"], projectTmp);
      assert(conflict.status !== 0 && fs.readFileSync(path.join(projectTmp, dest, "theme.css"), "utf8") === theme,
        "Setup overwrote an existing theme");
    }

    // --help exits 0
    const rHelp = runGenerator(installedGenerator, ["--help"], projectTmp);
    assert(rHelp.status === 0, `--help failed with exit ${rHelp.status}: ${rHelp.stderr}`);
    assert(rHelp.stdout.includes("Usage:"), "--help output missing Usage text");

    // Default --scheme (omitted) -> Scheme: expressive, --format css
    const rDefault = runGenerator(
      installedGenerator,
      ["--seed", "#165B3D", "--out", "./theme-default.css"],
      projectTmp
    );
    assert(rDefault.status === 0, `Default run failed (exit ${rDefault.status}): ${rDefault.stderr}`);
    const defaultPath = path.join(projectTmp, "theme-default.css");
    const defaultBuf = fs.readFileSync(defaultPath);
    const defaultCss = normalizeNewlines(defaultBuf.toString("utf8"));
    assert(
      /\/\*\s*[\s\S]*\*\s*Scheme:\s*expressive\b[\s\S]*\*\//.test(defaultCss),
      "Default omitted --scheme must record 'Scheme: expressive' in metadata header"
    );

    const cleanDefault = stripCssComments(defaultCss);
    const rootBlock = extractRuleBlock(cleanDefault, ":root");
    assert(rootBlock, "--format css missing ':root {' block");
    assert(
      /\bcolor-scheme\s*:\s*light\s+dark\s*;/.test(rootBlock),
      "--format css :root missing 'color-scheme: light dark;'"
    );
    assert(
      /:root\[data-theme="light"\]\s*\{\s*color-scheme:\s*light;\s*\}/.test(cleanDefault),
      '--format css missing :root[data-theme="light"]'
    );
    assert(
      /:root\[data-theme="dark"\]\s*\{\s*color-scheme:\s*dark;\s*\}/.test(cleanDefault),
      '--format css missing :root[data-theme="dark"]'
    );

    const cssColors = parseLightDarkTokens(rootBlock);
    assert(
      cssColors.size === ALL_EXPECTED_COLOR_TOKENS.length,
      `Expected ${ALL_EXPECTED_COLOR_TOKENS.length} light-dark color tokens, got ${cssColors.size}`
    );
    for (const token of ALL_EXPECTED_COLOR_TOKENS) {
      assert(cssColors.has(token), `--format css missing token ${token}`);
    }

    // Repeated run byte-identical
    const rRepeat = runGenerator(
      installedGenerator,
      ["--seed", "#165B3D", "--out", "./theme-repeat.css"],
      projectTmp
    );
    assert(rRepeat.status === 0, `Repeat run failed: ${rRepeat.stderr}`);
    const repeatBuf = fs.readFileSync(path.join(projectTmp, "theme-repeat.css"));
    assert(Buffer.compare(defaultBuf, repeatBuf) === 0, "Repeated runs are not byte-identical");

    // --format tailwind
    const rTw = runGenerator(
      installedGenerator,
      ["--seed", "#165B3D", "--format", "tailwind", "--out", "./theme-tailwind.css"],
      projectTmp
    );
    assert(rTw.status === 0, `--format tailwind failed: ${rTw.stderr}`);
    const twClean = stripCssComments(
      normalizeNewlines(fs.readFileSync(path.join(projectTmp, "theme-tailwind.css"), "utf8"))
    );
    const themeBlock = extractRuleBlock(twClean, "@theme");
    assert(themeBlock, "--format tailwind missing '@theme {' block");
    const twMappings = parseTailwindMappings(themeBlock);
    assert(
      twMappings.size === ALL_EXPECTED_COLOR_TOKENS.length,
      `Expected ${ALL_EXPECTED_COLOR_TOKENS.length} @theme --color-* tokens, got ${twMappings.size}`
    );
    for (const token of ALL_EXPECTED_COLOR_TOKENS) {
      const expectedTw = token.replace(/^--md-(?:sys|custom)-color-/, "--color-");
      assert(
        twMappings.get(expectedTw) === token,
        `@theme missing or mismatched mapping for '${expectedTw}' -> 'var(${token})'`
      );
    }

    // --root .m3e
    const rScoped = runGenerator(
      installedGenerator,
      ["--seed", "#165B3D", "--root", ".m3e", "--out", "./theme-scoped.css"],
      projectTmp
    );
    assert(rScoped.status === 0, `--root .m3e failed: ${rScoped.stderr}`);
    const scopedClean = stripCssComments(
      normalizeNewlines(fs.readFileSync(path.join(projectTmp, "theme-scoped.css"), "utf8"))
    );
    assert(!scopedClean.includes(":root"), "--root .m3e output must not contain ':root'");
    assert(extractRuleBlock(scopedClean, ".m3e"), "--root .m3e missing '.m3e {'");
    assert(
      extractSingleLineBlock(scopedClean, '.m3e[data-theme="light"]'),
      '--root .m3e missing .m3e[data-theme="light"]'
    );
    assert(
      extractSingleLineBlock(scopedClean, '.m3e[data-theme="dark"]'),
      '--root .m3e missing .m3e[data-theme="dark"]'
    );

    // --scheme fidelity (2021)
    const rFidelity = runGenerator(
      installedGenerator,
      ["--seed", "#B43E1A", "--scheme", "fidelity", "--out", "./theme-fidelity.css"],
      projectTmp
    );
    assert(rFidelity.status === 0, `--scheme fidelity failed: ${rFidelity.stderr}`);
    const fidelityCss = normalizeNewlines(
      fs.readFileSync(path.join(projectTmp, "theme-fidelity.css"), "utf8")
    );
    assert(
      /\/\*[\s\S]*Color algorithm spec:[^\n]*2021[\s\S]*\*\//.test(fidelityCss),
      "--scheme fidelity metadata comment must record 2021"
    );
    const fidelityColors = parseLightDarkTokens(extractRuleBlock(stripCssComments(fidelityCss), ":root"));
    assert(
      fidelityColors.get("--md-sys-color-primary").light !==
        cssColors.get("--md-sys-color-primary").light,
      "Fidelity #B43E1A light primary must differ from #165B3D"
    );

    // Invalid inputs exit non-zero without touching existing --out file
    const invalidCases = [
      ["--seed", "#ZZZZZZ", "--out", "./theme-default.css"],
      ["--seed", "123456", "--out", "./theme-default.css"],
      ["--seed", "#165B3D", "--format", "xml", "--out", "./theme-default.css"],
    ];
    for (const args of invalidCases) {
      const rBad = runGenerator(installedGenerator, args, projectTmp);
      assert(
        rBad.status !== 0,
        `Invalid args (${args.join(" ")}) unexpectedly succeeded with exit 0`
      );
      const afterBuf = fs.readFileSync(defaultPath);
      assert(
        Buffer.compare(defaultBuf, afterBuf) === 0,
        `Invalid args (${args.join(" ")}) modified existing --out file`
      );
    }

    // --format json + chroma & contrast verification across 3 seeds
    const seedSummaries = [];
    for (const seed of ["#165B3D", "#3B5BA9", "#006B61"]) {
      const rJson = runGenerator(
        installedGenerator,
        ["--seed", seed, "--format", "json"],
        projectTmp
      );
      assert(rJson.status === 0, `--format json failed for ${seed}: ${rJson.stderr}`);
      const parsed = JSON.parse(rJson.stdout);
      assert(
        parsed && typeof parsed.meta === "object" && parsed.light && parsed.dark,
        `JSON output missing meta/light/dark for ${seed}`
      );
      assert(parsed.meta.seed === seed, `JSON meta.seed mismatch for ${seed}`);
      assert(parsed.meta.scheme === "expressive", `JSON meta.scheme expected expressive, got ${parsed.meta.scheme}`);

      const lightKeys = Object.keys(parsed.light);
      const darkKeys = Object.keys(parsed.dark);
      assert(
        lightKeys.length === 53 && darkKeys.length === 53,
        `Expected 53 light and 53 dark keys in JSON for ${seed}, got ${lightKeys.length}/${darkKeys.length}`
      );
      for (const token of ALL_EXPECTED_COLOR_TOKENS) {
        assert(/^#[0-9a-f]{6}$/.test(parsed.light[token]), `Invalid light hex for ${token} in ${seed}`);
        assert(/^#[0-9a-f]{6}$/.test(parsed.dark[token]), `Invalid dark hex for ${token} in ${seed}`);
      }

      const lightSuccessCont = parsed.light["--md-custom-color-success-container"];
      const lightOnSuccessCont = parsed.light["--md-custom-color-on-success-container"];
      const lightWarningCont = parsed.light["--md-custom-color-warning-container"];
      const lightOnWarningCont = parsed.light["--md-custom-color-on-warning-container"];

      const [sr, sg] = hexToRgb(lightSuccessCont);
      const sChroma = labChroma(lightSuccessCont);
      const sSat = hsvSaturation(lightSuccessCont);
      assert(
        sChroma <= 32.0 && sSat <= 0.30 && sg - sr <= 70,
        `${seed} light success-container ${lightSuccessCont} too saturated/neon (C*ab=${sChroma.toFixed(1)}, sat=${sSat.toFixed(2)}, G-R=${sg - sr})`
      );

      const [wr, wg] = hexToRgb(lightWarningCont);
      const wChroma = labChroma(lightWarningCont);
      const wSat = hsvSaturation(lightWarningCont);
      assert(
        wChroma <= 45.0 && wSat <= 0.45 && wg <= wr,
        `${seed} light warning-container ${lightWarningCont} too saturated/neon (C*ab=${wChroma.toFixed(1)}, sat=${wSat.toFixed(2)})`
      );

      for (const mode of ["light", "dark"]) {
        const scRatio = contrastRatio(
          parsed[mode]["--md-custom-color-on-success-container"],
          parsed[mode]["--md-custom-color-success-container"]
        );
        const wcRatio = contrastRatio(
          parsed[mode]["--md-custom-color-on-warning-container"],
          parsed[mode]["--md-custom-color-warning-container"]
        );
        assert(
          scRatio >= 4.5,
          `${seed} ${mode} success-container contrast ${scRatio.toFixed(2)}:1 < 4.5:1`
        );
        assert(
          wcRatio >= 4.5,
          `${seed} ${mode} warning-container contrast ${wcRatio.toFixed(2)}:1 < 4.5:1`
        );
      }

      const scLightContrast = contrastRatio(lightOnSuccessCont, lightSuccessCont);
      seedSummaries.push(`${seed}:${lightSuccessCont}(C=${sChroma.toFixed(1)},${scLightContrast.toFixed(1)}:1)`);
    }

    return `app/editorial setup, CSS/Tailwind/JSON/scoped/fidelity/invalid ok; ${seedSummaries.join(" ")}`;
  } finally {
    fs.rmSync(installTmp, { recursive: true, force: true });
    fs.rmSync(projectTmp, { recursive: true, force: true });
  }
});

// 6. Licenses, sources/sources.json & root Apache-2.0 LICENSE
record("6. Licenses, sources/sources.json & Apache-2.0 LICENSE", () => {
  const noticesPath = path.join(SKILL_DIR, "LICENSES", "THIRD-PARTY-NOTICES.md");
  const apachePath = path.join(SKILL_DIR, "LICENSES", "material-color-utilities-APACHE-2.0.txt");
  const sourcesJsonPath = path.join(REPO_ROOT, "sources", "sources.json");
  const sourcesReadmePath = path.join(REPO_ROOT, "sources", "README.md");
  const rootLicensePath = path.join(REPO_ROOT, "LICENSE");
  const rootNoticePath = path.join(REPO_ROOT, "NOTICE");
  const skillNoticePath = path.join(SKILL_DIR, "NOTICE");

  for (const p of [noticesPath, apachePath, sourcesJsonPath, sourcesReadmePath, rootLicensePath, rootNoticePath, skillNoticePath]) {
    assert(
      fs.existsSync(p) && fs.statSync(p).isFile(),
      `Missing required file: ${path.relative(REPO_ROOT, p)}`
    );
  }

  const notices = fs.readFileSync(noticesPath, "utf8");
  assert(
    notices.includes("@material/material-color-utilities") && notices.includes("Apache"),
    "THIRD-PARTY-NOTICES.md missing @material/material-color-utilities Apache attribution"
  );

  const apache = fs.readFileSync(apachePath, "utf8");
  assert(
    apache.includes("Apache License") && apache.includes("Version 2.0"),
    "material-color-utilities-APACHE-2.0.txt does not contain Apache 2.0 license text"
  );

  const sourcesData = JSON.parse(fs.readFileSync(sourcesJsonPath, "utf8"));
  assert(sourcesData.skill === SKILL_NAME, `sources.json skill mismatch: ${sourcesData.skill}`);
  assert(
    Array.isArray(sourcesData.components) && sourcesData.components.length > 0,
    "sources.json missing components"
  );

  const sourcesReadme = fs.readFileSync(sourcesReadmePath, "utf8");
  assert(sourcesReadme.trim().length > 0, "sources/README.md is empty");

  const rootLicense = fs.readFileSync(rootLicensePath, "utf8");
  const installedLicense = fs.readFileSync(path.join(SKILL_DIR, "LICENSES", "APACHE-2.0.txt"), "utf8");
  const skillLicense = fs.readFileSync(path.join(SKILL_DIR, "LICENSE"), "utf8");
  assert(normalizeNewlines(rootLicense) === normalizeNewlines(installedLicense), "Installed Apache-2.0 text differs from the root LICENSE");
  assert(normalizeNewlines(rootLicense) === normalizeNewlines(skillLicense), "Skill LICENSE differs from the root LICENSE");

  assert(
    rootLicense.includes("Apache License") &&
      rootLicense.includes("Version 2.0, January 2004") &&
      rootLicense.includes("Copyright 2026 joegibes"),
    "Root LICENSE does not appear to be Apache-2.0 for joegibes"
  );

  for (const noticePath of [rootNoticePath, skillNoticePath]) {
    const notice = fs.readFileSync(noticePath, "utf8");
    assert(
      notice.includes("Copyright 2018-2023 Google, Inc.") &&
        notice.includes("https://material-web.dev/") &&
        notice.includes("https://github.com/material-components/material-web") &&
        notice.includes("derivative") &&
        notice.includes("@material/web"),
      `${path.relative(REPO_ROOT, noticePath)} is missing Material Web attribution`
    );
  }

  assert(
    notices.includes("derivative work of") && notices.includes("Copyright 2018-2023 Google, Inc."),
    "THIRD-PARTY-NOTICES.md missing Material Web derivative attribution"
  );

  return `notices + Apache-2.0 + sources.json (${sourcesData.components.length} components) + Material Web NOTICE`;
});

// 7. Modular components, --detect, lint-m3e & static registry
record("7. Modular components, --detect, lint-m3e & static registry", () => {
  const cleanTokens = stripCssComments(normalizeNewlines(tokensCssRaw));
  const definedVars = new Set();
  for (const m of cleanTokens.matchAll(/(--md-[a-zA-Z0-9_-]+)\s*:/g)) {
    definedVars.add(m[1]);
  }

  const componentsDir = path.join(SKILL_DIR, "assets", "components");
  const expectedPartials = [
    "base.css",
    "cards.css",
    "buttons.css",
    "button-groups.css",
    "switches.css",
    "sliders.css",
    "sheets-and-dialogs.css",
    "app-bar.css",
  ];
  for (const partial of expectedPartials) {
    const p = path.join(componentsDir, partial);
    assert(fs.existsSync(p) && fs.statSync(p).isFile(), `Missing component partial: assets/components/${partial}`);
    const cleanPartial = stripCssComments(fs.readFileSync(p, "utf8"));
    for (const m of cleanPartial.matchAll(/var\(\s*(--md-[a-zA-Z0-9_-]+)\s*(?:,|\))/g)) {
      assert(definedVars.has(m[1]), `Undefined CSS variable '${m[1]}' in assets/components/${partial}`);
    }
  }

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "m3e-modular-check-"));
  try {
    const initScript = path.join(SKILL_DIR, "scripts", "init-web.mjs");
    const lintScript = path.join(SKILL_DIR, "scripts", "lint-m3e.mjs");
    assert(fs.existsSync(lintScript), "Missing scripts/lint-m3e.mjs");

    // --detect on empty temp dir
    const emptyDir = path.join(tmpRoot, "empty");
    fs.mkdirSync(emptyDir, { recursive: true });
    const rDetect = runGenerator(initScript, ["--detect"], emptyDir);
    assert(rDetect.status === 0, `init-web.mjs --detect failed: ${rDetect.stderr}`);
    const detected = JSON.parse(rDetect.stdout);
    assert(detected.stack === "static-html", `Expected stack 'static-html', got '${detected.stack}'`);

    // --components subset writes smaller m3e-components.css
    const subsetDir = path.join(tmpRoot, "subset");
    const rSubset = runGenerator(
      initScript,
      ["--profile", "app", "--components", "cards,switches,sliders", "--seed", "#165B3D", "--out-dir", subsetDir],
      tmpRoot
    );
    assert(rSubset.status === 0, `init-web.mjs --components failed: ${rSubset.stderr}`);
    const fullCssSize = fs.statSync(path.join(SKILL_DIR, "assets", "m3e-components.css")).size;
    const subsetCssSize = fs.statSync(path.join(subsetDir, "m3e-components.css")).size;
    assert(subsetCssSize > 0 && subsetCssSize < fullCssSize, `Expected subset m3e-components.css (${subsetCssSize}) < full (${fullCssSize})`);

    // lint-m3e.mjs --help & freshly initialized dashboard starter
    const rLintHelp = runGenerator(lintScript, ["--help"], tmpRoot);
    assert(rLintHelp.status === 0, `lint-m3e.mjs --help failed: ${rLintHelp.stderr}`);

    const dashDir = path.join(tmpRoot, "dashboard");
    const rDash = runGenerator(
      initScript,
      ["--profile", "app", "--starter", "dashboard", "--seed", "#165B3D", "--out-dir", dashDir],
      tmpRoot
    );
    assert(rDash.status === 0, `init-web.mjs --starter dashboard failed: ${rDash.stderr}`);
    const rLintDash = runGenerator(lintScript, [dashDir], tmpRoot);
    assert(rLintDash.status === 0, `lint-m3e.mjs failed on dashboard starter:\n${rLintDash.stdout}\n${rLintDash.stderr}`);

    // Static shadcn registry validation (docs/r/)
    const registryDir = path.join(REPO_ROOT, "docs", "r");
    const registryIndex = path.join(registryDir, "registry.json");
    assert(fs.existsSync(registryIndex), "Missing docs/r/registry.json");
    const registryRaw = fs.readFileSync(registryIndex, "utf8");
    assert(!registryRaw.includes("localhost"), "docs/r/registry.json contains localhost URL");
    const registryJson = JSON.parse(registryRaw);
    assert(Array.isArray(registryJson.items) && registryJson.items.length > 0, "docs/r/registry.json missing items");

    const itemFiles = fs.readdirSync(registryDir).filter((f) => /^m3e-.*\.json$/.test(f));
    assert(itemFiles.length > 0, "No docs/r/m3e-*.json items found");
    for (const itemFile of itemFiles) {
      const raw = fs.readFileSync(path.join(registryDir, itemFile), "utf8");
      assert(!raw.includes("localhost"), `docs/r/${itemFile} contains localhost URL`);
      JSON.parse(raw);
    }

    return `${expectedPartials.length} partials, --detect=static-html, subset ${subsetCssSize}B < ${fullCssSize}B, lint-m3e ok, ${itemFiles.length} registry items`;
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

// Summary table
const nameWidth = Math.max(20, ...results.map((r) => r.name.length));
const statusWidth = 6;
console.log("");
console.log(`${"Check".padEnd(nameWidth)} | ${"Status".padEnd(statusWidth)} | Details`);
console.log(`${"-".repeat(nameWidth)}-+-${"-".repeat(statusWidth)}-+${"-".repeat(48)}`);
for (const r of results) {
  console.log(`${r.name.padEnd(nameWidth)} | ${r.status.padEnd(statusWidth)} | ${r.detail}`);
}
console.log("");

const failed = results.filter((r) => r.status === "FAIL");
if (failed.length > 0) {
  console.error(`Validation FAILED (${failed.length}/${results.length} checks failed).`);
  process.exit(1);
}
console.log(`Validation PASSED (${results.length}/${results.length} checks passed).`);
