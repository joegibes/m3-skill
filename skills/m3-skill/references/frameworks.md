# Frameworks, libraries and embedded widgets

`init-web.mjs --detect` checks the app package and `public/m3e`. Confirm what the target screen actually imports, especially in a monorepo. Reuse the kit if it's already installed elsewhere.

## Existing components

For hand-written controls, [add the kit](#adding-the-kit) and adapt the markup while preserving state and handlers. For a component library, use its own variants, shape and type settings alongside [generated color roles](color.md#generate-a-theme). Avoid a second global component stylesheet.

| Project | Integration |
| --- | --- |
| `@material/web` | Reuse its custom elements. This kit targets the experimental `labs/gb` CSS in a pinned nightly. Check the installed version before using its classes. |
| `@angular/material`, `vuetify`, `@mui/material`, `@m3e/web`, `m3-svelte`, `beercss` | Use the library's theme API and supported variants. Check selected, disabled and pressed states after mapping colors. |
| shadcn | Map paired variables such as `--primary` and `--primary-foreground` to `primary` and `on-primary`. Check whether the existing theme expects a full CSS color or just color channels. |

## Adding the kit

```sh
node "<skill>/scripts/init-web.mjs" --out-dir public/m3e --seed "#3B5BA9"
```

Keep the printed load order. Paths are relative to the working directory. If the server exposes `public/` at `/`, link `/m3e/theme.css`, for example. Load `m3e.js` once after hydration (`afterInteractive` in Next.js). It enhances [component markup](components.md) added later.

For a framework-controlled toggle, cancel the kit's automatic flip in the click handler. Otherwise let the kit own the state and listen for its native `change` event.

```jsx
<button type="button" className="btn btn-tonal btn-sm" aria-pressed={on}
  onClick={event => { event.preventDefault(); setOn(value => !value); }}>
  Sound
</button>
```

Use ordinary `checked` and `onChange` for switches, checkboxes and radios. Give each range input a stable parent because the kit wraps it in a slider. Use `data-native` to opt out. For [transitions](motion.md#page-transitions), commit the new view inside the update callback (React's `flushSync`).

## Tailwind

Load the kit's `material-web.css` first to establish layer order. Tailwind v4 places Preflight in `@layer base`. Import the following generated file into the Tailwind build for utilities such as `bg-primary-container`:

```sh
node "<skill>/scripts/generate-theme.mjs" --seed "#3B5BA9" --format tailwind --out src/m3e-theme.css
```

For v3, layer or disable Preflight and map the CSS roles in the Tailwind config. Keep utilities on layout elements so the kit can style pressed and selected states.

## Embedded widgets

Generate the theme with `--root ".my-widget"`. This scopes the color roles only. The kit still styles common classes like `.btn` and enhances range inputs throughout the document. If the host uses those too, reuse host controls or isolate the kit in an iframe. Size the widget with container queries.

## CDN

Local assets work offline. `--cdn` loads the pinned Material Web CSS from jsDelivr and fonts from Google Fonts. The theme, extensions and scripts remain local. Keep the bundled slider styles. Google's standalone `slider.css` assumes a shadow root and can hide unrelated inputs.
