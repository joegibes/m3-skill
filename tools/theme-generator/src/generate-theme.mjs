import fs from 'node:fs';
import path from 'node:path';
import {
  argbFromHex,
  Blend,
  Contrast,
  Hct,
  hexFromArgb,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeNeutral,
  SchemeTonalSpot,
  SchemeVibrant,
  TonalPalette,
} from '@material/material-color-utilities';

const MCU_VERSION = '0.4.0';
const NODE_TESTED_VERSION = 'v23.10.0';

const SCHEMES = {
  'tonal-spot': SchemeTonalSpot,
  fidelity: SchemeFidelity,
  expressive: SchemeExpressive,
  vibrant: SchemeVibrant,
  content: SchemeContent,
  neutral: SchemeNeutral,
};

const CONTRAST_PRESETS = {
  standard: 0.0,
  medium: 0.5,
  high: 1.0,
};

const FORMATS = new Set(['css', 'tailwind', 'json']);

const SYS_COLOR_ROLES = [
  ['primary', (s) => s.primary],
  ['on-primary', (s) => s.onPrimary],
  ['primary-container', (s) => s.primaryContainer],
  ['on-primary-container', (s) => s.onPrimaryContainer],
  ['primary-fixed', (s) => s.primaryFixed],
  ['primary-fixed-dim', (s) => s.primaryFixedDim],
  ['on-primary-fixed', (s) => s.onPrimaryFixed],
  ['on-primary-fixed-variant', (s) => s.onPrimaryFixedVariant],
  ['secondary', (s) => s.secondary],
  ['on-secondary', (s) => s.onSecondary],
  ['secondary-container', (s) => s.secondaryContainer],
  ['on-secondary-container', (s) => s.onSecondaryContainer],
  ['secondary-fixed', (s) => s.secondaryFixed],
  ['secondary-fixed-dim', (s) => s.secondaryFixedDim],
  ['on-secondary-fixed', (s) => s.onSecondaryFixed],
  ['on-secondary-fixed-variant', (s) => s.onSecondaryFixedVariant],
  ['tertiary', (s) => s.tertiary],
  ['on-tertiary', (s) => s.onTertiary],
  ['tertiary-container', (s) => s.tertiaryContainer],
  ['on-tertiary-container', (s) => s.onTertiaryContainer],
  ['tertiary-fixed', (s) => s.tertiaryFixed],
  ['tertiary-fixed-dim', (s) => s.tertiaryFixedDim],
  ['on-tertiary-fixed', (s) => s.onTertiaryFixed],
  ['on-tertiary-fixed-variant', (s) => s.onTertiaryFixedVariant],
  ['error', (s) => s.error],
  ['on-error', (s) => s.onError],
  ['error-container', (s) => s.errorContainer],
  ['on-error-container', (s) => s.onErrorContainer],
  ['surface', (s) => s.surface],
  ['surface-dim', (s) => s.surfaceDim],
  ['surface-bright', (s) => s.surfaceBright],
  ['surface-container-lowest', (s) => s.surfaceContainerLowest],
  ['surface-container-low', (s) => s.surfaceContainerLow],
  ['surface-container', (s) => s.surfaceContainer],
  ['surface-container-high', (s) => s.surfaceContainerHigh],
  ['surface-container-highest', (s) => s.surfaceContainerHighest],
  ['on-surface', (s) => s.onSurface],
  ['on-surface-variant', (s) => s.onSurfaceVariant],
  ['outline', (s) => s.outline],
  ['outline-variant', (s) => s.outlineVariant],
  ['inverse-surface', (s) => s.inverseSurface],
  ['inverse-on-surface', (s) => s.inverseOnSurface],
  ['inverse-primary', (s) => s.inversePrimary],
  ['scrim', (s) => s.scrim],
  ['shadow', (s) => s.shadow],
];

const CUSTOM_SEEDS = [
  ['success', '#1E7E45'],
  ['warning', '#9A6300'],
];

