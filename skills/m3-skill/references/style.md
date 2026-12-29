# Style

## Choose the emphasis

Give the screen a recognizable purpose even with the title covered. Match the emphasis to the task.

| Task | Lead with | Keep quiet |
| --- | --- | --- |
| Monitor a value | Current reading in `m3e-focal-value`, unit alongside | Target, history and supporting readings |
| Choose among peers | A connected group or segmented list with a clear selection | Shared labels and repeated actions |
| Control playback | A wide play button among smaller controls | Secondary commands |
| Browse artwork | The work itself, with room to see it | Chrome and metadata |

`m3e-role-surface` pairs a primary container with its foreground. Use `data-role="secondary"` or `"tertiary"` for a different pair. If the strongest color lands on a passive panel while the main control disappears, shift the emphasis to the control.

## Type

- The kit uses Google Sans Flex for brand type and Roboto Flex for plain type. Apply both the [font and axes tokens](tokens.md) for emphasized text.
- Keep comparable values aligned with `font-variant-numeric: tabular-nums`. Check the longest real value with its unit at phone width. Use `clamp()` for oversized type.
- Use sentence case. Let weight identify a selection or unread item without adding another label.

## Shape

- For nested surfaces, subtract the padding from the outer radius. A 28px `xl` pane with 12px padding fits 16px `lg` items. Use small corners where adjoining items meet.
- Use a shape change to show selection. The kit already does this for toggle buttons and tiles.
- Clip the image alone so text, shadows and focus rings stay intact. Try `--m3e-shape-` with `arch`, `slanted`, `gem`, `sunny`, `clover-4-leaf`, `soft-burst`, `flower`, `puffy` or `cookie-9-sided`. List all names with `rg -o -- '--m3e-shape-[\w-]+:' shapes.css`.

```css
.avatar { clip-path: var(--m3e-shape-cookie-9-sided); }
```

Use product imagery where the subject matters. For actions, use [Material Symbols](components.md#buttons) and check that the font renders the icon.

## Words

Name each thing once. On an Alarms page, skip “Your alarms”. Supporting text should convey a fact people need to act, such as “Tomorrow, 7 am”. Distinguish a setting from an observation (“Set to 21°”, “Inside 19°”). Name the action on its button and use the same term in confirmation.

## If it looks generic

| Symptom | Try |
| --- | --- |
| Looks like earlier Material 3 | Use connected choices, emphasized type, a larger main button or a 28px pane around segmented rows |
| Everything is one pale tint | Give the lead area `primary-container` and reserve `tertiary` for a small contrasting accent |
| Every item is a separate card | Use `list-segmented` for peers and group them on one pane |
| Every region has a border | Separate groups with spacing and surface tones |
| Selection disappears after a press | Keep an explicit selected state with a distinct fill, shape or check |
| All controls compete | Reserve the strongest fill or largest size for the main action |
