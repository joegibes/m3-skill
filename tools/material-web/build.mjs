// Rebuilds the parts of skills/m3-skill/assets that come from Google's Material Web.
//   npm i -D @material/web@nightly   move to the newest published build
//   npm run build                    regenerate the assets
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { MaterialShapes } from 'material-shapes-ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const assets = path.resolve(here, '../../skills/m3-skill/assets');
const pkg = path.join(here, 'node_modules/@material/web');
const { version } = JSON.parse(fs.readFileSync(path.join(pkg, 'package.json'), 'utf8'));
const read = (file) => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

// 1. Google's compiled CSS, unmodified apart from joining the files. Order matters: later
//    components (button-group, split-button, toolbar) restyle earlier ones. slider.css is left
//    out: it styles bare `input` elements for a shadow root and would hide every input on a page.
//    A scoped copy goes into m3e.css instead, so the CDN list stays safe to use as well.
const styles = ['m3', 'ripple', 'focus/focus-ring', 'divider', 'badge', 'card', 'button', 'iconbutton/icon-button',
  'buttongroup/button-group', 'splitbutton/split-button', 'fab', 'chip', 'checkbox', 'radio', 'switch',
  'list', 'menu', 'tabs', 'appbar/app-bar', 'navbar/nav-bar', 'navrail/nav-rail', 'toolbar', 'snackbar']
  .map((name) => name === 'm3' ? 'labs/gb/styles/m3.css'
    : `labs/gb/components/${name.includes('/') ? name : `${name}/${name}`}.css`);
