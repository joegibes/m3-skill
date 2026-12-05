# Material 3 Expressive design skill

**Architecture spec & implemented v2 status · December 2026 · for maintainers**

Read the [user request](user_request.md) for the original project requirements and the [research handoff](research_handoff.md) for sources and review history.

> **Current Implemented State (v2 — Core + Web Complete):** The standalone installable skill in [`skills/material-3-expressive/`](skills/material-3-expressive/SKILL.md) has shipped in a lean, framework-agnostic **v2 architecture** verified across React, Next.js, Tailwind CSS v4, Vue, Svelte, and vanilla HTML/CSS/JS. Instead of static v1 HTML blueprints and `.m3e-*` BEM starter files, v2 provides:
> - [`SKILL.md`](skills/material-3-expressive/SKILL.md) (plus Codex [`agents/openai.yaml`](skills/material-3-expressive/agents/openai.yaml)) covering M3E visual craft, concrete anti-slop guardrails (including zero duplicate selectors and borderless elevated cards), workflow, and decision routing;
> - [`assets/m3e-tokens.css`](skills/material-3-expressive/assets/m3e-tokens.css) (53 `light-dark()` color roles, 30 type styles, spacing, 10-step corners, levels `0–5` elevation, state opacities including `12%` disabled container / `38%` content, and Google Web spatial/effects motion tokens);
> - [`scripts/generate-theme.mjs`](skills/material-3-expressive/scripts/generate-theme.mjs) (`@material/material-color-utilities@0.4.0`, supporting `css` `light-dark()`, `tailwind` `@theme`, and `json` outputs, custom seed harmony, `2025` vs `2021` spec handling);
> - Five comprehensive, natural-prose guides in [`references/`](skills/material-3-expressive/references/) synced with `m3.material.io` (covering finite-radius `calc(var(--_h) / 2)` Web overshoot-spring math to prevent `9999px` square-corner flicker, `@starting-style` + `allow-discrete` overlay motion, `+15%` standard button-group neighbor push, connected button-group checkmark animations, `tonal-spot` vs `expressive` `2025` surface chroma rules, `*-fixed` / `surface-dim` / `surface-bright` roles, dialog tonal separation, `:-webkit-autofill` fixes, Sliders, Search, and Date/Time Pickers);
> - Automated verification via [`tests/validate-skill.mjs`](tests/validate-skill.mjs), [`tests/browser-check.py`](tests/browser-check.py), [`tests/check-m3e-page.py`](tests/check-m3e-page.py), and [`evals/quick-ab-eval.md`](evals/quick-ab-eval.md).
>
> The native Android Jetpack Compose companion (`skills/material-3-compose/`) remains planned next. The original v1 architecture specification is preserved below for design provenance.

Build a Web skill that turns a Material 3 Expressive design brief into a working interface. On a phone, a person should be able to spot the main action or piece of information, use the control, and recognize the result in both light and dark mode. Ship a separate skill for native Android apps using Jetpack Compose after the Web release.

The Web release needs a `SKILL.md`, five references, a starter stylesheet, a theme generator and four working examples. The examples give the coding agent tested controls and layouts to adapt to the user's content. The release tests check its work on requests it has never seen.

