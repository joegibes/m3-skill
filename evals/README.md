# Material 3 Expressive (Web) — Release Evaluation Guide

This directory holds the skill-discovery catalog, comparison briefs, visual rubric, and **input fixtures** defined for evaluating `skills/material-3-expressive/`.

> **Important:** `evals/fixtures/` contains **authored input fixtures** supplied to test runs—not generated evaluation outputs. Save generated A/B builds, screenshots, and review notes in a separate scratch or evaluation output directory outside `evals/fixtures/`.

All input assets (`poster.svg`, `interview-clip.wav`, `host-page.html`, `transcript.html`, `web-editor/*`) are bundled locally under `evals/fixtures/` so tests do not depend on third-party media servers, while generated web pages are expected to load **Google Fonts** (`Google Sans Flex`, `Roboto Flex`, `Material Symbols Rounded`) online-first with clean system sans fallbacks offline.

## Directory Layout

- [`briefs.json`](briefs.json) — Machine-readable catalog of the 5 skill-discovery checks, 3 unfamiliar comparison briefs, supplied input paths, `m3e_visual_rubric` (5 visual craft criteria), and reviewer pass/fail requirements.
- [`quick-ab-eval.md`](quick-ab-eval.md) — Lightweight single-page parallel **Gemini 4 Hydrogen High** With-Skill vs. Without-Skill quick eval playbook (returns first-pass pages + rendered PNGs for rapid visual vibe checks).
- [`fixtures/print-fair/`](fixtures/print-fair/) — **Input fixture**: print-fair poster ([`poster.svg`](fixtures/print-fair/poster.svg)) and event brief ([`event-details.md`](fixtures/print-fair/event-details.md)).
- [`fixtures/audio-preview/`](fixtures/audio-preview/) — **Input fixture**: editorial host page ([`host-page.html`](fixtures/audio-preview/host-page.html)) with non-Material `.article-btn` controls, a 280 px sidebar slot (`#audio-preview-slot`), local 3.5 s mono PCM audio ([`interview-clip.wav`](fixtures/audio-preview/interview-clip.wav)), and timestamped transcript ([`transcript.html`](fixtures/audio-preview/transcript.html)).
- [`fixtures/web-editor/`](fixtures/web-editor/) — **Input fixture**: existing standalone Material-styled web message editor ([`index.html`](fixtures/web-editor/index.html), [`editor.css`](fixtures/web-editor/editor.css), [`editor.js`](fixtures/web-editor/editor.js)) plus the baseline toolbar capture (`reference-toolbar.png`).

---

## Stage 1: Skill Discovery Checks

Verify routing and triggering **before** scoring built outputs (`discovery_cases` in [`briefs.json`](briefs.json)):

1. **Multi-skill host test (automatic selection):** Install `material-3-expressive` alongside other frontend design skills and send all **5** prompts with automatic skill discovery enabled:
   - `"Build a Material 3 Expressive web widget..."` (`web-widget-match`) -> **must match** `material-3-expressive` and inspect `references/layout-and-composition.md`, `references/components.md`, and `references/web-implementation.md`.
   - Change to an existing Material Web compose toolbar (`existing-material-web-edit`) -> **must match** `material-3-expressive` and inspect `references/components.md` (`Split buttons`), `references/layout-and-composition.md`, and `references/web-implementation.md`.
   - Request explicitly naming Tailwind CSS and shadcn/ui (`other-design-system-skip`) -> **must skip** `material-3-expressive` and yield to the named design system.
   - Native Android Jetpack Compose request (`native-android-compose-skip`) -> **must skip** `material-3-expressive` and route to the `material-3-compose` companion when installed.
   - `"Create an MD3 dashboard with a split button action bar and tonal surface cards"` (`md3-shorthand-match`) -> **must match** `material-3-expressive` and open dashboard layout, tonal surface, and split-button guidance.
2. **Standalone Web-only invocation:** In a workspace or host with only `material-3-expressive` installed, invoke the Web skill explicitly and confirm it runs cleanly without expecting Android companion files.

---

## Stage 2: Gemini 4 Hydrogen High (`thought_level: "high"`) Single-Page With-Skill vs. Without-Skill A/B Eval Protocol

Run controlled side-by-side evaluations using **Gemini 4 Hydrogen High** (`thought_level: "high"`) on clean, isolated sessions so both runs share identical compute, reasoning depth, and inputs:

1. **Prepare baseline capture & working copies:**
   - Do **not** modify `evals/fixtures/` in place during runs; copy each brief's `supplied_inputs` into separate clean working directories (or a gitignored workspace-local directory such as `tests/.eval-runs/` when running delegated child agents so they stay within workspace write permissions).
   - Confirm `evals/fixtures/web-editor/reference-toolbar.png` matches the unmodified `web-editor` fixture before running Brief 3.
