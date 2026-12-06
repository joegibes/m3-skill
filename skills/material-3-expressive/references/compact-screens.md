# Compact screens, type and icons

At phone width, build the first row around the object people came to use. Give a utility one screen title and put its theme action in the same row. A brand masthead earns its space on an editorial site or a multi-destination product with its own identity. The Material Web catalog uses a compact product bar because it connects many documentation pages. Its large article title introduces the subject once.

## Compose from content

- Lead with the subject, a meaningful image or value, and the next action. For an earbud companion, a device name, L/R/case battery readings, and a noise-mode selector can carry the entire screen. For a coffee tasting, the roaster, the flights and the reservation action carry it. A generic greeting or promise adds no operating information.
- Group the content under the screen title onto surfaces with a visible change in tone. Keep a group label, its current value and its controls together when columns collapse.
- On each card, use 16px/24px title-medium for the setting and 14px/20px body-medium for a distinct value. Set 16px padding and align text starts. Use actual numbers with tabular numerals. Spend headline or display type on the main value. These are starting roles for this layout.
- Small buttons use label-large (14px/20px, weight 500). Center the line box and optional icon together. Try the longest label, including any selected check, at 360px. Use shorter accurate labels, drop redundant icons, or use a radio list if the row cannot fit. Avoid forced line breaks inside commands and tiny all-caps overlines.
- Before adding a line of copy, identify what would be lost if it disappeared. Keep a consequence, value, distinction, necessary instruction or requested editorial content. Omit all subtitles, repeated headings, slogans, speculative timestamps, and “ready” captions. On a departures list the times already supply the information; omit “Scheduled time” beside the heading. Reserve chips for an actual chip interaction.
- Use a bottom navigation bar only for three to five implemented peer destinations. Each switches content and retains a clearly visible selection. A single view and its settings overlay need no destination bar. Put secondary actions by the content they change. Keep a label and destination identity distinct from a command.
- A trailing icon is an action when it has its own hit target. For one actionable row, put a plain chevron inside that row if the destination needs a cue. Keep informative icons uncontained and next to the value they identify. Omit decorative waves, stars, asterisks, and starbursts around labels. A shape that reads like an icon button must perform an independent action.
- For selectable records with details, keep the selected item and its details near one another at phone width. Use one concise subject or route as a focal point. A scheduled event, a revised time and a reported delay should agree. If a status changes, update its icon, text, paired color and detail content from the same record.

## Use the provided Material Symbols Rounded

Use any valid Material Symbol name with data-icon. The packaged common actions use masks; other names render with the bundled Rounded font. To write the ligature explicitly, use `<span class="m3e-glyph" aria-hidden="true">flight_takeoff</span>`. Use actual Material symbol names. The font and the common masks below ship in every scaffold. Both options work offline.

The component CSS loads [offline symbol masks](../assets/icons/symbols.css). The setup script copies them and their Apache license into the output. A mask inherits currentColor, works offline and stays legible in both themes. Use the button recipe's next-action label and update it with the glyph on a theme change.

```html
<button type="button" class="m3e-icon-button" aria-label="Switch to dark theme">
  <span class="m3e-symbol" data-icon="dark_mode" aria-hidden="true"></span>
</button>
```

Available names include `light_mode`, `dark_mode`, `settings`, `tune`, `close`, `add`, `remove`, `check`, `delete`, `edit`, `chevron_right`, `arrow_back`, `alarm`, `schedule`, `bedtime`, `headphones`, `earbuds`, `volume_up`, `coffee`, `local_cafe`, `favorite`, `play_arrow`, `pause`, `search`, `menu`, `home` and `calendar_month`. Each also has an individual SVG under assets/icons, e.g. [settings](../assets/icons/settings.svg). Defaults are 24px on an icon button. Use the component's icon-size token for other sizes. Decorative icons are hidden from assistive technology. Name the interactive element.

Use a licensed product image for an identifiable model. For a generic device, one official symbol, an honest battery diagram, or a simple flat illustration is enough. Do not invent product hardware contours, draw replacement sun/moon/settings symbols or use Unicode glyphs as icons. For branded editorial artwork, a few large shapes with a recognizable silhouette read better at phone size than small simulated details.
