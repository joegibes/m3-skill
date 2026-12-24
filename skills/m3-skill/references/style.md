# Style

Material 3 Expressive is Google's answer to screens that all look the same. In its studies people found the main action up to four times faster, because size, color and shape pointed at it. The gain came from contrast between loud and quiet, not from decorating everything.

## Pick the moment

Before styling, finish this sentence: *someone opens this screen to ___*. That thing gets the emphasis. Then use two or three of these on it, and leave the rest plain:

| Tool | For example |
| --- | --- |
| Size | The temperature in `display-lg`, everything else in body and title |
| Color | The only `primary-container` area on the page |
| Shape | A cookie-shaped cover among plain rounded rows |
| Space | More room around it than between any other groups |
| Motion | It morphs when its state changes |

If you squint at the screenshot and three things compete, remove emphasis from two.

## Type

- Google Sans Flex (`brand`) for display and headlines. Roboto Flex (`plain`) for controls and reading.
- Emphasized styles are for the title, the key value and selected or unread items. If all text is emphasized, none is.
- Put the unit next to the number, smaller. Align numbers that people compare with `font-variant-numeric: tabular-nums`.
- Large text needs `text-wrap: balance`, and `clamp()` so that it fits at 360px. Keep reading text to 40 to 60 characters per line.
- Sentence case for every label. No all-caps.

## Shape

Contrast makes shape work: round next to square, large next to small.

- Outer containers `xl` (28px), items inside `lg` (16px), joined edges `xs` (4px). Nested corners look right when the inner radius equals the outer minus the padding.
- A selected item can take a different shape from its neighbors. The kit does this for buttons, lists and tiles.
- Use the 35 Material shapes for images, avatars and one hero element:

```css
.avatar { clip-path: var(--m3e-shape-cookie-9-sided); }
```

  Names include `circle`, `pill`, `arch`, `slanted`, `gem`, `pentagon`, `sunny`, `very-sunny`, `cookie-4-sided` (also 6, 7, 9, 12), `clover-4-leaf`, `clover-8-leaf`, `burst`, `soft-burst`, `flower`, `puffy`, `ghostish`, `heart`. `shapes.css` has the full list.
- `clip-path` also cuts off shadows, focus rings and overflowing text. Put it on the picture, never on the button around it.
- Shapes in the background that mean nothing are clutter.

## Words

- Name the thing once. If the page says "Alarms", the list does not need the heading "Your alarms".
- Start each card with its subject. A second line has to add a fact: "Order ready" helps, "Manage your orders" does not.
- Buttons say what happens: "Reserve table". Keep the same word in the confirmation.
- Say what is set and what is happening separately: "Set to 21°", "Inside 19°, heating".

## Images

Use real images when the brief supplies them or the subject needs them. Otherwise a few large shapes in theme colors read better than a fake photo. Do not draw icons or product outlines by hand; use Material Symbols.

## If it looks generic

| Symptom | Try |
| --- | --- |
| Rows of equal cards | One leading item in its own size, the rest in a list |
| Everything is one pale tint | A larger role difference: `primary-container` for the lead, tertiary for one accent |
| Title, paragraph and button left, image right | A full-width colored stage, or a very large headline over the content |
| Lines and borders everywhere | Remove them; use surface tones and space |
| Looks like old Material (2021) | `list-segmented`, connected groups, emphasized type, larger buttons, 28px panes |
| Loud and tiring | Return all but one emphasized area to `surface-container` |
