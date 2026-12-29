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

const FORMATS = new Set(['kotlin', 'json']);

/**
 * Exact 48 parameters of `lightColorScheme(...)` and `darkColorScheme(...)`
 * verified against `androidx.compose.material3:material3:1.5.0`.
 */
const COMPOSE_COLOR_ROLES = [
  ['primary', (s) => s.primary],
  ['onPrimary', (s) => s.onPrimary],
  ['primaryContainer', (s) => s.primaryContainer],
  ['onPrimaryContainer', (s) => s.onPrimaryContainer],
  ['inversePrimary', (s) => s.inversePrimary],
  ['secondary', (s) => s.secondary],
  ['onSecondary', (s) => s.onSecondary],
  ['secondaryContainer', (s) => s.secondaryContainer],
  ['onSecondaryContainer', (s) => s.onSecondaryContainer],
  ['tertiary', (s) => s.tertiary],
  ['onTertiary', (s) => s.onTertiary],
  ['tertiaryContainer', (s) => s.tertiaryContainer],
  ['onTertiaryContainer', (s) => s.onTertiaryContainer],
  ['background', (s) => s.background],
  ['onBackground', (s) => s.onBackground],
  ['surface', (s) => s.surface],
  ['onSurface', (s) => s.onSurface],
  ['surfaceVariant', (s) => s.surfaceVariant],
  ['onSurfaceVariant', (s) => s.onSurfaceVariant],
  ['surfaceTint', (s) => s.surfaceTint],
  ['inverseSurface', (s) => s.inverseSurface],
  ['inverseOnSurface', (s) => s.inverseOnSurface],
  ['error', (s) => s.error],
  ['onError', (s) => s.onError],
  ['errorContainer', (s) => s.errorContainer],
  ['onErrorContainer', (s) => s.onErrorContainer],
  ['outline', (s) => s.outline],
  ['outlineVariant', (s) => s.outlineVariant],
  ['scrim', (s) => s.scrim],
  ['surfaceBright', (s) => s.surfaceBright],
  ['surfaceDim', (s) => s.surfaceDim],
  ['surfaceContainerLowest', (s) => s.surfaceContainerLowest],
  ['surfaceContainerLow', (s) => s.surfaceContainerLow],
  ['surfaceContainer', (s) => s.surfaceContainer],
  ['surfaceContainerHigh', (s) => s.surfaceContainerHigh],
  ['surfaceContainerHighest', (s) => s.surfaceContainerHighest],
  ['primaryFixed', (s) => s.primaryFixed],
  ['primaryFixedDim', (s) => s.primaryFixedDim],
  ['onPrimaryFixed', (s) => s.onPrimaryFixed],
  ['onPrimaryFixedVariant', (s) => s.onPrimaryFixedVariant],
  ['secondaryFixed', (s) => s.secondaryFixed],
  ['secondaryFixedDim', (s) => s.secondaryFixedDim],
  ['onSecondaryFixed', (s) => s.onSecondaryFixed],
  ['onSecondaryFixedVariant', (s) => s.onSecondaryFixedVariant],
  ['tertiaryFixed', (s) => s.tertiaryFixed],
  ['tertiaryFixedDim', (s) => s.tertiaryFixedDim],
  ['onTertiaryFixed', (s) => s.onTertiaryFixed],
  ['onTertiaryFixedVariant', (s) => s.onTertiaryFixedVariant],
];

const CUSTOM_SEEDS = [
  ['success', 'Success', '#1E7E45'],
  ['warning', 'Warning', '#9A6300'],
];

const TIERS = [
  { key: 'light', schemeName: 'LightColorScheme', extendedName: 'LightExtendedColors', fn: 'lightColorScheme', isDark: false, contrast: 0.0 },
  { key: 'dark', schemeName: 'DarkColorScheme', extendedName: 'DarkExtendedColors', fn: 'darkColorScheme', isDark: true, contrast: 0.0 },
  { key: 'mediumContrastLight', schemeName: 'MediumContrastLightColorScheme', extendedName: 'MediumContrastLightExtendedColors', fn: 'lightColorScheme', isDark: false, contrast: 0.5 },
  { key: 'mediumContrastDark', schemeName: 'MediumContrastDarkColorScheme', extendedName: 'MediumContrastDarkExtendedColors', fn: 'darkColorScheme', isDark: true, contrast: 0.5 },
  { key: 'highContrastLight', schemeName: 'HighContrastLightColorScheme', extendedName: 'HighContrastLightExtendedColors', fn: 'lightColorScheme', isDark: false, contrast: 1.0 },
  { key: 'highContrastDark', schemeName: 'HighContrastDarkColorScheme', extendedName: 'HighContrastDarkExtendedColors', fn: 'darkColorScheme', isDark: true, contrast: 1.0 },
];

