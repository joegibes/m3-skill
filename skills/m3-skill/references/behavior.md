# Behavior

## Commands and choices

A command applies once. A choice stays visibly selected after focus moves. “Low” can apply a preset or select a mode. If adjusting a slider overrides the preset, clear any selection that no longer matches.

Derive the summary, editor and dependent controls from the same state. Check both directions. Changing a preset should update the slider, and moving the slider should update the summary. Show observed status separately from the target. A requested temperature alone cannot tell you whether heating is active.

For immediate changes, close and reopen the sheet to check the value. For staged edits, verify that Cancel discards the draft and Save commits it. Use [Undo](components.md#snackbar) for reversible changes and [confirmation](components.md#dialog-and-sheets) for consequential ones.

## Loading, empty and error states

| State | Response |
| --- | --- |
| Brief wait, duration unknown | Delay `m3e-loading` to avoid flashing it on fast responses |
| Layout known | Use `m3e-skeleton` blocks at the final size |
| Progress measurable | Update `m3e-progress` and `aria-valuenow` together |
| Long wait, progress unknown | Show the current step when available. Avoid invented percentages |
| Empty collection | Offer the first useful action |
| No matches | Show the active filter and how to clear it |
| Failed request | Keep the input and explain how to recover in place |

Keep navigation available while a pane loads. Announce results away from focus with `aria-live="polite"`. Kit snackbars already announce changes.

## Time and live data

Background tabs throttle timers. Store a deadline and recalculate the display on each tick and when the tab becomes visible.

```js
let deadline = Date.now() + 5 * 60_000;
const left = () => Math.max(0, deadline - Date.now());
document.addEventListener("visibilitychange", render);
```

On pause, store the remaining time. On resume, rebuild the deadline. Test reaching zero while the tab is hidden. Snooze moves the reminder while preserving the event time. Refresh the same records twice to check for duplicates.

## Forms and focus

- Put field errors next to the [input](components.md#text-field-and-search). Preserve typed values and focus the first error on submit.
- Explain disabled actions where the person can see the reason.
- After removing an item, focus its neighbor or the empty state's action. After closing an editor, return to the opener if it still exists.
