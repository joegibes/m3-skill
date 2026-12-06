# Compact screens, type and icons

Give the phone screen one title and place its appearance action on the same line. Start the task directly below, on a surface whose edges or tone distinguish it from the page. Keep related content together as columns collapse. Choose a card, rows or buttons according to what each group does. [Cards, rows and commands](cards-and-tiles.md)

## Write the content in reading order

Compose the first header as a title and its working action. Copy that structure from the starter. A departures app can open with “Departures” beside the theme action, followed by “York” and “08:42” in the content pane. Apply the same rule to each card and sheet. Start with its subject or control. Remove uppercase category labels above a name when the name, icon or control already identifies it. If the title needs a clearer noun, rewrite the title itself.

1. Identify the subject or value people came to see. Give that item the strongest type. Place its unit beside the number. Use aligned body text for readings people compare, and title or label type for the names they scan.
2. Read the heading and first item aloud together. Under “Departures”, “08:42 · York” already identifies a departure. “Departure details”, “Scheduled departure” and “View journey information” add three lines before the reader learns anything new. Keep “Platform 3” if the traveler needs it. Retain requested editorial content and real consequences, errors and instructions.
3. Use a single label for each action. An icon beside text should clarify the action or identify the object. Only give the icon its own button shape when it performs a separate action. Omit subtitles, decorative symbols and invented metadata.
4. Inspect the longest label and largest expected value at phone width in the actual font. Small buttons use label-large at 14px/20px. Let command buttons wrap as whole controls. When a connected choice and its check cannot fit, use radio rows. Keep the chosen item's details close to it. Reserve bottom navigation for three to five working peer destinations.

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
