# Material 3 Expressive skill

## A note from the author

I've been frustrated by the existing Material 3 skills out there - I never got good results from them, and **Google still doesn't have their own official Material 3 Expressive agent skill**. Even pointing an agent directly at the M3 docs doesn't work well and takes several revisions to get close.

So this is my attempt to make a decent one — covering both **web design** (`skills/m3-skill/`) and native **Android / Jetpack Compose** (`skills/m3-compose/`).

Made with Gemini 4 Neon with Antigravity :)

---

## Without skill vs. with skill

**[Try both live, side by side →](https://joegibes.github.io/m3-skill/)**

The same prompt, built once by each model without the skill and once with it:

> Build a Material 3 Expressive smart home app for lights, thermostat, cameras, and door locks. It is a web app used mostly on a phone, and it should also work on a desktop screen.

**Gemini Helium (high effort)**

[![Smart home app by Gemini Helium, without the skill on the left and with it on the right](docs/examples/showcase.png)](https://joegibes.github.io/m3-skill/)

**Claude Sonnet 5.6 (medium effort)**

[![Smart home app by Claude Sonnet 5.6, without the skill on the left and with it on the right](docs/examples/showcase-claude.png)](https://joegibes.github.io/m3-skill/)

---

## Install

```bash
npx skills add joegibes/m3-skill                    # install both web (m3-skill) and Android Compose (m3-compose)
npx skills add joegibes/m3-skill --skill m3-skill   # web only
npx skills add joegibes/m3-skill --skill m3-compose # Android Jetpack Compose only
```

Or copy `skills/m3-skill/` (Web) or `skills/m3-compose/` (Android Jetpack Compose) into `.claude/skills/`, `.cursor/skills/`, or `.agents/skills/`. Ask your agent for a Material 3 Expressive interface on your chosen platform.

## How the web skill works

The skill is a self-contained package (about 1.9 MB, mostly fonts) with no MCP server and no install or build step. [SKILL.md](skills/m3-skill/SKILL.md) is short; the agent opens a guide only when the task needs it.

1. **Look at the project first.** `init-web.mjs --detect` reports the stack, so an existing app keeps its own framework and components.
2. **Set up the kit.** `init-web.mjs --seed "#3B5BA9"` copies Google's own component CSS from [Material Web](https://material-web.dev/) (the Expressive `labs/gb` styles, pinned to a tested nightly), plus a small layer for what Google hasn't published there yet: sheets, fields, tiles, progress, the 35 shapes, springs and page transitions. Add `--starter app|dashboard|settings|list|landing` to begin from a working page, or `--cdn` to load Google's CSS and fonts from a CDN instead of local copies.
3. **Make a theme from one color.** `generate-theme.mjs` uses Google's color library for matching light and dark roles. The default is `tonal-spot` with the 2025 color spec, the standard Material You look, so a blue seed gives a blue app. `compare-themes.py` shows the alternatives on the real page.
4. **Check the result.** `lint-m3e.mjs` finds unknown tokens and classes, fixed colors, missing labels and low contrast. `capture-views.py` takes phone and desktop screenshots in light and dark, and `check-motion.py` checks movement and reduced motion.

## Android with Jetpack Compose

[The Compose skill (`m3-compose`)](skills/m3-compose/SKILL.md) targets native Android apps. Its offline generator and static checks use Node 20+. The four starters are Kotlin screens for an Android Compose module. They require Material 3 1.5.0+, minSdk 24+ and, with the December 2026 BOM, Android SDK Platform 37.1. See [Gradle setup](skills/m3-compose/references/setup-and-interop.md) for the toolchain and dependencies.

- **Existing project** — run `node "<skill>/scripts/init-compose.mjs" --detect --project-dir .` from the Android project. Reuse the existing theme. Inspect generated colors on stdout before merging them.
- **New screen** — choose `app`, `dashboard`, `settings` or `list`. Follow the skill's initializer example, connect the screen to real state, then build with Gradle.
- **Check the result** — run `node "<skill>/scripts/lint-compose-m3e.mjs" app/src/main`. [Render previews](skills/m3-compose/references/verify-and-test.md), exercise the main action and check the updated state in light and dark. Fix issues and render again.

## Repo layout

- `skills/m3-skill/`: the Web skill (`SKILL.md`, 9 guides, kit, 5 starters, fonts, scripts).
- `skills/m3-compose/`: the standalone Android Jetpack Compose skill (`SKILL.md`, 9 guides for `material3:1.5.0` / `adaptive:1.3.0`, offline MCU Kotlin theme generator, `--detect` + 4 Kotlin starters, and 14-rule Compose M3E static linter).
- `tools/material-web/`: rebuilds the web kit from Google's npm package ([how to update](tools/material-web/README.md)). `tools/theme-generator/` rebuilds both web and Compose theme scripts.
- `docs/examples/`: comparison screenshots and earlier demo apps ([index](docs/examples/README.md)).
- `tests/`, `evals/`, `sources/`: automated checks for both skills, blind A/B evals, and where the facts come from.

```bash
node tests/check.mjs        # links, guides, theme generation, starters, and linters for both skills
```

Open `tests/gallery.html` in a browser to see every component on one page.

## Roadmap

**Up next:**
- Standalone Gradle-verified Android Compose sample project.
- Wear OS and XR expressive component guidance.

---

Docs: [User requirements](user_request.md) · [Sources](sources/README.md) · Older notes: [architecture spec](architecture_spec.md), [research handoff](research_handoff.md)  
Licensed under [Apache-2.0](LICENSE). Derivative of [Material Web](https://material-web.dev/) ([NOTICE](NOTICE)).
