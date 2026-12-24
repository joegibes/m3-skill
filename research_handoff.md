# Material 3 Expressive research handoff

> **Historical.** Describes an earlier version of the skill; file names and defaults here are out of date. See the [README](README.md) and [sources](sources/README.md) for the current state.

Start with the [project brief](user_request.md) and the [current architecture](architecture_spec.md). This file records the official sources, review findings, and local research inventory. **Status update (December 2026):** The standalone **Core + Web** skill (`skills/m3-skill/` v2) is implemented, synced against `m3.material.io` (including Interaction States, Content Design, Web spring/overshoot mechanics, Sliders, Search, and Date/Time Pickers), and validated (`tests/validate-skill.mjs`, `tests/browser-check.py`, `tests/check-m3e-page.py`, plus Gemini 4 Hydrogen High A/B visual evals); the native Android Jetpack Compose companion (`skills/material-3-compose/`) remains planned next.

## Where to check a design decision

| Decision | First source | What to use it for |
| --- | --- | --- |
| What makes a design expressive? | [Building with M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive) and [Google Design research](https://design.google/library/expressive-material-design-google-research) | Connect expression to what the user should notice and do. Use the seven tactics as options for solving design problems. |
| What changes at phone width, tablet width, or in an embed? | [Material 2026 update](https://m3.material.io/blog/whats-new-at-io26), [layout scaffold](https://m3.material.io/foundations/layout/scaffold/overview), [list–detail layout](https://m3.material.io/foundations/layout/canonical-examples/list-detail), and [spacing](https://m3.material.io/styles/spacing/overview) | Decide which content the user needs together and what stays selected when the layout changes. Check the host container width for an embed. |
| Which control and state are correct? | [Material components](https://m3.material.io/components), including [button groups](https://m3.material.io/components/button-groups/guidelines), [split buttons](https://m3.material.io/components/split-button/guidelines), [menus](https://m3.material.io/components/menus/guidelines), and [toolbars](https://m3.material.io/components/toolbars/guidelines) | Read Guidelines for purpose and behavior. Open Specs for the exact variant, size, and state before recording values or building a primitive. |
| How do color, type, shape, and motion fit together? | [Color roles](https://m3.material.io/styles/color/roles), [choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme), [typography](https://m3.material.io/styles/typography/overview), [shape](https://m3.material.io/styles/shape), and [motion physics](https://m3.material.io/styles/motion) | Use paired foreground/background roles, distinguish expressive typography from component labels, and use the sourced motion for the actual state change. |
| How should the Web package implement the design? | [Material Color Utilities](https://github.com/material-foundation/material-color-utilities), [Material Web repository](https://github.com/material-components/material-web), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), and [ARIA menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) | Generate paired seeded themes, check what an existing project already supports, and verify semantics, focus, contrast, and keyboard behavior. Material Web is in maintenance mode. |
| Which Android code is available? | [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3), [AndroidX release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3), and [Glance theming](https://developer.android.com/develop/ui/compose/glance/theme) | Verify expressive APIs against the project’s dependency, use device colors where supported, and route Android home-screen widgets to Glance guidance. |

## Skill-writing references

Use the [Agent Skills specification](https://agentskills.io/specification) for the package format and [authoring guidance](https://agentskills.io/skill-creation/best-practices) for progressive disclosure. The [description guide](https://agentskills.io/skill-creation/optimizing-descriptions) helps test whether an agent discovers the skill for the right tasks. The [evaluation guide](https://agentskills.io/skill-creation/evaluating-skills) shows how to compare results with and without it. Consult the installed Codex `skill-creator` guide when writing the skill and the [Codex skills documentation](https://learn.chatgpt.com/docs/build-skills) for host behavior. [GPT-6.2 prompting guidance](https://developers.openai.com/api/docs/guides/latest-model#gpt-6.2-astra-prompting-best-practices) is useful for writing concrete, self-contained instructions.

| First-party skill reviewed | Technique to carry over |
| --- | --- |
| [Google Labs Stitch `design-md`](https://github.com/google-labs-code/stitch-skills/blob/5532ce08bbc32baa60a906610cabf143a6a26a28/plugins/stitch-utilities/skills/design-md/SKILL.md) | Inspect an existing design and identify which type, surface, and control decisions should carry over. This Google skill produces a design document. Our skill applies the relevant decisions to actual interface work. |
| [Anthropic `frontend-design`](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md) | Use the actual subject, content, and audience to decide the visual priority before building. Tailor the composition while keeping Material’s component behavior. |
| [OpenAI `frontend-app-builder`](https://github.com/openai/plugins/blob/789aa61fe81cb7afe37aaa0881ecdcd87bb6698d/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md) | Compare a requested reference with the browser result at the same size and state. Fix a visible difference and exercise the interaction again. |
| [Google’s official Android skills](https://github.com/android/skills) | Use an installed Compose or adaptive-layout skill for general Android implementation. Keep this project’s Compose companion focused on Expressive design decisions and Material You. |

The composition research found no universal way for one skill to invoke another across hosts. Keep each installation usable on its own and describe when companion guidance is useful. Test discovery in the actual hosts that matter. The [skills CLI](https://github.com/vercel-labs/skills) is a packaging and discovery reference, while the Agent Skills specification defines the portable format.

## Findings from the architecture reviews

### Opus review

Opus found that separate core and Web installs create a failure point for ordinary Web requests. It recommended one Web package with the shared design principles, working starter assets, and a separately installable Compose companion. It asked for design guidance that addresses how a screen reads and works, with unfamiliar tasks rendered and compared with and without the skill. It also called out visible focus, shape and clipping problems, variable-font assumptions, and a confusing split between light and dark palette generation. The full reasoning is in the local `review-arch-opus.md`.

### Carbon review

Carbon agreed on the package split and checked individual design and implementation claims against the captured Material docs, design token data, fonts, and versioned Compose sources. Its most useful observations for authoring are the following.

- Standard and connected button groups have different pressed behavior. The standard group adjusts neighboring widths, while the connected group changes the pressed member’s shape. Check the actual group variant before transferring behavior from an example. The split-button menu arrow uses standard motion even in an expressive interface. [Button groups](https://m3.material.io/components/button-groups/guidelines) · [Split buttons](https://m3.material.io/components/split-button/guidelines)
- Generate the light and dark versions of a seeded theme from the same seed, variant, and algorithm version. The Expressive palette variant can shift hues, which is a separate decision from following M3 Expressive’s component and layout guidance. On Android, verify that the displayed roles actually follow changes to the device palette. [Choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme) · [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3)
- Verify the axes in the actual delivered font and pair any sourced Web motion curve with its prescribed duration. If a primitive clips its content, exercise focus, hit areas, and transitions in a browser. [Variable type guidance](https://m3.material.io/styles/typography/overview) · [Material motion](https://m3.material.io/styles/motion)
- Confirm component names and opt-ins against the resolved AndroidX version, and compile a real sample. The report checked particular symbols against the published Material 3 `1.5.0` sources, which makes it a useful starting point for that version. [Compose Material 3 release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3) · [1.5.0 source archive](https://dl.google.com/dl/android/maven2/androidx/compose/material3/material3-android/1.5.0/material3-android-1.5.0-sources.jar)

Local `review-arch-carbon.md` includes the exact checks and the older assumptions they corrected. Recheck numbers, source variants, and API availability before writing installed references.

### Revision 3 and the native Astra review

The local `architecture-review-synthesis.md` compared Opus and Carbon. The local `architecture-spec.md` is the earlier Revision 3. It consolidated Core + Web, separated Compose, required paired themes and real visual verification, and established evaluations on unfamiliar briefs. Early drafts proposed a larger toolchain. For implementation, follow the [current architecture](architecture_spec.md) where it chooses a smaller scope or a different tool.

The later native Astra review made the guidance more usable before authoring. The proposed entrypoint now tells the agent how to preserve existing design choices, make the most important content or action stand out, choose a component by purpose, and check the actual result. A small app can be an evaluation input. The product of this work is the skill and its supporting files. The browser check belongs in the normal agent workflow as well as the release tests. The final comparison with the three first-party design skills is recorded in the current spec.

### Earlier reports worth consulting for a specific task

| Local file | Use it for |
| --- | --- |
| `research-skill-spec.md` | Discoverability, frontmatter, context loading, direct links, and repository validation. Confirm package naming against the current spec. |
| `research-skill-composition.md` | How hosts discover and combine skills, and tradeoffs in separating core, Web, and Compose guidance. |
| `research-compose-web.md` | Pointers to native APIs, theme utilities, Web motion, fonts, and shapes. Check versioned claims against official sources. |
| `research-m3e-visual-craft.md` | Ideas for mobile composition, dark surfaces, typography, and control states. Compare exact values and early example combinations against Carbon and the current spec. |
| `research-audit.md` | Examples of generic or inaccurate output that motivated the project, including fake components and missing state behavior. The old installed skill is outside the architecture. |
| `report-clean-scrape.md`, `research-scrape-report.md` | Capture coverage, site build, cleanup, and differences between the cleaned and original snapshots. |

## Local Material documentation

The scraped documentation, token extracts, scripts, and raw reports remain in the original local Antigravity research scratch directory. Use the names below to find them there. The repository contains the curated handoff and public source links.

| Local item | What you’ll find there |
| --- | --- |
| `m3-clean/expressive/` | The five scoped Google articles, including `building-with-m3-expressive.md`, `whats-new-at-io26.md`, motion theming, Compose-first guidance, and the Compose stability announcement. |
| `m3-clean/foundations/layout/` | The scaffold, breakpoints, spacing, and canonical layouts. Start with `scaffold.md` and `canonical-examples.md` for narrow/wide layout decisions. |
| `m3-clean/components/` | Component guidance and compact token summaries. Start with `buttons.md`, `button-groups.md`, `split-button.md`, `toolbars.md`, and `lists.md`. |
| `m3-clean/styles/` and `m3-clean/tokens/` | Color roles, typography, shape, motion, and other foundations. `tokens/` pairs machine-readable JSON extracts with Markdown summaries. |
| `m3-clean/develop/` | Material’s Web and Compose platform pages. |
| `m3-docs/` | The earlier, broader capture, with 96 Markdown files and an `INDEX.json`. Use the cleaned snapshot first. |
| `clean_scrape_m3.py`, `scrape_m3.py` | Local research scripts. The cleaned pass discovers the Material site version and route metadata, retrieves published content, rewrites links, and extracts a scoped set of token tables. |

The cleaned snapshot records Material site build `2026-11-19_06-20-01`. It contains 81 scoped Markdown pages, eight Markdown token summaries, and eight JSON token extracts. It strips redundant media stubs and compacts large token tables. Some captured tables contain multiple states or token sets. The live component Specs and the official platform implementation are the tie-breakers for exact values. The cleanup script uses `httpx`, Beautiful Soup, and `markdownify`. It has a local scratch path configured in the file, so review its paths before refreshing a capture.
