# Auth starter: Lockbook (private notes)

Signup, login and logout with server-side sessions, plus notes that only their owner can touch. No dependencies.

## Architecture
- `app.js`: `createServer(dbPath, opts)` with the router, CSRF check, session handling and notes API. `opts` (`now`, `sessionTtlMs`, `loginMaxAttempts`, `production`) exist so tests control time.
- `auth.js`: scrypt hashing (16-byte random salt, 64-byte key, `timingSafeEqual`), token helpers, login rate limiter.
- `db.js` + `migrations/`: SQLite via `node:sqlite`, numbered migrations tracked in `schema_migrations`.
- Sessions: a random 32-byte token goes in the `sid` cookie (`HttpOnly; SameSite=Lax; Secure` when `NODE_ENV=production`). Only its SHA-256 is stored, with an expiry (default 7 days, checked on every request).
- CSRF: double-submit cookie. `GET /api/csrf` sets a `csrf` cookie; every POST/PATCH/DELETE must send the same value in `X-CSRF-Token`.
- Every note query includes `user_id = <session user>`; another user's note id returns 404.

## Requirements and commands
Node >= 22.5. On 22.5-22.12 set `NODE_OPTIONS=--experimental-sqlite`; unflagged from 22.13. Node 24.18 printed no ExperimentalWarning here.

```
npm start    # http://localhost:3000
npm run dev
npm test
```
Behind HTTPS set `NODE_ENV=production` so cookies get `Secure`.

## API
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/csrf` | no | Sets the csrf cookie, returns `{csrfToken}` |
| POST | `/api/signup` | no | `{email, password}` (8-128 chars); signs in. 409 if email taken |
| POST | `/api/login` | no | 401 on bad credentials, 429 after 5 failures per IP+email per 15 min |
| POST | `/api/logout` | cookie | 204 |
| GET | `/api/me` | yes | Current user |
| GET/POST | `/api/notes` | yes | List / create `{title, body?}` |
| GET/PATCH/DELETE | `/api/notes/:id` | yes | Owner only, otherwise 404 |

State-changing requests without a valid CSRF header get 403.

## Security notes and limitations
- The login rate limit is **in memory and per process**: it resets on restart and is not shared between instances. It keys on the socket address, so behind a reverse proxy every user shares one IP unless you add trusted-proxy handling.
- Signup reveals whether an email is registered (409). Login does not (same 401 and a dummy scrypt for unknown emails).
- Double-submit CSRF is weaker than a signed or session-bound token if an attacker can set cookies on a sibling subdomain. `SameSite=Lax` is the second layer.
- No email verification, password reset, account lockout, or session listing. Expired sessions are purged when a new session starts or when presented.
- Passwords use scrypt defaults (N=16384). Raise cost for production hardware.
- Serve over HTTPS; this server does not terminate TLS.
