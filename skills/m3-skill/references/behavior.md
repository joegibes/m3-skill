# Behavior

The kit provides looks and control behavior. The meaning of each value belongs to your code.

## One source of truth

Keep state in one object and draw everything from it: the row, the open sheet, the total, the snackbar text. Update existing elements rather than rebuilding them, or their animations restart.

- **A command** changes data once: "Clear", "Low / Medium / High" presets. It has no selected state.
- **A choice** stays: a mode, a sort order, a filter. It shows what is selected, also after focus has moved on.
- A preset that affects several settings changes all of them, and leaves unrelated ones alone.
- Describe what is true. "Heating" needs a current temperature below the target. Volume 0 is "Muted" even if the speaker is on.

## Loading, empty, error

| State | Show |
| --- | --- |
| Under 200ms | Nothing |
| Short, unknown | `m3e-loading` where the content will be. Title and navigation stay |
| Known layout | `m3e-skeleton` blocks of the final size |
| Known progress, or over 5 seconds | `m3e-progress` with a number or a step |
| Empty, first use | One sentence and the action that fills it |
| Empty, no matches | Name the filter and offer to clear it |
| Error | What happened and "Retry", in place. Keep what the person typed |

Prefer doing something at once and offering Undo over a spinner or a question.

## Time

Store moments as timestamps and calculate what you show. A timer is a deadline, not a counter: background tabs slow down `setInterval`.

```js
let deadline = Date.now() + 5 * 60_000;
const left = () => Math.max(0, deadline - Date.now());
document.addEventListener("visibilitychange", render);
```

Pausing stores the remaining time; resuming sets a new deadline. Handle zero. Snoozing moves the reminder and leaves the event's own time alone.

## Notifications and quick settings

- At most three actions, each of which works here. Reply opens a field in place, focuses it and adds the text to the conversation.
- Mark unread with weight and a dot, and remove both when it is read. A strong color on every card hides which one is new.
- Quick settings are `m3e-tile` toggles with a short state: "On", "Connected". Brightness and volume are sliders in the same pane.

## Forms

- Check a field when the person leaves it, not on every key. Say how to fix it, next to the field.
- Do not disable the submit button without a reason in view. Let people press it, then focus the first problem.
- Set `autocomplete`, `inputmode` and the right `type`.

## Keyboard and screen readers

The kit handles focus rings, menus, tabs and dialogs. You handle:

- One `<h1>`, and headings in order. Landmarks (`<main>`, `<nav aria-label>`).
- A name on every icon-only control. `aria-hidden="true"` on decorative icons, since their text is the icon's name ("chevron_right").
- After an item is removed or a view changes, put focus somewhere sensible.
- `aria-live="polite"` for results that appear away from the focus. Snackbars already have it.
