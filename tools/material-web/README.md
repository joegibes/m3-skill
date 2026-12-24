# Material Web kit builder

Generates `material-web.css`, `material-web.json`, `m3e.css`, `m3e.js` and `shapes.css` in `skills/m3-skill/assets/`. Edit `src/m3e.css` and `src/m3e.mjs` here, never the generated files.

## Update to Google's newest build

```bash
pnpm add -D @material/web@nightly
node build.mjs
node ../../tests/check.mjs
```

Then:

1. Look at the diff of `assets/material-web.css` for renamed classes or tokens, and fix `src/` and the guides to match.
2. Open `tests/gallery.html` in Chrome, Firefox and Safari, in light and dark.
3. Replace the version number in both `NOTICE` files, `LICENSES/THIRD-PARTY-NOTICES.md`, and `sources/sources.json`.

The version is pinned because `labs/gb` is experimental and its names can change. `--cdn` pages use the same pinned version.

## Local differences from Google's CSS

- `slider.css` hides every `input` on a page, because it was written for a shadow root. The build limits it to `.slider` and puts it in `m3e.css`.
- `width: stretch` on list rows has a fallback, because Firefox lacks it.

If Google ships a component that `src/m3e.css` draws itself (sheet, field, dialog, progress), switch to Google's version and delete ours.
