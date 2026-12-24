# What the Material 3 Expressive skill should do

This brief consolidates the project's instructions from the start of the conversation through December 3, 2026. It records the requested outcomes and constraints. The [architecture spec](architecture_spec.md) proposes how to build the skill, and the [research handoff](research_handoff.md) records the evidence and earlier recommendations.

## The result I want

Build an Agent Skill that helps coding agents make polished, usable interfaces that follow Material 3 Expressive on their first attempt. This should improve what agents produce across tools such as Codex, Gemini, and Claude Code. It should work when I ask for an ordinary small app, page, site, or widget and expect the result to feel thoughtfully designed without having to direct every design decision.

Use Material 3 Expressive (as of late 2026) as a design system. I want a clear visual hierarchy, the right component for the job, accurate shapes and transitions across states, and good light and dark modes. The interface should feel expressive and work well. On native Android, Material You should use the actual device palette where supported.

## Platform scope

- Start with core Material 3 Expressive guidance (as of late 2026) and Web implementation. Mobile Web is my main use case. Include apps, pages, sites, and compact or embedded widgets.
- In the future (NOT YET): Follow with a focused Android Jetpack Compose companion for simple native apps. Keep Android out of the initial Web authoring work. The companion can point to a good existing Compose skill, including the one available in Antigravity, and link to official Android documentation for platform details.
- Leave Flutter outside this project. Wear OS and Android Auto can have their own skills later. The current project covers Web and native Android Compose.

## How the skill should guide an agent

Use the standard Agent Skills format and current skill-writing guidance for December 2026. Use progressive disclosure, which I originally called unfolding. Give the agent a clear entrypoint and index. Explain what to open for each task or design decision, and load only the relevant detail. Research how supported hosts can use companion skills and how discovery and explicit references work. Use Codex's native skill-writing guidance when drafting and reviewing the skill.

Write instructions that tell an agent how to make a decision. For example, layout guidance should say which content belongs together, what stays visible at narrow and wide widths, and how the user returns after opening a detail view. Phrases such as “choose an expressive treatment” and “teach the layout scaffold” need enough explanation to tell someone what to do and how to check it. Use the terminology the user and official sources use, and explain technical terms where they first matter.

Make visual correction part of using the skill. Have the coding agent open the result at the intended size, try the main action, inspect the resulting state, fix visible problems, and check again. The same workflow should help with a new interface and a focused change to an existing one.

The deliverable is the written, installable skill. Use a sample app only where it demonstrates or tests a specific instruction in the skill.

## Research and evidence

- Study the relevant official [Material 3 Expressive documentation](https://m3.material.io/) thoroughly. Prefer the site's clean, machine-readable content where available. Keep the useful material focused on the components, foundations, and platform details this skill needs. Avoid a bulk dump of unrelated documentation.
- also refer to https://material-web.dev/ although that might be a bit outdated (search the web - there are other like forks of this with people taking over maintenance, and other libs and even agent skills; pls investigate).
- Use Android Developers as targeted support for Compose APIs and link to the pages people need. The primary source corpus should be Material 3 Expressive documentation, without mirroring general Android docs.
- Any other installed material 3 skills besides `m3-skill` (the one we're working on) were initially possible references. They did not work for me and should not guide this skill!!
- Compare actual first-party design / frontend skills from Google, Anthropic, and OpenAI. Read their instructions directly. Use current Agent Skills guidance, the installed Codex skill-creator guide, and/or the installed Claude Code skill-creator guide or Antigravity skill-creator guides.
- Keep the scraped corpus local for now. This repository is public. Curated notes, source links, and a map of the local research are useful in the repository.

## How to review and develop it

Evaluate the architecture as a plan for writing a useful skill. Check whether an agent can discover the right guidance, apply authentic, modern, late-2026 M3 Expressive principles, and make good first-pass design decisions. The initial review should prioritize major design and architecture problems and flag likely inaccuracies. When revising the proposal, go deeper and give specific, actionable feedback. Deliver a detailed, buildable spec and critically review it against the sources. Keep token-by-token and API audits for implementation unless an error changes the architecture.

Use plain language alongside precise design terms. Make the reasoning and changes understandable without requiring someone to read progress messages or other agents' shorthand. Preserve what already works, make reasonable reversible decisions within scope, and verify the completed deliverable.

Where available, use the swarm for research and independent review. The initial Antigravity preference was Hydrogen Medium for routine research and collection, and Neon High for architecture and review. Give reviewers the earlier reports and relevant user instructions. When I refer to an existing reviewer, keep that reviewer and its context. Relay its updates verbatim when I cannot see them, check in if it goes quiet for about three minutes, and raise blockers promptly. Keep separate tooling investigations separate from the skill work.
