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

Compare **Without Skill** vs. **With Skill** live side-by-side in phone (`390px`) or desktop viewports with synced light/dark themes across Home Assistant Mobile, Pixel Clock Alarm & Bedtime, Wireless Earbuds Companion, Podcast Player, Fitness Today, Quick Settings, Northlight Coffee Roasters, and Transit Departures.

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

---

### More Blind A/B Demos — Gemini 4 Hydrogen Medium

All three With-Skill builds passed `lint-m3e.mjs` with `0` errors and `0` warnings.

<details open>
<summary><strong>Wireless Earbuds Companion (Without Skill vs. With Skill)</strong></summary>

![Gemini 4 Hydrogen Medium — Wireless Earbuds Companion Light Mode A/B](docs/examples/earbuds-companion/comparison-light.png)

![Gemini 4 Hydrogen Medium — Wireless Earbuds Companion Dark Mode A/B](docs/examples/earbuds-companion/comparison-dark.png)

[Open runnable app](docs/examples/earbuds-companion/app/) · [Combined Light+Dark PNG](docs/examples/earbuds-companion/comparison-full.png)

</details>

<details>
<summary><strong>Podcast Player (Without Skill vs. With Skill)</strong></summary>

![Gemini 4 Hydrogen Medium — Podcast Player Light Mode A/B](docs/examples/podcast-player/comparison-light.png)

![Gemini 4 Hydrogen Medium — Podcast Player Dark Mode A/B](docs/examples/podcast-player/comparison-dark.png)

[Open runnable app](docs/examples/podcast-player/app/) · [Combined Light+Dark PNG](docs/examples/podcast-player/comparison-full.png)

</details>

<details>
<summary><strong>Fitness Today Tracker (Without Skill vs. With Skill)</strong></summary>

![Gemini 4 Hydrogen Medium — Fitness Today Tracker Light Mode A/B](docs/examples/fitness-today/comparison-light.png)

![Gemini 4 Hydrogen Medium — Fitness Today Tracker Dark Mode A/B](docs/examples/fitness-today/comparison-dark.png)

[Open runnable app](docs/examples/fitness-today/app/) · [Combined Light+Dark PNG](docs/examples/fitness-today/comparison-full.png)

</details>

## Examples

First-pass sites from fresh sessions at `390 × 844` — **[try them live in the showcase →](https://joegibes.github.io/m3-skill/)**

| Quick Settings | Northlight Coffee Roasters | Transit Departures |
| --- | --- | --- |
| [![Quick Settings panel with brightness, volume, tiles, media player, and notifications](docs/examples/quick-settings.png)](docs/examples/quick-settings.png) | [![Northlight tasting flight selection](docs/examples/northlight.png)](docs/examples/northlight.png) | [![Transit Departures live board](docs/examples/transit.png)](docs/examples/transit.png) |

---

## Install

```bash
npx skills add joegibes/m3-skill
```

Or copy `skills/m3-skill/` (Web) or `skills/material-3-compose/` (Android Jetpack Compose) into `.claude/skills/`, `.cursor/skills/`, or `.agents/skills/`. No manual setup is required — just ask your agent to build a Material 3 Expressive interface.

## How it works

The skill is a self-contained package (about 1.9 MB, mostly fonts) with no MCP server and no install or build step. [SKILL.md](skills/m3-skill/SKILL.md) is short; the agent opens a guide only when the task needs it.

1. **Look at the project first.** `init-web.mjs --detect` reports the stack, so an existing app keeps its own framework and components.
2. **Set up the kit.** `init-web.mjs --seed "#3B5BA9"` copies Google's own component CSS from [Material Web](https://material-web.dev/) (the Expressive `labs/gb` styles, pinned to a tested nightly), plus a small layer for what Google hasn't published there yet: sheets, fields, tiles, progress, the 35 shapes, springs and page transitions. Add `--starter app|dashboard|settings|list|landing` to begin from a working page, or `--cdn` to load Google's CSS and fonts from a CDN instead of local copies.
3. **Make a theme from one color.** `generate-theme.mjs` uses Google's color library for matching light and dark roles. The default is `tonal-spot` with the 2025 color spec, the standard Material You look, so a blue seed gives a blue app. `compare-themes.py` shows the alternatives on the real page.
4. **Check the result.** `lint-m3e.mjs` finds unknown tokens and classes, fixed colors, missing labels and low contrast. `capture-views.py` takes phone and desktop screenshots in light and dark, and `check-motion.py` checks movement and reduced motion.

## Repo layout

- `skills/m3-skill/`: the Web skill (`SKILL.md`, 9 guides, kit, 5 starters, fonts, scripts).
- `skills/material-3-compose/`: the Android Jetpack Compose companion skill.
- `tools/material-web/`: rebuilds the kit from Google's npm package ([how to update](tools/material-web/README.md)). `tools/theme-generator/` rebuilds the theme script.
- `docs/examples/`: published demo apps and comparison screenshots ([index](docs/examples/README.md)).
- `tests/`, `evals/`, `sources/`: a quick sense check, blind A/B evals, and where the facts come from.

```bash
node tests/check.mjs        # links, guide snippets and every starter, in a few seconds
```

Open `tests/gallery.html` in a browser to see every component on one page.

## Roadmap

**Up next:**
- Standalone Gradle-verified Android Compose sample project.
- Wear OS and XR expressive component guidance.

---

Docs: [User requirements](user_request.md) · [Sources](sources/README.md) · Older notes: [architecture spec](architecture_spec.md), [research handoff](research_handoff.md)  
Licensed under [Apache-2.0](LICENSE). Derivative of [Material Web](https://material-web.dev/) ([NOTICE](NOTICE)).