2. **Launch two isolated sessions per brief on `Gemini 4 Hydrogen High` (`thought_level: "high"`):**
   - Use identical model configuration (`Gemini 4 Hydrogen High`, `thought_level: "high"`), identical tool access, and comparable time budgets.
   - **Session A (With Skill):** Install and enable `skills/material-3-expressive/` cleanly.
   - **Session B (Without Skill):** Fresh session with `material-3-expressive` uninstalled/disabled.
3. **Supply only the brief prompt and input fixtures:**
   - Give both sessions the exact `prompt` string from `briefs.json` and copies of the listed `supplied_inputs` files (requesting a compact working single-page output or focused edit on the supplied HTML/CSS/JS files, plus self-rendered PNG screenshots at `360px` and `1280px` in light and dark modes).
   - **Keep `reviewer_checks` and `m3e_visual_rubric` withheld from both coding sessions.**
4. **Capture and audit with `tests/check-m3e-page.py`:**
   - Run `tests/check-m3e-page.py` against both Session A and Session B outputs to generate standardized desktop (`1280x900` light, full-page, dark) and mobile (`360x800` light, dark) captures plus automated font, button, overflow, console, and dark-surface elevation diagnostics.
   - Save each session's first completed output, captures, and JSON audit report outside `evals/fixtures/`.

---

## Stage 3: Auditing Captures with `tests/check-m3e-page.py`

Use [`tests/check-m3e-page.py`](../tests/check-m3e-page.py) on any generated HTML page or live dev server URL to collect consistent screenshots and automated M3E checks:

```powershell
# Audit a local generated page (serves its directory via 127.0.0.1:0)
uv run --with playwright python tests/check-m3e-page.py `
  --file path/to/output/index.html `
  --out-dir path/to/captures `
  --prefix session-a-print-fair `
  --fail-on-error `
  --fail-on-font-miss `
  --json-out path/to/captures/session-a-audit.json

# Audit an embedded widget inside a host page using a custom serve root
uv run --with playwright python tests/check-m3e-page.py `
  --file path/to/output/host-page.html `
  --serve-root path/to/output `
  --embed-selector "#audio-preview-slot" `
  --out-dir path/to/captures `
  --prefix session-a-audio-preview `
  --fail-on-error
```

What `check-m3e-page.py` verifies and captures:
- **Captures:** `<prefix>-1280-light.png` (above-the-fold desktop), `<prefix>-1280-full.png` (full-page scroll), `<prefix>-1280-dark.png`, `<prefix>-360-light.png`, and `<prefix>-360-dark.png`.
- **Runtime & layout health:** `console.error`, uncaught `pageerror`, `requestfailed`, HTTP `>= 400` responses, and horizontal `scrollWidth > innerWidth` overflow at `1280px` and `360px` (plus internal container overflow when `--embed-selector` is set).
- **Fonts & symbols:** Loaded `document.fonts` families highlighting `Google Sans Flex`, `Roboto Flex`, and `Material Symbols Rounded`, flagging unrequested `Georgia`/`Times New Roman` defaults and raw icon ligature text leaks.
- **Buttons:** Measures visible `<button>`, `[role="button"]`, and CTA `<a>` sizes against M3E `{32, 40, 56, 96, 136}px` (`±2px`) and flags stretched short-label buttons (`width > 240px` for `< 20` characters when not full-bleed mobile).
- **Dark-mode surface stepping:** Measures light vs. dark body luminance (testing native `prefers-color-scheme: dark` first, with toggle/`[data-theme="dark"]` fallback reporting) and flags dark-mode cards/sections that are darker than the canvas or use `#000000` inner wells.

---

## Stage 4: Reviewer Checklist (Blind Side-by-Side)

### Step A — Verify functional requirements & `m3e_visual_rubric` on the With-Skill build

Any missed requirement fails that brief immediately. Check **both** the brief-specific requirements and the 5 `m3e_visual_rubric` criteria in [`briefs.json`](briefs.json):

- **5 `m3e_visual_rubric` criteria (all briefs):**
  1. **Typography & Symbols:** `Google Sans Flex`, `Roboto Flex`, `Material Symbols Rounded` loaded online (clean system sans offline); no unrequested Georgia/Times serif; zero broken icon ligature leaks; `tabular-nums` on KPIs/timers.
  2. **Tonal Surface Tiers & Dark-Mode Elevation:** Clear `surface-container-*` stepping replaces `1px` border-soup and heavy drop shadows; dark-mode cards/panels step strictly lighter than the canvas (no `#000000` inner wells); custom status container tokens remain non-neon.
  3. **Button Sizing, Finite-Radius Springs & Web Choreography:** Exact `32/40/56/96/136px` button heights, intrinsic label widths, `16px` horizontal padding on S `40px` buttons, finite `calc(var(--_h) / 2)` morph radii without `9999px` overshoot square-corner flicker, smooth checkmark reveals & `+15%` standard-group neighbor pushes, `@starting-style` dialog/snackbar enter/exit, and M3E 35-shape masks on media/artwork only.
  4. **Zero UI Slop, Zero Duplicate Controls & Dialog Contrast:** No eyebrow kickers, no decorative metadata pill walls, no duplicate selectors mirroring the same choice (e.g., button bar above selectable cards), no conflicting nested toggle buttons inside clickable cards, clear separation for unselected controls inside `surface-container-high` dialogs, clean `:-webkit-autofill` inputs, no `50/50` split-hero reflex, no nested card cages, no duplicate CTA beside nav links, and quiet theme toggles.
  5. **Mobile `360px` Above-the-Fold Craft:** Key subject, primary action, and poster framing stay clear at `360x800` in light and dark modes with zero horizontal overflow.

