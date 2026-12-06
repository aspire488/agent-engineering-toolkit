# Visual QA of rendered pages

Load when verifying any UI. Code that looks right can render wrong. Always inspect the page as a browser renders it.

## Procedure

1. Serve a production-like build when possible (dev servers hide minification, CSS ordering, and caching issues). Note URL, commit, and date.
2. Run `node scripts/visual-qa.mjs <url> --out qa-shots` (from the testing-qa skill directory). It writes `shot-375.png`, `shot-768.png`, `shot-1440.png`, prints horizontal overflow and console errors, and runs axe if installed. Exit code 1 means findings; 2 means setup problem (install Playwright as printed).
3. Open and actually view each screenshot. For long pages, also scroll-capture sections or take viewport-sized shots, since full-page images shrink details.
4. Repeat for each distinct template or route that changed, plus states: logged in/out, empty, error, loading, hover/focus, open menus, modals, and long content.
5. Compare against the design reference or the previous build when one exists; list differences rather than "looks fine".

## Viewport matrix

| Width | Represents | Also try |
|-------|-----------|----------|
| 320 | Smallest supported phones | zoom 200% and 400% equivalence |
| 375 | Typical phone | landscape 667x375 |
| 768 | Tablet portrait | 1024 landscape |
| 1440 | Laptop/desktop | 1920 wide; ultra-wide 2560 for max-width issues |

## Checklist

Layout
- No horizontal scrollbar at any width (`scrollWidth <= clientWidth`); no content cut off or overlapping; sticky/fixed bars do not cover content or anchors.
- Content has a sensible max width on large screens; no huge empty gaps or stretched images.
- Grids and flex rows wrap or stack properly; long words, URLs, and emails wrap or truncate intentionally.

Typography and colour
- Body text at least about 16px on mobile; line length comfortable; headings hierarchical.
- Text contrast meets the target (normal text 4.5:1, large text 3:1 for WCAG AA) including on images, gradients, hover, disabled and placeholder states; verify with a contrast checker, not by eye.
- Information is not conveyed by colour alone; focus and error states are visible.

Images, media, fonts
- Images sharp, correct aspect, no layout shift on load; alt text meaningful; no broken links or 404 assets (check network/console).
- Custom fonts load with a fallback and no invisible-text flash that hurts reading.

Interaction
- Tap targets reasonably large and spaced (about 44x44 CSS px recommended; WCAG 2.2 minimum is 24x24 with spacing exceptions).
- Hover-only content has a touch and keyboard equivalent.
- Menus, dialogs, accordions, forms: open, close with Escape, focus returns, error messages tied to fields.

Keyboard and focus
- Tab order follows visual order; focus indicator visible on every control; no keyboard trap; skip link works; modal traps focus only while open.

States
- Loading skeleton or spinner, empty state with guidance, error state with recovery, success feedback, disabled state.

Preferences
- `prefers-reduced-motion` removes large animations; dark mode (if supported) has legible contrast; print stylesheet if relevant.

Console and network
- No console errors or warnings you cannot explain; no failed requests; no mixed content; no unexpected third-party calls.

## Reporting

For each viewport list: pass/fail per checklist group, the specific defects with selector or location, screenshot path, and fix status. State what was not checked (other browsers, real devices, screen readers).

## When the script cannot run

Playwright missing and cannot be installed: use the host's browser automation if present, or ask the user to run the install command. If no rendered inspection was possible, say the visual check was not performed; do not substitute reading the CSS.

## Visual regression (optional)

Use Playwright `toHaveScreenshot()` or a hosted service for pixel baselines on stable components. Mask dynamic regions (dates, ads), fix fonts and viewport, run in the same container image for baselines, and review diffs by eye before updating baselines.