function printHelp() {
  const help = `Usage: generate-theme.mjs --seed "#RRGGBB" [options]

Generate paired light and dark Material 3 color tokens from a single seed color.

Options:
  --seed <hex>       Required six-digit sRGB hex color (e.g. "#00736B").
  --scheme <name>    expressive (default) | tonal-spot | fidelity | vibrant | content | neutral
  --contrast <val>   standard (0.0, default) | medium (0.5) | high (1.0) | number in [-1.0, 1.0]
  --spec <ver>       Color algorithm spec: 2025 (default) | 2021
  --format <type>    Output format: css (default) | tailwind | json
  --root <selector>  Single CSS root selector without commas or spaces (default: :root)
  --out <path>       Write output atomically to <path>; omit to print to stdout
  -h, --help         Show this help text
`;
  process.stdout.write(help);
}

function fail(message) {
  process.stderr.write(`Error: ${message}\n`);
  process.exit(1);
}

function parseArgs(argv) {
  const opts = {
    seed: null,
    scheme: 'expressive',
    contrastRaw: 'standard',
    contrastLevel: 0.0,
    spec: '2025',
    format: 'css',
    root: ':root',
    out: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    }
    const eqIndex = arg.indexOf('=');
    let flag = arg;
    let value;
    if (arg.startsWith('--') && eqIndex !== -1) {
      flag = arg.slice(0, eqIndex);
      value = arg.slice(eqIndex + 1);
    } else if (arg.startsWith('--')) {
      if (i + 1 >= argv.length) {
        fail(`Missing value for ${arg}.`);
      }
      value = argv[++i];
    } else {
      fail(`Unexpected positional argument "${arg}". Use --help for usage.`);
    }

    switch (flag) {
      case '--seed':
        opts.seed = value;
        break;
      case '--scheme':
        opts.scheme = value.toLowerCase();
        break;
      case '--contrast':
        opts.contrastRaw = value.toLowerCase();
        break;
      case '--spec':
        opts.spec = value;
        break;
      case '--format':
        opts.format = value.toLowerCase();
        break;
      case '--root':
        opts.root = value;
        break;
      case '--out':
        opts.out = value;
        break;
      default:
        fail(`Unknown option "${flag}". Use --help for usage.`);
    }
  }

  if (!opts.seed || !/^#[0-9a-fA-F]{6}$/.test(opts.seed)) {
    fail(
      `Invalid or missing --seed "${opts.seed ?? ''}". Expected a six-digit sRGB hex string such as "#00736B".`
    );
  }
  opts.seed = opts.seed.toUpperCase();

  if (!Object.prototype.hasOwnProperty.call(SCHEMES, opts.scheme)) {
    fail(
      `Unsupported --scheme "${opts.scheme}". Choose one of: ${Object.keys(SCHEMES).join(', ')}.`
    );
  }

  if (Object.prototype.hasOwnProperty.call(CONTRAST_PRESETS, opts.contrastRaw)) {
    opts.contrastLevel = CONTRAST_PRESETS[opts.contrastRaw];
  } else {
    const numeric = Number(opts.contrastRaw);
    if (!Number.isFinite(numeric) || numeric < -1 || numeric > 1) {
      fail(
        `Invalid --contrast "${opts.contrastRaw}". Use standard, medium, high, or a number from -1.0 to 1.0.`
      );
    }
    opts.contrastLevel = numeric;
  }

  if (opts.spec !== '2025' && opts.spec !== '2021') {
    fail(`Invalid --spec "${opts.spec}". Expected "2025" or "2021".`);
  }

  if (!FORMATS.has(opts.format)) {
    fail(`Unsupported --format "${opts.format}". Choose one of: css, tailwind, json.`);
  }

  if (
    !opts.root ||
    opts.root.length > 80 ||
    !/^[a-zA-Z0-9_.\-#:\[\]="'-]+$/.test(opts.root) ||
    /[{};,\s]/.test(opts.root)
  ) {
    fail(
      `Invalid --root "${opts.root}". Provide a single compound CSS selector with no commas, braces, or whitespace.`
    );
  }

  return opts;
}

function assertHex(value, label) {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`Resolved invalid hex "${String(value)}" for ${label}.`);
  }
  return value.toLowerCase();
}

/**
 * Ensure a tonal background/foreground pair satisfies `minRatio` on the
 * quantized sRGB output colors (not only theoretical input tones).
 */
