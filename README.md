# Material 3 Expressive skill

## A note from the author

I've been frustrated by the existing Material 3 skills out there - I never got good results from them, and **Google still doesn't have their own official Material 3 Expressive agent skill**. Even pointing an agent directly at the M3 docs doesn't work well and takes several revisions to get close.

So this is my attempt to make a decent one. The first pass is for **web design**, for quicker iteration, and an **Android / Jetpack Compose** skill is coming up next too.

Made with Gemini 4 Neon with Antigravity :)

---

## Without Skill vs. With Skill

### Gemini 4 Hydrogen Medium

<table>
  <thead>
    <tr>
      <th width="50%">Without Skill</th>
      <th width="50%">With Skill</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile/without-light.png" alt="Home Assistant mobile dashboard built without the skill in light mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile/without-light-control.png" alt="Home Assistant light control sheet built without the skill in light mode" width="47%">
      </td>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile/with-light.png" alt="Home Assistant mobile dashboard built with the skill in light mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile/with-light-control.png" alt="Home Assistant light control sheet built with the skill in light mode" width="47%">
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile/without-dark.png" alt="Home Assistant mobile dashboard built without the skill in dark mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile/without-dark-control.png" alt="Home Assistant light control sheet built without the skill in dark mode" width="47%">
      </td>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile/with-dark.png" alt="Home Assistant mobile dashboard built with the skill in dark mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile/with-dark-control.png" alt="Home Assistant light control sheet built with the skill in dark mode" width="47%">
      </td>
    </tr>
  </tbody>
</table>

<details>
<summary><strong>GPT-6.2 Sol Medium — Without Skill vs. With Skill</strong></summary>

| View | Without Skill | With Skill |
| --- | --- | --- |
| Light dashboard | ![Sol dashboard without the skill in light mode](docs/examples/home-assistant-mobile-sol/without-light.png) | ![Sol dashboard with the skill in light mode](docs/examples/home-assistant-mobile-sol/with-light.png) |
| Light control sheet | ![Sol control sheet without the skill in light mode](docs/examples/home-assistant-mobile-sol/without-light-control.png) | ![Sol control sheet with the skill in light mode](docs/examples/home-assistant-mobile-sol/with-light-control.png) |
| Dark dashboard | ![Sol dashboard without the skill in dark mode](docs/examples/home-assistant-mobile-sol/without-dark.png) | ![Sol dashboard with the skill in dark mode](docs/examples/home-assistant-mobile-sol/with-dark.png) |
| Dark control sheet | ![Sol control sheet without the skill in dark mode](docs/examples/home-assistant-mobile-sol/without-dark-control.png) | ![Sol control sheet with the skill in dark mode](docs/examples/home-assistant-mobile-sol/with-dark-control.png) |

[Open runnable dashboard files](docs/examples/home-assistant-mobile-sol/app/)

</details>

**Prompt** *(Gemini 4 Hydrogen Medium, blind from scratch with the same prompt for both — [open runnable dashboard files](docs/examples/home-assistant-mobile/app/))*:

> Build a Material 3 Expressive mobile Home Assistant-style smart home dashboard for controlling lights, thermostat, scenes, and household entities, with a light and dark mode toggle.
>
> Keep this strictly focused as a demo: build ONLY the single mobile dashboard view and the interactive entity control overlay for the entities shown on it (for example, tapping a light card opens a light control overlay/sheet over the dashboard to adjust power, brightness, and warmth/color, and similarly for other entities shown). Do not build extra pages, onboarding flows, or bloated features.

- **Paired HCT Color Roles & Dark Elevation:** Replaces multi-hue warning/amber card borders and bright pill chrome with cohesive generated `tonal-spot` surface containers (`primary-container` / `on-primary-container` for active tiles, `surface-container-low` sheets, and clean upward dark-mode tonal stepping).
- **Authentic M3 Expressive Controls:** Uses proper M3E vertical-handle sliders with track gaps and end-stop indicators, tonal switches with clean state feedback, and modal bottom sheets with drag handles (`surface-container-low` + 32% scrim).
- **Typography, Icons & Restraint:** Ships local `Google Sans Flex`, `Roboto Flex`, and `Material Symbols Rounded`, removing fake `HOME ASSISTANT` header badges, ambient status clutter, and redundant tile toggles.

## Examples

These are first-pass sites from fresh GPT-6.1 Terra sessions. Each builder received a product brief and the skill path. The screenshots show the generated pages at 390 × 844.

| Quick Settings | Northlight Coffee Roasters | Union Station |
| --- | --- | --- |
| [![Quick Settings shade with brightness and notifications](docs/examples/quick-settings.png)](docs/examples/quick-settings.png) | [![Northlight tasting flight selection](docs/examples/northlight.png)](docs/examples/northlight.png) | [![Union Station departure board](docs/examples/transit.png)](docs/examples/transit.png) |

Download or clone this repository and open the corresponding `index.html` in a browser. Each demo includes its local CSS, JavaScript, fonts and icons. [Demo folders and browser results](docs/examples/)

## What the skill teaches

- Start with the people using the interface and what they need to see or do first. Use the actual content to set the visual hierarchy. Group related information, decide what stays visible at different widths, and make it easy to return from a detail view.
- Choose controls by what they do. Use the appropriate Material component and check how its shape, color, and motion communicate presses, selections, and other state changes. Check that the interface reads well in both light and dark themes.
- Open the result at the size people will use, try the main action, and check that the interface makes the outcome clear. Fix visible problems and check again. Apply this workflow to new interfaces and focused changes to existing ones.

