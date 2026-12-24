# Frameworks, libraries and embedded widgets

The kit is CSS classes plus one script, so it works in any framework. Prefer it over adding a component library, but do not replace a library the project already uses.

## With a framework

1. Run `init-web.mjs --out-dir <public folder>`, for example `public/m3e`, and add the printed tags to the document head (`index.html`, `app/layout.tsx`, `app.html`).
2. Write the markup from [components](components.md) in your own components. `m3e.js` sets up elements that the framework adds later.
3. Server-rendered frameworks: the script runs after load and adds classes such as `ripple`. React may report a mismatch if it runs before hydration, so load it with `defer`, or `strategy="afterInteractive"` in Next.js.

**State.** Google's script changes `aria-pressed` on toggles, and a framework that owns that attribute will disagree with it. Choose one owner:

```jsx
// The framework owns it: stop the kit from flipping it.
<button className="btn btn-tonal btn-sm" aria-pressed={on} onClick={e => { e.preventDefault(); setOn(!on); }}>Sound</button>
```

`preventDefault()` turns off only the automatic flip. Switches, checkboxes and radios are normal inputs with `checked` and `onChange`. A range input gets wrapped in a `div` by the script; put it in an element of its own, so the framework never has to move or remove it directly.

**Snackbars and transitions.** `window.M3E.snackbar(…)` and `window.M3E.transition(…)` work from any framework. In React, change the state inside `flushSync` in the transition callback.

## Tailwind

Tailwind's reset is in `@layer base`, and the kit is written to come after it. Load `material-web.css` *before* Tailwind's stylesheet, since the first file sets the layer order. Tailwind v3 puts its reset outside any layer: turn off `preflight`, or wrap it.

```sh
node "<skill>/scripts/generate-theme.mjs" --seed "#3B5BA9" --format tailwind --out src/m3e-theme.css
```

This adds utilities such as `bg-primary-container`. Use utilities for layout and your own elements. Do not restyle `.btn` with them.

## Libraries

| In the project | Do |
| --- | --- |
| `@material/web` | Keep it. The stable release has the older `<md-*>` elements. The same Expressive components as this kit are in its nightly builds under `labs/gb`, as `<md-gb-*>` elements or CSS. Google marks them experimental, so pin the exact version |
| `@m3e/web`, `m3-svelte`, `beercss` | Keep it. Community projects with their own Expressive components. Feed them your generated theme through their token names |
| `@angular/material`, `vuetify`, `@mui/material` | Keep it. Set its theme from the generated roles. Expect Material 3, not every Expressive shape and motion |
| shadcn | Keep its structure and map its variables to roles: `--primary`, `--card: var(--md-sys-color-surface-container)` and so on |

Do not load two Material libraries. Their tokens share names and their styles collide.

## Inside someone else's page

- Generate with `--root ".my-widget"`, and put all of your styles under that class.
- The kit's class names (`btn`, `card`, `list`) are common. If the host uses them too, for example with Bootstrap, put the widget in an `<iframe>`; the two sets of styles cannot share a page.
- Size with container queries. Do not set anything on `body` or `:root`.

## CDN

`--cdn` links Google's CSS from jsDelivr at an exact version, plus Google Fonts. Choose it for prototypes and single-file demos. Local files are better for anything that ships: they work offline, need no exceptions in a content security policy, and cannot disappear. Do not use `@latest` or `@nightly`; the class names may change.

Do not add Google's `slider.css` to a page yourself. It was written for a shadow root and hides every input on the page. The kit includes a safe copy.
