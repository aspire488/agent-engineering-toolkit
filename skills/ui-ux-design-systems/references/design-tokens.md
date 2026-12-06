# Design tokens

A token is a named design decision. Keep names about role, values swappable.

## Layers

1. **Primitive**: raw values with no meaning (`blue-600`, `space-4`, `radius-2`).
2. **Semantic**: roles that components use (`color.text.default`, `color.surface.raised`, `color.border.subtle`, `color.accent.default`, `color.focus.ring`).
3. **Component** (optional): per-component overrides (`button.primary.bg`). Add only when semantic tokens cannot express it.

Components reference semantic or component tokens only. Themes remap semantic tokens to different primitives.

## Naming

`category.role.variant.state` in dot or kebab form: `color.text.muted`, `color.accent.hover`, `space.4`, `radius.control`, `motion.duration.fast`. Avoid names that encode appearance when a role is available (`text-gray` vs `text-muted`). Avoid numbering that implies order you will break (use steps in a consistent 50 to 950 style ramp only for primitives).

## Colour

- Neutral ramp: 10 to 12 steps, tinted slightly toward the brand temperature.
- Brand/accent ramp: one primary, optionally a secondary; 8 to 10 steps.
- Status ramps: success, warning, danger, info with background, border and text roles.
- Semantic roles: `surface.{base,raised,overlay,inset}`, `text.{default,muted,subtle,inverse,link}`, `border.{default,subtle,strong}`, `accent.{default,hover,active,subtle,on}`, `status.*`, `focus.ring`, `selection`.
- Pair every background token with a guaranteed readable "on" token.
- Verify contrast per pair, per theme: body text 4.5:1, large text and non-text UI 3:1. Use a contrast tool and record results.
- Do not rely on colour alone for state; add shape, text or icon.
- Prefer perceptually uniform colour spaces (OKLCH) when generating ramps so steps look even; ship values in a format your browser targets support, with fallbacks.

## Light and dark

- Define dark as its own mapping of semantic tokens, not an inversion. Elevated surfaces get lighter in dark mode; avoid pure black plus pure white text (soften both).
- Reduce chroma of large saturated areas in dark mode; recheck contrast.
- Implement via a data attribute or class on the root plus `prefers-color-scheme` default; persist user choice; set before first paint to avoid flash.
- Support `color-scheme` meta and CSS property so native controls match.

## Type, space, shape

- Type scale: see [typography](typography.md).
- Space: base 4 px with scale (0, 1, 2, 3, 4, 6, 8, 12, 16 times the base) or 8 px; use `rem` where the user's font size should scale spacing.
- Radius: 3 to 5 steps (none, control, container, pill); assign by role (`radius.control`, `radius.card`).
- Border width: hairline and standard.
- Elevation: 3 to 4 levels, each combining shadow plus surface tone; reserve for floating layers.
- Z-index: named layers (base, sticky, dropdown, overlay, modal, toast).

## Motion tokens

`motion.duration.{instant,fast,base,slow}` (for example 100, 160, 240, 360 ms), `motion.easing.{standard,enter,exit}`. Reduced motion sets durations near zero and removes transforms. See the frontend-engineering motion reference for usage guidance.

## Focus and states

Tokens for `focus.ring.color`, `width`, `offset`; opacity or tone for disabled; consistent hover, active, selected and invalid colours. Focus indicator at least 3:1 against both the element and the page background.

## Formats and tooling

- Source of truth: one file. Common choices: CSS custom properties, a JSON file following the Design Tokens Community Group draft shape (`$value`, `$type`, `$description`), or the framework's theme config. Pick what the repo already uses.
- If a build step exists (a token transformer), generate CSS variables, platform outputs and docs from the source; never hand-edit generated files.
- Expose tokens in code as CSS variables so any framework and any theme can consume them.
- Keep an example file for reference: [tokens.example.json](../assets/tokens.example.json).

## Responsive tokens

Use fluid values (`clamp`) for type and large spacing; breakpoints as tokens only if your tooling needs them; container widths as tokens.

## Process

1. Inventory existing values; cluster near-duplicates.
2. Choose the smallest set that covers real usage.
3. Map old values to tokens; list leftovers.
4. Introduce tokens with aliases so migration is incremental.
5. Add lint or review rules that flag raw colours, sizes and shadows in component code.
6. Render a sample page in both themes; inspect.

## Smells

Hex codes in components; two tokens with the same value and different names and no reason; a token per component for everything; `primary-blue` renamed to something else when brand changes; dark mode made by filters; tokens documented but unused.
