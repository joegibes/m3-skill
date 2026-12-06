# Sliders

For range behavior, inspect the [upstream slider examples](../vendor/material-web/docs/components/slider.md) and the input handling in [the slider implementation](../vendor/material-web/source/slider/internal/slider.js). Use the Expressive measurements below for the visible rail and handle.

Open Google's original [common measurements diagram](../assets/figures/slider-measurements.png) and [XS–XL size diagram](../assets/figures/slider-sizes.png) offline. The 4dp endpoint dot sits 6dp from the trailing edge measured to its center. The two gaps beside the thumb are each 6dp measured edge to edge.

Choose a slider for a bounded numeric setting. Give the user its value and unit. Copy the range input, rail, two track pieces, vertical handle and end stop from the [settings recipe](../assets/recipes/settings.html) and the value mapping from [settings.js](../assets/recipes/settings.js). The horizontal recipe uses one CSS pixel per dp. Set `data-size` on the wrapper.

In a standalone starter that loads [m3e-ui.js](../assets/m3e-ui.js), `<input type="range" aria-label="Volume" data-size="m">` automatically gets the same anatomy. Use the explicit markup for framework-owned DOM and custom directional controls. A bare browser slider outside an enhanced page uses the browser's round thumb.

| Size | Track height | Handle width × height | Outer track corner |
| --- | ---: | ---: | ---: |
| xs (default) | 16dp | 4 × 44dp | 8dp |
| s | 24dp | 4 × 44dp | 8dp |
| m | 40dp | 4 × 52dp | 12dp |
| l | 56dp | 4 × 68dp | 16dp |
| xl | 96dp | 4 × 108dp | 28dp |

The native input supplies dragging, step rounding, arrow keys and Home/End. The painted 4dp handle narrows to 2dp while pressed and returns to full width on release. Its touch area and center stay in place. The visual thumb center travels between 2px and width minus 2px. On every input or model update, set `--m3e-position` to `100 * (value - min) / (max - min)` percent, with max greater than min. Compute these quantities in the same direction as the native input.

Round only the two outer ends to the size in the table. The two edges facing the thumb use 2dp corners. The gap stays open while dragging. [Material slider measurements](https://m3.material.io/components/sliders/specs) · [Google implementation](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Slider.kt)

Paint the active track and handle in primary. Paint the remaining track in secondary-container. End the active piece 6dp before the handle edge and start the inactive piece 6dp beyond it. Clamp either piece to zero when it runs out of space. Putting an uninterrupted gradient behind the handle fills those gaps.

Measure the inactive track against the surrounding surface in both themes. Below 3:1, draw a visible endpoint at the far end. This recipe always includes a 4dp on-secondary-container dot clipped to the remaining inactive piece. At maximum the handle marks the endpoint. Interior ticks denote discrete steps and serve a different purpose. For a range, each thumb needs its own value and input behavior. A centered slider measures from its neutral value.

Try a low value, a middle value and a near-maximum value. At each, check both gaps, the endpoint and whether the label agrees with the input. [Material slider specifications](https://m3.material.io/components/sliders/specs) · [Usage](https://m3.material.io/components/sliders/guidelines)
