# Modal bottom sheets and basic dialogs

Open the [upstream dialog examples](../vendor/material-web/docs/components/dialog.md) and [open/close handling](../vendor/material-web/source/dialog/internal/dialog.js) for baseline dialogs. For a bottom sheet use the local sheet anatomy and dismissal behavior below.

## Modal bottom sheet

Open secondary controls while preserving the main screen and its state. Use a native dialog opened by `showModal()`, aligned to the bottom edge, up to 640dp wide. Fill with surface-container-low and on-surface text. Round only the top corners to 28dp. Apply the scrim token at 32% to the backdrop. Keep the content scrollable at short viewport heights.

Use `<dialog class="m3e-sheet" data-scrim-dismiss>` with the installed [shared UI script](../assets/m3e-ui.js). The script checks that the same pointer pressed and clicked outside the same open dialog. Open it from the entity control with `showModal()`. Copy the grip's whole `<form method="dialog">` from the recipe. Its submit button closes the containing sheet natively, including when the screen has several sheets. Keep editor fields outside that form. Keep the switch input and thumb mounted while their value changes so the release animation can finish.

The optional centered grip is a 32×4dp on-surface-variant pill inside a 48×48dp button. Activate it to change detent or dismiss. The [working sheet](../assets/recipes/settings.html) dismisses on grip activation, Escape, or a scrim tap. For a scrim tap, both the pointer press and the click must land outside the sheet’s border box so tapping its padding or dragging across its edge keeps it open. Translate it vertically on entry and exit, keeping the bottom edge covered as it settles. The duration follows spatial motion tokens and reduced motion. Opening reads the current values, editing updates the shared model, and dismissal returns to the opener. [Material bottom sheet specifications](https://m3.material.io/components/bottom-sheets/specs)

## Basic dialog

Use a centered basic dialog for a focused decision, with a headline, supporting copy as needed and explicit actions. Use surface-container-high with on-surface text, level 3 elevation, 28dp corners, 24dp content padding and a 32% scrim. Typical width is 280–560dp with room around the dialog. At small sizes allow content to wrap or scroll. Use a tonal action pair where a neutral button would disappear into the container.

The [confirmation recipe](../assets/recipes/commands.html) uses a form with method=dialog. Only the confirm result clears the items. Reset the return value on each open so Escape after a previous confirmation cannot repeat the action. [Material dialog specifications](https://m3.material.io/components/dialogs/specs)
