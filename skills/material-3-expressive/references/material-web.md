# Google's Material Web library

Material Web (MWC) is Google's implementation of Material 3 for the browser. A custom element owns its styling, keyboard behavior and interactions. Use the element in HTML and set its attributes or properties. The application still owns its data, navigation and side effects. These elements work in a plain document or inside a framework. Separate HTML, CSS and JavaScript files are a packaging choice. [Introduction with a native-to-Material form comparison](../vendor/material-web/docs/intro.md)

## Choose the implementation before drawing the screen

For a baseline form, command, list, menu or tab strip, start from the official element and adapt its labels, state and theme. For an Expressive slider with a detached handle and gaps, connected button groups or a modal sheet, start from the skill's Expressive recipes. Loading the baseline runtime alone does not change it into an Expressive component. Native and Material custom elements can share the same system colors and typography. Keep a single source of truth for each editable value.

For a static page with no network or build dependency, run this from the desired output folder:

```sh
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter material-web --out-dir .
```

Open index.html. The starter contains a real field, checkbox, reset and submit commands. To add the same library to an existing page, use `--material-web` without a starter. Load the printed script before your own entrypoint. The classic bundle registers the complete production `@material/web/all.js` set and works from disk. Individual module imports are smaller in a bundled application:

```js
import '@material/web/button/filled-button.js';
import '@material/web/textfield/outlined-text-field.js';
```

For implementation details, open the [registered element list](../vendor/material-web/source/all.js) and read only your component's module. Each element directory includes its internal behavior and compiled styles. For example, the [switch behavior](../vendor/material-web/source/switch/internal/switch.js) and [switch styling](../vendor/material-web/source/switch/internal/switch-styles.cssresult.js) sit together. The published entrypoint bundle already includes these modules.

Supply the visible label on a field. Set `name` and read `new FormData(form)` after submission. Set button types explicitly. For toggles, read the documented property on change (`selected` on md-switch, `checked` on md-checkbox). Use named slots for icons, headlines, content and actions as specified for that component. Style the host through published CSS custom properties. Shadow DOM encapsulates internals. A selector for a native input inside a custom element does not cross its shadow root.

## How the catalog looks and behaves

At phone width the docs give navigation, product identity and real utilities one row. The article heading carries its own hierarchy inside the surface below. In the component pages, examples pair a named control with its actual interaction. Borrow that economy. In a one-screen tool, put the actual screen title and theme control in one row. Use a prominent data value or subject image for expression. In a multi-destination app, give each destination distinct content and keep selection visible when focus moves.

During visual refinement, open the relevant offline guide below and inspect its component illustration beside the rendered control. Compare its silhouette, label size, internal spacing, icon alignment and separation from its surface. Keep Expressive changes tied to the corresponding Expressive recipe, including its pressed and selected states.

Reference values hold concrete fonts and sizes. System roles describe purpose (for example primary/on-primary). A component token can override a particular part of one component. Start with a generated scheme on the page or host, then apply a component token only where an actual product requirement calls for it. Shape directs emphasis; keep small control labels at their typescale size even when the adjacent headline is large. A symbol inside a button identifies an action. A glyph in a status row inherits the text color and needs no button-shaped background.

## Official guides and examples, available offline

The installed snapshot contains the upstream prose, example markup, component CSS tokens, API tables, events and illustrations. Open the page for the component you are building. Historical roadmap milestones reflect the pinned release. Google lists the project in maintenance mode. [Upstream](https://github.com/material-components/material-web)

| Build decision | Local guide |
| --- | --- |
| Installation, CDN prototypes, individual imports and production bundling | [Quick start](../vendor/material-web/docs/quick-start.md) |
| Browser support, state layers and styling troubleshooting | [Support](../vendor/material-web/docs/support.md) |
| Payload and release plans | [Bundle sizes](../vendor/material-web/docs/size.md) · [Roadmap](../vendor/material-web/docs/roadmap.md) |
| Token hierarchy, color pairs, type styles and corner roles | [Theming](../vendor/material-web/docs/theming/README.md) · [Color](../vendor/material-web/docs/theming/color.md) · [Typography](../vendor/material-web/docs/theming/typography.md) · [Shape](../vendor/material-web/docs/theming/shape.md) |
| Extend Sass themes | [Sass extensions](../vendor/material-web/docs/sass/sass-ext.md) |
| Execute an action | [button](../vendor/material-web/docs/components/button.md) · [fab](../vendor/material-web/docs/components/fab.md) · [icon button](../vendor/material-web/docs/components/icon-button.md) |
| Select or adjust values | [checkbox](../vendor/material-web/docs/components/checkbox.md) · [radio](../vendor/material-web/docs/components/radio.md) · [switch](../vendor/material-web/docs/components/switch.md) · [slider](../vendor/material-web/docs/components/slider.md) · [chip](../vendor/material-web/docs/components/chip.md) · [select](../vendor/material-web/docs/components/select.md) |
| Edit text | [text field](../vendor/material-web/docs/components/text-field.md) |
| Navigate or reveal a choice | [tabs](../vendor/material-web/docs/components/tabs.md) · [menu](../vendor/material-web/docs/components/menu.md) · [list](../vendor/material-web/docs/components/list.md) · [dialog](../vendor/material-web/docs/components/dialog.md) |
| Communicate structure and feedback | [icon](../vendor/material-web/docs/components/icon.md) · [divider](../vendor/material-web/docs/components/divider.md) · [elevation](../vendor/material-web/docs/components/elevation.md) · [focus ring](../vendor/material-web/docs/components/focus-ring.md) · [ripple](../vendor/material-web/docs/components/ripple.md) · [progress](../vendor/material-web/docs/components/progress.md) |
