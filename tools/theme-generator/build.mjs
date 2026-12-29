import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');

const targets = [
  {
    entry: path.join(here, 'src', 'generate-theme.mjs'),
    outfile: path.join(repoRoot, 'skills', 'm3-skill', 'scripts', 'generate-theme.mjs'),
    sourceLabel: 'tools/theme-generator/src/generate-theme.mjs',
  },
  {
    entry: path.join(here, 'src', 'generate-compose-theme.mjs'),
    outfile: path.join(
      repoRoot,
      'skills',
      'material-3-compose',
      'scripts',
      'generate-compose-theme.mjs'
    ),
    sourceLabel: 'tools/theme-generator/src/generate-compose-theme.mjs',
  },
];

for (const { entry, outfile, sourceLabel } of targets) {
  await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    banner: {
      js: `#!/usr/bin/env node\n// Bundled with esbuild from ${sourceLabel}\n// Includes @material/material-color-utilities (Apache-2.0) — see ../LICENSES/\n`,
    },
    logLevel: 'info',
  });
  const normalized = fs.readFileSync(outfile, 'utf8').replaceAll('\r\n', '\n');
  fs.writeFileSync(outfile, normalized, 'utf8');
}
