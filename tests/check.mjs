#!/usr/bin/env node
// Occasional sense check while editing the skill: node tests/check.mjs
// It covers what breaks silently: dead links, starters that no longer run, and guides that show
// class or token names the kit does not have. Look at tests/gallery.html for how things look.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const skill = fileURLToPath(new URL("../skills/m3-skill/", import.meta.url));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "m3-check-"));
const problems = [];
const node = (script, ...args) => {
  const run = spawnSync(process.execPath, [path.join(skill, "scripts", script), ...args], { encoding: "utf8", cwd: temp });
  if (run.status !== 0) problems.push(`${script} ${args.join(" ")}\n${run.stdout}${run.stderr}`);
};

const guides = ["SKILL.md", ...fs.readdirSync(path.join(skill, "references")).map((name) => "references/" + name)];
for (const name of guides) {
  const text = fs.readFileSync(path.join(skill, name), "utf8");
  for (const [, target, anchor] of text.matchAll(/\]\((?!https?:)([^)#\s]*)(?:#([^)]*))?\)/g)) {
    const file = target ? path.resolve(skill, path.dirname(name), target) : path.join(skill, name);
    if (!fs.existsSync(file)) { problems.push(`${name}: missing ${target}`); continue; }
    const anchors = [...fs.readFileSync(file, "utf8").matchAll(/^#+ (.+)$/gm)]
      .map((m) => m[1].toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s/g, "-"));
    if (anchor && !anchors.includes(anchor)) problems.push(`${name}: no heading #${anchor} in ${target || name}`);
  }
  const code = (kind) => [...text.matchAll(new RegExp("```" + kind + "\\n([\\s\\S]*?)```", "g"))].map((m) => m[1]).join("\n");
  const dir = path.join(temp, "guides", path.basename(name, ".md"));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "example.html"), code("html"));
  fs.writeFileSync(path.join(dir, "example.css"), code("css"));
}
node("lint-m3e.mjs", "guides", "--strict");

const starters = fs.readdirSync(path.join(skill, "assets/recipes")).filter((name) => name.endsWith(".html"));
for (const file of starters) {
  const name = file.slice(0, -5);
  node("init-web.mjs", "--starter", name, "--out-dir", name);
  node("init-web.mjs", "--starter", name, "--cdn", "--out-dir", name + "-cdn");
}
node("lint-m3e.mjs", ".", "--strict");

fs.rmSync(temp, { recursive: true, force: true });

const composeCheck = spawnSync(
  process.execPath,
  [fileURLToPath(new URL("./check-compose.mjs", import.meta.url))],
  { encoding: "utf8" }
);
if (composeCheck.status !== 0) {
  problems.push(`check-compose.mjs\n${composeCheck.stdout}${composeCheck.stderr}`);
} else if (composeCheck.stdout.trim()) {
  console.log(composeCheck.stdout.trim());
}

console.log(problems.length ? problems.join("\n\n") : `OK: ${guides.length} guides, ${starters.length} starters`);
process.exitCode = problems.length ? 1 : 0;
