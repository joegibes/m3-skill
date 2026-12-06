# Material 3 Expressive — Real-App Demo Plan & Prompt Catalog

## 1. What Actually Works *(Hydrogen High + Grok 4.7 Research)*

- **Real product screens beat fake businesses every time:** The frontend-design skill demos that actually spread (Anthropic's music player launch post, dark settings panels, interactive whiteboards, data consoles) open straight into a working app. Fake bakeries, coffee shops, pottery studios, and plant-watering demos get immediately dismissed as generated templates.
- **Where Material 3 Expressive looks unmistakable:** Short floating bottom nav bars, rounded-square corner FABs, tinted active states (like Pixel Clock alarms), dynamic color pulled from content/artwork, thick expressive sliders (Google Home), wavy scrubbers/progress, 7-shape loaders, and clean mobile-bar ↔ desktop-rail adaptation.
- **Antigravity & AI mobile UX context:** People hate desktop sidebars crammed onto phones; real mobile agent remotes (Antigravity PWA, T3 Code Mobile 2.5, Claude Mobile) center on a host/device switcher (laptop vs. cloud VM), an inbox of running threads & one-tap approvals (Approve / Reject / Steer), mobile diff/artifact sheets, and a thumb-first composer with model/thinking controls.
- **Zero overlap with existing repo evals (`evals/briefs.json`):** Existing evals only test an event page (`print-fair`), a tiny embedded clip player (`audio-preview`), and a scheduled-send button tweak (`web-editor`) — leaving full Android-style mobile apps and desktop workspaces completely fresh.

---

## 2. Managing Code, Screenshots & Videos

- Keep all exploratory builds inside a gitignored **`.demos/`** folder (we'll add `.demos/` to `.gitignore` before running the first build so git stays clean), and **only** copy your final 1–2 polished keepers into **`docs/examples/<slug>/`** (matching `docs/examples/northlight-roasters/`) when ready to commit.
- Auto-generate `.demos/index.html` as a local gallery card grid so you can compare thumbnails side by side and click directly into any live `without/` or `with/` build over localhost:
  ```text
  .demos/
  ├── index.html                        # Auto-generated local gallery (side-by-side previews + live app links)
  └── <prompt-slug>/                    # e.g. antigravity-mobile, podcast-player, smart-home
      ├── prompt.txt                    # Exact 1-sentence prompt used for every run here
      └── <model-slug>/                 # e.g. gpt-6.2-sol-low, gemini-4-hydrogen-med, composer-2.5
          ├── without/                  # Self-contained static app (index.html + CSS/JS) — NO skill
          ├── with/                     # Self-contained static app (index.html + CSS/JS) — WITH skill
          ├── preview-without.png       # Exploration: JUST 1 screenshot (Mobile OR Desktop)
          ├── preview-with.png          # Exploration: JUST 1 screenshot (Mobile OR Desktop)
          ├── screenshots/              # Winners ONLY (later): Light/Dark, Mobile/Desktop, states
          └── videos/                   # Winners ONLY (later): 60fps capture + 30fps side-by-side MP4
  ```
- **Keep builds static & relative-path only:** Every generated `without/` and `with/` app uses plain static HTML/CSS/JS with relative paths (`./styles.css`, `./app.js`, never root-absolute `/...`) so any winner drops cleanly onto GitHub Pages later with zero rewrite.
- **Local browsing:** Run one static server (`uv run python -m http.server 8765 --directory .demos`) and open `http://localhost:8765/` to scan all pairs side by side and test any live build in your browser.

---

## 3. How We Orchestrate It *(Explore Cheap → Pick → Polish)*

1. **Pick a few prompts:** Choose 3–6 varied prompts from Section 5 below.
2. **Cheap & fast A/B explore (1 screenshot each, NO videos):**
   - Fan out parallel `delegate_task` builders (`without` vs. `with` per prompt) on fast/cheap verified models:
     - `codex/gpt-6.2-sol` (`reasoningEffort: "low"`)
     - `antigravity/gemini-4-hydrogen` (`thought_level: "medium"`)
     - `cursor/composer-2.5` (`fastMode: "false"`)
   - Both arms receive the exact same 1-sentence prompt and write a self-contained static `index.html` into their own empty `.demos/<prompt-slug>/<model-slug>/{without,with}/` folder. Only the `with` arm reads `skills/material-3-expressive/SKILL.md`; the `without` arm is barred from reading `skills/` or `.demos/`.
   - **Minimal screenshots first:** A quick `uv run` Playwright script captures **just 1 screenshot per build** (`preview-without.png` and `preview-with.png`) — `390×844` (DPR 2) for `[Mobile]` prompts, `1280×900` (DPR 2) for `[Desktop]` / `[Mobile + Desktop]` prompts. **No** Light/Dark/Desktop/Mobile screenshot matrix and **no** video recording during exploration.
   - Auto-rebuild `.demos/index.html` and serve `.demos/` locally so you can browse thumbnails and try the live builds directly.
3. **Pick winners — stop early OR try stronger models:**
   - **Option A (1–2 keepers is enough):** If 1 or 2 pairs already look great, stop generating and go straight to Step 4.
   - **Option B (Multi-model pass):** Re-run your favorite 1–2 prompt(s) on stronger models (`gemini-4-neon` high, `gemini-4-hydrogen` high, `gpt-6.2-astra` high, `claude-opus-5-5` high) into new `<model-slug>/` folders under the same `<prompt-slug>/` — the local gallery automatically puts them side by side with the earlier runs.
4. **Extra screenshots & smooth videos *(keepers ONLY)*:**
   - Because all HTML/CSS/JS is saved on disk, only take extra Light/Dark + Mobile/Desktop screenshots (`screenshots/`) and record 10–15s `60 fps → 30 fps` H.264 MP4 clips (`videos/`, via CDP / `ffmpeg` / OBS, pressing real controls for ~230ms so M3E motion shows cleanly) for the **1–2 keepers** you want to showcase, then promote final assets to `docs/examples/<slug>/`.
5. **Future idea — live interactive showcase *(GitHub Pages, high-level only)*:**
   - Once we have a few keepers, we can publish a single static GitHub Pages showcase from this repo with a clean demo switcher / carousel (OpenAI-blog style) where visitors flip between **Without Skill** and **With Skill** live inside embedded `<iframe>` previews (or pop them full-screen). Because `.demos/` already keeps every build self-contained and static, promoting a winner later is just copying its folder into the Pages directory and adding an entry to the switcher — no need to design that site until after today's A/B screenshot pass.

---

## 4. Top 12 "Start Here" Picks

| # | App | Form Factor | Why it pops |
|---:|---|---|---|
| **1** | Antigravity phone app | `[Mobile]` | Action-heavy agent threads & approvals |
| **5** | Multi-agent desktop cockpit | `[Desktop]` | Dense panes with live agent status |
| **15** | Android launcher home screen | `[Mobile]` | Pixel widget grid & color harmony |
| **16** | Quick settings & notification shade | `[Mobile]` | Iconic Android tiles, sliders & containers |
| **17** | Pixel-style alarm clock & bedtime | `[Mobile]` | Huge `Google Sans Flex` type & tinted active state |
| **18** | Voice recorder | `[Mobile]` | Live waveform + transcript (Google Recorder vibe) |
| **21** | Linux desktop system settings | `[Desktop]` | Left rail navigation & dense control groups |
| **23** | Alternate YouTube app (Android) | `[Mobile]` | One-handed mobile video client without Shorts clutter |
| **24** | Distraction-free YouTube client | `[Desktop]` | Big desktop player, queue & subscriptions |
| **25** | Podcast player | `[Mobile]` | Bold now-playing transport, wavy scrubber & queue |
| **33** | Smart home room controls | `[Mobile]` | Thick brightness/thermostat sliders & quick scenes |
| **37** | Fitness Today tracker | `[Mobile]` | Fitbit-style tinted background & scroll-to-sheet cards |

*Instant swap-ins from the full list: `#50` Roommate chores & bills, `#26` Music player, `#34` Home Assistant tablet dashboard, `#35` Wireless earbuds companion, `#8` Postman-style API tester, and `#51` Flight tracker.*

---

## 5. Full Master Catalog — 58 Dead-Simple Prompts *(1 sentence each)*

### AI & Agents (7)
1. `[Mobile]` Build a Material 3 Expressive Antigravity phone app for checking agent threads and approving their next steps.
2. `[Mobile]` Design a Material 3 Expressive phone inbox that triages every coding agent's finished tasks, questions, and failures.
3. `[Mobile]` Build a Material 3 Expressive mobile code reviewer for reading diffs and approving pull requests on a phone.
4. `[Mobile + Desktop]` Create a Material 3 Expressive app for moving a coding session between my laptop and a cloud machine.
5. `[Desktop]` Build a Material 3 Expressive desktop cockpit for watching and steering several AI coding agents at once.
6. `[Desktop]` Design a Material 3 Expressive local LLM manager for downloading, running, and comparing models on my PC.
7. `[Mobile + Desktop]` Design a Material 3 Expressive AI chat app with voice input, saved chats, and easy sharing.

### Developer & Homelab Tools (7)
8. `[Desktop]` Build a Material 3 Expressive desktop API tester like Postman for sending requests and reading responses.
9. `[Mobile + Desktop]` Create a Material 3 Expressive monitor for CI builds and deploys that makes a failing build impossible to miss.
10. `[Mobile]` Design a Material 3 Expressive Tailscale-style app for seeing and connecting to all my devices on a private network.
11. `[Desktop]` Build a Material 3 Expressive homelab dashboard for keeping an eye on my servers and containers.
12. `[Desktop]` Build a Material 3 Expressive system monitor showing CPU, memory, disk, and which apps are hogging them.
13. `[Mobile + Desktop]` Create a Material 3 Expressive download queue for my home server that I can check from anywhere.
14. `[Desktop]` Design a Material 3 Expressive desktop Git client for staging changes, browsing history, and resolving merge conflicts.

### Android & Desktop System Screens (8)
15. `[Mobile]` Design a Material 3 Expressive Android launcher home screen with clock, weather, calendar, and music widgets.
16. `[Mobile]` Design a Material 3 Expressive Android quick settings panel and notification shade for a custom phone OS.
17. `[Mobile]` Build a Material 3 Expressive alarm clock app in the Pixel Clock style, with bedtime and gentle wake-up.
18. `[Mobile]` Make a Material 3 Expressive voice recorder app that shows a live waveform and transcript.
19. `[Mobile]` Design a Material 3 Expressive battery and screen time app for my Android phone.
20. `[Mobile]` Create a Material 3 Expressive weather app that tells me what to wear and when rain starts.
21. `[Desktop]` Build a Material 3 Expressive system settings app for a Linux desktop, covering display, sound, network, and appearance.
22. `[Desktop]` Build a Material 3 Expressive desktop file manager with a sidebar, previews, and drag-and-drop between folders.

### Media & Content Clients (10)
23. `[Mobile]` Build a clean Material 3 Expressive alternate YouTube app for Android with no Shorts and no clutter.
24. `[Desktop]` Design a distraction-free Material 3 Expressive YouTube web client with subscriptions, watch later, and a big player.
25. `[Mobile]` Build a Material 3 Expressive podcast app for following shows, downloading episodes, and picking up where I left off.
26. `[Mobile + Desktop]` Design a Material 3 Expressive music player with a bold now-playing screen, queue, and library.
27. `[Desktop]` Build a Material 3 Expressive desktop music player for my local FLAC library.
28. `[Mobile + Desktop]` Make a Material 3 Expressive Jellyfin-style app for browsing and watching my movie collection.
29. `[Mobile]` Create a cleaner Material 3 Expressive Reddit and Hacker News reader for browsing threads on my phone.
30. `[Mobile + Desktop]` Build a Material 3 Expressive read-it-later app for saving articles and reading them without ads or popups.
31. `[Mobile + Desktop]` Create a Material 3 Expressive photo gallery that groups my pictures by trips, people, and memories.
32. `[Desktop]` Design a Material 3 Expressive desktop app for browsing and launching my game library.

### Smart Home & Hardware (4)
33. `[Mobile]` Build a Material 3 Expressive smart home app for lights, thermostat, cameras, and door locks.
34. `[Desktop]` Make a Material 3 Expressive Home Assistant dashboard I could mount on a wall tablet.
35. `[Mobile]` Design a Material 3 Expressive companion app for my wireless earbuds with noise control.
36. `[Mobile + Desktop]` Build a Material 3 Expressive router app that shows every device on my Wi-Fi.

### Health & Fitness (5)
37. `[Mobile]` Build a Material 3 Expressive fitness tracker app showing my steps, sleep, and heart rate today.
38. `[Mobile]` Design a Material 3 Expressive running app that tracks my route, pace, and weekly progress.
39. `[Mobile]` Design a Material 3 Expressive gym app for logging my lifts and personal records.
40. `[Mobile]` Build a Material 3 Expressive sleep tracking app that explains last night in plain English.
41. `[Desktop]` Design a Material 3 Expressive desktop health dashboard showing my year of workouts, sleep, and weight.

### Communication & Productivity (8)
42. `[Mobile]` Build a Material 3 Expressive texting app like Google Messages, with lively group chats, reactions, and photos.
43. `[Desktop]` Design a calmer Material 3 Expressive desktop team chat client, like Discord without the noise.
44. `[Mobile + Desktop]` Create a Material 3 Expressive email app that gets me from a full inbox to zero quickly.
45. `[Mobile + Desktop]` Design a Material 3 Expressive notes app for quick capture on my phone and long writing on desktop.
46. `[Mobile + Desktop]` Build a Material 3 Expressive calendar app that makes a busy week easy to read at a glance.
47. `[Mobile]` Create a Material 3 Expressive to-do app for planning today and pushing the rest to later.
48. `[Mobile + Desktop]` Design a Material 3 Expressive password manager for finding, filling, and sharing logins quickly.
49. `[Mobile]` Create a Material 3 Expressive daily journal with photos, mood check-ins, and a look back at past entries.

### Everyday Life, Travel & Money (9)
50. `[Mobile]` Build a Material 3 Expressive roommate app for splitting chores and bills without the passive aggression.
51. `[Mobile]` Build a Material 3 Expressive flight tracker with Flighty energy for gate changes, delays, and boarding times.
52. `[Mobile]` Create a Material 3 Expressive transit app showing live train and bus departures from stops near me.
53. `[Mobile]` Design an ad-free Material 3 Expressive package tracker showing every delivery and when it arrives.
54. `[Mobile]` Build a Material 3 Expressive live sports scoreboard for following my teams' games in real time.
55. `[Mobile + Desktop]` Create a Material 3 Expressive trip planner for saving places on a map and building day-by-day itineraries.
56. `[Mobile]` Build a Material 3 Expressive grocery list and recipe app my whole household can share.
57. `[Mobile + Desktop]` Build a Material 3 Expressive subscription tracker showing what I pay monthly and what renews next.
58. `[Mobile + Desktop]` Create a Material 3 Expressive stock and crypto watchlist with simple charts and price alerts.
