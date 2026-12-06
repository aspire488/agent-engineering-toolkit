# Static website template

A small-business site (home, about, contact) in plain HTML, CSS and a little vanilla JS. No build step, no runtime dependencies. The sample business, Tamsin & Reed Joinery, is fictional.

**Art direction.** Warm paper, deep green and a serif/sans pairing (Source Serif 4 and Source Sans 3) suit a craft business: calm, legible, trustworthy. Layout leans on hairline rules instead of boxed cards.

## Commands
- `npm start` serves `public/` on http://localhost:3000 (`PORT=8080 npm start` to change).
- `npm test` runs `node --test` (landmarks, one h1, alt text, link resolution, path traversal, form validation).

## Structure
- `server.mjs` tiny `node:http` static server (MIME types, traversal blocked).
- `public/` the site: `index.html`, `about.html`, `contact.html`, `css/style.css`, `js/`, `img/`.
- `tests/` node:test suites.

## Contact form
Validates client-side, then opens a `mailto:` draft; it never claims a message was sent. To use a form backend, edit the marked line in `public/js/contact.js` and POST the validated data. Change the address in `contact.html` (`action` and `data-to`).

## Customise
Edit the tokens at the top of `public/css/style.css` (`--paper`, `--ink`, `--accent`, fonts, widths). Replace the placeholder copy and footer.

## Deploy
Upload the `public/` folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, S3).
