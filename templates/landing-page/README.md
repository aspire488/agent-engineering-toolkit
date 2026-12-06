# Landing page template

A conversion-oriented landing page for a fictional developer tool, "Plumbline": hero with one primary CTA, problem/solution, features, how it works, pricing with a working monthly/yearly toggle, and a FAQ built from `<details>`. No testimonials or user counts are invented; the quote block is an explicitly labelled placeholder.

**Art direction.** Developer-tool credibility without the usual gradient look: deep navy and a single signal-amber accent (a plumb-line / warning-light cue), Satoshi (Fontshare) for text and JetBrains Mono for terminal output. Layout uses ruled lists and numbered steps instead of repeated rounded cards.

## Commands
- `npm start` serves `public/` on http://localhost:3000 (`PORT=8080` to change).
- `npm test` runs `node --test` (page checks, anchors, traversal, pricing maths).

## Structure
- `server.mjs` tiny static server (MIME types, traversal blocked).
- `public/index.html`, `public/css/style.css`, `public/img/mark.svg`
- `public/js/pricing.mjs` pure pricing function (unit tested); `public/js/main.js` toggle wiring.
- `tests/`

## Customise
- Colours, fonts, radius: `:root` tokens at the top of `css/style.css`.
- Prices: the `data-monthly` attribute on each `.plan`; the yearly discount is `YEARLY_DISCOUNT` in `js/pricing.mjs`. Without JS the page shows monthly prices and hides the toggle.
- Replace the quote placeholder only with a real, permissioned quote; delete the section otherwise. Point the CTA at your real sign-up or install URL.

## Deploy
Upload `public/` to any static host.