function resolveContrastPair(palette, initialBgTone, initialFgTone, minRatio) {
  let bgTone = initialBgTone;
  let fgTone = initialFgTone;
  const fgLighter = fgTone > bgTone;

  if (Contrast.ratioOfTones(bgTone, fgTone) < minRatio) {
    fgTone = fgLighter
      ? Contrast.lighterUnsafe(bgTone, minRatio)
      : Contrast.darkerUnsafe(bgTone, minRatio);
    if (Contrast.ratioOfTones(bgTone, fgTone) < minRatio) {
      bgTone = fgLighter
        ? Contrast.darkerUnsafe(fgTone, minRatio)
        : Contrast.lighterUnsafe(fgTone, minRatio);
    }
  }

  let bgArgb = palette.tone(bgTone);
  let fgArgb = palette.tone(fgTone);

  for (let step = 0; step < 200; step += 1) {
    const actualBgTone = Hct.fromInt(bgArgb).tone;
    const actualFgTone = Hct.fromInt(fgArgb).tone;
    if (Contrast.ratioOfTones(actualBgTone, actualFgTone) >= minRatio) {
      break;
    }
    if (fgLighter) {
      if (fgTone < 100) {
        fgTone = Math.min(100, fgTone + 0.5);
        fgArgb = palette.tone(fgTone);
      } else if (bgTone > 0) {
        bgTone = Math.max(0, bgTone - 0.5);
        bgArgb = palette.tone(bgTone);
      } else {
        break;
      }
    } else if (fgTone > 0) {
      fgTone = Math.max(0, fgTone - 0.5);
      fgArgb = palette.tone(fgTone);
    } else if (bgTone < 100) {
      bgTone = Math.min(100, bgTone + 0.5);
      bgArgb = palette.tone(bgTone);
    } else {
      break;
    }
  }

  return [bgArgb, fgArgb];
}

function buildCustomRoles(seedArgb, isDark, contrastLevel) {
  const entries = [];
  const minRatio = contrastLevel >= 1.0 ? 7.0 : contrastLevel >= 0.5 ? 5.5 : 4.5;

  for (const [name, baseHex] of CUSTOM_SEEDS) {
    const harmonizedArgb = Blend.harmonize(argbFromHex(baseHex), seedArgb);
    const hct = Hct.fromInt(harmonizedArgb);
    const mainPalette = TonalPalette.fromHueAndChroma(hct.hue, Math.min(hct.chroma, 42));
    const containerPalette = TonalPalette.fromHueAndChroma(hct.hue, Math.min(hct.chroma, 28));

    const [mainArgb, onArgb] = resolveContrastPair(
      mainPalette,
      isDark ? 80 : 40,
      isDark ? 20 : 100,
      minRatio
    );
    const [containerArgb, onContainerArgb] = resolveContrastPair(
      containerPalette,
      isDark ? 30 : 90,
      isDark ? 90 : 10,
      minRatio
    );

    const mainHex = assertHex(hexFromArgb(mainArgb), `custom-${name}`);
    const onHex = assertHex(hexFromArgb(onArgb), `custom-on-${name}`);
    const containerHex = assertHex(hexFromArgb(containerArgb), `custom-${name}-container`);
    const onContainerHex = assertHex(
      hexFromArgb(onContainerArgb),
      `custom-on-${name}-container`
    );

    entries.push([`--md-custom-color-${name}`, mainHex]);
    entries.push([`--md-custom-color-on-${name}`, onHex]);
    entries.push([`--md-custom-color-${name}-container`, containerHex]);
    entries.push([`--md-custom-color-on-${name}-container`, onContainerHex]);
  }
  return entries;
}

function collectTokens(scheme, seedArgb, contrastLevel) {
  const tokens = [];
  for (const [roleName, getter] of SYS_COLOR_ROLES) {
    const argb = getter(scheme);
    const hex = assertHex(hexFromArgb(argb), roleName);
    tokens.push([`--md-sys-color-${roleName}`, hex]);
  }
  tokens.push(...buildCustomRoles(seedArgb, scheme.isDark, contrastLevel));
  return tokens;
}

function resolveContrastPreset(opts) {
  if (Object.prototype.hasOwnProperty.call(CONTRAST_PRESETS, opts.contrastRaw)) {
    return opts.contrastRaw;
  }
  for (const [presetName, presetValue] of Object.entries(CONTRAST_PRESETS)) {
    if (opts.contrastLevel === presetValue) {
      return presetName;
    }
  }
  return 'custom';
}

