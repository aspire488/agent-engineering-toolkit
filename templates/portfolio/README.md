# Developer portfolio template

A single-page developer portfolio. Projects live in `public/projects.json`; JavaScript renders them and a tag filter narrows the list. No dependencies, no build step. The person is fictional.

**Art direction.** Editorial and print-inspired: newsprint paper, near-black ink, double rules like a masthead, a large serif display (Instrument Serif) against a plain grotesque (Public Sans) and monospace metadata. One accent, vermilion, used for numerals and emphasis. Developer work reads best as an index, so projects are a numbered contents list rather than a card grid.

## Commands
- `npm start` serves `public/` on http://localhost:3000 (`PORT=8080` to change). Opening the HTML as a file will not load the JSON; use the server.
- `npm test` runs `node --test` (page checks plus filter logic and `projects.json` shape).

## Structure
- `server.mjs` tiny static server (MIME types, traversal blocked).
- `public/index.html`, `public/css/style.css`, `public/projects.json`
- `public/js/filter.mjs` pure filter logic (unit tested); `public/js/main.js` DOM rendering.
- `tests/`

## Customise
Edit `projects.json` (`title`, `summary`, `year`, `tags`, `url`); tag buttons are generated from the tags. Change colours and fonts in the `:root` tokens in `css/style.css`. Without JavaScript the page shows a note linking to `projects.json`.

## Deploy
Upload `public/` to any static host.
