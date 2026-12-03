# Material 3 Expressive skill

An Agent Skill in development for building polished, usable interfaces with Google’s Material 3 Expressive design system. The goal is to ask a coding agent for a small app, page, site, or widget and get a thoughtfully designed first pass without having to direct every design decision. [Material 3 Expressive](https://m3.material.io/)

## What the skill will teach

- Build a clear visual hierarchy. Group related content, choose what stays visible on narrow and wide screens, and make it easy to return from a detail view.
- Choose components that fit the task and apply Material 3 Expressive guidance for their shape, motion, and states. Use color roles that work in light and dark themes.
- Open the result at its intended size, try the main action, inspect the resulting state, and fix visible problems. Check the result again after the fix.

The skill will use the standard Agent Skills format. A short entry point will guide the agent through the work and point it to the reference it needs for each design decision.

## Status

The project is in the planning stage, with research and architecture documented. The first release will cover mobile-first web, including compact and embedded widgets. A separate Jetpack Compose companion will follow for simple native Android apps, with Material You colors from the device where supported.

## Project docs

- [User requirements](user_request.md) — What the skill should do and which platforms it should support.
- [Architecture spec](architecture_spec.md) — Draft skill instructions, reference structure, and release checks.
- [Research handoff](research_handoff.md) — Official sources, related skills, and findings from the architecture reviews.

[MIT License](LICENSE)
