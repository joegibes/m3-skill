#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const starters = {
  app: "navigation bar/rail, list with detail, search, page transitions",
  dashboard: "main reading, presets, rows that open a bottom sheet",
  settings: "reading, presets, setting rows, sheet, undo",
  list: "app bar, commands, sort, filter, confirmation, undo",
  landing: "editorial hero and choices",
};
const help = `Usage: node init-web.mjs --out-dir <directory> [options]
       node init-web.mjs --detect [--out-dir <directory>]

Writes the Material kit and a generated theme.css, then prints the <link> and <script> tags to
paste (paths are relative to the current directory). No install or build step. Existing files
that differ are never overwritten. Node 20+.

  --starter <name>   Also write a working index.html, styles.css and app.js:
${Object.entries(starters).map(([name, text]) => `                       ${name.padEnd(10)} ${text}`).join("\n")}
  --seed <hex>       Theme seed color (default #3B5BA9)
  --scheme <name>    tonal-spot (default), vibrant, expressive, fidelity, content, neutral
  --spec <year>      2025 (default) or 2021
  --cdn              Load pinned Material Web CSS from jsDelivr and fonts from Google Fonts.
                     The theme, kit extensions and scripts still use local files.
  --detect           Print the target project's stack and the suggested way in, as JSON`;

const asset = (name) => new URL("../assets/" + name, import.meta.url);
const read = (name) => fs.readFileSync(asset(name), "utf8").replaceAll("\r\n", "\n");

const GOOGLE_FONTS = "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght,ROND@6..144,1..1000,0..100"
  + "&family=Roboto+Flex:opsz,wght@8..144,100..1000"
  + "&family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block";

function detectProject(target) {
  const dir = path.resolve(target);
  const entries = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  let pkg = {};
  try { pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")); } catch {}
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const has = (name) => Object.hasOwn(deps, name);
  const file = (pattern) => entries.some((name) => pattern.test(name));
  const framework = has("next") ? "next" : has("react") ? "react" : has("svelte") ? "svelte"
    : has("@angular/core") || file(/^angular\.json$/) ? "angular" : has("nuxt") || has("vue") ? "vue" : has("lit") ? "lit" : null;
  const tailwind = has("tailwindcss") || file(/^tailwind\.config\./);
  const v3 = tailwind && (/^\D*3(\.|$)/.test(deps.tailwindcss ?? "") || (!has("tailwindcss") && file(/^tailwind\.config\./)));
  const libraries = ["@material/web", "@m3e/web", "m3-svelte", "@angular/material", "vuetify", "beercss", "@mui/material"].filter(has);
  const shadcn = file(/^components\.json$/);
  const libraryInUse = libraries.length > 0 || shadcn;
  const kitInstalled = [dir, path.join(dir, "public", "m3e")].some(folder =>
    ["m3e.css", "m3e.js"].every(name => fs.existsSync(path.join(folder, name))));
  const empty = entries.every((name) => name.startsWith("."));
  return {
    dir, framework, libraries,
    styling: tailwind ? (v3 ? "tailwind-v3" : "tailwind-v4") : "css",
    shadcn,
    use: libraryInUse ? "existing-library" : "bundled-kit",
    read: framework || tailwind || libraryInUse ? "references/frameworks.md" : null,
    next: kitInstalled ? null
      : libraryInUse ? 'node "<skill>/scripts/generate-theme.mjs" --seed "<hex>" --out "<theme file>"'
      : empty ? 'node "<skill>/scripts/init-web.mjs" --starter <name> --out-dir .'
      : 'node "<skill>/scripts/init-web.mjs" --out-dir "<asset directory>"',
  };
}

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    detect: { type: "boolean" },
    cdn: { type: "boolean" },
    seed: { type: "string", default: "#3B5BA9" },
    scheme: { type: "string", default: "tonal-spot" },
    spec: { type: "string", default: "2025" },
    starter: { type: "string" },
    "out-dir": { type: "string" },
  } });
  if (values.help) return console.log(help);
  if (values.detect) return console.log(JSON.stringify(detectProject(values["out-dir"] ?? "."), null, 2));
  if (!values["out-dir"]) throw new Error(help);
  if (values.starter !== undefined && !Object.hasOwn(starters, values.starter)) {
    throw new Error(`Unknown starter "${values.starter}". Choose one of: ${Object.keys(starters).join(", ")}.`);
  }
  const outDir = path.resolve(values["out-dir"]);
  const generator = fileURLToPath(new URL("./generate-theme.mjs", import.meta.url));
  const theme = spawnSync(process.execPath, [generator, "--seed", values.seed, "--scheme", values.scheme, "--spec", values.spec], { windowsHide: true });
  if (theme.error) throw theme.error;
  if (theme.status !== 0) throw new Error(theme.stderr.toString().trim());

  const files = new Map([["m3e.css", read("m3e.css")], ["shapes.css", read("shapes.css")], ["theme.css", theme.stdout], ["m3e.js", read("m3e.js")]]);
  const head = [];
  if (values.cdn) {
    const { cdn } = JSON.parse(read("material-web.json"));
    head.push("<style>@layer reset, base;</style>",
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
      GOOGLE_FONTS.replaceAll("&", "&amp;"), cdn);
  } else {
    files.set("material-web.css", read("material-web.css"));
    for (const name of fs.readdirSync(asset("fonts/"))) files.set("fonts/" + name, fs.readFileSync(asset("fonts/" + name)));
    head.push("fonts/type.css", "material-web.css");
  }
  head.push("m3e.css", "shapes.css", "theme.css");
  files.set("LICENSES/material-web-APACHE-2.0.txt", read("../LICENSES/APACHE-2.0.txt"));
  files.set("LICENSES/lit-BSD-3-Clause.txt", read("../LICENSES/lit-BSD-3-Clause.txt"));

  const tags = (base) => {
    const href = (name) => /^https:/.test(name) ? name : path.posix.join(base, name).split("/").map(encodeURIComponent).join("/");
    const lines = head.map((item) => item.startsWith("<") ? item : `<link rel="stylesheet" href="${href(item)}">`);
    if (values.starter) lines.push(`<link rel="stylesheet" href="${href("styles.css")}">`);
    lines.push(`<script defer src="${href("m3e.js")}"></script>`);
    if (values.starter) lines.push(`<script defer src="${href("app.js")}"></script>`);
    return lines;
  };
  if (values.starter) {
    const recipe = (ext) => read(`recipes/${values.starter}.${ext}`);
    files.set("index.html", recipe("html").replace("<!-- kit -->", tags("").join("\n  ")));
    files.set("styles.css", read("recipes/base.css") + "\n" + recipe("css"));
    files.set("app.js", recipe("js"));
  }

  const pending = [];
  for (const [name, content] of files) {
    const dest = path.join(outDir, name);
    const data = Buffer.from(content);
    if (!fs.existsSync(dest)) pending.push([dest, data]);
    else if (!fs.readFileSync(dest).equals(data)) throw new Error("Existing file differs, nothing written: " + dest);
  }
  for (const [dest, data] of pending) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, data, { flag: "wx" }); // Refuses to replace a file that just appeared.
  }
  if (values.starter) console.log("Wrote " + path.join(outDir, "index.html"));
  else {
    const relative = path.relative(process.cwd(), outDir).split(path.sep).join("/");
    if (path.isAbsolute(relative)) throw new Error("Files written. Run from the page's directory to get tags with relative paths.");
    console.log(tags(relative).join("\n"));
  }
}
try { main(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