**Read by task.** Jump to the [proposed SKILL.md](#the-instructions-an-agent-receives), [file tree](#package-and-source-ownership), [design and component decisions](#what-each-reference-must-let-an-agent-decide), [Web release](#what-the-web-release-ships), [Android companion](#android-companion), [acceptance criteria](#build-order-and-release-decisions), [published skill comparison](#what-three-published-design-skills-changed-in-this-proposal), or [review decisions](#assessment-of-revision-3-and-the-two-reviews).

## The instructions an agent receives

Write the following block to `skills/material-3-expressive/SKILL.md`. Its instructions address the coding agent building a user's interface. Its file links are relative to that installed skill. The sections after the block tell the skill author what to build and test.

```markdown
---
name: material-3-expressive
description: Use when building or updating a Material 3 Expressive web interface, including mobile web apps, editorial sites, dashboards, embedded widgets, and individual controls in an existing Material project.
---

# Material 3 Expressive for the Web

1. Identify who will use the screen and the first thing they need to learn or do. For a change to an existing screen, open it and try the current behavior. If the user supplies a design to match, inspect the relevant view before coding. Identify the type, surface and control treatments to carry over. Find their existing component or theme role in the project when available.
2. Arrange the content at the intended phone or embed width. On a new surface, choose one feature the actual content calls for. A print fair might lead with the supplied poster and date. A data tool might lead with a measured value, its unit and period. If swapping the project name would leave every choice equally suitable, revisit the content. Use a distinct type size or weight for the key information. Put the primary action beside the content it affects, label it with a verb, and use that verb again when confirming the result. For a list and its details, open [Layout and composition](references/layout-and-composition.md) to decide what stays visible during navigation and resize.
3. Choose the control by its job. Use a button for a command, a toggle for a choice that stays set, and a link for a Web destination. If one command has related alternatives, open [Split buttons](references/components.md#split-buttons). For a group of related selectable options, open [Connected button groups](references/components.md#connected-button-groups). Apply that variant's documented shape, color and behavior on press, release and selection.
4. Build in the project's framework. Reuse its working controls and theme. For a new interface, start with the [starter CSS](assets/web/m3e-starter.css) and the closest example below. Use the supplied light and dark colors unless the project provides a theme or the user supplies a brand color. For a brand color, follow [theme generation](references/color-and-surfaces.md). Use the user's assets and wording when provided. For editorial content, choose a display face and a crop that keeps the subject recognizable on a phone.
5. Open the result at the intended width. When matching a supplied design, compare the two views at the same width and in the same state. Check the requested details, such as headline breaks, image crop or which action stands out. Fix a visible mismatch and compare again. Then perform the main action and move focus away. If a secondary action draws attention first, reduce its emphasis. If a saved choice disappears when focus moves, fix the selected state. Repeat with the keyboard, in the other theme and with reduced motion where the control animates. If you cannot render the result, run the available project checks and identify which visual checks remain outstanding.

## Start here for a new surface

| Need | Open |
| --- | --- |
| Site with editorial content or a campaign | [Landing site](assets/web/blueprints/landing-site.html) |
| Application workspace, preferences or form | [App and settings](assets/web/blueprints/app-shell-settings.html) |
| Data summary with a priority metric and detail | [Dashboard](assets/web/blueprints/dashboard.html) |
| One task inside a host page | [Compact widget](assets/web/blueprints/compact-widget.html) |

## Look up the decision in front of you

| Decision | Read |
| --- | --- |
| Which information should appear together, and what stays visible after resizing? | [Layout and composition](references/layout-and-composition.md) |
| Which foreground and background colors go together in both themes? | [Color and surfaces](references/color-and-surfaces.md) |
| Which type style should stand out, or how should a state change look and move? | [Type, shape and motion](references/type-shape-and-motion.md) |
| Which control performs this task, and what should happen when it is used? | [Components by purpose](references/components.md) |
| How do I implement the chosen behavior and check it in a browser? | [Web implementation](references/web-implementation.md) |

For a focused edit, open the reference for that decision. Follow its Google Guidelines link to check when to use a component or its Specs link for the exact variant and state. For native Android, open the installed `material-3-compose` skill if available, or use [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3).
```

## Package and source ownership

Create the following files in the repository. Install the `skills/material-3-expressive` directory as a unit. Store the tools used to build and evaluate it at the repository root.

```text
skills/
  material-3-expressive/                    # first release, installs alone
    SKILL.md
    references/
      layout-and-composition.md
      color-and-surfaces.md
      type-shape-and-motion.md
      components.md
      web-implementation.md
    assets/web/
      m3e-starter.css
      blueprints/
        landing-site.html
        app-shell-settings.html
        dashboard.html
        compact-widget.html
      media/                               # only files used by the examples
    scripts/generate-theme.mjs
    LICENSES/                              # notices and licenses for bundled assets/code
  material-3-compose/                      # later release, installs alone
    SKILL.md
    references/
      theme-and-material-you.md
      expressive-components-compose.md
    assets/sample/                         # buildable minimal Android project
    LICENSES/                              # as needed for shipped content
tools/                                     # generator source, lockfile and build recipe
tests/                                     # install, asset and browser checks
evals/                                     # realistic briefs, input fixtures and rubric
sources/                                   # sources, retrieval dates, variants, license records
```

Put `name` and `description` in each skill's frontmatter. Codex sees those fields before it opens the instructions, so include the design system and platform near the start of the description. Keep automatic discovery enabled. Link each reference directly from `SKILL.md`. Resolve local assets and scripts from the directory containing that file, even when the agent runs commands from a user's project. Retain the repository's MIT license for project-authored work and distribute applicable notices with third-party assets. [Agent Skills specification](https://agentskills.io/specification) · [OpenAI’s Codex skills guide](https://learn.chatgpt.com/docs/build-skills) · [Testing descriptions](https://agentskills.io/skill-creation/optimizing-descriptions)

Use the entrypoint for decisions shared by most requests. Put exact component states and platform details in the reference that uses them. The installed Codex skill-creator guide and Agent Skills describe this organization. OpenAI's Astra prompting guide recommends specifying the type or image treatment the brief needs, the result to deliver and the interaction that confirms it. [Agent Skills authoring practices](https://agentskills.io/skill-creation/best-practices) · [GPT-6.2 Astra prompting guidance](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.2-astra#prompting-best-practices)

## What each reference must let an agent decide

Write each reference for an agent facing the decision named in its heading. The instructions and checks below supply the content for those files.

### Layout and composition

Write `layout-and-composition.md` to help the agent decide what deserves the user's attention and what must fit together on the screen. Use the following decisions to apply Google's seven tactics for shape, color, type, containment, motion, adaptable components and occasional moments of emphasis. [Building with M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive) · [Google's user research and examples](https://design.google/library/expressive-material-design-google-research)

For an existing screen, compare the reference with the closest working project component. For instance, if the reference uses a quiet surface and one filled action, find the equivalent surface and action roles in the project's theme and check them in light and dark. A screenshot shows what was visible at capture time. Look up focus, pressed and selected states in the component guidance or exercise the live control before implementing them.

| What the user needs | Instruction to include | What to look for |
| --- | --- | --- |
| Read a value or identify the subject | Give the value or title the strongest type role in its group. Keep its unit, date or description next to it and use quieter type for supporting text. | A reviewer can name the value and its unit, or the subject of the page, before reading the supporting copy. |
| Complete the main task | Label the action with a verb and put it next to the content it acts on. Give it more visual weight than nearby secondary commands. | Ask a reviewer to point to the control for that task before interacting. Activate it and confirm the expected result. |
| See which items belong together | Put related items in one region. Use a smaller gap within a group than between groups. When alignment and spacing leave a boundary unclear, add a tonal surface or shared outer shape. | A reviewer can point to the group affected by each action. |
| Recognize a changed state | Apply the component's documented pressed, selected or expanded treatment. Keep a visible label, symbol or shape that identifies the final state, and expose that same state to assistive technology. | Move focus and wait for motion to finish. The saved choice or expanded menu remains identifiable. |
| Give a key moment more character | On an editorial page, pair the headline with an image of its subject and crop them as a single composition. In a focused utility, use the documented change in the main control's shape when the user acts. | The image crop preserves its subject at phone width, or the control's new appearance makes the change recognizable after motion ends. |

**Decide which parts of the task need to be visible together.** If the project already handles this interaction, use its navigation and resizing conventions. For a new layout, use Google's *layout scaffold*, the arrangement of bars, rails and content panes that can change with the available space. A pane is a region containing one view, such as a list or the details of one item. Choose the documented list–detail, feed or supporting-pane pattern that matches what the person is doing. [Material layout scaffold](https://m3.material.io/foundations/layout/scaffold/overview) · [Canonical layouts](https://m3.material.io/foundations/layout/canonical-examples/overview) · [Material 2026 update](https://m3.material.io/blog/whats-new-at-io26)

For a list of items whose details open separately, show the list first on a narrow phone. Opening an item shows its detail in the same space. Back returns to the list at the item the user opened. When both views have room for readable labels and usable controls, show the list beside the detail and mark the open item in the list. Widening the screen keeps that item open. Narrowing from its detail keeps the detail visible and exposes Back again. If there is no open item, keep the list visible. If selecting rows performs a bulk action, keep the list and its selections visible. Resizing alone should never add a navigation-history entry. [Material list–detail behavior](https://m3.material.io/foundations/layout/canonical-examples/list-detail)

**Check it.** On a narrow phone, open the second item. Widen the window and verify the second row is marked and its detail remains open. Narrow it again and use Back once. The list should return at the second item. Repeat the resize with no selection. For an existing app, keep its established Back behavior and verify that resizing alone has not added an extra Back step.

For a feed, add columns only when entries remain readable. For an embedded widget, size against the host container, which can be narrower than the browser. For an editorial site, group content into reading sections and use the site's own navigation. Set padding and gaps on the parent that arranges the items. Keep the documented spacing inside individual controls. [Material spacing](https://m3.material.io/styles/spacing/overview)

### Components by purpose

Write `components.md` as an index from a user's intended action to a component. Give every control used in a shipped example an entry with its purpose, the condition for choosing a nearby alternative, its states, and a working implementation or example link. Include Google's Guidelines for usage and Specs for exact state details. Use the headings `Split buttons` and `Connected button groups` so the entrypoint links resolve. For other controls, a short decision rule and the official link are enough until a real task exposes a gap.

| What the person is trying to do | Which control to use and how it behaves |
| --- | --- |
| Run one command | Use a button labeled with the action. A filled button can emphasize the main command, with a lower-emphasis style for neighboring actions. Use an icon button for a familiar compact action and provide its accessible name. Use a floating action button (FAB) when the action applies to the whole screen, such as creating an item from a list. Put actions on individual rows beside those rows. [Buttons](https://m3.material.io/components/buttons/guidelines) · [FABs](https://m3.material.io/components/floating-action-button/guidelines) |
| Perform a main action with related alternatives | A split button's leading part executes the action. Its trailing part opens a menu of alternatives and indicates expanded state. Opening the menu must never trigger the main command. [Split buttons](https://m3.material.io/components/split-button/guidelines) |
| Run several related commands or keep related choices selected | Put related commands in a standard button group. A press expands that button and adjacent buttons give up width. For selectable choices, use a connected group. Only the pressed button changes shape during a press. After release, a selected button retains its selection shape and color. Use radio semantics for exclusive choices, or individually named toggles for independent choices. For new Expressive designs, connected groups replace older segmented buttons serving the same purpose. [Button groups](https://m3.material.io/components/button-groups/guidelines) · [Segmented buttons](https://m3.material.io/components/segmented-buttons/overview) |
| Open a destination or edit the current content | Use a navigation bar for three to five top-level destinations of equal importance. For actions on the current content, use a contextual toolbar. If a compact detail or editing view needs a bottom toolbar, give it the space occupied by bottom navigation on the main view. Keep a FAB menu away from a toolbar or navigation rail. [Navigation bar](https://m3.material.io/components/navigation-bar/guidelines) · [Toolbars](https://m3.material.io/components/toolbars/guidelines) · [FAB menu](https://m3.material.io/components/fab-menu/guidelines) |
| Enter information or change settings | Label each text field. For a field error, tell the user at that field what to correct. Use a switch for an immediate on/off setting, radios for one choice from a set, and checkboxes for independent choices. Group related settings in rows. [Text fields](https://m3.material.io/components/text-fields/guidelines) · [Lists](https://m3.material.io/components/lists/guidelines) · [Menus](https://m3.material.io/components/menus/guidelines) |
| Offer commands, request a decision or confirm a result | Open a menu for a choice of actions. Use a dialog for a decision the user must make before continuing. Put supporting content or actions in a sheet the user can dismiss. For a brief confirmation after an action, use a snackbar. |
| Show work in progress | For a brief wait of unknown length that needs feedback, use a loading indicator. If the amount completed is known, show it with a determinate progress indicator. Choose a straight or wavy track to suit the design. With reduced motion enabled, retain a status label or measured value. [Loading indicators](https://m3.material.io/components/loading-indicator/guidelines) · [Progress indicators](https://m3.material.io/components/progress-indicators/guidelines) |

**Look up a missing detail.** For “Send now, with a schedule option,” open the split-button entry. The leading part should send once. The separately named menu trigger should open scheduling options and leave the draft intact. If the local entry omits the requested size, look up that variant under [Specs](https://m3.material.io/components/split-button/specs). For menu behavior, open [Guidelines](https://m3.material.io/components/split-button/guidelines). Give the documented variant precedence over the starter's shared motion or shape defaults. Open the menu with the keyboard, press Escape and check that focus returns to its trigger. If the live source is unavailable, use an installed variant with documented behavior and identify any requested detail you could not verify.

### Type, shape and motion

Write `type-shape-and-motion.md` so the agent can pick a type role, draw the correct control shape and apply the right timing when state changes.

Use Material body styles for prose, label styles for controls, and title, headline or display styles for progressively more prominent headings. Use an emphasized style for the value or heading that people need to find first. In the app example, use Roboto with a system sans-serif fallback. Check that the fallback keeps button labels and rows readable at the intended width. In the site example, name the display face and choose an image whose subject remains visible in the narrow crop. Respect a supplied brand typeface. Use local media and a consistent Material Symbols family. Give each icon-only control an accessible name even when the icon font fails. Before setting a variable-font axis such as weight or roundness, inspect the delivered file for that axis. Where it is absent, use a supported weight or static style. [Material typography](https://m3.material.io/styles/typography/overview) · [Material Symbols](https://developers.google.com/fonts/docs/material_symbols)

Apply the corner geometry specified for the control's variant. For a wide capsule button, set the end radius to half its rendered height. A CSS percentage radius on a wide rectangle creates elliptical ends. When someone presses and releases a command button, its pressed shape should clear. When they select a toggle and move focus away, its selected shape should persist. If a visual shape needs clipping, clip an inner element and keep the hit area and focus outline on the outer control. [Material shape](https://m3.material.io/styles/shape/overview) · [Button-group states and geometry](https://m3.material.io/components/button-groups/specs)

Choose the product's motion scheme once. Use expressive motion by default, or standard motion for a utility whose interactions should feel restrained. Then check the component entry for an exception. The split button's menu arrow, for instance, rotates using the standard scheme. Use spatial timing for size, position and corner changes, and effects timing for color and opacity. Include Google's Web curves with their corresponding durations in the starter. With reduced motion enabled, update the final shape, label and state promptly, and check the result with the keyboard. [Material motion and Web curves](https://m3.material.io/styles/motion/overview) · [Split-button behavior](https://m3.material.io/components/split-button/guidelines)

### Color and surfaces

Write `color-and-surfaces.md` so an agent can choose the input for its theme and apply the resulting colors. If an existing project has a Material theme, use its named colors. For an unbranded new build, use the starter's light and dark themes. For a supplied brand color (the seed), generate both themes from the same seed, scheme and algorithm version. Default to Tonal Spot. If the brief calls for closer agreement with the seed hue, try Fidelity and inspect the primary button in both modes. Retain an exact logo color in the supplied artwork when required. Choose the Expressive palette only if its hue changes suit the brief. The component shapes, type and motion work with each of these palettes. [Choosing a scheme](https://m3.material.io/styles/color/choosing-a-scheme) · [Material Color Utilities](https://github.com/material-foundation/material-color-utilities)

Pair each foreground with the background it was designed for, such as `on-primary` on `primary` and `on-primary-container` on `primary-container`. Look up a component's surface color under its variant. Open the same selection, overlay or error in both themes, then measure text and icon contrast against the background actually visible beneath them. Give an error a message and a selection a recognizable mark or shape so the state remains legible without color. [Material color roles](https://m3.material.io/styles/color/roles) · [Material accessibility guidance](https://m3.material.io/foundations/designing/color-contrast)

**Build the theme generator.** Pin Google's TypeScript Material Color Utilities to a release or revision, then bundle the code and its notices into the installed Node tool. Keep its source, dependency lockfile and build instructions in `tools/`. The user can run this version offline without installing dependencies in their Web project. Record the Node versions the maintainer tested.

Run the command from the application project. For a project install in `.agents/skills`, an example is `node ".agents/skills/material-3-expressive/scripts/generate-theme.mjs" --seed "#00736B" --scheme tonal-spot --out "./theme.css"`. For a user-wide install, resolve the script relative to the loaded `SKILL.md` and keep the output in the project. Load the generated CSS after the starter.

Accept a six-digit sRGB seed and an output path. Validate the input and resolve all roles used by the starter before replacing the output file. Emit light and dark rules with the same selectors, variables and precedence as the stock themes. Include the seed, scheme, contrast setting, library revision and color algorithm version in a CSS comment. Running the same input twice should produce identical CSS. If Node is unavailable, use the project's paired theme generator or a supplied complete pair. If neither exists, use the stock pair for the preview and tell the user that the brand colors still need generation. [Google's TypeScript implementation](https://github.com/material-foundation/material-color-utilities/tree/main/typescript)

### Web implementation and accessibility

Write `web-implementation.md` around interactions the agent can try in a browser. Use native buttons for commands and links for destinations. Expose a toggle's pressed or checked state through a native control or the corresponding accessibility attribute. Give the primary command and its adjacent options trigger separate accessible names. When the trigger opens a menu, update its expanded state. Reuse the project's accessible menu when available. For a custom ARIA menu, implement the WAI menu-button keyboard behavior. Open from the trigger, navigate options with arrow keys, and restore focus to the trigger on Escape. [WAI menu-button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) · [Material button-group accessibility](https://m3.material.io/components/button-groups/accessibility)

**Touch and keyboard.** For the starter's phone controls, aim for a tappable area of at least 48 by 48 CSS pixels, even if the icon is smaller. This translates Material's 48 dp target into a Web design default. WCAG 2.2 AA defines a separate 24 by 24 CSS pixel minimum with exceptions. Tap near each control's visible edge and verify that it activates the intended control. Tab through the screen and check that sticky bars and clipped shapes leave the focus indicator visible.

**Contrast and reflow.** Measure foreground and background colors as rendered. Check 4.5:1 for normal text and 3:1 for large text. Check 3:1 where the non-text criterion applies to graphics or visual cues needed to identify a control or its state. Enlarge the text and verify that labels still fit and that controls can wrap. Turn on reduced motion and verify that loading and selection remain identifiable. For a supported right-to-left language, check the order of controls, leading and trailing space, and directional icons in that layout. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Target size and exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Material touch targets](https://m3.material.io/foundations/designing)

## What the Web release ships

Build `m3e-starter.css` and all four HTML examples so they open locally without a build step, external fonts or a network connection. Use HTML, CSS and enough JavaScript to make the demonstrated controls work. Keep existing project components when applying the skill. Google's Material Web library is in maintenance mode.

**Stylesheet.** Define role variables and shared styles for type, spacing, shape, keyboard focus and motion. Scope styles to a root such as `.m3e`. Use the light theme by default, follow the system's dark preference, and let an explicit light or dark setting on that root override the system. This lets an embedded widget inherit a host-supplied preference. Keep resets, control selectors and font assignments inside the root. For locally bundled fonts, choose distinct font-family names. Check an ordinary host button beside the widget before and after loading the starter. Its appearance and keyboard behavior should stay the same. [Material Web project status](https://github.com/material-components/material-web)

| Asset to build | What the asset must contain | How the author checks it |
| --- | --- | --- |
| Landing site | A display headline, a local image of the subject, sections in reading order, and one main link labeled for its destination. | Open on a phone. Read the headline and date, inspect the image crop, then follow the link. Check its label in light and dark. |
| App and settings | A settings list and detail view, grouped fields, validation, and an option with a persistent selection. | Open the second item, resize it in both directions and use Back as described under Layout and composition. Change a setting by touch and keyboard. Trigger an error, correct the field, and check that the selection is still visible after focus moves. |
| Dashboard | A prominent measure, its unit and period, supporting data, and a filter that changes the result. | Apply the filter. Check that displayed rows and summary reflect the choice. Try a filter with no results and verify that an empty state explains what happened. |
| Compact widget | One working control, the information needed to use it, and a visible result inside an ordinary host page. | Operate it at two container widths on the same wide page. Try a long label, keyboard focus and reduced motion. Check the host button after each change. |

Implement shared controls once in the starter. Use each example to show its own content, layout and interaction. When adapting an example into a user's project, copy the controls and assets needed for that request. Use real labels in the examples, including the result after a command: “Save changes” should lead to “Changes saved.” Keep decorative headings, badges and invented statistics out of the shipped assets.

## Android companion

Build the companion as a separate install containing instructions, two references and a minimal Android project that compiles by itself. Start its description with `Use for native Android Jetpack Compose interfaces that need Material 3 Expressive components, motion and Material You dynamic color.` In its `SKILL.md`, direct the coding agent to open the app's current theme, find the resolved Material 3 dependency, select the component for the requested action, and run it. Include the defaults below so a Compose-only install works. Link to an installed Android skill or Android documentation for general navigation, adaptive layouts and edge-to-edge handling. Link to the common skill for additional composition guidance when available.

In `theme-and-material-you.md`, show the full theme entrypoint. On Android 12 (API 31) or later with dynamic color enabled, use `dynamicLightColorScheme(context)` or `dynamicDarkColorScheme(context)` for the active mode. With dynamic color off or on older Android versions, use the paired themes generated from the project's seed. Pass the chosen scheme to the expressive theme supported by the app's resolved Material 3 version. Read a visible control's foreground and background from that theme.

In `expressive-components-compose.md`, give each native control's intended use, design variant, Kotlin API name, supported version and any required opt-in annotation. Verify the mapping by compiling the sample against its pinned dependency. Use stable version 1.5.0 as a reference and check signatures against the host project's resolved version before adapting the sample. Route Android home-screen widget requests to Glance's theme and controls. Leave Wear OS and Android Auto for separate skills. [Material 3 in Compose](https://developer.android.com/develop/ui/compose/designsystems/material3) · [Release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3) · [Glance themes](https://developer.android.com/develop/ui/compose/glance/theme)

**Check Material You on a device.** Install only the companion, build the sample and use its main control. On API 31 or later, enable dynamic color and select two clearly different system palettes in succession. Record the resolved primary color and inspect the same visible control after each switch. Its background should follow that role across both palettes. Switch to dark mode and check the control's label and selected state. Turn dynamic color off and change the system palette again. The control should now keep the seeded color for the current mode. Verify both fallback themes on an older supported Android version. Finally, install both skills and confirm a native Compose request selects the companion.

## Build order and release decisions

Build and check the Web skill in this order. Save the input files, first completed outputs, browser captures and brief review notes in the repository's evaluation records so another maintainer can repeat the comparisons.

1. **Build the starter and two working examples.** Define the theme root and the color roles consumed by the first controls. Implement the stock light and dark pair, a working app interaction and the landing site's main link. Open both examples at phone width. Try the controls, fix any obscured action or unclear state, and put the rule that helped into `SKILL.md` or the relevant reference. This step passes when the main action works in both examples and the reference links lead to its actual implementation guidance.
2. **Check a standalone installation.** Finish the dashboard, widget, theme generator, references and notices. Install the Web skill alone. Validate the frontmatter with the Codex skill-creator validator or Agent Skills reference validator. Follow every local file and section link from that install. Open the four HTML examples offline. Run the generator from another working directory with two contrasting seeds. For each output, load its CSS and compare the rendered primary control to the generated role in both modes. Test an explicit theme choice while the system requests the opposite mode. Give the generator an invalid seed and verify it reports a failure without changing the existing CSS file.
3. **Inspect the four examples.** Open full pages at 360 and 1280 CSS pixels wide and the widget in 280- and 400-pixel containers. Check light and dark at each size. Try the main control with a pointer and keyboard, move focus, and inspect the final state. Capture the initial and changed views. On animated controls repeat with reduced motion. Enlarge a long label and check for clipping, hidden focus or unwanted page-wide horizontal scrolling. Wide data tables can scroll within their own container.
4. **Compare first attempts on unfamiliar requests.** Run the three briefs below. If an output misses a requirement, identify which instruction, route or asset led to the failure, fix it, and repeat the affected brief in a fresh session. Release the Web skill once it meets the criteria below. Apply the separate Android installation, compilation and device checks when the companion is ready.

### How to tell whether the skill helped

**Check discovery before checking output.** In a host with other frontend skills installed, try requests for a “Material 3 Expressive web widget” and for a change to an existing Material Web screen. Let the host select the skill automatically. Inspect which skill and reference it opened. Then try a request that explicitly names another design system and a native Android Compose request. The Web skill should match the first two Web cases and leave the unrelated design request to the named system. Once installed, the companion should take the native request. Also invoke the Web skill explicitly from a Web-only install. [Agent Skills description testing](https://agentskills.io/skill-creation/optimizing-descriptions) · [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills)

**Compare the results.** Start two clean sessions for each brief with the same model, reasoning effort, user files, tools and comparable time budget. Install and select the skill in one session. Run the other without it. Give both the user request and files in the left column. Keep the checks in the right column for the reviewer. Save the first completed result from each session, including any corrections the coding agent made before handing it back. Record any unavailable tools or missing renders. [Evaluating skill output](https://agentskills.io/skill-creation/evaluating-skills)

| User request and files supplied to both sessions | What the reviewer must be able to do or observe |
| --- | --- |
| “Build a mobile-friendly Material 3 Expressive site for our neighborhood print fair. Use this poster, the event details, and our deep-green brand color. We want visitors to book a workshop.” Supply the poster, event details, brand seed and booking destination. | At phone width, identify the event and date, recognize the poster subject, and follow the booking action to the supplied destination. Check that the brand palette reaches the controls in both themes and measure text and action-label contrast on the actual backgrounds. |
| “Build a Material 3 Expressive embedded audio preview for this interview page. Use the supplied clip and transcript link. It needs play/pause and a readout at 280 pixels wide.” Supply a host page with existing buttons, the local clip and the transcript. | Start and pause with touch and keyboard. Check that the control's label or accessible state agrees with playback, the advancing time keeps its space, and the transcript opens. Inspect the host buttons, both themes and the result with reduced motion. |
| “On this existing Material web editor, add scheduling beside Send. Keep one-click sending and the unsent draft.” Supply a working editor with its send handler and a reference capture of its current toolbar. | Press Send and observe one invocation. Open scheduling and confirm the draft remains intact and nothing sends. Escape should close the menu and return focus to the options trigger. Reopen and verify the arrow indicates that the menu is open. Compare the updated toolbar to the supplied capture at the same width. The surrounding type, controls and spacing should remain recognizable outside the requested change. |

**Decide whether to release.** First check every action and accessibility requirement in the right column on the result built with the skill. A missed requirement fails that brief. Then shuffle the two versions and hide which one used the skill. Give the reviewer the user's task. Before interacting, ask them to point to the first control they would use. After using it, ask what changed and which visible detail tells them so. For the site and widget, record whether the priority is clear, whether the control behaves as expected and whether the composition suits the supplied content. For the editor, record whether scheduling works without changing the existing Send behavior.

Release when all three briefs pass, the reviewer identifies a concrete visible improvement on at least one of the two new builds, and the other cases preserve the qualities that made their original tasks usable. Record the improvement and the side-by-side evidence. If neither new build improves, inspect the choices the agents made before revising the skill. Repeat an unfamiliar brief on a second coding agent before claiming the improvement transfers across agents.

## Assessment of Revision 3 and the two reviews

Keep Revision 3's single Web install, decision index, paired themes and separately installable Android companion. Its first-run instructions identified the user's priority but gave little help choosing a treatment. This proposal adds a choice for each problem, such as emphasizing a key value, placing a command beside its content or preserving a selected toggle after focus moves. It also asks the coding agent to open the result and correct it during the user's task. Revision 3 placed its detailed browser checks mainly in the release process. [Revision 3](research_handoff.md#revision-3-and-the-native-astra-review)

| What the reviewers found | What the skill author should do |
| --- | --- |
| [Opus](research_handoff.md#opus-review) found that technical tables left little guidance about composing a screen. It called for the seven expressive tactics, distinct examples and rendered comparisons. | Tie each tactic to a user need and a visible check. Use editorial type and imagery on the site and state changes on the utility control. Test how the agent adapts those ideas to content that differs from the examples. |
| Opus wanted a migration table. Carbon found that some earlier examples combined incompatible controls or gave variants the wrong behavior. | Document a replacement when Google's guidance applies to the same job. Use connected groups for related selections. Show measured progress when completion is known. Treat a wavy track as a choice and preserve existing behavior in a focused edit. |
| [Carbon](research_handoff.md#carbon-review) found errors in earlier font, motion, shape and component details. The reviewers disagreed about neighboring buttons and available font axes. | Describe each button group separately and use its documented pressed state. Inspect the actual font file before relying on an axis. Pair each sourced Web curve with its duration. Defer custom spring generation and the full shape export until a design needs them. |
| Both reviewers wanted continuity between light and dark. Carbon preferred an explicitly versioned Expressive palette. Opus prioritized the supplied brand color. | Use one seed, scheme and version for both themes. Default to Tonal Spot, try Fidelity when seed hue matters, and inspect the result. On Android, read the active device palette when Material You is enabled. |
| Both wanted portable installs, correctly licensed assets and valid Android APIs. Carbon proposed building the generators first. | Build the two Web examples first to identify which roles and controls the skill needs. Bundle the seed generator and notices with the Web install. Compile the native sample at its pinned version, then verify personalization on a device. |

### What three published design skills changed in this proposal

These first-party skills address different jobs. Use this comparison when maintaining the M3 skill. Its installed instructions above incorporate the decisions that apply to everyday requests.

| Published skill and how it works | Weakness in the earlier draft and decision for this skill |
| --- | --- |
| **Google Labs, Stitch `design-md`.** Its description targets one output from an existing Stitch project. It retrieves a screen's HTML and theme metadata, can inspect its screenshot, and explains colors and geometry by their function. Its reusable example is a completed design document. The skill ends with that document. [Skill](https://github.com/google-labs-code/stitch-skills/blob/5532ce08bbc32baa60a906610cabf143a6a26a28/plugins/stitch-utilities/skills/design-md/SKILL.md) · [Example design document](https://github.com/google-labs-code/stitch-skills/blob/5532ce08bbc32baa60a906610cabf143a6a26a28/plugins/stitch-utilities/skills/design-md/examples/DESIGN.md) | “Inspect the existing theme” gave the agent no rule for distinguishing brand choices from the starter's defaults. For an existing UI or supplied reference, identify the type, surface and control style that must carry over. Find the corresponding project component or theme role in code when available. Apply that mapping to the changed screen. This task needs neither a Stitch connection nor a separate design document. |
| **Anthropic, Claude `frontend-design`.** Its description covers new interfaces and redesigns. The instructions in one file start with subject, audience and purpose, challenge the proposed visual choices against the brief, and critique the implementation with screenshots when available. The package supplies those instructions without a library of starter controls. [Skill](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md) | The draft supplied four starting layouts, but an agent could swap their names and colors and call the result tailored. Before building a new surface, choose one feature the actual content needs. In the finished interface, use the same verb for the action and its confirmation. Keep Material's component and state rules, even when the editorial treatment varies. |
| **OpenAI, Codex `frontend-app-builder`.** The skill targets new interfaces and requested redesigns. It supplies a separate reference for briefing a visual concept and calls for comparing an accepted concept with the browser render at matching dimensions. It also tests the working interaction. [Skill](https://github.com/openai/plugins/blob/789aa61fe81cb7afe37aaa0881ecdcd87bb6698d/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md) · [Concept reference](https://github.com/openai/plugins/blob/789aa61fe81cb7afe37aaa0881ecdcd87bb6698d/plugins/build-web-apps/skills/frontend-app-builder/references/imagegen-website-concepts.md) | Opening the result catches obvious failures, but it can miss a requested crop or type hierarchy. When the user supplies a design to match, compare the relevant views at the same size, fix a specific mismatch and check again. Without a supplied design, judge the main task against the brief and the component's sourced states. Requiring a generated concept or approval for an ordinary control change would add work unrelated to that request. |

### Source maintenance and scope

When writing or updating a reference, use Google's Guidelines to choose a component and its behavior, its Specs to select a variant or state, and its design foundations for principles that apply across controls. If a Material page serves a JavaScript shell, consult the captured text in `m3-clean/` from site build `2026-11-19_06-20-01`, then check the relevant current source during authoring. Use Android documentation and AndroidX release notes for platform APIs, W3C for Web accessibility criteria, and Agent Skills and Codex guidance for skill organization.

For each implemented component, record the canonical URL, retrieval date, platform, variant and relevant state in `sources/`. For imported code, media or fonts, record the source and license and include the required notices in the install. When a captured table combines multiple values or leaves a token unresolved, check the original component specification or official implementation before publishing a number. When a source changes, update the affected reference and code together, then rerender the example that uses them.

Ship the Web directories and tests described above first. Real controls and browser checks cover the initial uses of shape and motion. Add a general linter, custom spring solver or full shape export only when a concrete task shows what it would improve. A supplied seed is sufficient for the first theme generator. Image-derived seeds, extra output formats, Android home-screen widget implementation and additional platforms can follow a request for those capabilities. The standard skill directories support independent installation. Consider a Codex plugin wrapper when the project needs broader distribution.
