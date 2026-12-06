# First-pass sites

Download or clone the repository and open a site's `index.html` with the rest of its folder alongside it. Gemini 4 Hydrogen Medium and GPT-6.2 Sol Medium each built a Home Assistant dashboard. Quick Settings, Northlight and Union Station came from fresh GPT-6.1 Terra sessions. Their screenshots were captured in Chromium at 390 × 844 with local fonts loaded and network access disabled.

| Site | Product brief | Inspect |
| --- | --- | --- |
| Home Assistant Mobile (Gemini 4 Hydrogen Medium) | Smart home mobile dashboard for thermostat, lights, scenes, and household entities with light/dark entity sheets | [Site files](home-assistant-mobile/app/) · [Light](home-assistant-mobile/with-light.png) · [Dark](home-assistant-mobile/with-dark.png) |
| Home Assistant Mobile (GPT-6.2 Sol Medium) | The same dashboard brief, with controls for thermostat, lighting, fan speed and scenes | [Site files](home-assistant-mobile-sol/app/) · [Light](home-assistant-mobile-sol/with-light.png) · [Dark](home-assistant-mobile-sol/with-dark.png) |
| Quick Settings | Mobile settings toggles, brightness, actionable message and calendar notifications, theme toggle | [Site files](quick-settings/) · [Screenshot](quick-settings.png) |
| Northlight Coffee Roasters | A mobile landing page with a hero, a tasting reservation action, three selectable seasonal flights and a theme toggle | [Site files](northlight/) · [Screenshot](northlight.png) |
| Union Station | A mobile departure board with a sample timetable, rail and bus selection, times, destinations and a theme toggle | [Site files](transit/) · [Screenshot](transit.png) |

The builders received the product brief and a path to the skill. They started in empty output folders. No previous design, feedback list or palette was included in the brief. Revisions were made to the skill between runs. Files in the published site folders were compared byte for byte with the builders' original output.

## Browser review

Quick Settings' twelfth run rendered its brightness track at 24px high, its handle at 4 × 44px and both gaps at 6px. The endpoint measured 4px. The tile names and states rendered at 14px/20px, with weights of 500 and 400 respectively. Reply opened an inline composer and showed the submitted message. Mark as read updated the message, View event revealed the calendar entry and Dismiss updated the count. Each notification action had a target at least 48px high. Toggling a tile produced eight distinct visible states with normal motion and two with reduced motion.

Northlight's tenth run let a visitor select each flight, open the reservation form for that choice, cancel, or confirm a local reservation with a name, date and guest count. Light and dark themes worked with storage access denied. Frame capture recorded 22 distinct selection states, 10 during dialog entry and 9 during dismissal with normal motion. Reduced motion reached the same final states.

Union Station's ninth run switched between distinct rail and bus schedules and placed the theme control on the same row as the station name. Its selection transition produced 23 distinct visible states. The timetable is sample data.
