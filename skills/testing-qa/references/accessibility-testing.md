# Accessibility testing

Load when adding a11y checks or reporting on accessibility. Target level is normally WCAG 2.2 AA unless the project states otherwise.

## What automation can and cannot do

Automated engines (axe-core, Pa11y/HTML_CodeSniffer, Lighthouse a11y audit) detect only a portion of real issues (missing names, contrast of static text, invalid ARIA, duplicate ids, missing alt, label association). They cannot judge whether alt text is meaningful, focus order makes sense, error messages are understandable, or a custom widget works with assistive technology. Treat a clean scan as "no automatically detectable violations found", never as compliance.

## Automated setup

- **Playwright + axe:** `npm i -D @axe-core/playwright`
```
import AxeBuilder from '@axe-core/playwright';
const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag22aa']).analyze();
expect(results.violations).toEqual([]);
```
Run per page and per important state (menu open, modal open, error shown, form invalid). Exclude third-party widgets only with a written reason.
- **Component level:** `jest-axe` / `vitest-axe`, `cypress-axe`, Storybook a11y addon.
- **Pa11y / pa11y-ci:** `npx pa11y <url>`; a URL list in CI.
- **Lighthouse:** accessibility category as a smoke test.
- Triage: fix violations, record "incomplete/needs review" items for manual follow-up, do not silence rules globally.

## Manual keyboard walkthrough (every key flow)

1. Put the mouse away. Start at the top; press Tab repeatedly.
2. Every interactive element is reachable, in a logical order matching the visual layout; nothing focusable is hidden or off-screen.
3. Focus indicator always visible with sufficient contrast; not removed by `outline: none` without a replacement.
4. Enter/Space activate buttons and links; arrow keys work in menus, tabs, radios, listboxes per the ARIA Authoring Practices patterns; Escape closes popups.
5. Modals: focus moves in, is contained, Escape closes, focus returns to the trigger. Background is inert.
6. No keyboard trap; a skip-to-content link exists on pages with repeated navigation.
7. Forms: labels, required/invalid state, errors announced and linked (`aria-describedby`), focus moved to the first error on submit.
8. Dynamic updates (toasts, async results) are announced via live regions without stealing focus.

## Other manual checks

- Zoom to 200% and 400% (or 320 CSS px width): content reflows without two-dimensional scrolling and without loss.
- Text spacing override and larger system fonts do not break layout.
- Colour: contrast of text, UI components, and focus rings; not colour-only meaning.
- Reduced motion, forced colours/high contrast, and dark mode spot checks.
- Page language set, unique and descriptive `<title>`, landmark regions, one `h1`, heading order, meaningful link text.
- Media: captions/transcripts for prerecorded audio/video where required; no autoplay with sound.
- Touch target size and drag alternatives (WCAG 2.2).
- Screen reader pass on the top journeys (NVDA or JAWS on Windows, VoiceOver on macOS/iOS, TalkBack on Android) when stakes warrant: names, roles, states, reading order.

## Reporting template

```
Scope: pages/states tested, browsers, date, commit
Automated: tool + version, rule tags, violations found/fixed, incomplete items
Manual: keyboard walkthrough (flows), zoom/reflow, contrast sample, screen reader (which, which flows) or "not performed"
Open issues: severity, location, WCAG criterion, suggested fix
Not tested: list
Conclusion: "No automatically detectable violations in scope; manual checks X passed; Y not evaluated." Do not state "WCAG compliant".
```

## Common fixes

Use native elements (`button`, `a`, `input`, `label`, `dialog`) before ARIA; give every control an accessible name; keep visible label text inside the accessible name; pair `aria-expanded`/`aria-controls` with real state; do not use `div` click handlers; keep contrast tokens in the design system; test with the real DOM, not a shadow of it.
