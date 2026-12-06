# Typography

Type carries most of an interface. Decide it deliberately and encode it as tokens.

## Choosing families

- Define roles first: display (headlines), text (body, UI), mono (code, tabular data). Many products need only one family with two or three weights.
- Pair by contrast of structure (for example a serif display with a neutral sans body) or use one family with a wide weight and width range. Avoid pairing two similar sans families.
- Prefer variable fonts when licence allows: one file, fine weight control. Check licence for web embedding; self-host to avoid third-party requests where privacy or speed matters.
- System font stacks are a legitimate, fast choice for tools and dense UI; give them a considered scale and weight to avoid looking default.
- Check language coverage (Latin extended, other scripts), numerals (tabular, lining), and rendering at small sizes.

## Scale

- Pick a base (usually 16 px) and a ratio between about 1.125 and 1.333 for UI, larger for marketing. Generate steps, then round and prune to 6 to 8 sizes.
- Name by role (`text.caption`, `text.body`, `text.title`, `text.display`) rather than only `xl`.
- Use fluid sizing (`clamp`) for display sizes; keep body fixed or nearly so.
- Respect user settings: define sizes in `rem`; never block zoom.

## Line height and measure

- Body: line height about 1.4 to 1.6; headings about 1.05 to 1.3; tighter as size grows.
- Measure: 45 to 75 characters for reading (`max-width: 65ch`); shorter for narrow columns.
- UI labels and table text can be tighter, but keep rows tall enough for touch targets.

## Weight and style

- Use few weights (for example 400, 500, 600/700). Hierarchy from size and weight together, not weight alone.
- Italic and small caps sparingly; avoid synthetic bold or italic (load real styles).
- Letter spacing: slightly negative on large display text, neutral on body, positive on small all-caps (and use all-caps rarely).
- Uppercase labels only where they carry meaning; avoid as default decoration.

## Numbers and data

- Tabular figures for columns of numbers and timers (`font-variant-numeric: tabular-nums`).
- Right-align numeric columns; keep decimals consistent; use units.
- Monospace only where alignment or code needs it.

## Loading and performance

- Limit to 2 families and a few files; subset to needed ranges; use `woff2`.
- `font-display: swap` or `optional` per tolerance for layout shift; preload only the critical file; use a metric-matched fallback (size-adjust, ascent and descent overrides) to reduce shift.
- Avoid icon fonts for UI icons; use inline SVG.

## Accessibility

- Minimum body size 16 px equivalent; avoid long text below 14 px.
- Contrast 4.5:1 for body, 3:1 for large text.
- Do not use light weights at small sizes or on busy backgrounds.
- Do not set text in images; support text spacing overrides without clipping; support 200 percent zoom and 400 percent reflow.
- Avoid justified text and long italic or all-caps passages.
- Set `lang` attributes; support right-to-left with logical properties.

## Token example

```
font.family.text, font.family.display, font.family.mono
font.size.{caption,body,title,heading,display}
font.weight.{regular,medium,strong}
font.leading.{tight,snug,normal}
font.tracking.{tight,normal,wide}
```

## Audit questions

How many families, sizes, weights are in use versus defined? Are sizes in a consistent ratio? Do headings skip levels visually or semantically? Is line length controlled? Do numbers align? Do fonts load without a jump?
