# Anti-generic checklist

Generic output comes from unexamined defaults. Run this list before building (to avoid) and after screenshots (to detect). A "yes" is a flag, not a verdict: keep a pattern only if you can state the product reason.

## Colour

- Purple-to-blue or pink gradient as the default accent or hero background.
- Gradient text on headings.
- Pure black text on pure white with a single saturated accent and nothing else considered.
- Coloured glows, neon shadows or blurred blobs behind content.
- Colours with no named role (decorative hues that signal nothing).
- Dark mode made by inverting rather than designing surfaces.

## Surfaces and shape

- Glassmorphism (blur plus translucent white border) with no layered content behind it to justify it.
- Every container is the same rounded card with the same shadow.
- Bento grid used because it is fashionable, with equal-weight tiles and no reading order.
- Large radius everywhere regardless of component size.
- Borders, shadows and tints all applied at once to the same element.

## Typography

- Default system or single-weight font with no scale decisions.
- Uppercase, wide-tracked eyebrow label above every heading.
- Headings all the same size and weight; hierarchy built only by colour.
- Centered paragraphs longer than two lines; line length beyond about 75 characters.
- Emoji or "New" sparkle badges as decoration.

## Layout

- Hero: centered headline, subline, two buttons, then a floating screenshot, every time.
- Three equal feature cards with icon, title, sentence.
- Symmetry everywhere; no deliberate focal point or asymmetry.
- Uniform vertical spacing between every section (no rhythm).
- Sections defined only by background colour alternation.
- Testimonial row of identical avatars and quotes, logo wall with no context.

## Imagery and decoration

- Decorative particles, floating shapes, grid or noise backgrounds with no purpose.
- Stock illustration or 3D blobs unrelated to the product.
- Generic icon set used at one size for everything, icons that duplicate adjacent text.
- Mock UI screenshots with lorem ipsum or obviously fake data.

## Motion

- Everything fades up on scroll at the same distance and delay.
- Pulsing buttons, infinite bouncing arrows, auto-playing carousels.
- Parallax or scroll-jacking that fights native scrolling.
- Hover scale on every card; durations over 400 ms for UI feedback; no easing choice.
- No `prefers-reduced-motion` handling.

## Copy

- "Revolutionise", "seamless", "supercharge", "unlock" with no specifics.
- Button labels like "Get started" with no object when a clearer verb exists.
- Placeholder names (John Doe, Acme) in final output.

## Process smells

- No reference was looked at; no direction was named.
- Never ran the page, or only checked at one width.
- New component library added for one button.
- Tokens invented again beside an existing design system.

## Replace, do not just remove

For each flagged item, pick a purposeful alternative:

- Colour: derive from the product's domain and brand; assign roles; one accent at a time of emphasis.
- Surface: use spacing, tone steps, or a single hairline to separate; reserve shadow for floating layers.
- Type: choose a scale (for example a ratio between 1.2 and 1.333), two weights, one clear display moment.
- Layout: create one dominant element per view, let secondary content support it; vary density.
- Motion: tie each animation to a state change or spatial relationship, with consistent duration and easing tokens.
- Content: use real data shapes, specific verbs, and honest labels.

## Preserve what is strong

If the project already has a coherent, distinctive system, these rules apply only to gaps. Do not rewrite a working look to satisfy a checklist.
