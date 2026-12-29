# Tokens

Use these in custom CSS. Each name below exists in the kit. An undefined name makes the whole declaration do nothing.

## Color: `--md-sys-color-*`

| Group | Roles |
| --- | --- |
| Accents (`primary`, `secondary`, `tertiary`, `error`) | `X`, `on-X`, `X-container`, `on-X-container` |
| Fixed roles for primary, secondary and tertiary [can vary by theme](color.md#dark-mode-and-contrast) | `X-fixed`, `X-fixed-dim`, `on-X-fixed`, `on-X-fixed-variant` |
| Surfaces | `surface`, `surface-dim`, `surface-bright`, `surface-container-lowest`, `-low`, `surface-container`, `-high`, `-highest` |
| On surfaces | `on-surface`, `on-surface-variant`, `outline`, `outline-variant` |
| Reversed | `inverse-surface`, `inverse-on-surface`, `inverse-primary` |
| Other | `scrim`, `shadow` |

The generated theme also has `--md-custom-color-{success,warning}`, each with `on-`, `-container` and `on-…-container`. There is no `background`, `on-background` or `surface-variant` role any more.

## Type: `--md-sys-typescale-[emphasized-]{display,headline,title,body,label}-{lg,md,sm}`

Each is a complete `font` value. The emphasized styles also have rounder letters, set by `-axes`. Tracking matters on `display-lg` and on small text.

```css
h1 {
  font: var(--md-sys-typescale-emphasized-headline-md);
  font-variation-settings: var(--md-sys-typescale-emphasized-headline-md-axes);
}
```

| Role | Large | Medium | Small | Weight, then emphasized |
| --- | --- | --- | --- | --- |
| Display | 57/64 | 45/52 | 36/44 | 400, 500 |
| Headline | 32/40 | 28/36 | 24/32 | 400, 500 |
| Title | 22/28 | 16/24 | 14/20 | large 400, 500; others 500, 700 |
| Body | 16/24 | 14/20 | 12/16 | 400, 500 |
| Label | 14/20 | 12/16 | 11/16 | 500, 700 |

Families: `--md-ref-typeface-brand` (Google Sans Flex) and `--md-ref-typeface-plain` (Roboto Flex).

## Shape: `--md-sys-shape-corner-*`

`none` 0, `xs` 4, `sm` 8, `md` 12, `lg` 16, `lg-increased` 20, `xl` 28, `xl-increased` 32, `xxl` 48, `full`.

For a pill that changes shape, use half its height (`calc(var(--h) / 2)`) and not `9999px`. From 9999px the corner stays fully round for almost the whole animation, then snaps.

The 35 Material shapes are `--m3e-shape-*` clip paths; see [style](style.md#shape).

## Space: `--md-sys-space-*`

The number is a percentage of 8px: `25` 2px, `50` 4px, `75` 6, `100` 8, `125` 10, `150` 12, `175` 14, `200` 16, `250` 20, `300` 24, `400` 32, `450` 36, `500` 40, `600` 48, `700` 56, `800` 64, `900` 72.

## Elevation: `--md-sys-elevation-shadow-0` to `-5`

Prefer a different surface tone over a shadow. Shadows are for things that float: FAB 3, menu 2, dialog 3.

## Motion

- Springs: `--md-sys-motion-spring-{fast,default,slow}-{spatial,effects}`, each with a matching `-duration`.
- Transitions: `--md-sys-motion-easing-{standard,emphasized}[-accelerate|-decelerate]`, `--md-sys-motion-duration-{short,medium,long,extra-long}{1..4}`.

When to use which: [motion](motion.md).

## Change one component

Kit components read their own short variables. Set them on the element, or on a class of yours:

```css
.reading .btn { --container-color: var(--md-sys-color-on-primary-container); --label-text-color: var(--md-sys-color-primary-container); }
```

The usual ones are `--container-color`, `--container-shape`, `--label-text-color` and `--icon-color`; sliders use `--active-track-color`, `--inactive-track-color` and `--handle-color`. Search `material-web.css` for the class to see the rest.
