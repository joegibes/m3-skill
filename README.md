# Material 3 Expressive skill

## A note from the author

I've been frustrated by the existing Material 3 skills out there - I never got good results from them, and **Google still doesn't have their own official Material 3 Expressive agent skill**. Even pointing an agent directly at the M3 docs doesn't work well and takes several revisions to get close.

So this is my attempt to make a decent one. The first pass is for **web design**, for quicker iteration, and an **Android / Jetpack Compose** skill is coming up next too.

Made with Gemini 4 Neon with Antigravity :)

---

## Interactive Showcase

**[Launch the live interactive showcase →](https://joegibes.github.io/m3-skill/)**

<a href="https://joegibes.github.io/m3-skill/">
  <img src="docs/examples/showcase.png" alt="Interactive Material 3 Expressive showcase comparing Without Skill and With Skill live previews side by side" width="560">
</a>

Explore and interact with the generated demos directly in your browser (hosted via GitHub Pages):

- **Side-by-side comparisons:** Compare **Without Skill** vs. **With Skill** live in paired panes (with cross-model comparison where available), or switch to single-pane view.
- **Responsive & theme controls:** Switch between phone (`390px`) and desktop viewports, toggle light/dark appearance (automatically synced into the embedded demos), or open any preview full screen in a new tab.
- **Demo library:** Includes the Home Assistant Mobile and Pixel Clock Alarm & Bedtime blind A/B benchmarks (across Gemini 4 Neon, Gemini 4 Hydrogen, Grok 4.7, Composer 2.5, and GPT-6.2 Sol) plus published examples (Quick Settings, Northlight Coffee Roasters, Transit Departures).

---

## Without Skill vs. With Skill

### Pixel Clock Alarm & Bedtime — Gemini 4 Neon Medium, Grok 4.7 & Composer 2.5

![Gemini 4 Neon Medium — Light Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/alarm-clock/gemini-4-neon-medium/comparison-light.png)

![Gemini 4 Neon Medium — Dark Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/alarm-clock/gemini-4-neon-medium/comparison-dark.png)

[Open Gemini 4 Neon Medium app](docs/examples/alarm-clock/gemini-4-neon-medium/app/) · [Combined Light+Dark PNG](docs/examples/alarm-clock/gemini-4-neon-medium/comparison-full.png)

<details>
<summary><strong>Grok 4.7 — Pixel Clock Alarm & Bedtime (Without Skill vs. With Skill)</strong></summary>

![Grok 4.7 — Light Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/alarm-clock/grok-4.7/comparison-light.png)

![Grok 4.7 — Dark Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/alarm-clock/grok-4.7/comparison-dark.png)

[Open Grok 4.7 app](docs/examples/alarm-clock/grok-4.7/app/) · [Combined Light+Dark PNG](docs/examples/alarm-clock/grok-4.7/comparison-full.png)

</details>

<details>
<summary><strong>Composer 2.5 — Pixel Clock Alarm & Bedtime (Without Skill vs. With Skill)</strong></summary>

![Composer 2.5 — Light Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/alarm-clock/composer-2.5/comparison-light.png)

![Composer 2.5 — Dark Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/alarm-clock/composer-2.5/comparison-dark.png)

[Open Composer 2.5 app](docs/examples/alarm-clock/composer-2.5/app/) · [Combined Light+Dark PNG](docs/examples/alarm-clock/composer-2.5/comparison-full.png)

</details>

**Alarm Clock Prompt** *(Gemini 4 Neon Medium, Grok 4.7, and Composer 2.5 — blind from scratch with the same prompt; all three With-Skill builds passed `lint-m3e.mjs` with `0` errors and `0` warnings)*:

> Build a Material 3 Expressive mobile alarm clock app in the Pixel Clock style, with bedtime schedule and gentle wake-up controls, and a light and dark mode toggle.
>
> Keep this strictly focused as a demo: build ONLY the single mobile alarm & bedtime screen and the interactive edit overlay/sheet for editing an alarm or bedtime wake-up settings (for example, tapping an alarm or bedtime card opens an editor sheet over the screen to adjust time, repeat days, gentle wake-up duration/volume slider, and toggle state). Do not build extra pages, stopwatch/timer tabs, onboarding flows, or bloated features.

---

### Home Assistant Mobile — Gemini 4 Hydrogen Medium

![Gemini 4 Hydrogen Medium — Light Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/home-assistant-mobile/comparison-light.png)

![Gemini 4 Hydrogen Medium — Dark Mode blind A/B comparison showing Without Skill vs With Skill](docs/examples/home-assistant-mobile/comparison-dark.png)

[Open runnable dashboard files](docs/examples/home-assistant-mobile/app/) · [Combined light & dark comparison](docs/examples/home-assistant-mobile/comparison-full.png)

<details>
<summary><strong>GPT-6.2 Sol Medium — Without Skill vs. With Skill</strong></summary>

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
        <img src="docs/examples/home-assistant-mobile-sol/without-light.png" alt="Home Assistant mobile dashboard built by GPT-6.2 Sol Medium without the skill in light mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile-sol/without-light-control.png" alt="Home Assistant light control sheet built by GPT-6.2 Sol Medium without the skill in light mode" width="47%">
      </td>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile-sol/with-light.png" alt="Home Assistant mobile dashboard built by GPT-6.2 Sol Medium with the skill in light mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile-sol/with-light-control.png" alt="Home Assistant light control sheet built by GPT-6.2 Sol Medium with the skill in light mode" width="47%">
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile-sol/without-dark.png" alt="Home Assistant mobile dashboard built by GPT-6.2 Sol Medium without the skill in dark mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile-sol/without-dark-control.png" alt="Home Assistant light control sheet built by GPT-6.2 Sol Medium without the skill in dark mode" width="47%">
      </td>
      <td align="center">
        <img src="docs/examples/home-assistant-mobile-sol/with-dark.png" alt="Home Assistant mobile dashboard built by GPT-6.2 Sol Medium with the skill in dark mode" width="47%">
        &nbsp;
        <img src="docs/examples/home-assistant-mobile-sol/with-dark-control.png" alt="Home Assistant light control sheet built by GPT-6.2 Sol Medium with the skill in dark mode" width="47%">
      </td>
    </tr>
  </tbody>
</table>

[Open runnable dashboard files](docs/examples/home-assistant-mobile-sol/app/)

</details>

**Prompt** *(GPT-6.2 Sol Medium and Gemini 4 Hydrogen Medium, blind from scratch with the same prompt for both — [Sol runnable dashboard files](docs/examples/home-assistant-mobile-sol/app/) · [Hydrogen runnable dashboard files](docs/examples/home-assistant-mobile/app/))*:

> Build a Material 3 Expressive mobile Home Assistant-style smart home dashboard for controlling lights, thermostat, scenes, and household entities, with a light and dark mode toggle.
>
> Keep this strictly focused as a demo: build ONLY the single mobile dashboard view and the interactive entity control overlay for the entities shown on it (for example, tapping a light card opens a light control overlay/sheet over the dashboard to adjust power, brightness, and warmth/color, and similarly for other entities shown). Do not build extra pages, onboarding flows, or bloated features.

- **Official Material Color Utilities Role Mapping & Dark Elevation:** Uses bundled `compare-themes.py` candidate comparisons (`expressive` and `tonal-spot`) on the working interface so `primary`, `secondary`, and `tertiary` take distinct roles across the focal hero, scenes, active device cards, and clean dark-mode tonal surface stepping.
- **Authentic M3 Expressive Controls & Safe Gestures:** Pairs vertical-handle sliders with track gaps and endpoints, tonal switches with motion, native modal bottom sheets with drag handles and pointer-safe scrim dismissal, and state-derived status copy.
- **Typography, Icons, Layout Restraint & Visual Refinement:** Ships local `Google Sans Flex`, `Roboto Flex`, and `Material Symbols Rounded`, frames groups in responsive rounded page panes without decorative eyebrows or subtitles, and inspects paired phone and desktop drafts before and after refinement.

## Examples

These are first-pass sites from fresh sessions: Quick Settings and Transit Departures by Gemini 4 Hydrogen Medium, and Northlight Coffee Roasters by GPT-6.1 Terra. Each builder received a product brief and the skill path. The screenshots show the generated pages at 390 × 844 — **[try all of them live in the interactive showcase →](https://joegibes.github.io/m3-skill/)**

| Quick Settings | Northlight Coffee Roasters | Transit Departures |
| --- | --- | --- |
| [![Quick Settings panel with brightness, volume, tiles, media player, and notifications](docs/examples/quick-settings.png)](docs/examples/quick-settings.png) | [![Northlight tasting flight selection](docs/examples/northlight.png)](docs/examples/northlight.png) | [![Transit Departures live board](docs/examples/transit.png)](docs/examples/transit.png) |

Try these live in the [interactive showcase](https://joegibes.github.io/m3-skill/), or download/clone this repository and open the corresponding `index.html` in a browser. Each demo includes its local CSS, JavaScript, fonts and icons. [Demo folders and browser results](docs/examples/)

## TODO / What's Coming

- **More work on color:** Further refinement of M3 Expressive color roles, tonal palettes, and theming guidance.
- **Expand static shadcn registry:** Grow `docs/r/` with additional Light-DOM M3 Expressive React + Tailwind v4 components (navigation rail/bar, menus, tabs, toolbars, text fields).
- **Android Jetpack Compose companion:** Native Compose M3 Expressive skill (`skills/material-3-compose/`).
- **General cleanup & fixes:** Ongoing polish, tighter docs, and bug fixes *(I'm on the $20 plans and usage is limiting me!)*.

## What the skill teaches

- Start with the people using the interface and what they need to see or do first. Use the actual content to set the visual hierarchy. Group related information, decide what stays visible at different widths, and make it easy to return from a detail view.
- Choose controls by what they do. Use the appropriate Material component and check how its shape, color, and motion communicate presses, selections, and other state changes. Check that the interface reads well in both light and dark themes.
- Open the result at the size people will use, try the main action, and check that the interface makes the outcome clear. Fix visible problems and check again. Apply this workflow to new interfaces and focused changes to existing ones.

The [skill entrypoint](skills/material-3-expressive/SKILL.md) opens with a task-to-starter table leading with the [dashboard recipe](skills/material-3-expressive/assets/recipes/dashboard.html), [settings recipe](skills/material-3-expressive/assets/recipes/settings.html), and [collection controls](skills/material-3-expressive/assets/recipes/commands.html), then walks through official Google palette comparison on the working interface and paired phone/desktop before-and-after inspection.

## Status

- **Web skill (`~1.75 MB`, zero external runtime deps).** Ships a hybrid modular architecture:
  - **Blank canvas / zero-build static HTML (zero config):** Framework-neutral tokens (`m3e-tokens.css`), modular Light-DOM component CSS (`assets/components/` + full `m3e-components.css`), shared interaction helper (`m3e-ui.js`), six offline starters, local `Google Sans Flex` / `Roboto Flex` / `Material Symbols Rounded`, and fifteen focused guides.
  - **Existing framework repos (`--detect`):** Automatic workspace stack detection in `init-web.mjs --detect`, Tailwind v4 `@theme` output, a static Light-DOM React + Tailwind v4 `shadcn` registry hosted at `https://joegibes.github.io/m3-skill/r/` (compatible with `npx shadcn@latest add` and the official `shadcn` MCP), and an optional [external libraries guide](skills/material-3-expressive/references/external-libraries.md).
  - **Deterministic tooling (no MCP required):** Bundled offline HCT theme generator (`generate-theme.mjs`), static code + WCAG AA contrast linter (`lint-m3e.mjs`), official palette comparator (`compare-themes.py`), and paired visual review helper (`capture-views.py`).
- **Android Jetpack Compose companion (`skills/material-3-compose/`):** Planned next to cover native Android components and Material You device dynamic color.

## Install and use

Install the skill directly with `npx skills add joegibes/m3-skill` (or from a local checkout with `npx skills add ./skills/material-3-expressive`). For a project-local installation, copy the directory into the host's skills folder, for example `.agents/skills/material-3-expressive/`, `.cursor/skills/material-3-expressive/` or `.claude/skills/material-3-expressive/`. An orchestrator can instead give a builder the path to SKILL.md. That exercises the routed workflow directly. Test automatic selection separately by giving a fresh session the product brief after installation. [Agent Skills](https://agentskills.io/specification) · [CLI](https://skills.sh/docs/cli)

On an existing repo, detect the stack first (`--detect` returns JSON and routes React + Tailwind repos to the static registry and blank folders straight to the offline Light-DOM kit):

```bash
node "<skill-dir>/scripts/init-web.mjs" --detect
```

On a blank canvas or vanilla web page, run setup with Node 20+ from your target directory. It writes the starter and prints the relative stylesheet links in load order (pass `--components cards,switches,sliders,sheets` to assemble a minimal subset of component CSS):

```bash
node "<skill-dir>/scripts/init-web.mjs" --profile app --starter dashboard --scheme expressive --spec 2021 --seed "#00736B" --out-dir .
```

Pick the starter matching the screen: `--starter dashboard` for an entity collection with shared editor, `--starter settings` for a single setting and detail sheet, `--starter commands` for selection, filters, or schedules, `--starter panel` for live readings and inline controls, `--starter selection` for an editorial choice page, or `--starter inline-actions` for system tiles and actionable notifications. Use `compare-themes.py` to compare official palette candidates on the working screen, `lint-m3e.mjs` to catch hardcoded colors, animated `9999px` radii, missing icon labels, and WCAG AA contrast failures, and `capture-views.py` to capture paired phone and desktop sheets before and after refinement.

For React + Tailwind v4 projects, install Light-DOM M3 Expressive tokens and components directly via the static shadcn registry ([`docs/r/registry.json`](docs/r/registry.json) · [`docs/llms.txt`](docs/llms.txt)):

```bash
npx shadcn@latest add https://joegibes.github.io/m3-skill/r/m3e-theme.json https://joegibes.github.io/m3-skill/r/m3e-button.json
```

Editorial pages use `--profile editorial`. For a scoped widget, Tailwind or JSON output, use the [lower-level generator](skills/material-3-expressive/scripts/generate-theme.mjs).

## Package and repository layout

- `skills/material-3-expressive/` — Standalone package (`~1.75 MB`) with `SKILL.md`, 15 focused guides, modular Light-DOM component CSS (`assets/components/`), offline starters, fonts/icons, scripts (`init-web.mjs`, `generate-theme.mjs`, `lint-m3e.mjs`, `compare-themes.py`, `capture-views.py`), Codex metadata, and licenses.
- `docs/r/` & `docs/llms.txt` — Static GitHub Pages `shadcn` registry (`registry.json` + 8 Light-DOM React/Tailwind v4 M3E items) and LLM documentation index.
- `tools/theme-generator/` — Maintainer build workspace bundling `@material/material-color-utilities` into `scripts/generate-theme.mjs`.
- `tests/` — Static skill/link/token/registry/install checks (`tests/validate-skill.mjs`), Playwright token & tonal-stepping browser verification (`tests/browser-check.py`), and live page visual/font audit & screenshot capture (`tests/check-m3e-page.py`).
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

Licensed under the [Apache License 2.0](LICENSE). This project is a derivative of [Material Web](https://material-web.dev/) ([material-components/material-web](https://github.com/material-components/material-web)). Required attribution is in [NOTICE](NOTICE).
