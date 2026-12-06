#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const help = `Usage: node init-web.mjs --profile app|editorial --out-dir <directory> [--seed "#3B5BA9"] [--scheme <scheme>] [--spec 2021|2025] [--starter dashboard|settings|panel|selection|commands|inline-actions] [--components all|<csv>]
       node init-web.mjs --detect [--out-dir <directory>]
Copies the foundation and component CSS, generates theme.css offline, and prints stylesheet
links relative to the current directory (run beside the target HTML). Existing identical
files can be reused. --starter writes a working index.html, app.js and styles.css beside
the three stylesheets inside --out-dir. Choose an empty directory for a new page.
--components selects a modular subset of CSS partials (cards, buttons, button-groups,
switches, sliders, sheets-and-dialogs, app-bar) or "all" (default).
--detect inspects the target directory and outputs stack detection JSON.
Both profiles use expressive by default. Node 20+.`;

const starterReferences = {
  dashboard: ["layout-and-composition.md", "cards-and-tiles.md", "sliders.md", "switches.md", "sheets-and-dialogs.md"],
  settings: ["layout-and-composition.md", "cards-and-tiles.md", "sliders.md", "switches.md"],
  panel: ["layout-and-composition.md", "cards-and-tiles.md", "sliders.md", "commands-and-choices.md"],
  commands: ["layout-and-composition.md", "commands-and-choices.md", "cards-and-tiles.md"],
  "inline-actions": ["layout-and-composition.md", "commands-and-choices.md", "sliders.md", "cards-and-tiles.md"],
  selection: ["layout-and-composition.md", "commands-and-choices.md", "cards-and-tiles.md", "system-controls.md"],
};

const canonicalComponents = [
  "cards",
  "buttons",
  "button-groups",
  "switches",
  "sliders",
  "sheets-and-dialogs",
  "app-bar",
];

const componentAliases = {
  base: "base",
  card: "cards",
  cards: "cards",
  button: "buttons",
  buttons: "buttons",
  "button-group": "button-groups",
  "button-groups": "button-groups",
  groups: "button-groups",
  choices: "button-groups",
  switch: "switches",
  switches: "switches",
  slider: "sliders",
  sliders: "sliders",
  sheet: "sheets-and-dialogs",
  sheets: "sheets-and-dialogs",
  dialog: "sheets-and-dialogs",
  dialogs: "sheets-and-dialogs",
  "sheets-and-dialogs": "sheets-and-dialogs",
  appbar: "app-bar",
  "app-bar": "app-bar",
};

const externalLibraries = [
  "@m3e/web",
  "@material/web",
  "beercss",
  "m3-svelte",
  "@angular/material",
  "vuetify",
];

// Builders often run the initializer from outside the installed skill.
// Emit absolute reading paths on stderr so stdout remains pasteable HTML.
function printStarterReferences(starter) {
  console.error(`M3E references for "${starter}" starter:`);
  for (const ref of starterReferences[starter]) {
    const guide = new URL(`../references/${ref}`, import.meta.url);
    console.error(`  ${fileURLToPath(guide)}`);
  }
}

function assembleComponentsCss(componentsArg) {
  if (!componentsArg || componentsArg === "all") {
    return fs.readFileSync(new URL("../assets/m3e-components.css", import.meta.url));
  }
  const tokens = componentsArg.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (tokens.length === 0) {
    throw new Error(`Invalid --components value. Valid names: all, ${canonicalComponents.join(", ")}`);
  }
  const selected = new Set();
  for (const token of tokens) {
    const mapped = componentAliases[token];
    if (!mapped) {
      throw new Error(`Unknown component "${token}". Valid names: all, ${canonicalComponents.join(", ")}`);
    }
    if (mapped !== "base") selected.add(mapped);
  }
  const partialsDir = new URL("../assets/components/", import.meta.url);
  const parts = [
    '@import url("./icons/symbols.css");\n@import url("./fonts/type.css");\n',
    fs.readFileSync(new URL("base.css", partialsDir), "utf8").replaceAll("\r\n", "\n"),
  ];
  for (const name of canonicalComponents) {
    if (selected.has(name)) {
      parts.push(fs.readFileSync(new URL(`${name}.css`, partialsDir), "utf8").replaceAll("\r\n", "\n"));
    }
  }
  return Buffer.from(parts.join("\n"));
}

function detectProject(targetDir) {
  const dir = path.resolve(targetDir);
  const entries = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const hasFile = (pattern) => entries.some((name) => (typeof pattern === "string" ? name === pattern : pattern.test(name)));

  let pkg = null;
  const pkgPath = path.join(dir, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    } catch {
      pkg = null;
    }
  }

  const deps = pkg ? { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) } : {};
  const hasShadcnConfig = hasFile("components.json");
  const hasTailwindConfig = hasFile(/^tailwind\.config\./);
  const hasNextConfig = hasFile(/^next\.config\./);
  const hasSvelteConfig = hasFile(/^svelte\.config\./);
  const hasAngularJson = hasFile("angular.json");
  const hasNuxtConfig = hasFile(/^nuxt\.config\./);

  const detectedLibraries = externalLibraries.filter((lib) => Object.hasOwn(deps, lib));

  let framework = null;
  if (Object.hasOwn(deps, "next") || hasNextConfig) framework = "next";
  else if (Object.hasOwn(deps, "react") || Object.hasOwn(deps, "react-dom")) framework = "react";
  else if (Object.hasOwn(deps, "svelte") || hasSvelteConfig) framework = "svelte";
  else if (Object.hasOwn(deps, "@angular/core") || hasAngularJson) framework = "angular";
  else if (Object.hasOwn(deps, "vue") || Object.hasOwn(deps, "nuxt") || hasNuxtConfig) framework = "vue";
  else if (Object.hasOwn(deps, "lit")) framework = "lit";

  let styling = "css";
  if (Object.hasOwn(deps, "@tailwindcss/vite") || Object.hasOwn(deps, "@tailwindcss/postcss")) {
    styling = "tailwind-v4";
  } else if (Object.hasOwn(deps, "tailwindcss")) {
    const version = String(deps.tailwindcss ?? "");
    if (/^\D*4(?:\.|$)/.test(version)) styling = "tailwind-v4";
    else if (/^\D*[0-3](?:\.|$)/.test(version) || hasTailwindConfig) styling = "tailwind-v3";
    else styling = "tailwind-v4";
  } else if (hasTailwindConfig) {
    styling = "tailwind-v3";
  }

  let stack = "static-html";
  if (framework === "react" || framework === "next") {
    stack = styling.startsWith("tailwind-") ? "react-tailwind" : "react";
  } else if (framework === "svelte") {
    stack = "svelte";
  } else if (framework === "angular") {
    stack = "angular";
  } else if (framework === "vue") {
    stack = "vue";
  } else if (framework === "lit" || detectedLibraries.includes("@m3e/web") || detectedLibraries.includes("@material/web")) {
    stack = "web-components";
  }

  let recommendedDelivery = "local-kit";
  if (detectedLibraries.length > 0) {
    recommendedDelivery = "external-library";
  } else if (stack === "react-tailwind") {
    recommendedDelivery = "shadcn-registry";
  }

  const recommendedGuide =
    stack === "react-tailwind" || detectedLibraries.length > 0
      ? "references/external-libraries.md"
      : null;

  let recommendedCommand = 'node skills/material-3-expressive/scripts/init-web.mjs --profile app --starter dashboard --out-dir .';
  if (stack === "react-tailwind" && recommendedDelivery === "shadcn-registry") {
    recommendedCommand =
      'node skills/material-3-expressive/scripts/generate-theme.mjs --format tailwind --scheme expressive --seed "#3B5BA9" && npx shadcn@latest add https://joegibes.github.io/m3-skill/r/m3e-theme.json';
  } else if (recommendedDelivery === "external-library") {
    recommendedCommand =
      'node skills/material-3-expressive/scripts/generate-theme.mjs --scheme expressive --seed "#3B5BA9"';
  }

  return {
    dir,
    stack,
    framework,
    styling,
    hasShadcnConfig,
    detectedLibraries,
    recommendedDelivery,
    recommendedGuide,
    recommendedCommand,
  };
}

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    detect: { type: "boolean" },
    profile: { type: "string" },
    seed: { type: "string", default: "#3B5BA9" },
    scheme: { type: "string" },
    spec: { type: "string" },
    starter: { type: "string" },
    components: { type: "string", default: "all" },
    "out-dir": { type: "string" },
  } });
  if (values.help) { console.log(help); return; }
  if (values.detect) {
    const result = detectProject(values["out-dir"] ?? process.cwd());
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (!["app", "editorial"].includes(values.profile) || !values["out-dir"]) throw new Error(help);
  if (values.starter !== undefined && !Object.hasOwn(starterReferences, values.starter)) throw new Error(help);
  const outDir = path.resolve(values["out-dir"]);
  const relativeDir = path.relative(process.cwd(), outDir);
  if (path.isAbsolute(relativeDir)) throw new Error("Run from the target HTML directory on the same volume as --out-dir.");
  const componentsCss = assembleComponentsCss(values.components);
  const scheme = values.scheme ?? "expressive";
  const generator = fileURLToPath(new URL("./generate-theme.mjs", import.meta.url));
  const generatorArgs = [generator, "--scheme", scheme, "--seed", values.seed];
  if (values.spec !== undefined) generatorArgs.push("--spec", values.spec);
  const run = spawnSync(process.execPath, generatorArgs, { windowsHide: true });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(run.stderr.toString().trim());
  const files = new Map([
    ["m3e-tokens.css", fs.readFileSync(new URL("../assets/m3e-tokens.css", import.meta.url))],
    ["theme.css", run.stdout],
    ["m3e-components.css", componentsCss],
  ]);
  const stylesheets = [...files.keys()];
  const fonts = new URL("../assets/fonts/", import.meta.url);
  for (const name of fs.readdirSync(fonts)) files.set("fonts/" + name, fs.readFileSync(new URL(name, fonts)));
  files.set("icons/symbols.css", fs.readFileSync(new URL("../assets/icons/symbols.css", import.meta.url)));
  files.set("icons/LICENSE.txt", fs.readFileSync(new URL("../LICENSES/material-color-utilities-APACHE-2.0.txt", import.meta.url)));
  if (values.starter) {
    files.set("m3e-ui.js", fs.readFileSync(new URL("../assets/m3e-ui.js", import.meta.url)));
    const recipes = new URL("../assets/recipes/", import.meta.url);
    const html = fs.readFileSync(new URL(values.starter + ".html", recipes), "utf8")
      .replaceAll("\r\n", "\n")
      .replace('href="../m3e-tokens.css"', 'href="./m3e-tokens.css"')
      .replace('  <link rel="stylesheet" href="../m3e-components.css">',
        '  <link rel="stylesheet" href="./theme.css">\n  <link rel="stylesheet" href="./m3e-components.css">')
      .replace('href="recipe.css"', 'href="./styles.css"')
      .replace('src="../m3e-ui.js"', 'src="./m3e-ui.js"')
      .replace(`  <link rel="stylesheet" href="${values.starter}.css">\n`, "")
      .replace(`src="${values.starter}.js"`, 'src="./app.js"');
    files.set("index.html", Buffer.from(html));
    files.set("app.js", fs.readFileSync(new URL(values.starter + ".js", recipes)));
    const layout = fs.readFileSync(new URL("recipe.css", recipes), "utf8");
    const extra = new URL(values.starter + ".css", recipes);
    files.set("styles.css", Buffer.from(fs.existsSync(extra) ? layout + "\n" + fs.readFileSync(extra, "utf8") : layout));
  }
  fs.mkdirSync(outDir, { recursive: true });
  const pending = [];
  for (const [name, data] of files) {
    const dest = path.join(outDir, name);
    if (!fs.existsSync(dest)) pending.push([dest, data]);
    else if (!fs.readFileSync(dest).equals(data)) throw new Error("Existing file differs: " + dest);
  }
  // Exclusive creation protects existing project assets if another invocation races this one.
  for (const [dest, data] of pending) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    try { fs.writeFileSync(dest, data, { flag: "wx" }); }
    catch (error) {
      if (error.code !== "EEXIST" || !fs.readFileSync(dest).equals(data)) throw error;
    }
  }
  for (const name of stylesheets) {
    const href = path.join(relativeDir, name).split(path.sep).map(encodeURIComponent).join("/");
    console.log(`<link rel="stylesheet" href="${href}">`);
  }
  if (values.starter) printStarterReferences(values.starter);
}
try { main(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
