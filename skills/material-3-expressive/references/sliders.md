# Sliders

Choose a slider for a bounded numeric setting. Give the user its value and unit. Copy the range input, rail, two track pieces, vertical handle and end stop from the [settings recipe](../assets/recipes/settings.html) and the value mapping from [settings.js](../assets/recipes/settings.js). The horizontal recipe uses one CSS pixel per dp. Set `data-size` on the wrapper.

| Size | Track height | Handle width × height |
| --- | ---: | ---: |
| xs (default) | 16dp | 4 × 44dp |
| s | 24dp | 4 × 44dp |
| m | 40dp | 4 × 52dp |
| l | 56dp | 4 × 68dp |
| xl | 96dp | 4 × 108dp |

The native input supplies dragging, step rounding, arrow keys and Home/End. The transparent thumb has the same width as the painted one. The visual thumb center travels between 2px and width minus 2px. On every input or model update, set `--m3e-position` to `100 * (value - min) / (max - min)` percent, with max greater than min. Compute these quantities in the same direction as the native input.

Paint the active track and handle in primary. Paint the remaining track in secondary-container. End the active piece 6dp before the handle edge and start the inactive piece 6dp beyond it. Clamp either piece to zero when it runs out of space. Putting an uninterrupted gradient behind the handle fills those gaps.

Measure the inactive track against the surrounding surface in both themes. Below 3:1, draw a visible endpoint at the far end. This recipe always includes a 4dp on-secondary-container dot clipped to the remaining inactive piece. At maximum the handle marks the endpoint. Interior ticks denote discrete steps and serve a different purpose. For a range, each thumb needs its own value and input behavior. A centered slider measures from its neutral value.

Try a low value, a middle value and a near-maximum value. At each, check both gaps, the endpoint and whether the label agrees with the input. [Material slider specifications](https://m3.material.io/components/sliders/specs) · [Usage](https://m3.material.io/components/sliders/guidelines)
