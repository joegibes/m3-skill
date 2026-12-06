# App-owned contracts and screen states

The M3E tokens, component CSS, and shared UI helper (`m3e-ui.js`) provide visual styling, spring motion, theme switching, and safe sheet backdrop dismissal. The application owns everything that gives the screen meaning and reliability.

## Ownership contract

| Layer | Provided by M3E kit | Owned by the application |
| --- | --- | --- |
| **Accessible names** | Focus rings, hit targets, `aria-hidden` on decorative spans | Visible labels, `aria-label` on icon-only buttons, `<label for>` associations, dialog `aria-labelledby` |
| **State transitions** | Resting/pressed/selected styling and spring transitions | Persisting values, updating `aria-pressed` / `aria-checked` / `data-active` in place without remounting nodes |
| **Derived status copy** | Typography scale and role colors | Separating configured target ("Set to 21°") from active measurement ("Inside 19°" / "Heating"), and deriving counts from the same state |
| **Layout transitions** | `.m3e-pane`, `.m3e-row-group`, `.m3e-connected-group` | Adapting columns and detail panes across window-size breakpoints without clipping labels |
| **Form validation** | Error role tokens (`error`, `on-error`, `error-container`) | Validation rules, inline field errors, and preserving user input on failure |

## Mandatory screen states

Never leave a silent blank pane when data is absent, slow, or failing:

1. **Loading**: Use an indeterminate loading indicator for short waits (`< 5s`) and a determinate progress indicator when completion `%` is known. Keep the screen title and primary shell stable.
2. **Empty**: Explain why the collection or view is empty and provide one direct action to populate or reset filters (for example, "No matching items" + "Clear filter").
3. **Error / retry**: Show an inline message at the source of the failure using `error-container` / `on-error-container` (or `error`) paired with a clear recovery button ("Retry"). Preserve any unsaved user edits.
