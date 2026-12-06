# Review the rendered interface

1. Open the runnable first draft. Wait for local fonts to load. Capture and **view** the actual pixels at the target phone width (390×844 by default) and desktop (e.g. 1440×900), in both light and dark. Inspect open sheets, dialogs and selected states in context. Keep first-draft captures outside the shipping assets.
2. At normal size, identify the focal subject, where the page body starts, which colors carry meaning, and whether labels, readings and corners communicate different levels. Read the repeated items aloud. Can the name and one current value identify each item? Which words repeat the heading, restate a value or decorate an action? Inspect a long name beside a short one. Look for equally prominent rectangles, loose alignment, a single tint across every region, and icons that suggest nonexistent actions. Compare the weakest component to the matching Material or Material Web example.
3. **Make at least one visible refinement** to the actual page based on that critique. Name the observed problem and the change. Recapture the same views and states, inspect the images side by side and repeat if the issue persists.
4. Exercise each visible control. Drag sliders near both ends, reopen edits, switch themes, press and release a choice, and watch overlays enter and exit. After applying a preset, change one affected value manually and check that the old preset no longer appears current. Start a pointer inside an open sheet, release outside, and confirm the sheet stays open. Inspect an intermediate motion frame. The [motion sampler](../scripts/check-motion.py) can measure actual shapes, colors and positions with the page’s selectors. Confirm the delivered artifact opens with its assets and report the verified path, before/after screenshots and the refinement that improved it.

For a static site, the [capture helper](../scripts/capture-views.py) takes matching phone and desktop pictures in both themes. Run it once per draft with a separate output directory. Substitute the real selectors. Use a separate subdirectory for each additional overlay layout so its captures stay available. Open and compare the resulting images.

```sh
uv run "<skill-dir>/scripts/capture-views.py" --file index.html --out "../review/before" --toggle "#appearance" --open "#tile" --overlay "#settings"
```
