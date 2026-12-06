# Screenshot analysis

Capture, then read the screenshot like a critic. Use your browser or screenshot tool. Prefer real computed values (devtools) over eyeballing when you can.

## Capture set per site

1. First view at 1440 wide (above the fold, no scroll).
2. One mid-page or dense-state view.
3. 390 wide first view; one menu or navigation state on mobile.
4. One interaction state if cheap: hover, focus ring, open menu, validation error, empty state.
5. Optional: 768 wide, and dark mode if offered.

Name files `<site>-<viewport>-<state>.png`. Note the date.

## The checklist

**Hierarchy.** Squint test: what do you see first, second, third? Is there one clear focal point per view? How is emphasis made (size, weight, colour, space, position)?

**Typography.** Families and roles (display, body, mono). Size scale and ratio between levels. Line height and measure (characters per line) for body. Weight contrast. Letter spacing on large and small text. Is the font identifiable and licensed (system, open, commercial)? Check computed `font-family`, `font-size`, `line-height`.

**Colour.** Count distinct hues. Neutral temperature (warm, cool, pure grey). Number and role of accents. How colour signals state (success, danger, selection). Contrast of body text and of secondary text. Dark mode: true black or lifted surfaces? Pull a few real values.

**Layout and grid.** Container width, column count, gutters, alignment axes. Where does it break symmetry on purpose? Spacing rhythm (base unit?). Density: compact, comfortable or airy, and does it fit the task? Whitespace as structure or as filler?

**Shape and depth.** Radius family, border vs shadow vs tonal separation, dividers, elevation levels. Is it consistent?

**Motion.** What moves, why, how long, which easing. Is motion on load, scroll, hover or state change? Does it explain something or just decorate? Does content remain usable if it fails or if reduced motion is on?

**Interaction.** Affordances, hover and focus clarity, feedback speed, keyboard path, form behaviour, empty/error/loading states, navigation model.

**Responsive.** What reorders, collapses or hides at narrow widths? Touch target size. Is mobile a designed layout or a squeezed desktop? Tables and long content handling.

**Content and voice.** Headline style, label clarity, microcopy tone, density of text. Does copy carry the design?

**Craft details.** Alignment, optical corrections, icon consistency, image treatment, favicon and meta polish.

**Failures.** Always list 2 or more weaknesses (low contrast, janky motion, unclear CTA, layout shift, inaccessible focus). Great sites still have them; naming them prevents copying them.

## Turning observations into principles

Observation: "Pricing page uses one filled button, rest are text links."
Principle: "Reserve the filled style for the single next step per view."
Test form: could you apply it to a screen that looks nothing like the source? If not, it is a layout, not a principle; rewrite it.

## Measurements worth taking

- Body font size and line height; heading ratio.
- Container max width; main grid columns; base spacing unit.
- Primary text and background contrast ratio.
- Number of font families and weights loaded.
- Animation durations and easings from computed styles.
- Whether layout shifts while loading.

## Hygiene

Do not describe a site you did not open. If a view failed to capture, say so. Do not store screenshots of personal data or logged-in content.
