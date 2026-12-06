# Material 3 Expressive skill

## A note from the author

I've been frustrated by the existing Material 3 skills out there - I never got good results from them, and **Google still doesn't have their own official Material 3 Expressive agent skill**. Even pointing an agent directly at the M3 docs doesn't work well and takes several revisions to get close.

So this is my attempt to make a decent one. The first pass is for **web design**, for quicker iteration, and an **Android / Jetpack Compose** skill is coming up next too.

Made with Gemini 4 Neon with Antigravity :)

*(Neon wrote the original comparison below.)*

---

## Built with v2

These are first-pass sites from fresh GPT-6.1 Terra sessions. Each builder received a product brief and the skill path. The screenshots show the generated pages at 390 × 844.

| Quick Settings | Northlight Coffee Roasters | Union Station |
| --- | --- | --- |
| [![Quick Settings shade with brightness and notifications](docs/examples/v2/quick-settings.png)](docs/examples/v2/quick-settings.png) | [![Northlight tasting flight selection](docs/examples/v2/northlight.png)](docs/examples/v2/northlight.png) | [![Union Station departure board](docs/examples/v2/transit.png)](docs/examples/v2/transit.png) |

Download or clone this branch and open the corresponding `index.html` in a browser. Each demo includes its local CSS, JavaScript, fonts and icons. [Demo folders and browser results](docs/examples/v2/)

## Example: Without Skill vs. With Skill

<table>
  <thead>
    <tr>
      <th width="50%">Before — Without Skill</th>
      <th width="50%">After — With <code>material-3-expressive</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><img src="docs/examples/northlight-roasters/without-skill-desktop-light.png" alt="Northlight Coffee Roasters built without the M3E skill in desktop light mode" width="100%"></td>
      <td><img src="docs/examples/northlight-roasters/with-skill-desktop-light.png" alt="Northlight Coffee Roasters built from scratch with the M3E skill in desktop light mode" width="100%"></td>
    </tr>
    <tr>
      <td><img src="docs/examples/northlight-roasters/without-skill-desktop-dark.png" alt="Northlight Coffee Roasters built without the M3E skill in desktop dark mode" width="100%"></td>
      <td><img src="docs/examples/northlight-roasters/with-skill-desktop-dark.png" alt="Northlight Coffee Roasters built from scratch with the M3E skill in desktop dark mode" width="100%"></td>
    </tr>
  </tbody>
</table>

<details>
<summary>Mobile (360×800) Light &amp; Dark comparisons + M3E Reservation Dialog</summary>

<br>

<table>
  <thead>
    <tr>
      <th width="50%">Before — Mobile Light &amp; Dark (<code>360×800</code>)</th>
      <th width="50%">After — Mobile Light &amp; Dark (<code>360×800</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="docs/examples/northlight-roasters/without-skill-mobile-light.png" alt="Without skill mobile light" width="47%">
        &nbsp;
        <img src="docs/examples/northlight-roasters/without-skill-mobile-dark.png" alt="Without skill mobile dark" width="47%">
      </td>
      <td align="center">
        <img src="docs/examples/northlight-roasters/with-skill-mobile-light.png" alt="With skill mobile light" width="47%">
        &nbsp;
        <img src="docs/examples/northlight-roasters/with-skill-mobile-dark.png" alt="With skill mobile dark" width="47%">
      </td>
    </tr>
  </tbody>
</table>

<p align="center">
  <strong>Interactive M3E Reservation Dialog (<code>surface-container-high</code>, Connected &amp; Standard button groups, <code>:-webkit-autofill</code>-safe Filled inputs):</strong><br><br>
  <img src="docs/examples/northlight-roasters/with-skill-dialog-light.png" alt="With skill interactive M3E reservation dialog in light mode" width="75%">
</p>

</details>

**Prompt** *(Gemini 4 Hydrogen High, blind from scratch with the same prompt for both)*:

> Build a simple, mobile-friendly single-page Material 3 Expressive website for Northlight Coffee Roasters, a neighborhood espresso bar and roasting studio with deep-emerald brand color `#165B3D`. Keep it compact and focused (do not over-engineer a sprawling multi-page app): one clean hero with a primary action to reserve a tasting flight, three selectable seasonal roast flights, and a light/dark theme toggle.

- **Typography & icons:** Switches from default editorial serif (`Fraunces`) to `Google Sans Flex` display/UI typography (`font-optical-sizing: auto`) + `Material Symbols Rounded` with crisp `tabular-nums` alignment.
- **Zero UI slop & clear hierarchy:** Eliminates stacked decorative metadata pills, ALL-CAPS eyebrow kickers, redundant CTAs, border-soup, and dark-mode elevation inversions (`0` darker-than-canvas panels and `0` `#000000` cutouts).
- **Authentic M3E controls & Web choreography:** Exact M3E button heights (`32/40/56px`), finite `calc(var(--_h) / 2)` corner-morph transitions without `9999px` square-corner flicker, borderless tonal card stepping, connected button groups with smooth checkmark reveals, `+15%` neighbor-width push on standard button groups, and accessible `@starting-style` dialogs.

## What the skill teaches

- Start with the people using the interface and what they need to see or do first. Use the actual content to set the visual hierarchy. Group related information, decide what stays visible at different widths, and make it easy to return from a detail view.
- Choose controls by what they do. Use the appropriate Material component and check how its shape, color, and motion communicate presses, selections, and other state changes. Check that the interface reads well in both light and dark themes.
- Open the result at the size people will use, try the main action, and check that the interface makes the outcome clear. Fix visible problems and check again. Apply this workflow to new interfaces and focused changes to existing ones.

The [skill entrypoint](skills/material-3-expressive/SKILL.md) opens with three routes for interactive apps, editorial pages and existing interfaces or embeds. Its task table links directly to local specifications and runnable controls. Open the [settings recipe](skills/material-3-expressive/assets/recipes/settings.html) to adjust a value in a sheet, or [collection controls](skills/material-3-expressive/assets/recipes/commands.html) to try selection, commands and confirmation.

## Status

- **Web skill**. The package includes namespaced component CSS, framework-neutral tokens, thirteen focused guides, six offline starters, Material Symbols Rounded, Google's Material Web 2.5.0 library and official docs, and a bundled theme generator.
- **Android Jetpack Compose companion (`skills/material-3-compose/`):** Planned next to cover native Android components and Material You device dynamic color.

## Install and use

From a checkout of this v2 branch, install the whole skill with `npx skills add ./skills/material-3-expressive`. For a project-local installation, copy the directory into the host's skills folder, for example `.agents/skills/material-3-expressive/`, `.cursor/skills/material-3-expressive/` or `.claude/skills/material-3-expressive/`. An orchestrator can instead give a builder the path to SKILL.md. That exercises the routed workflow directly. Test automatic selection separately by giving a fresh session the product brief after installation. [Agent Skills](https://agentskills.io/specification) · [CLI](https://skills.sh/docs/cli)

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
- `docs/examples/` — Runnable v2 showcases and screenshots, plus the original Gemini 4 Hydrogen High comparison.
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