The [skill entrypoint](skills/material-3-expressive/SKILL.md) opens with three routes for interactive apps, editorial pages and existing interfaces or embeds. Its task table links directly to local specifications and runnable controls. Open the [settings recipe](skills/material-3-expressive/assets/recipes/settings.html) to adjust a value in a sheet, or [collection controls](skills/material-3-expressive/assets/recipes/commands.html) to try selection, commands and confirmation.

## Status

- **Web skill**. The package includes namespaced component CSS, framework-neutral tokens, thirteen focused guides, six offline starters, Material Symbols Rounded, Google's Material Web 2.5.0 library and official docs, and a bundled theme generator.
- **Android Jetpack Compose companion (`skills/material-3-compose/`):** Planned next to cover native Android components and Material You device dynamic color.

## Install and use

Install the skill directly with `npx skills add joegibes/m3-skill` (or from a local checkout with `npx skills add ./skills/material-3-expressive`). For a project-local installation, copy the directory into the host's skills folder, for example `.agents/skills/material-3-expressive/`, `.cursor/skills/material-3-expressive/` or `.claude/skills/material-3-expressive/`. An orchestrator can instead give a builder the path to SKILL.md. That exercises the routed workflow directly. Test automatic selection separately by giving a fresh session the product brief after installation. [Agent Skills](https://agentskills.io/specification) · [CLI](https://skills.sh/docs/cli)

From the directory containing your target HTML, run setup with Node 20+ using the path to your installation. It prints the relative stylesheet links in load order.

```bash
node "<skill-dir>/scripts/init-web.mjs" --profile app --seed "#00736B" --out-dir "./styles"
```

For a working page, add `--starter settings` for a tile and sheet, `--starter commands` for selection and actions, `--starter panel` for readings and inline controls, `--starter selection` for a compact editorial page, `--starter inline-actions` for system tiles and actionable notifications, or `--starter material-web` for a form using Google's custom elements. Use `--out-dir .` in the new page directory. To add the component library to an existing page, pass `--material-web`. The [local Material Web guide](skills/material-3-expressive/references/material-web.md) routes to original examples, API tables, theming, diagrams and readable component source. The [compact-screen guide](skills/material-3-expressive/references/compact-screens.md) shows how to use the packaged icons and size controls.

App setup uses tonal-spot. Editorial setup uses expressive. For a scoped widget, Tailwind or JSON output, use the [lower-level generator](skills/material-3-expressive/scripts/generate-theme.mjs). Its default scheme remains expressive.

## Package and repository layout

- `skills/material-3-expressive/` — Standalone package with the router, guides, assets, scripts, Codex metadata and licenses.
- `tools/theme-generator/` — Maintainer build workspace bundling `@material/material-color-utilities` into `scripts/generate-theme.mjs`.
- `tests/` — Static skill/link/token/install checks (`tests/validate-skill.mjs`), Playwright token & tonal-stepping browser verification (`tests/browser-check.py`), and live page visual/font audit & screenshot capture (`tests/check-m3e-page.py`).
- `docs/examples/` — Runnable showcases and screenshots.
- `evals/` — Discovery prompts, visual rubric, quick single-page A/B playbook (`evals/quick-ab-eval.md`), and offline fixtures (`print-fair`, `audio-preview`, `web-editor`) for blind side-by-side With-Skill vs. Without-Skill testing.
- `sources/` — Canonical Material 3 Expressive, W3C/WAI, and Agent Skills provenance records (`sources/sources.json`).

## Verify locally

Run the static validator (checks `agentskills.io` hard limits, relative Markdown links and `#anchor` headings, pure token integrity, isolated skill installation, and theme generator determinism/chroma/contrast):

```bash
node tests/validate-skill.mjs
```

Run the Playwright browser check verifying `light-dark()`, WCAG AA contrast, upward dark-mode tonal surface stepping, host isolation, and reduced motion:

```bash
uv run --with playwright python tests/browser-check.py
```

Audit and screenshot any generated web page at `360px` and `1280px` in light and dark modes (including live `document.fonts` loading):

```bash
uv run --with playwright python tests/check-m3e-page.py --file path/to/index.html --out-dir ./captures
```

Run the settings interaction audit in both mobile themes. The serve root includes the sibling stylesheets.

```bash
uv run tests/check-m3e-page.py --file skills/material-3-expressive/assets/recipes/settings.html --serve-root skills/material-3-expressive --out-dir ./captures --settings-flow --fail-on-error
```

For another implementation of the same flow, pass `--settings-flow map.json`. Supply only the fields that differ, for example `{"tile":"#preferences","status":".summary","sheet":"#editor","off_text":"Disabled","on_text":"Enabled at {value}%"}`. Tile and sheet selectors are page-relative, status is inside the tile, controls are inside the sheet, and track parts are inside the slider. The [flow contract](tests/m3e_controls.py) lists the defaults. This test exercises an initially off setting, a 0–100 range with step 1, and a dismissible native sheet. Its screenshots capture the open sheet and updated card. General page audits work independently of this contract.

The [validation audit](tests/validation-audit.md) records which checks come from the Agent Skills standard and which protect this package's design and runtime behavior.

## Project docs

### User requirements

The original brief explains what a good first pass should look like, why mobile web comes first, and how the agent should find the right guidance and refine what it builds. [User requirements](user_request.md)

### Architecture spec

The spec contains the proposed package structure, `SKILL.md` workflow, and the decisions each reference needs to help an agent make, plus the release evaluation plan. [Architecture spec](architecture_spec.md)

### Research handoff

The handoff points to official Material and Android sources by design question, records what the project drew from Google, Anthropic, and OpenAI design skills, and summarizes the architecture review findings. [Research handoff](research_handoff.md)

[MIT License](LICENSE)
