import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const destination = path.resolve(root, "../../skills/material-3-expressive/vendor/material-web");
const result = await build({
  absWorkingDir: root, entryPoints: ["@material/web/all.js"], bundle: true,
  format: "iife", minify: true, legalComments: "eof", metafile: true,
  outfile: path.join(destination, "material-web.js"),
  banner: { js: "/* Google Material Web 2.5.0 and dependencies. See material-web-LICENSES.txt. */" },
});
const packages = new Set();
for (const file of Object.keys(result.metafile.inputs)) {
  const match = file.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/);
  if (match) packages.add(match[1]);
  const prefix = "node_modules/@material/web/";
  if (file.startsWith(prefix)) {
    const target = path.join(destination, "source", file.slice(prefix.length));
    await mkdir(path.dirname(target), { recursive: true });
    const source = await readFile(path.join(root, file), "utf8");
    await writeFile(target, source.replace(/^\/\/# sourceMappingURL=.*$/gm, ""));
  }
}
const notices = [];
for (const name of [...packages].sort()) {
  const dir = path.join(root, "node_modules", name);
  const pkg = JSON.parse(await readFile(path.join(dir, "package.json"), "utf8"));
  const files = name === "tslib" ? ["CopyrightNotice.txt", "LICENSE.txt"] : ["LICENSE"];
  notices.push(name + " " + pkg.version);
  for (const file of files) notices.push(await readFile(path.join(dir, file), "utf8"));
}
await writeFile(path.join(destination, "material-web-LICENSES.txt"), notices.join("\n\n").replace(/\r\n/g, "\n"));
