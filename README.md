# Material 3 Expressive skill

An Agent Skill in development for building polished, usable interfaces with Google’s Material 3 Expressive design system. The goal is to ask Codex, Gemini, or Claude Code for a small app, page, site, or widget and get a thoughtfully designed first pass without having to direct every design decision. [Material 3 Expressive](https://m3.material.io/)

## What the skill will teach

- Start with the people using the interface and what they need to see or do first. Use the actual content to set the visual hierarchy. Group related information, decide what stays visible at different widths, and make it easy to return from a detail view.
- Choose controls by what they do. Use the appropriate Material component and check how its shape, color, and motion communicate presses, selections, and other state changes. Check that the interface reads well in both light and dark themes.
- Open the result at the size people will use, try the main action, and check that the interface makes the outcome clear. Fix visible problems and check again. Apply this workflow to new interfaces and focused changes to existing ones.

The skill will use the standard Agent Skills format. A short `SKILL.md` will give the agent a workflow and an index so it can open just the guidance it needs for the task. The deliverable is an installable skill. Small examples support it by demonstrating specific layout and interaction decisions.

## Status

The project is in the planning stage, with research and architecture documented. The first release will cover mobile-first web, including compact and embedded widgets. A separate Jetpack Compose companion will follow for simple native Android apps, with Material You colors from the device where supported.

## Project docs

### User requirements

The original brief explains what a good first pass should look like, why mobile web comes first, and how the agent should find the right guidance and refine what it builds. [User requirements](user_request.md)

### Architecture spec

The spec contains a draft `SKILL.md`, the proposed package structure, and the decisions each reference needs to help an agent make. The web package will combine layout, type, color, shape, motion, and component guidance with a starter stylesheet, a tool that generates paired light and dark themes from a brand color, and four working examples for a landing site, settings flow, dashboard, and embedded widget. The Android companion will have its own instructions and a small Compose project to verify component APIs and device colors.

The release plan checks that agents discover the skill for the right requests, then compares their first completed results with and without it on unfamiliar briefs. It calls for browser checks at phone, desktop, and embed widths, including keyboard use, both themes, and reduced motion. [Architecture spec](architecture_spec.md)

### Research handoff

The handoff points to official Material and Android sources by design question, from responsive layout and component states to color, typography, and motion. It also records what the project drew from Google, Anthropic, and OpenAI design skills and from the Agent Skills authoring and evaluation guides.

Use it to see why the reviews recommended one web package and a separate Compose companion, and to find claims that need checking during implementation, such as the pressed behavior of different button groups. It also indexes the local documentation snapshots, token extracts, and review reports. [Research handoff](research_handoff.md)

[MIT License](LICENSE)
