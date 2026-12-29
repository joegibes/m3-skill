# Components

Use these examples with the bundled CSS and `m3e.js`. The script enhances controls added later too. Wire the product action and update dependent values in your code.

- [Which control](#which-control)
- [Buttons](#buttons) · [Icon buttons](#icon-buttons) · [Button groups](#button-groups) · [Split button](#split-button) · [FAB](#fab)
- [Selection controls](#selection-controls) · [Chips](#chips) · [Slider](#slider)
- [Text field and search](#text-field-and-search)
- [List](#list) · [Card](#card) · [Setting tile](#setting-tile)
- [Menu](#menu) · [Dialog and sheets](#dialog-and-sheets) · [Snackbar](#snackbar) · [Tooltip](#tooltip)
- [App bar](#app-bar) · [Navigation](#navigation) · [Tabs](#tabs) · [Toolbar](#toolbar)
- [Progress and loading](#progress-and-loading) · [Badge and divider](#badge-and-divider)

See [more components](components-more.md) for date and time pickers, scroll fields, carousels, FAB menus and rich tooltips.

## Which control

| The person wants to | Use |
| --- | --- |
| Run a command | Button; icon button if the icon is unmistakable |
| Run the main command of a whole screen | FAB, or one large filled button |
| Run a command that has variants | Split button |
| Pick one of 2 to 5 short options | Connected button group. It replaces the old segmented button |
| Pick one of many, or options with explanations | Radio list, or a select field |
| Turn a setting on or off, at once | Switch |
| Mark items in a list or form | Checkbox |
| Filter results | Filter chips |
| Set a value where the position matters more than the number | Slider, with the value shown |
| Set an exact number | Text field, or a scroll field |
| Scan records or settings | List |
| Browse subjects with images or summaries | Cards |
| Make a quick choice near the trigger | Menu |
| Edit details and keep the context | Bottom sheet on phones, side sheet on wide screens |
| Confirm something serious | Dialog |
| Hear that something worked, or undo it | Snackbar |

A setting has one control. Do not offer the same choice as both buttons and cards.

## Buttons

```html
<button type="button" class="btn btn-filled btn-sm"><span class="md-icon" aria-hidden="true">add</span>Add item</button>
```

- Color: `btn-filled` (main action, ideally one per area), `btn-tonal`, `btn-elevated`, `btn-outlined`, `btn-text`.
- Size: `btn-xs` 32px, `btn-sm` 40px (the default choice), `btn-md` 56px, `btn-lg` 96px, `btn-xl` 136px. Large sizes are for a single hero action.
- `btn-square` gives square corners. Buttons change shape when pressed.
- Toggle: add `aria-pressed="false"`. The kit flips it and fires `change`.
- Links that look like buttons are `<a class="btn …" href>`.
- A pressed state that is *not* a toggle should not have `aria-pressed`.

Use any [Material Symbol](https://fonts.google.com/icons?icon.set=Material+Symbols) name inside `.md-icon`. `--md-icon-fill: 1` fills it, `--md-icon-size` sizes it.

## Icon buttons

```html
<button type="button" class="icon-btn icon-btn-tonal icon-btn-sm" aria-label="Edit" data-tooltip="Edit"><span class="md-icon" aria-hidden="true">edit</span></button>
```

Color: `icon-btn-filled`, `-tonal`, `-outlined`, `-standard`. Same five sizes. `icon-btn-narrow` and `icon-btn-wide` change the width; a wide one works well for play or the main item in a toolbar. The name goes in `aria-label`, and does not change when toggled: the state is in `aria-pressed`.

## Button groups

**Standard**: related commands or toggles. The pressed button widens and its neighbors give way.

```html
<div class="btn-group btn-group-standard" role="group" aria-label="Playback">
  <button type="button" class="icon-btn icon-btn-tonal icon-btn-md" aria-label="Previous"><span class="md-icon" aria-hidden="true">skip_previous</span></button>
  <button type="button" class="icon-btn icon-btn-filled icon-btn-md icon-btn-wide" aria-label="Play"><span class="md-icon" aria-hidden="true">play_arrow</span></button>
  <button type="button" class="icon-btn icon-btn-tonal icon-btn-md" aria-label="Next"><span class="md-icon" aria-hidden="true">skip_next</span></button>
</div>
```

Play and pause swap the icon and the `aria-label`; that is a command, not a toggle.

**Connected**: one choice out of a few. Use radios, so that arrow keys and forms work.

```html
<div class="btn-group btn-group-connected m3e-fill" role="radiogroup" aria-label="Period">
  <label class="btn btn-tonal btn-sm"><input type="radio" name="period" value="day" checked>Day</label>
  <label class="btn btn-tonal btn-sm"><input type="radio" name="period" value="week">Week</label>
  <label class="btn btn-tonal btn-sm"><input type="radio" name="period" value="month">Month</label>
</div>
```

For several at once, use `type="checkbox"` and `role="group"`. `m3e-fill` stretches the group across its row. Keep one color style within a group. If the longest label does not fit at 360px, use a radio list.

## Split button

```html
<div class="split-btn">
  <button type="button" class="btn btn-filled btn-sm">Send</button>
  <button type="button" class="btn btn-filled btn-sm" popovertarget="send-menu" aria-haspopup="menu" aria-label="More send options"></button>
</div>
<div class="menu" id="send-menu" popover role="menu">
  <button type="button" class="menu-item" role="menuitem"><span class="menu-item-content">Schedule send</span></button>
</div>
```

The arrow is drawn by the kit; leave the second button empty.

## FAB

```html
<button type="button" class="fab fab-primary-container"><span class="md-icon" aria-hidden="true">edit</span>Compose</button>
```

Color: `fab-primary`, `-secondary`, `-tertiary`, or each with `-container`. Size: none 56px, `fab-md` 80px, `fab-lg` 96px. Leave out the text and add `aria-label` for an icon-only one. The kit does not position it: use `position: fixed`, 16px from the edge on phones and above the navigation bar. One per screen, for creating or the main task.

## Selection controls

```html
<label class="row">Wi-Fi <input type="checkbox" role="switch" class="switch" checked></label>
<label><input type="checkbox" class="checkbox"> Remember me</label>
<label><input type="radio" class="radio" name="plan"> Monthly</label>
```

Plain inputs, so lay the label out with flex. Read `checked`, listen for `change`, set `indeterminate` as usual. A switch applies at once. If there is a Save button, use a checkbox.

## Chips

```html
<button type="button" class="chip" aria-pressed="false">Nearby</button>
<button type="button" class="chip chip-with-leading-icon"><span class="md-icon" aria-hidden="true">event</span>Add to calendar</button>
```

With `aria-pressed` it is a filter; without, an assist or suggestion. Others: `chip-elevated` for use over images, `chip-with-avatar`. Chips offer optional shortcuts. The main action is a button.

## Slider

```html
<label for="volume">Volume</label> <output id="volume-value">60%</output>
<input type="range" id="volume" min="0" max="100" value="60">
```

The kit adds the track and handle. Update the separate readout on `input` so it follows the drag.

```js
const volume = document.querySelector("#volume");
const readout = document.querySelector("#volume-value");
function showVolume() {
  readout.value = volume.value + "%";
  volume.ariaValueText = readout.value;
}
volume.addEventListener("input", showVolume);
showVolume();
```

- `data-size`: `sm`, `md`, `lg`, `xl` for a thicker track. Without it, 16px.
- `data-centered` fills from the middle, for balance or a plus/minus value.
- `data-labeled` shows the value above the handle while dragging. Set `aria-valuetext` for units; the bubble shows the same text.
- `data-native` leaves the input alone.
- Setting `input.value` in code repaints the track without firing `input`. Call `showVolume()` after a programmatic change.

## Text field and search

```html
<label class="m3e-field"><input name="email" type="email" placeholder=" " autocomplete="email" required><span>Email</span><small>We only use this for receipts</small></label>
<label class="m3e-field" data-variant="outlined"><textarea placeholder=" "></textarea><span>Notes</span></label>
<label class="m3e-field"><select><option>Celsius</option><option>Fahrenheit</option></select><span>Units</span></label>
<label class="m3e-search"><span class="md-icon" aria-hidden="true">search</span><input type="search" placeholder="Search settings" aria-label="Search settings"></label>
```

The control comes first, then its label. `placeholder=" "` makes the label float. For an error, set `aria-invalid="true"` and put the fix in `<small>`. An outlined field cuts the line behind its label with the page color; on another surface set `--m3e-field-surface` to it.

For contained search, group results in rounded surfaces on the page. Start with 24px margins and shrink to 12px on focus.

## List

```html
<ul class="list list-segmented">
  <li><button type="button" class="list-item">
    <span class="list-item-leading"><span class="md-icon" aria-hidden="true">wifi</span></span>
    <span class="list-item-content">Network<span class="list-item-supporting-text">Home</span></span>
    <span class="list-item-trailing"><span class="list-item-trailing-text">5 GHz</span><span class="md-icon" aria-hidden="true">chevron_right</span></span>
  </button></li>
  <li><label class="list-item">
    <span class="list-item-content">Airplane mode</span>
    <span class="list-item-trailing"><input type="checkbox" role="switch" class="switch"></span>
  </label></li>
  <li><div class="list-item list-item-static"><span class="list-item-content">Storage<span class="list-item-supporting-text">42 of 128 GB</span></span></div></li>
</ul>
```

- `list-segmented` is the Expressive look: each row has a fill, 2px gaps and rounded outer ends.
- Segmented rows are `surface`, made for a `surface-container` pane. If the list sits directly on the page, set `.your-list .list-item { --container-color: var(--md-sys-color-surface-container); }`.
- The whole row is one `<button>`, `<a>` or `<label>`. If a row needs two actions, use `list-item-static` with real buttons in the trailing slot.
- Selected row: add the class `checked` with `aria-current="true"`. The class `checked` on an option in a radio or checkbox list works the same way.
- `list-item-overline` goes above the title. `list-item-avatar` is a round image or initials.

## Card

```html
<article class="card card-filled"><h3>Lisbon</h3><p>12 to 16 May</p></article>
<article class="card card-outlined"><button type="button" class="card-btn" aria-label="Open Porto"></button><h3>Porto</h3></article>
```

`card-filled`, `card-outlined`, `card-elevated`. Add your own padding. `card-btn` makes the whole card clickable; do not put more buttons in that card. A set of similar settings or records is a list, not a stack of cards.

## Setting tile

```html
<button type="button" class="m3e-tile" aria-pressed="true"><b>Focus</b><span>On</span></button>
```

Like Android quick settings. It toggles like a button; update the state text on `change`. `data-role="secondary"` or `"tertiary"` changes the active color.

## Menu

See the split button for the markup. `popovertarget` on any button opens it next to that button. Arrow keys, Home, End, Escape and closing after a choice are built in. `menu-vibrant` uses tertiary colors. Extra slots: `menu-item-leading`, `menu-item-trailing`, `menu-item-supporting-text`. Mark a selected option with `checked` and `role="menuitemradio" aria-checked="true"`. Use `<hr class="divider">` between groups.

## Dialog and sheets

```html
<dialog class="m3e-dialog" id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete album?</h2>
  <p>The 24 photos stay in your library.</p>
  <form method="dialog" class="m3e-actions">
    <button class="btn btn-text btn-sm" value="cancel">Cancel</button>
    <button class="btn btn-filled btn-sm" value="delete">Delete</button>
  </form>
</dialog>

<dialog class="m3e-sheet" id="details" data-scrim-dismiss aria-labelledby="details-title">
  <form method="dialog"><button class="m3e-sheet-grip" aria-label="Close"></button></form>
  <h2 id="details-title">Light</h2>
</dialog>
```

Open with `showModal()`. Set `dialog.returnValue = ""` before opening, then read it on `close`; otherwise Escape repeats the last answer. `data-scrim-dismiss` closes on a tap outside. Use it on sheets, and not on a dialog that needs an answer.

`m3e-side-sheet` is the same from the side, for filters or details on wide screens. A side panel that stays open beside the content is a normal pane, not a dialog.

Name the action on the button ("Delete"), not "OK". Prefer undo over asking.

## Snackbar

```js
M3E.snackbar("Album deleted", { action: "Undo", onAction: restore });
```

One short line. It sits above the navigation bar and leaves by itself, so nothing essential goes here. Errors that need action belong on the page.

## Tooltip

`data-tooltip="Archive"` on an icon button, with the same text as its `aria-label`. Do not hide needed information in it.

## App bar

```html
<header class="app-bar app-bar-sm">
  <div class="app-bar-leading"><button type="button" class="icon-btn icon-btn-standard icon-btn-sm" aria-label="Back"><span class="md-icon" aria-hidden="true">arrow_back</span></button></div>
  <div class="app-bar-title-wrapper"><h1 class="app-bar-title">Library</h1></div>
  <div class="app-bar-trailing"><button type="button" class="icon-btn icon-btn-standard icon-btn-sm" aria-label="Search"><span class="md-icon" aria-hidden="true">search</span></button></div>
</header>
```

Make it `position: sticky; top: 0; z-index: 1`. It changes color on scroll by itself, also inside a scrolling pane. For `app-bar-md` and `app-bar-lg`, put leading and trailing in `app-bar-top-row` and the title in `app-bar-bottom-row`. Without back or menu, `m3e-title-row` is simpler.

## Navigation

Three to five main destinations. Bottom bar on phones, rail from 600px. `m3e-shell` switches between them.

```html
<div class="m3e-shell">
  <nav class="nav-rail nav-rail-vertical nav-rail-align-top" aria-label="Main">
    <div class="nav-rail-items">
      <a class="nav-rail-item nav-rail-item-vertical nav-rail-item-active" aria-current="page" href="#home"><span class="nav-rail-item-content"><span class="nav-rail-item-indicator"><span class="nav-rail-item-icon"><span class="md-icon" aria-hidden="true">home</span></span></span><span class="nav-rail-item-label">Home</span></span></a>
    </div>
  </nav>
  <main></main>
  <nav class="nav-bar nav-bar-vertical" aria-label="Main">
    <a class="nav-bar-item nav-bar-item-active" aria-current="page" href="#home"><span class="nav-bar-item-content"><span class="nav-bar-item-icon-container"><span class="nav-bar-item-icon"><span class="md-icon" aria-hidden="true">home</span></span><span class="nav-bar-item-badge">3</span></span><span class="nav-bar-item-label">Home</span></span></a>
  </nav>
</div>
```

Move both the `-active` class and `aria-current` when the view changes; the `app` starter shows how. Single-screen tools have no navigation bar.

Expanded rail (220 to 360px, icon beside label): `nav-rail nav-rail-expanded nav-rail-horizontal`, with `nav-rail-item-horizontal` on the items. It replaces the navigation drawer. `nav-rail-header` holds a FAB or menu button above the items.

## Tabs

```html
<div class="tabs" role="tablist" aria-label="Trip">
  <button type="button" class="tab" role="tab" aria-selected="true" aria-controls="flights"><span class="md-icon" aria-hidden="true">flight</span><span class="tab-label">Flights</span></button>
  <button type="button" class="tab" role="tab" aria-selected="false" aria-controls="hotels"><span class="md-icon" aria-hidden="true">hotel</span><span class="tab-label">Hotels</span></button>
</div>
<section id="flights" role="tabpanel">…</section>
<section id="hotels" role="tabpanel" hidden>…</section>
```

Selection, arrow keys and showing panels are built in. The list fires `change` with `event.detail.tab`. Icons are optional. `tabs-secondary` is for a second level inside a page.

## Toolbar

```html
<div class="toolbar toolbar-vibrant toolbar-horizontal" role="toolbar" aria-label="Text style">
  <button type="button" class="icon-btn icon-btn-standard icon-btn-sm" aria-label="Bold" aria-pressed="true"><span class="md-icon" aria-hidden="true">format_bold</span></button>
  <button type="button" class="icon-btn icon-btn-standard icon-btn-sm" aria-label="Italic" aria-pressed="false"><span class="md-icon" aria-hidden="true">format_italic</span></button>
</div>
```

Actions for the current view. It replaces the bottom app bar. `toolbar-standard` or `toolbar-vibrant`; `toolbar-horizontal`, `toolbar-vertical` (floating), or `toolbar-docked`. Position it yourself. Do not show it together with a navigation bar.

## Progress and loading

```html
<div class="m3e-progress" data-wavy role="progressbar" aria-label="Upload" aria-valuenow="60" style="--value: 60"></div>
<span class="m3e-loading" role="progressbar" aria-label="Loading"></span>
```

Update `--value` and `aria-valuenow` together. `data-size="thick"` is 8px, `data-wavy` is the Expressive wave: good for media and one main task, too busy for many rows. `m3e-loading` is for short waits of unknown length, and `data-contained` gives it a background.

## Badge and divider

`<span class="badge badge-large">12</span>`, or an empty `<span class="badge" role="img" aria-label="Unread"></span>` for a dot. `<hr class="divider">`; prefer space or a surface change.