function printHelp() {
  const help = `Usage: generate-compose-theme.mjs --seed "#RRGGBB" [options]

Generate Jetpack Compose Material 3 ColorScheme (all 48 roles across light, dark,
medium-contrast, and high-contrast tiers) plus harmonized ExtendedColors from a seed color.

Options:
  --seed <hex>       Required six-digit sRGB hex color (e.g. "#3B5BA9").
  --scheme <name>    tonal-spot (default) | vibrant | expressive | fidelity | content | neutral
  --spec <ver>       Color algorithm spec: 2025 (default) | 2021
  --package <pkg>    Kotlin package name (default: com.example.app.ui.theme)
  --format <type>    Output format: kotlin (default) | json
  --out <path>       Create <path> or accept identical contents; omit for stdout
  --force            Replace a differing file (only with --out)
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
    scheme: 'tonal-spot',
    spec: '2025',
    pkg: 'com.example.app.ui.theme',
    format: 'kotlin',
    out: null,
    force: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    }
    if (arg === '--force') {
      opts.force = true;
      continue;
    }
    const eqIndex = arg.indexOf('=');
    let flag = arg;
    let value;
    if (arg.startsWith('--') && eqIndex !== -1) {
      flag = arg.slice(0, eqIndex);
      value = arg.slice(eqIndex + 1);
    } else if (arg.startsWith('--')) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith("--")) {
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
      case '--spec':
        opts.spec = value;
        break;
      case '--package':
        opts.pkg = value;
        break;
      case '--format':
        opts.format = value.toLowerCase();
        break;
      case '--out':
        opts.out = value;
        break;
      default:
        fail(`Unknown option "${flag}". Use --help for usage.`);
    }
  }

  if (opts.force && !opts.out) fail('--force requires --out.');
  if (!opts.seed || !/^#[0-9a-fA-F]{6}$/.test(opts.seed)) {
    fail(
      `Invalid or missing --seed "${opts.seed ?? ''}". Expected a six-digit sRGB hex string such as "#3B5BA9".`
    );
  }
  opts.seed = opts.seed.toUpperCase();

  if (!Object.prototype.hasOwnProperty.call(SCHEMES, opts.scheme)) {
    fail(
      `Unsupported --scheme "${opts.scheme}". Choose one of: ${Object.keys(SCHEMES).join(', ')}.`
    );
  }

  if (opts.spec !== '2025' && opts.spec !== '2021') {
    fail(`Invalid --spec "${opts.spec}". Expected "2025" or "2021".`);
  }

  const keywords = new Set(
    'as break class continue do else false for fun if in interface is null object package return super this throw true try typealias typeof val var when while'.split(' ')
  );
  if (
    opts.pkg.split('.').some(part => keywords.has(part) || /^_+$/.test(part)) ||
    !opts.pkg ||
    opts.pkg.length > 200 ||
    !/^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)*$/.test(opts.pkg)
  ) {
    fail(
      `Invalid --package "${opts.pkg}". Provide a dot-separated Kotlin package name such as "com.example.app.ui.theme".`
    );
  }

  if (!FORMATS.has(opts.format)) {
    fail(`Unsupported --format "${opts.format}". Choose one of: kotlin, json.`);
  }

  return opts;
}

function assertHex(value, label) {
  if (typeof value !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`Resolved invalid hex "${String(value)}" for ${label}.`);
  }
  return value.toLowerCase();
}

function srgbRelativeLuminance(argb) {
  const r8 = (argb >> 16) & 0xff;
  const g8 = (argb >> 8) & 0xff;
  const b8 = argb & 0xff;
  const lin = (c8) => {
    const c = c8 / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r8) + 0.7152 * lin(g8) + 0.0722 * lin(b8);
}

function wcagContrastRatio(argbA, argbB) {
  const lA = srgbRelativeLuminance(argbA);
  const lB = srgbRelativeLuminance(argbB);
  return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
}

/**
 * Ensure a tonal background/foreground pair satisfies `minRatio` on the
 * quantized sRGB output colors (both HCT tone ratio and WCAG 2.x sRGB ratio).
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
    if (
      Contrast.ratioOfTones(actualBgTone, actualFgTone) >= minRatio &&
      wcagContrastRatio(bgArgb, fgArgb) >= minRatio
    ) {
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

function buildExtendedColors(seedArgb, isDark, contrastLevel) {
  const entries = [];
  const minRatio = contrastLevel >= 1.0 ? 7.0 : contrastLevel >= 0.5 ? 5.5 : 4.5;

  for (const [lower, upper, baseHex] of CUSTOM_SEEDS) {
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

    entries.push([lower, assertHex(hexFromArgb(mainArgb), lower)]);
    entries.push([`on${upper}`, assertHex(hexFromArgb(onArgb), `on${upper}`)]);
    entries.push([`${lower}Container`, assertHex(hexFromArgb(containerArgb), `${lower}Container`)]);
    entries.push([
      `on${upper}Container`,
      assertHex(hexFromArgb(onContainerArgb), `on${upper}Container`),
    ]);
  }
  return entries;
}

function collectSchemeRoles(scheme) {
  const roles = [];
  for (const [roleName, getter] of COMPOSE_COLOR_ROLES) {
    const argb = getter(scheme);
    const hex = assertHex(hexFromArgb(argb), roleName);
    roles.push([roleName, hex]);
  }
  return roles;
}

function toKotlinColor(hex) {
  return `Color(0xFF${hex.slice(1).toUpperCase()})`;
}

function formatSchemeVal(valName, fnName, entries) {
  const lines = entries.map(([role, hex]) => `    ${role} = ${toKotlinColor(hex)},`);
  return `val ${valName} = ${fnName}(\n${lines.join('\n')}\n)`;
}

function formatKotlin(opts, resolvedSpec, schemeBlocks, extendedBlocks) {
  const specNote =
    resolvedSpec !== opts.spec
      ? `${resolvedSpec} (scheme "${opts.scheme}" uses ${resolvedSpec} rules)`
      : resolvedSpec;

  const header = [
    '/*',
    ' * Material 3 Expressive generated Jetpack Compose color schemes',
    ` * Seed: ${opts.seed}`,
    ` * Scheme: ${opts.scheme}`,
    ` * Color algorithm spec: ${specNote}`,
    ` * Generator: @material/material-color-utilities@${MCU_VERSION} (tested on Node ${NODE_TESTED_VERSION})`,
    ' */',
  ].join('\n');

  const preamble = [
    `package ${opts.pkg}`,
    '',
    'import androidx.compose.material3.darkColorScheme',
    'import androidx.compose.material3.lightColorScheme',
    'import androidx.compose.runtime.Immutable',
    'import androidx.compose.runtime.staticCompositionLocalOf',
    'import androidx.compose.ui.graphics.Color',
  ].join('\n');

  const schemeCode = schemeBlocks.map((b) =>
    formatSchemeVal(b.schemeName, b.fn, b.entries)
  );

  const extendedClass = [
    '@Immutable',
    'data class ExtendedColors(',
    '    val success: Color,',
    '    val onSuccess: Color,',
    '    val successContainer: Color,',
    '    val onSuccessContainer: Color,',
    '    val warning: Color,',
    '    val onWarning: Color,',
    '    val warningContainer: Color,',
    '    val onWarningContainer: Color,',
    ')',
  ].join('\n');

  const extendedVals = extendedBlocks.map((b) =>
    formatSchemeVal(b.extendedName, 'ExtendedColors', b.entries)
  );

  const compositionLocal =
    'val LocalExtendedColors = staticCompositionLocalOf { LightExtendedColors }';

  return (
    [header, preamble, ...schemeCode, extendedClass, ...extendedVals, compositionLocal].join(
      '\n\n'
    ) + '\n'
  );
}

function generateOutput(opts) {
  const SchemeClass = SCHEMES[opts.scheme];
  const seedArgb = argbFromHex(opts.seed);
  const sourceHct = Hct.fromInt(seedArgb);

  let resolvedSpec = null;
  const schemeBlocks = [];
  const extendedBlocks = [];

  for (const tier of TIERS) {
    const scheme = new SchemeClass(sourceHct, tier.isDark, tier.contrast, opts.spec);
    if (resolvedSpec === null) {
      resolvedSpec = scheme.specVersion;
    } else if (resolvedSpec !== scheme.specVersion) {
      throw new Error('Schemes resolved to different spec versions.');
    }

    schemeBlocks.push({
      key: tier.key,
      schemeName: tier.schemeName,
      fn: tier.fn,
      entries: collectSchemeRoles(scheme),
    });
    extendedBlocks.push({
      key: tier.key,
      extendedName: tier.extendedName,
      entries: buildExtendedColors(seedArgb, tier.isDark, tier.contrast),
    });
  }

  if (opts.format === 'json') {
    const payload = {
      meta: {
        seed: opts.seed,
        scheme: opts.scheme,
        spec: resolvedSpec,
        package: opts.pkg,
        generator: `@material/material-color-utilities@${MCU_VERSION}`,
      },
      schemes: Object.fromEntries(
        schemeBlocks.map((b) => [b.key, Object.fromEntries(b.entries)])
      ),
      extendedColors: Object.fromEntries(
        extendedBlocks.map((b) => [b.key, Object.fromEntries(b.entries)])
      ),
    };
    return `${JSON.stringify(payload, null, 2)}\n`;
  }

  return formatKotlin(opts, resolvedSpec, schemeBlocks, extendedBlocks);
}

function writeAtomically(outPath, content, force) {
  const resolved = path.resolve(outPath);
  const dir = path.dirname(resolved);
  fs.mkdirSync(dir, { recursive: true });
  if (!force && fs.existsSync(resolved)) {
    if (fs.readFileSync(resolved, 'utf8') === content) return;
    fail('Existing file differs: ' + resolved + '. Review the diff before using --force.');
  }
  const tmpPath = path.join(
    dir,
    `.generate-compose-theme-${process.pid}-${Date.now()}.tmp`
  );
  try {
    fs.writeFileSync(tmpPath, content, { flag: 'wx' });
    if (force) {
      fs.renameSync(tmpPath, resolved);
    } else {
      // Publish without replacing a file created after the preflight check.
      fs.linkSync(tmpPath, resolved);
      fs.unlinkSync(tmpPath);
    }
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
    writeAtomically(opts.out, output, opts.force);
  } else {
    process.stdout.write(output);
  }
} catch (err) {
  fail(err instanceof Error ? err.message : String(err));
}
