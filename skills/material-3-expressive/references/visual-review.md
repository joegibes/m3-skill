# Review the rendered interface

## Inspect the first draft

Open the running screen at 390 × 844 and at desktop width in both themes. Open each distinct overlay. For a static app, substitute its selectors in the [capture command](../scripts/capture-views.py). Keep review images outside the delivered app.

```sh
uv run "<skill-dir>/scripts/capture-views.py" --file index.html --out "../review/before" --toggle "#appearance" --open "#tile" --overlay "#settings"
```

**Open the phone and desktop review images.** Enlarge the original frames to read the words at normal size. If a capture stops partway, repair the interaction and recapture the complete first draft before you change its design.

- Read the header, focal card and open sheet in order. Start each with its subject. Delete category eyebrows, subtitles and labels repeating an action or value. Keep the unit beside the reading it qualifies.
- Trace the focal subject, active items, commands and neutral surfaces in each theme. Check which colors actually appear when the screen opens. A swatch in the theme file only helps when an element uses it.
- Compare peers with long and short names. On desktop, look at the bottom of both columns together. If one runs out halfway down, move a whole group or give the collection a shared row. Compare the weakest control to the upstream example and implementation printed by the initializer. Inspect the same state in each, such as a held switch or a slider at its endpoint.

## Refine and compare

Make at least one visible improvement from that inspection. Capture the same states again with the same selectors, using `--out "../review/after" --before "../review/before"`. **Open both new review images.** Each row now pairs the same screen before and after. Name the difference you can see and check that the other theme still works. Repeat if the issue persists. For additional overlay layouts, use their own before and after directories.

## Exercise the controls

- Hold and release each kind of control. Inspect an intermediate frame for switch travel, a shape change or a state layer. The [motion sampler](../scripts/check-motion.py) can measure actual shapes, colors and positions.
- Drag the actual slider to each endpoint. Close the editor and read the resulting value, status and group total. Test each side of any threshold before reporting an activity such as heating or recording.
- For a command with a preview, start with different values for its affected settings. Compare the preview with every setting that actually changed. Then edit one of its values and restore that value. A control that claims to recognize matching settings must recognize them again. Compare values in the units exposed to the user. A one-shot command can simply show its effect on the affected items.
- Follow each secondary setting through to its promised effect. For a timer, observe elapsed time, advance the browser clock past the deadline and inspect the result. For controls that depend on one another, change the prerequisite while the dependent choice is active, then reopen both controls. Refine spacing or regroup existing content when a desktop column is short. Add a feature only when the product needs it and its behavior works.
- Watch overlays enter and exit. Start a pointer inside the sheet and release outside. The sheet should stay open. Dismiss from the scrim and repeat the main task after switching themes.

Open the delivered app with its own assets. Link the two reviewed drafts and identify the visible change and the controls exercised.
