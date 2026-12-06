# Templates

Starter projects in `templates/`. Each has its own `npm test`. They are starting points, not audited production code; see [SECURITY.md](../SECURITY.md) for known limits.

| Template | Stack | What is covered by tests / verified | Not verified |
|---|---|---|---|
| `static-website` | Plain HTML/CSS/JS, `node:http` static server | Landmarks, one h1, alt text, link resolution, path traversal, form validation | Real form backend (uses `mailto:`) |
| `landing-page` | Static page, `node:http` | Page checks, anchors, traversal, pricing maths | Fictional product ("Plumbline"); testimonial is a labelled placeholder |
| `portfolio` | Static page plus `projects.json` | Page checks, filter logic, JSON shape | Fictional person |
| `crud-app` | `node:http` + `node:sqlite`, zero dependencies | Unit/integration tests in `tests/` | Single-node SQLite only |
| `auth-starter` | `node:http` + `node:sqlite`, scrypt, sessions, CSRF | Tests in `tests/` | Rate limit is in-memory |
| `supabase-starter` | Vite + TypeScript, `@supabase/supabase-js`, RLS | Pure helper tests, build | RLS not run against a live database; magic-link flow and UI not exercised |
| `convex-starter` | Vite + React + TypeScript, Convex | Tests with `convex-test` (in-memory mock), build | No real deployment or auth provider; `_generated` files are stand-ins |
| `dashboard` | `node:sqlite`, static `public/`, SVG chart | 7 tests: KPIs, time series and top products checked against an independent computation | Seeds deterministic sample orders (labelled sample data) on first start |

Rules for templates are in [CONTRIBUTING.md](../CONTRIBUTING.md#templates). Each template's README is the authority on its setup; the table above summarises it.

```bash
cd templates/static-website
npm test
npm start
```
