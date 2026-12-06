# Validation decisions for the component release

## Authoring contract

Agent Skills requires a matching directory and name (1–64 lowercase letters, digits and hyphens, with no consecutive or terminal hyphens), a nonempty description of up to 1,024 characters and, if supplied, compatibility text of up to 500 characters. Scripts, templates, assets and references may ship together. Its suggested 500 lines and 5,000 tokens concern the entrypoint. The old validator had **no executable line or token cap**. Use 80–120 lines as an editorial target for this router. Preserve measurements in the references and executable examples. [Agent Skills specification](https://agentskills.io/specification)

Anthropic recommends progressively loading one level of references and evaluating skills on real tasks. Codex uses the description for discovery, supports explicit invocation and optional OpenAI metadata. Antigravity describes staged loading and executable skills. These support testing relative dependencies and the result of running a recipe. None establishes a required framework list, prose phrase count, number of reference files or markup ban. [Anthropic](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) · [Codex](https://learn.chatgpt.com/docs/build-skills) · [Antigravity](https://antigravity.google/docs/skills/)

## Rule-by-rule decisions

| Previous check | Decision and replacement |
| --- | --- |
| Frontmatter delimiters, name match, syntax and length, description and compatibility limits | Keep the published constraints. Move the optional compatibility note into the body so validators that support fewer optional keys can read the same manifest. The dependency-free reader checks the metadata syntax used in this package. It is not a general YAML or host-discovery implementation. |
| Four mandatory trigger phrases | Remove the literal keyword gate. Lead with the platform and task. Evaluate whether agents choose the skill in a separate implicit-discovery trial. |
| Apache-2.0 in frontmatter, Codex display name, short description and implicit invocation | Retain these local distribution contracts. Host metadata is optional under the standard. |
| No HTML/SVG, no assets/web directory, stale substring list including data attributes, two banned component selectors in tokens | Replace with an explicit inventory of browser-tested recipes, dependency resolution within the install and separation of component CSS from foundation tokens. An obsolete local link fails because its target is missing. |
| Markdown links and heading fragments | Retain. Check all packaged guides and require direct entrypoint routes, relative paths confined to the installed directory and resolved dependencies from HTML. |
| 45 system and eight custom roles, hex light/dark pairs, auto/explicit schemes, standard motion, seven reduced durations, defined variable references | Keep as versioned foundation API contracts, including the component stylesheet's system token references. Validate brand and plain stacks independently. |
| Isolated CLI help, default scheme, exact CSS roles and selectors, byte determinism, Tailwind mappings, scoped root, fidelity fallback, invalid input preserves output | Keep for compatibility. Exercise both setup profiles, relative links, copied assets and generation from a foreign working directory. |
| JSON metadata, exact color keys/format, three-seed custom-color chroma, saturation, green/red thresholds, contrast in both modes | Keep these generator regression checks for the pinned library and local status palette. They do not grade design quality. |
| Licenses, notices, source inventory, root Apache-2.0 grant and Material Web attribution | Keep distribution and attribution checks. |
| Browser runtime errors, four automatic/manual theme states, dark elevation, four-seed pair contrast, custom success chroma, scoped host/Tailwind and reduced motion | Keep. Their generated harness isolates foundational regressions. Also render the actual installed recipes in Chromium and operate their controls. Parsing @theme verifies mappings, not a Tailwind framework build. |
| Page checker runtime/network errors, desktop/mobile screenshots, document/embed overflow | Keep the observational default and existing strict flags. An explicitly requested missing embed must fail strict checking. |
| Loaded fonts, fallback family, icon ligature and optional font failure | Retain as diagnostics for projects using hosted fonts. The offline starters now load packaged fonts and symbols. The browser suite checks them with networking disabled. |
| All button-like elements compared with common-button sizes, short-label width heuristic | Exclude cards/tiles, chips, switch and sheet handles from the common-button measurements. Exempt connected segments from standalone width advice. |
| Root/body luminance as dark-mode signal, neutral container and black-well heuristics | Keep as diagnostics. Sample text on actionable tiles through their own ancestor backgrounds at mobile widths in both themes. Strict component checks compare local computed role pairs even if both colors have adequate contrast. |
| Page audit could succeed with no exercised interactions | Use an explicit control-flow check that fails on missing anatomy, wrong thumb size, track gaps, stop, sheet surface or state drift after dismissal and reopen. Other products can use the general page checker without having this particular workflow. |

The offline Material Web form exercises actual form-associated custom elements with network access disabled. Vendored upstream documentation retains its Eleventy markup and its own examples. The Markdown and standalone recipe gates apply to authored guides and runnable fixtures. The icon check compares the shipped masks to the SVG sources. The optional motion probe samples rendered state during real presses and overlay entry and exit; a deliberately disabled transition must fail the normal-motion test.

## Installation and evidence

Install the entire skill directory. The package validator copies it away from the repository, and the browser suite opens those recipes without a checkout-relative dependency. An orchestration prompt that names an absolute SKILL.md path can exercise it from any readable directory. That demonstrates use after selection. To measure discovery, install it in the host's search path, start a fresh session, and give the same brief without naming the skill. Score the first delivered interface separately from whether the host activated the skill.