const css = (file) => read(path.join(pkg, file)).replace(/\/\*[\s\S]*?\*\//g, '').trim();
const slider = css('labs/gb/components/slider/slider.css').replace(/([{},(])input(?=[:{])/g, '$1:where(.slider) input')
  .replaceAll('(:where(.slider) input', '(input');
if (/[{},]input[:{]/.test(slider)) throw new Error('slider.css still styles bare inputs');
const layers = '@layer reset, base;';
fs.writeFileSync(path.join(assets, 'material-web.css'),
  `/* @material/web ${version}, labs/gb. Copyright Google LLC, Apache-2.0. Generated: do not edit. */\n${layers}\n`
  + styles.map(css).join('\n') + '\n');
fs.writeFileSync(path.join(assets, 'material-web.json'), JSON.stringify({
  package: '@material/web', version,
  cdn: 'https://cdn.jsdelivr.net/combine/' + styles.map((file) => `npm/@material/web@${version}/${file}`).join(','),
}, null, 2) + '\n');

// 2. Springs. Google publishes stiffness and damping; its button-group CSS samples that same
//    physics into linear(). This applies the identical sampling to every spring token.
function spring(damping, stiffness, ms, steps = 20) {
  const w = Math.sqrt(stiffness);
  const wd = w * Math.sqrt(1 - damping ** 2);
  const at = (t) => damping === 1 ? 1 - Math.exp(-w * t) * (1 + w * t)
    : 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + (damping * w / wd) * Math.sin(wd * t));
  const points = Array.from({ length: steps + 1 }, (_, i) => +at(ms / 1000 * i / steps).toFixed(3));
  points[steps] = 1;
  return `linear(${points.join(', ')})`;
}
const springs = {
  expressive: { 'fast-spatial': [.6, 800, 350], 'default-spatial': [.8, 380, 500], 'slow-spatial': [.8, 200, 650],
    'fast-effects': [1, 3800, 150], 'default-effects': [1, 1600, 200], 'slow-effects': [1, 800, 300] },
  standard: { 'fast-spatial': [.9, 1400, 350], 'default-spatial': [.9, 700, 500], 'slow-spatial': [.9, 300, 750] },
};
const springCss = (scheme) => Object.entries(springs[scheme]).map(([name, args]) =>
  `    --md-sys-motion-spring-${name}: ${spring(...args)};\n    --md-sys-motion-spring-${name}-duration: ${args[2]}ms;`).join('\n');

// 3. Shapes, sampled to the same number of points so any shape can transition to any other.
const POINTS = 72;
function polygon(shape) {
  const flat = [];
  for (const cubic of shape.cubics) {
    const p = cubic.points;
    for (let i = 0; i < 24; i += 1) {
      const t = i / 24, u = 1 - t;
      flat.push([0, 1].map((k) => u ** 3 * p[k] + 3 * u * u * t * p[2 + k] + 3 * u * t * t * p[4 + k] + t ** 3 * p[6 + k]));
    }
  }
  const angle = ([x, y]) => (Math.atan2(y - .5, x - .5) + Math.PI * 2.5) % (Math.PI * 2);
  const start = flat.reduce((best, p, i) => angle(p) < angle(flat[best]) ? i : best, 0);
  const ring = [...flat.slice(start), ...flat.slice(0, start), flat[start]];
  const area = ring.reduce((sum, [x, y], i) => i ? sum + ring[i - 1][0] * y - x * ring[i - 1][1] : 0, 0);
  if (area < 0) ring.reverse();
  const lengths = [0];
  for (let i = 1; i < ring.length; i += 1) lengths.push(lengths[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
  let j = 1;
  return `polygon(${Array.from({ length: POINTS }, (_, n) => {
    const target = lengths.at(-1) * n / POINTS;
    while (lengths[j] < target) j += 1;
    const f = (target - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1);
    return [0, 1].map((k) => +((ring[j - 1][k] + (ring[j][k] - ring[j - 1][k]) * f) * 100).toFixed(1) + '%').join(' ');
  }).join(',')})`;
}
const names = Object.getOwnPropertyNames(MaterialShapes)
  .filter((name) => /^[A-Z]/.test(name) && Object.getOwnPropertyDescriptor(MaterialShapes, name).get);
const kebab = (name) => name.replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/(\d)([A-Z])/g, '$1-$2').toLowerCase();
fs.writeFileSync(path.join(assets, 'shapes.css'),
  `/* The ${names.length} Material shapes as clip-path polygons with ${POINTS} points each, so any pair can transition.\n`
  + '   Geometry: AndroidX MaterialShapes via material-shapes-ts, Apache-2.0. Generated: do not edit. */\n:root {\n'
  + names.map((name) => `  --m3e-shape-${kebab(name)}: ${polygon(MaterialShapes[name])};`).join('\n') + '\n}\n');

const loading = ['SoftBurst', 'Cookie9Sided', 'Pentagon', 'Pill', 'Sunny', 'Cookie4Sided', 'Oval'];
const frames = loading.concat(loading[0]).map((name, i) =>
  `    ${+(i / loading.length * 100).toFixed(2)}% { clip-path: ${polygon(MaterialShapes[name])}; rotate: ${i * 140}deg; }`).join('\n');
fs.writeFileSync(path.join(assets, 'm3e.css'), read(path.join(here, 'src/m3e.css'))
  .replace('/* @springs-expressive */', springCss('expressive').trimStart())
  .replace('/* @springs-standard */', springCss('standard').trimStart())
  .replace('/* @loading-frames */', frames.trimStart())
  .replace('/* @slider */', () => `/* Google's slider, limited to inputs inside .slider. */\n${slider}`));

// 4. Google's behavior functions plus our small page helpers, in one deferred script.
await build({
  entryPoints: [path.join(here, 'src/m3e.mjs')], outfile: path.join(assets, 'm3e.js'),
  bundle: true, format: 'iife', target: 'es2022', minifySyntax: true, minifyWhitespace: true, legalComments: 'none',
  banner: { js: `/* m3-skill page script. Bundles @material/web ${version} behavior (Google LLC, Apache-2.0) and lit (Google LLC, BSD-3-Clause).\n   Generated from tools/material-web: do not edit. */` },
  logLevel: 'info',
});
console.log(`@material/web ${version}: ${styles.length} stylesheets, ${names.length} shapes`);
