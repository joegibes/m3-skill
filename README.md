# Material 3 Expressive skill

## A note from the author

I've been frustrated by the existing Material 3 skills out there - I never got good results from them, and **Google still doesn't have their own official Material 3 Expressive agent skill**. Even pointing an agent directly at the M3 docs doesn't work well and takes several revisions to get close.

So this is my attempt to make a decent one. The first pass is for **web design**, for quicker iteration, and an **Android / Jetpack Compose** skill is coming up next too.

Made with Gemini 4 Neon with Antigravity :)

*(The rest of this README was written by Neon.)*

---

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

The skill uses the standard Agent Skills format. A concise [`SKILL.md`](skills/material-3-expressive/SKILL.md) entrypoint gives the agent a workflow and decision index so it opens only the guidance needed for the task, backed by framework-agnostic CSS foundation tokens (`assets/m3e-tokens.css`), five `m3.material.io`-aligned reference guides (`references/`), and an offline HCT brand theme generator (`scripts/generate-theme.mjs`).

## Status

- **Core + Web skill (`skills/material-3-expressive/`):** Built in a lean, framework-agnostic v2 architecture (`SKILL.md`, `agents/openai.yaml`, five distilled `m3.material.io`-aligned `references/` guides, pure foundation CSS tokens in `assets/m3e-tokens.css`, online-first `Google Sans Flex` / `Roboto Flex` / `Material Symbols Rounded`, and `scripts/generate-theme.mjs`). Covers React, Next.js, Tailwind CSS v4, Vue, Svelte, and vanilla HTML/CSS/JS across apps, editorial sites, dashboards, and embedded widgets.
- **Android Jetpack Compose companion (`skills/material-3-compose/`):** Planned next to cover native Android components and Material You device dynamic color.

## Install and use

Install the standalone Core + Web skill package (`skills/material-3-expressive/`) into your coding agent's skills directory (for example via `npx skills add joegibes/m3-skill --skill material-3-expressive` or by copying `skills/material-3-expressive/` into `.agents/skills/` or your agent's global skills folder).

To generate paired light and dark CSS (`light-dark()`) or Tailwind v4 `@theme` color tokens from a custom brand seed offline (requires Node.js 20+):

```bash
node skills/material-3-expressive/scripts/generate-theme.mjs --seed "#00736B" --scheme expressive --out ./theme.css
node skills/material-3-expressive/scripts/generate-theme.mjs --seed "#00736B" --format tailwind --out ./m3e-theme.css
```

## Package and repository layout

- `skills/material-3-expressive/` — Standalone installable skill (`SKILL.md`, `agents/openai.yaml`, 5 decision-oriented guides in `references/`, framework-agnostic foundation tokens in `assets/m3e-tokens.css`, zero-dependency `scripts/generate-theme.mjs` supporting `css`, `tailwind`, and `json`, and `LICENSES/`).
- `tools/theme-generator/` — Maintainer build workspace bundling `@material/material-color-utilities` into `scripts/generate-theme.mjs`.
- `tests/` — Static skill/link/token/install checks (`tests/validate-skill.mjs`), Playwright token & tonal-stepping browser verification (`tests/browser-check.py`), and live page visual/font audit & screenshot capture (`tests/check-m3e-page.py`).
- `docs/examples/` — Before/After showcase screenshots captured from real Gemini 4 Hydrogen High blind eval runs.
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

## Project docs

### User requirements

The original brief explains what a good first pass should look like, why mobile web comes first, and how the agent should find the right guidance and refine what it builds. [User requirements](user_request.md)

### Architecture spec

The spec contains the proposed package structure, `SKILL.md` workflow, and the decisions each reference needs to help an agent make, plus the release evaluation plan. [Architecture spec](architecture_spec.md)

### Research handoff

The handoff points to official Material and Android sources by design question, records what the project drew from Google, Anthropic, and OpenAI design skills, and summarizes the architecture review findings. [Research handoff](research_handoff.md)

[MIT License](LICENSE)
