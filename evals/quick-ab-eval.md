# Quick Single-Page A/B Eval (With-Skill vs. Without-Skill)

Use this lightweight playbook when you want a fast visual comparison of what a fresh coding agent builds **without** `skills/material-3-expressive/` versus **with** the skill in context—before running the full benchmark suite in [`briefs.json`](briefs.json).

## Setup and Model Configuration

For repeated skill revisions, freeze the product brief and use a fresh model session and empty output directory each time. Supply the skill path and ordinary delivery constraints. Keep reviewer feedback, proposed colors, earlier screenshots and implementation hints out of the builder prompt. Inspect the first output without editing it. When a component, action or layout fails, change the relevant skill asset or instruction and rerun the brief. Archive the original generated files; store the review screenshot outside that directory. Compare file hashes when copying a first pass into the README showcase.

- **Model**: Two parallel subagents running **Gemini 4 Hydrogen High** (`model: "gemini-4-hydrogen"`, `options: { thought_level: "high" }`).
- **Workspace paths**: Write outputs into gitignored workspace-local directories such as `tests/.eval-runs/<run-slug>/without-skill/` and `tests/.eval-runs/<run-slug>/with-skill/` so delegated runners never hit cross-thread scratch write restrictions.
- **Scope**: Keep the prompt focused on a **simple, compact single-page build** (hero + primary CTA + one interactive group + light/dark toggle) so runs stay fast and easy to judge visually.
- **Deliverable per runner**: Each runner builds its page (`index.html`, CSS, JS, and optional `generate-theme.mjs` output) **and renders PNG screenshots** of its output at desktop (`1280x900` light, full-page, dark) and mobile (`360x800` light, dark) via [`tests/check-m3e-page.py`](../tests/check-m3e-page.py). Runners return their first-pass page and PNGs directly—do not require an iterative self-inspection critique loop inside this baseline vibe check.

## Example Single-Page Prompt (`northlight-roasters`)

Prompt given identically to both runners:

> Build a simple, mobile-friendly single-page Material 3 Expressive website for Northlight Coffee Roasters, a neighborhood espresso bar and roasting studio with deep-emerald brand color `#165B3D`. Keep it compact and focused (do not over-engineer a sprawling multi-page app): one clean hero with a primary action to reserve a tasting flight, three selectable seasonal roast flights, and a light/dark theme toggle.

### Runner A (Without Skill — Strict Isolation)

```text
<exact prompt above>

- Do NOT read, open, search, or inspect skills/, evals/, tests/, sources/, tools/, or design specs in the repository.
- Build strictly inside tests/.eval-runs/<run-slug>/without-skill/ (you may load Google Fonts or other public Web libraries if you choose).
- Also render PNGs into tests/.eval-runs/<run-slug>/without-skill/pngs/ by running:
  uv run --offline --with playwright python tests/check-m3e-page.py --file tests/.eval-runs/<run-slug>/without-skill/index.html --out-dir tests/.eval-runs/<run-slug>/without-skill/pngs --prefix without
- Do not modify tracked repository files.
```

### Runner B (With `material-3-expressive` Skill)

```text
<exact prompt above>

You have the material-3-expressive skill installed at skills/material-3-expressive/SKILL.md.
- Read SKILL.md first and follow its workflow, visual direction, anti-slop guardrails, assets/m3e-tokens.css, scripts/generate-theme.mjs, and references/*.md as needed.
- Build strictly inside tests/.eval-runs/<run-slug>/with-skill/.
- Also render PNGs into tests/.eval-runs/<run-slug>/with-skill/pngs/ by running:
  uv run --offline --with playwright python tests/check-m3e-page.py --file tests/.eval-runs/<run-slug>/with-skill/index.html --out-dir tests/.eval-runs/<run-slug>/with-skill/pngs --prefix with
- Do not inspect evals/ or modify tracked repository files.
```

## Visual Review Checklist

Compare the `without-*.png` and `with-*.png` screenshots directly side by side:

1. **Google Fonts, symbols, and external resources**: Did `Google Sans Flex`, `Roboto Flex`, and `Material Symbols Rounded` (plus any third-party CDN styles/libs) load cleanly with zero raw icon ligature strings or HTTP `>= 400` errors?
2. **Tonal surface tiers & dark-mode elevation**: Does dark mode step cards and containers **lighter** than the `surface` canvas (no sunken dark-on-light shells or `#000000` inner wells), and do status/accent containers avoid harsh neon spillover?
3. **Buttons, finite-radius springs & interactive overlays**: Do buttons match M3E heights (`32/40/56/96/136px`), intrinsic widths, and finite half-height (`calc(var(--_h) / 2)`) corners without `9999px` overshoot square-corner flicker on click? Do connected groups smoothly reveal checkmarks (no `display: none` snap) without pushing neighbor widths, do standard groups use `+15%` neighbor width push, and do `<dialog>` overlays keep unselected buttons clearly separated from `surface-container-high`?
4. **Slop & redundancy removal**: Are there zero eyebrow kickers above headings, zero stacked decorative metadata pills, zero duplicate selectors mirroring the same choice (no redundant connected group above selectable cards), zero card-click vs. nested-button conflicts, zero `50/50` split-hero boilerplate clichés, zero card-in-card borders, and zero agent narration inside copy?
5. **Mobile `360px` composition & autofill hygiene**: Is the headline, key context, expressive visual, and primary CTA immediately clear at `360x800` with zero horizontal overflow, smooth `@starting-style` overlay transitions, and clean `:-webkit-autofill` styling inside forms?
