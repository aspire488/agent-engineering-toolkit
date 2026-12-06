# Layout and composition

## Start from reading order

Write the intended order of attention for each view: 1) focal element, 2) supporting content, 3) next action. Layout exists to enforce this order. If two elements compete for first, demote one.

## Hierarchy tools (use two or three, not all)

Size, weight, colour value (not only hue), position, whitespace around, contrast of shape, motion. Whitespace is the cheapest and strongest: group related things closely, separate unrelated things generously (proximity before borders).

## Grid and structure

- Pick one container strategy: a max width with fluid gutters, or full-bleed with inner constrained content. State it.
- Use a column system you can explain (for example 12 columns desktop, 4 on mobile). Let key elements break the grid on purpose, once or twice.
- Align to shared axes: left edges of headings, body and controls should line up; avoid near-misses of a few pixels.
- Prefer CSS Grid for two-dimensional layout, Flexbox for one-dimensional rows, `gap` over margins, `minmax()`, `auto-fit` and container queries over many media queries.

## Spacing rhythm

- One base unit (4 or 8 px) and a short scale. Use larger steps between sections, smaller within components.
- Vary section padding with purpose (a hero or a break may breathe more); do not make everything identical.
- Optical alignment: icons next to text, large type, and rounded shapes may need small nudges.

## Density

Match density to the task. Dashboards, tables and tools want compact rows with strong alignment; reading and onboarding want generous measure and leading; marketing wants clear pacing. Offer a density option for data-heavy tools when users live in them.

## Composition patterns that avoid sameness

- Asymmetric split: dominant content on one side, quiet support on the other.
- Typographic hero: scale and weight do the work; image is optional.
- Sticky context with scrolling detail (side nav, summary rail).
- Rows of unequal weight: one large item, several small, ordered by importance.
- Editorial flow: varied column widths, pull quotes, captions aligned to a baseline.
- Product-in-context: show real UI at honest scale rather than a floating mock.
- Full-width band as a deliberate pause between dense sections.

Choose by content: a pattern must make the content easier to scan, not just look different.

## Type in layout

- Body: 16 px minimum, line height about 1.5, measure 45 to 75 characters.
- Headings: tighter line height (about 1.1 to 1.25), limit line count, avoid orphans (`text-wrap: balance` for headings, `pretty` for paragraphs where supported).
- Align text left for reading; center only short, isolated lines.

## Surfaces and edges

Separate regions in this order of preference: spacing, tonal difference, hairline border, shadow. Use shadow for elements that actually float (menus, dialogs). Keep one radius family per component size.

## States and edge content

Design the empty, loading, error, long-text, many-items and zero-permission cases in the layout. Long names truncate or wrap by decision; numbers use tabular figures where they align in columns.

## Imagery

Crop for emphasis, keep aspect ratios stable (reserve space), give every image purpose and alt text. Prefer real product imagery and honest data over decorative filler.

## Quick composition review

1. Squint: is there one focal point?
2. Cover the content: do the shapes still show a hierarchy?
3. Are the 3 most important things the biggest or most contrasted?
4. Does spacing group things correctly without borders?
5. Is any element there only because "pages usually have it"?
