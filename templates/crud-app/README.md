# CRUD app: Stockroom (mini inventory)

A zero-dependency full-stack starter: JSON REST API, SQLite storage and a vanilla JS UI, all served by one Node process.

## Architecture
- `server.js`: reads `.env`, calls `createServer(dbPath)` from `app.js`, listens on `PORT`.
- `app.js`: `node:http` router, validation (`parseItem`), static file serving, security headers.
- `db.js`: opens SQLite (`node:sqlite` `DatabaseSync`) and applies `migrations/NNN_*.sql` once each, recorded in `schema_migrations`.
- `public/`: plain HTML/CSS/JS. Output is built with `textContent`, never `innerHTML`. Delete confirmation uses `<dialog>`.
- `tests/`: `node:test` against a real server on port 0 with a temp DB per run.

## Requirements and commands
Node >= 22.5 (`node:sqlite`). On 22.5-22.12 run with `NODE_OPTIONS=--experimental-sqlite`; from 22.13 it works unflagged. On Node 24.18 no ExperimentalWarning was printed in our runs; on some versions you may see one on stderr, which is harmless.

```
cp .env.example .env   # optional
npm start              # http://localhost:3000
npm run dev            # restart on file change (node --watch)
npm test
```

## API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/items?q=` | Search name, SKU and location (case-insensitive, max 500 rows) |
| POST | `/api/items` | `name`, `sku` required; `quantity` (int >= 0, default 0), `location` optional. 201 |
| GET | `/api/items/:id` | 404 if missing |
| PATCH | `/api/items/:id` | Any subset of the fields above |
| DELETE | `/api/items/:id` | 204 |

Errors are JSON: `{"error":"Validation failed","details":{"sku":"already exists"}}`. Codes: 400 validation or bad JSON, 404, 405, 409 duplicate SKU, 413 body over 100 KB.

## Security notes and limitations
- All SQL is parameterised. `PATCH` builds its `SET` list only from whitelisted column names. `LIKE` wildcards in search input are escaped.
- Unknown JSON fields are rejected rather than ignored.
- CSP `default-src 'self'` and `nosniff` are set on every response.
- **No authentication or CSRF protection**: anyone who can reach the port can edit data. Use `../auth-starter` as the pattern before exposing it.
- No pagination beyond a 500-row cap. SQLite is single-writer, which suits one process.
