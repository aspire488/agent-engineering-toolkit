# Responsive

Design the narrow layout as a first-class layout, not a squeezed desktop.

## Approach

- Mobile-first CSS: base styles for small screens, enhance with `min-width` queries.
- Set breakpoints where content breaks, not at device names. Typical starting points can be adjusted: around 640, 768, 1024, 1280 px.
- Prefer intrinsic sizing: `clamp()` for type and spacing, `minmax()`, `auto-fit` grids, `max-width` containers, `min()`.
- Use container queries for components that live in several contexts.
- Always include `<meta name="viewport" content="width=device-width, initial-scale=1">`. Never disable zoom.

## Fluid type and spacing

Use `clamp(min, preferred, max)` with a `rem` component so user font settings still scale it. Keep body text at least 16 px. Test that headings do not wrap into awkward single words on 320 px.

## What usually changes

| Desktop | Narrow |
|---|---|
| Side navigation | Top bar plus drawer, or bottom nav for 3 to 5 primary destinations |
| Multi-column grid | Single column in reading order |
| Wide data table | Priority columns, horizontal scroll with sticky first column, or card list |
| Hover tooltips | Tap-friendly disclosure; do not hide critical info behind hover |
| Split layouts | Stacked with the primary content first |
| Large hero imagery | Cropped art-directed variant via `<picture>` or `object-position` |

## Touch and input

- Targets at least 44 by 44 CSS px (24 px absolute minimum per WCAG 2.2 target size, with spacing).
- Keep primary actions within thumb reach on phones; avoid fixed bars that cover content or fight the keyboard.
- Use correct `type`, `inputmode`, `autocomplete` on form fields.
- Do not depend on hover, right-click or drag as the only way to do something.

## Viewport units and safe areas

Use `dvh`/`svh` for full-height sections on mobile browsers whose toolbars resize. Respect `env(safe-area-inset-*)` for fixed edges. Avoid `100vh` traps.

## Media

- Responsive images: `srcset` and `sizes`, explicit width and height (or `aspect-ratio`) to prevent layout shift, `loading="lazy"` below the fold.
- Video: do not autoplay with sound; provide poster and controls.

## Overflow and long content

Check for horizontal scroll at 320 px. Use `min-width: 0` on flex and grid children that contain long text; `overflow-wrap: anywhere` for URLs; test German-length labels and very long names.

## Preferences and environment

Test `prefers-reduced-motion`, `prefers-color-scheme`, `prefers-contrast`, forced colors, 200 percent zoom and 400 percent reflow (content usable at 320 CSS px width), landscape phone, and a browser with large default font size.

## Verification pass

1. Screenshot at 320 (stress), 390, 768, 1024, 1440, 1920.
2. Drag the window width slowly; look for jumps, clipped content, awkward gaps.
3. Navigate by keyboard at narrow and wide widths; menu opens, closes, traps focus correctly.
4. Rotate to landscape on a small viewport.
5. Throttle network and CPU once; check layout shift and perceived load.
6. Confirm no information or action exists only at one size.
