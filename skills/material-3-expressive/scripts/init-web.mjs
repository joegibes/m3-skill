#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const help = `Usage: node init-web.mjs --profile app|editorial --out-dir <directory> [--seed "#3B5BA9"] [--scheme <scheme>] [--spec 2021|2025] [--starter dashboard|settings|panel|selection|commands|inline-actions|material-web] [--material-web]
Copies the foundation and component CSS, generates theme.css offline, and prints stylesheet
links relative to the current directory (run beside the target HTML). Existing identical
files can be reused. --starter writes a working index.html, app.js and styles.css beside
the three stylesheets inside --out-dir. Choose an empty directory for a new page.
Both profiles use expressive by default. Node 20+.`;

// Builders often run the initializer from outside the installed skill.
// Emit absolute reading paths on stderr so stdout remains pasteable HTML.
const starterComponents = {
  dashboard: ["slider", "switch"],
  settings: ["slider", "switch"],
  panel: ["slider", "radio"],
  commands: ["button", "list"],
  "inline-actions": ["button", "slider"],
  selection: ["button", "radio"],
  "material-web": ["checkbox", "textfield"],
};

function printStarterReferences(starter) {
  const vendor = new URL("../vendor/material-web/", import.meta.url);
  console.error("Material Web introduction:", fileURLToPath(new URL("docs/intro.md", vendor)));
  for (const component of starterComponents[starter]) {
    const module = component === "textfield" ? "text-field" : component;
    const guide = new URL(`docs/components/${module}.md`, vendor);
    const source = new URL(`source/${component}/internal/${module}.js`, vendor);
    console.error(`Open the ${component} example: ${fileURLToPath(guide)}`);
    const markdown = fs.readFileSync(guide, "utf8").replaceAll("\r\n", "\n");
    const example = markdown.match(/^`{3}html\n([\s\S]*?)\n`{3}/m)?.[1];
    if (example && example.length <= 480) console.error(example);
    console.error(`  Implementation: ${fileURLToPath(source)}`);
    // Show the installed component's actual input semantics when the starter
    // binds a slider, switch, field or checkbox. Preserve stdout for HTML.
    const implementation = fs.readFileSync(source, "utf8").replaceAll("\r\n", "\n");
    const inputHandler = implementation.match(/^    handleInput\(event\) \{\n[\s\S]*?^    \}/m);
    if (inputHandler) console.error(inputHandler[0]);
  }
}

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    profile: { type: "string" },
    seed: { type: "string", default: "#3B5BA9" },
    scheme: { type: "string" },
    spec: { type: "string" },
    starter: { type: "string" },
    "material-web": { type: "boolean" },
    "out-dir": { type: "string" },
  } });
  if (values.help) { console.log(help); return; }
  if (!["app", "editorial"].includes(values.profile) || !values["out-dir"]) throw new Error(help);
  if (values.starter !== undefined && !Object.hasOwn(starterComponents, values.starter)) throw new Error(help);
  const outDir = path.resolve(values["out-dir"]);
  const relativeDir = path.relative(process.cwd(), outDir);
  if (path.isAbsolute(relativeDir)) throw new Error("Run from the target HTML directory on the same volume as --out-dir.");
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
    ["m3e-components.css", fs.readFileSync(new URL("../assets/m3e-components.css", import.meta.url))],
  ]);
  const stylesheets = [...files.keys()];
  const fonts = new URL("../assets/fonts/", import.meta.url);
  for (const name of fs.readdirSync(fonts)) files.set("fonts/" + name, fs.readFileSync(new URL(name, fonts)));
  files.set("icons/symbols.css", fs.readFileSync(new URL("../assets/icons/symbols.css", import.meta.url)));
  files.set("icons/LICENSE.txt", fs.readFileSync(new URL("../LICENSES/material-color-utilities-APACHE-2.0.txt", import.meta.url)));
  const materialWeb = values["material-web"] || values.starter === "material-web";
  if (materialWeb) {
    for (const name of ["material-web.js", "material-web-LICENSES.txt"]) {
      files.set(name, fs.readFileSync(new URL("../vendor/material-web/" + name, import.meta.url)));
    }
  }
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
      .replace(`src="${values.starter}.js"`, 'src="./app.js"')
      .replace('src="../../vendor/material-web/material-web.js"', 'src="./material-web.js"')
      .replace("</head>", materialWeb && values.starter !== "material-web"
        ? '  <script src="./material-web.js"></script>\n</head>' : "</head>");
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
  if (materialWeb) {
    const src = path.join(relativeDir, "material-web.js").split(path.sep).map(encodeURIComponent).join("/");
    console.log(`<script defer src="${src}"></script>`);
  }
  if (values.starter) printStarterReferences(values.starter);
}
try { main(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
