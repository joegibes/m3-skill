#!/usr/bin/env node
// Occasional sense check while editing the skill: node tests/check.mjs
// Check project detection, guide links and snippets, and starter generation and linting.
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
  return run.stdout;
};

const detect = dir => JSON.parse(node("init-web.mjs", "--detect", "--out-dir", dir) || "{}");
const project = path.join(temp, "project");
fs.mkdirSync(project);
if (!detect(project).next?.includes("--starter")) problems.push("No starter suggested for empty project");
fs.writeFileSync(path.join(project, "index.html"), "<main></main>");
const existing = detect(project);
if (!existing.next?.includes("init-web.mjs") || existing.next.includes("--starter")) problems.push("Existing HTML needs kit-only setup");
fs.writeFileSync(path.join(project, "package.json"), JSON.stringify({ dependencies: { react: "*" } }));
const react = detect(project);
if (react.use !== "bundled-kit" || !react.read || !react.next?.includes("init-web.mjs")) {
  problems.push("React without a component library should use the kit with framework guidance");
}
fs.writeFileSync(path.join(project, "components.json"), "{}");
const library = detect(project);
if (library.use !== "existing-library" || !library.read || !library.next?.includes("generate-theme.mjs")) {
  problems.push("shadcn should keep its components and use theme integration");
}

const guides = ["SKILL.md", ...fs.readdirSync(path.join(skill, "references")).map((name) => "references/" + name)];
for (const name of guides) {
  const text = fs.readFileSync(path.join(skill, name), "utf8").replaceAll("\r\n", "\n");
  for (const [, target, anchor] of text.matchAll(/\]\((?!https?:)([^)#\s]*)(?:#([^)]*))?\)/g)) {
    const file = target ? path.resolve(skill, path.dirname(name), target) : path.join(skill, name);
    if (!fs.existsSync(file)) { problems.push(`${name}: missing ${target}`); continue; }
    if (!anchor) continue;
    const anchors = [...fs.readFileSync(file, "utf8").matchAll(/^#+ (.+)$/gm)]
      .map((m) => m[1].toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s/g, "-"));
    if (!anchors.includes(anchor)) problems.push(`${name}: no heading #${anchor} in ${target || name}`);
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
if (detect("app").next !== null) problems.push("Already installed kit should require no setup");
node("init-web.mjs", "--out-dir", "web/public/m3e");
if (detect("web").next !== null) problems.push("Kit in public/m3e should require no setup");
node("lint-m3e.mjs", ".", "--strict");

fs.rmSync(temp, { recursive: true, force: true });
console.log(problems.length ? problems.join("\n\n") : `OK: ${guides.length} guides, ${starters.length} starters`);
process.exitCode = problems.length ? 1 : 0;