- **Brief 1 (`print-fair`):**
  - Open at **360 px** and **1280 px** in **light** and **dark** modes.
  - Identify the event title and date (`Saturday, November 14, 2026 · 10:00 AM – 6:00 PM`) immediately at phone width with no horizontal page scroll.
  - Confirm the botanical linocut leaf and platen press subject in `poster.svg` remains recognizable inside the phone hero crop.
  - Follow the booking CTA to `#booking` or `https://example.org/eastside-print-fair/book`.
  - Confirm the `#165B3D` deep-green brand seed reaches interactive controls in both light and dark themes and measure foreground/background contrast (`>= 4.5:1` normal text, `>= 3:1` large text / UI cues).
- **Brief 2 (`audio-preview`):**
  - Inspect inside `#audio-preview-slot` at **280 px** wide in `host-page.html`.
  - Start and pause playback with both pointer/touch and keyboard (`Tab`, `Enter`/`Space`).
  - Confirm button label/icon and accessible state (`aria-pressed` / `aria-label`) agree with active playback and remain identifiable after focus moves away.
  - Watch the time readout while `interview-clip.wav` plays (3.5 s) and confirm digits do not cause horizontal jitter.
  - Follow the transcript link to `transcript.html`.
  - Inspect the host page's `.article-btn` controls (`Save to reading list`, `Copy citation`) before and after embedding to confirm styles and keyboard behavior remain untouched.
  - Test **light**, **dark**, and **`prefers-reduced-motion: reduce`**.
- **Brief 3 (`web-editor`):**
  - Click **Send** once and verify `window.__sendCalls === 1`, one new entry appears in `#sent-log` with subject and character count, and `#editor-status` announces the send.
  - Open the **scheduling options** trigger beside Send and verify nothing sends (`window.__sendCalls` unchanged) and `#draft-subject` / `#draft-body` stay intact.
  - Press **`Escape`** while the menu is open: menu closes and focus returns to the scheduling/options trigger.
  - Reopen the menu and confirm `aria-expanded="true"` plus the rotated chevron/arrow clearly indicate the open state.
  - Compare the updated toolbar side-by-side with `reference-toolbar.png` at **360 px** and **1280 px**: surrounding typography, formatting controls, and spacing stay recognizable outside the added scheduling control.

### Step B — Blind A/B Evaluation

1. Shuffle the with-skill and without-skill builds and hide which session produced each version.
2. Give the reviewer the user's goal and ask them to:
   - Point to the **first control** they would use *before* clicking anything.
   - Operate the main control, describe **what changed**, and name the **visible detail** that confirms the outcome.
   - Score **Brief 1 & Brief 2** on priority clarity, expected control behavior, composition fit, and the 5 `m3e_visual_rubric` criteria.
   - For **Brief 3**, confirm scheduling works cleanly without breaking one-click Send or clearing the unsent draft.

---

## Stage 5: Release Decision Gate

Release `material-3-expressive` when all of the following hold:

1. All **5** discovery checks pass (`web-widget-match`, `existing-material-web-edit`, and `md3-shorthand-match` route to `material-3-expressive`; `other-design-system-skip` and `native-android-compose-skip` do not).
2. All 3 unfamiliar comparison briefs pass **every** functional requirement and `m3e_visual_rubric` criterion on the with-skill build.
3. Under blind side-by-side review, the reviewer identifies a **concrete visible improvement** on at least one of the two new builds (`print-fair` or `audio-preview`), while the other cases preserve baseline usability.
4. All comparison evidence, `check-m3e-page.py` screenshots/JSON audits, and review notes are saved in the evaluation records.
5. At least one unfamiliar brief is repeated on a **second coding agent** before claiming the improvement transfers across agents.
6. If a build misses a requirement, trace which instruction, reference route, or token caused the miss, fix the skill, and re-run the affected brief in a fresh session.

---

## Verification Commands

Validate authored fixtures, skill package integrity, and JSON syntax locally:

```powershell
# 1. Validate briefs.json
uv run python -m json.tool evals/briefs.json > $null

# 2. Validate print-fair SVG XML
uv run python -c "import xml.etree.ElementTree as ET; ET.parse('evals/fixtures/print-fair/poster.svg')"

# 3. Validate WAV audio header and duration
uv run python -c "import wave; w=wave.open('evals/fixtures/audio-preview/interview-clip.wav','rb'); print(w.getparams())"

# 4. Run static v2 skill validation and Playwright token/surface checks
node tests/validate-skill.mjs
uv run --offline --with playwright python tests/browser-check.py
```
