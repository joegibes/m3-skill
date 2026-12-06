# First-pass sites

Download or clone the repository and open a site's `index.html` with the rest of its folder alongside it. GPT-6.2 Sol Medium and Gemini 4 Hydrogen Medium each built a Home Assistant dashboard. Quick Settings and Transit Departures came from fresh Gemini 4 Hydrogen Medium sessions, and Northlight Coffee Roasters came from a fresh GPT-6.1 Terra session. Their screenshots were captured in Chromium at 390 × 844 with local fonts loaded and network access disabled.

| Site | Product brief | Inspect |
| --- | --- | --- |
| Home Assistant Mobile (GPT-6.2 Sol Medium) | Smart home mobile dashboard with controls for thermostat, scenes, lights, fan speed, lock, and light/dark entity sheets | [Site files](home-assistant-mobile-sol/app/) · [Light](home-assistant-mobile-sol/with-light.png) · [Dark](home-assistant-mobile-sol/with-dark.png) |
| Home Assistant Mobile (Gemini 4 Hydrogen Medium) | The same dashboard brief, built with the hybrid modular skill (`vibrant 2025` theme, `0` lint warnings): thermostat hero, scenes, lights, door lock, and ceiling fan sheets | [Site files](home-assistant-mobile/app/) · [Light A/B](home-assistant-mobile/comparison-light.png) · [Dark A/B](home-assistant-mobile/comparison-dark.png) |
| Quick Settings (Gemini 4 Hydrogen Medium) | Mobile settings shade with brightness and volume sliders, tile toggles, media player with audio output sheet, and notifications | [Site files](quick-settings/) · [Screenshot](quick-settings.png) |
| Northlight Coffee Roasters (GPT-6.1 Terra) | A mobile landing page with a hero, a tasting reservation action, three selectable seasonal flights and a theme toggle | [Site files](northlight/) · [Screenshot](northlight.png) |
| Transit Departures (Gemini 4 Hydrogen Medium) | Live departure board with next-departure highlight, mode and stop filters, alert controls, and a departure detail sheet | [Site files](transit/) · [Screenshot](transit.png) |

The builders received the product brief and a path to the skill. They started in empty output folders. No previous design, feedback list or palette was included in the brief. Files in the published site folders match the runtime files produced by each session.

## Browser review

- **Home Assistant Mobile (Sol):** Ships the Expressive 2021 palette separating thermostat (`Heating` vs `Target`), rose scene previews, active lavender light cards, neutral off tiles, working entity sheets for thermostat, scenes, lights, fan, and lock, and verified light/dark capture sheets.
- **Home Assistant Mobile (Hydrogen):** Built with the hybrid modular architecture (`lint-m3e.mjs`: 0 errors / 0 warnings), pairing a vibrant cyan thermostat hero, connected scene buttons, tertiary active light tiles, segmented household rows, and pointer-safe `<dialog>` entity sheets with vertical-handle brightness & color-temperature sliders in light and dark modes.
- **Quick Settings:** Pairs Brightness (`76%`) and Volume (`60%`) vertical-handle sliders, six system toggles (`Wi-Fi`, `Bluetooth`, `Sound`, `Bedtime`, `Flashlight`, `Airplane`), a `Midnight City` media card with an audio output sheet, and notifications (`Morgan` inline reply/read/dismiss, `Design sync` event dialog, and `Timer`).
- **Northlight Coffee Roasters:** Lets a visitor select each flight, open the reservation form for that choice, and cancel or confirm a local reservation with light and dark theme support (`tests/browser-check.py` verified 22 distinct selection states, 10 during dialog entry, and 9 during dismissal).
- **Transit Departures:** Highlights the next departure (`3 min`, `Red Line → Union Square`) beside `Mode` (`All`, `Trains`, `Buses`) and `Nearby stops` filters, an upcoming departure list with `Alerts` and `Refresh`, and a detail sheet with a `Departure alert` switch, `Notify before` slider, and `Route stops` list.