function formatLightDarkCss(opts, lightTokens, darkTokens, resolvedSpec) {
  const contrastLabel = Object.prototype.hasOwnProperty.call(CONTRAST_PRESETS, opts.contrastRaw)
    ? `${opts.contrastRaw} (${opts.contrastLevel.toFixed(1)})`
    : opts.contrastLevel.toFixed(2);
  const specNote =
    resolvedSpec !== opts.spec
      ? `${resolvedSpec} (scheme "${opts.scheme}" uses ${resolvedSpec} rules)`
      : resolvedSpec;

  const header = [
    '/*',
    ' * Material 3 Expressive generated theme tokens',
    ` * Seed: ${opts.seed}`,
    ` * Scheme: ${opts.scheme}`,
    ` * Contrast: ${contrastLabel}`,
    ` * Color algorithm spec: ${specNote}`,
    ` * Generator: @material/material-color-utilities@${MCU_VERSION} (tested on Node ${NODE_TESTED_VERSION})`,
    ' */',
  ].join('\n');

  const colorLines = lightTokens.map(([name, lightHex], index) => {
    const [darkName, darkHex] = darkTokens[index];
    if (name !== darkName) {
      throw new Error(`Token mismatch between light and dark schemes: ${name} vs ${darkName}`);
    }
    return `  ${name}: light-dark(${lightHex}, ${darkHex});`;
  });

  const root = opts.root;
  const rootBlock = [
    `${root} {`,
    '  color-scheme: light dark;',
    ...colorLines,
    '}',
  ].join('\n');
  const explicitLightBlock = `${root}[data-theme="light"] {\n  color-scheme: light;\n}`;
  const explicitDarkBlock = `${root}[data-theme="dark"] {\n  color-scheme: dark;\n}`;

  const sections = [header, rootBlock, explicitLightBlock, explicitDarkBlock];

  if (opts.format === 'tailwind') {
    const themeLines = lightTokens.map(([tokenName]) => {
      const twName = tokenName.replace(/^--md-(?:sys|custom)-color-/, '--color-');
      return `  ${twName}: var(${tokenName});`;
    });
    sections.push(['@theme {', ...themeLines, '}'].join('\n'));
  }

  return `${sections.join('\n\n')}\n`;
}

function generateOutput(opts) {
  const SchemeClass = SCHEMES[opts.scheme];
  const seedArgb = argbFromHex(opts.seed);
  const sourceHct = Hct.fromInt(seedArgb);

  const lightScheme = new SchemeClass(sourceHct, false, opts.contrastLevel, opts.spec);
  const darkScheme = new SchemeClass(sourceHct, true, opts.contrastLevel, opts.spec);

  const resolvedSpec = lightScheme.specVersion;
  if (resolvedSpec !== darkScheme.specVersion) {
    throw new Error('Light and dark schemes resolved to different spec versions.');
  }

  const lightTokens = collectTokens(lightScheme, seedArgb, opts.contrastLevel);
  const darkTokens = collectTokens(darkScheme, seedArgb, opts.contrastLevel);

  if (opts.format === 'json') {
    const payload = {
      meta: {
        seed: opts.seed,
        scheme: opts.scheme,
        contrast: opts.contrastLevel,
        contrastPreset: resolveContrastPreset(opts),
        spec: resolvedSpec,
        generator: `@material/material-color-utilities@${MCU_VERSION}`,
      },
      light: Object.fromEntries(lightTokens),
      dark: Object.fromEntries(darkTokens),
    };
    return `${JSON.stringify(payload, null, 2)}\n`;
  }

  return formatLightDarkCss(opts, lightTokens, darkTokens, resolvedSpec);
}

function writeAtomically(outPath, content) {
  const resolved = path.resolve(outPath);
  const dir = path.dirname(resolved);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(
    dir,
    `.generate-theme-${process.pid}-${Date.now()}.tmp`
  );
  try {
    fs.writeFileSync(tmpPath, content, 'utf8');
    fs.renameSync(tmpPath, resolved);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore cleanup error
    }
    throw err;
  }
}

try {
  const opts = parseArgs(process.argv.slice(2));
  const output = generateOutput(opts);
  if (opts.out) {
    writeAtomically(opts.out, output);
  } else {
    process.stdout.write(output);
  }
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
}
