#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const help = `Usage: node init-web.mjs --profile app|editorial --out-dir <directory> [--seed "#3B5BA9"] [--scheme <scheme>]
Copies the foundation and component CSS, generates theme.css offline, and prints stylesheet
links relative to the current directory (run beside the target HTML). Existing identical
files can be reused. Choose an empty directory if the seed, profile or assets change.
Defaults: app uses tonal-spot; editorial uses expressive. Node 20+.`;

function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    profile: { type: "string" },
    seed: { type: "string", default: "#3B5BA9" },
    scheme: { type: "string" },
    "out-dir": { type: "string" },
  } });
  if (values.help) { console.log(help); return; }
  if (!["app", "editorial"].includes(values.profile) || !values["out-dir"]) throw new Error(help);
  const outDir = path.resolve(values["out-dir"]);
  const relativeDir = path.relative(process.cwd(), outDir);
  if (path.isAbsolute(relativeDir)) throw new Error("Run from the target HTML directory on the same volume as --out-dir.");
  const scheme = values.scheme ?? (values.profile === "app" ? "tonal-spot" : "expressive");
  const generator = fileURLToPath(new URL("./generate-theme.mjs", import.meta.url));
  const run = spawnSync(process.execPath, [generator, "--scheme", scheme, "--seed", values.seed], { windowsHide: true });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(run.stderr.toString().trim());
  const files = new Map([
    ["m3e-tokens.css", fs.readFileSync(new URL("../assets/m3e-tokens.css", import.meta.url))],
    ["theme.css", run.stdout],
    ["m3e-components.css", fs.readFileSync(new URL("../assets/m3e-components.css", import.meta.url))],
  ]);
  fs.mkdirSync(outDir, { recursive: true });
  const pending = [];
  for (const [name, data] of files) {
    const dest = path.join(outDir, name);
    if (!fs.existsSync(dest)) pending.push([dest, data]);
    else if (!fs.readFileSync(dest).equals(data)) throw new Error("Existing file differs: " + dest);
  }
  // Exclusive creation protects existing project assets if another invocation races this one.
  for (const [dest, data] of pending) {
    try { fs.writeFileSync(dest, data, { flag: "wx" }); }
    catch (error) {
      if (error.code !== "EEXIST" || !fs.readFileSync(dest).equals(data)) throw error;
    }
  }
  for (const name of files.keys()) {
    const href = path.join(relativeDir, name).split(path.sep).map(encodeURIComponent).join("/");
    console.log(`<link rel="stylesheet" href="${href}">`);
  }
}
try { main(); }
catch (error) { console.error(error.message); process.exitCode = 1; }
