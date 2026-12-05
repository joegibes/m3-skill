import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(here, 'src', 'generate-theme.mjs');
const outfile = path.resolve(
  here,
  '..',
  '..',
  'skills',
  'material-3-expressive',
  'scripts',
  'generate-theme.mjs'
);

await build({
  entryPoints: [entry],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  banner: {
    js: '#!/usr/bin/env node\n// Bundled with esbuild from tools/theme-generator/src/generate-theme.mjs\n// Includes @material/material-color-utilities (Apache-2.0) — see ../LICENSES/\n',
  },
  logLevel: 'info',
});
