# Authentication and Ownership

## Do you need auth?

Skip it for single-user local tools and public read-only sites. Add it when different people have private data or when write actions must be restricted (admin). Do not add login "just in case".

## Options

| Option | Fits | Notes |
|---|---|---|
| Supabase Auth | Supabase projects | email/password, magic links, OAuth; JWT identifies the user in RLS (`auth.uid()`) |
| Better Auth | self-managed TypeScript apps | library in your own backend, stores users/sessions in your database, plugin ecosystem; you configure email, secrets and rate limits |
| Framework auth (Django auth, Laravel Sanctum/Breeze, Spring Security, ASP.NET Identity, Rails) | those stacks | use the built-in; do not replace |
| Auth.js, Clerk, Auth0 and similar | when already in use or hosted auth is preferred | check current docs and pricing on the vendor site |
| Convex auth integrations | Convex apps | identity available inside server functions |
| Single shared admin password from env | tiny personal admin panels | acceptable only for one trusted admin; use HTTPS, rate limit, constant-time compare, no password in the repo |

Never hand-roll password hashing, token signing, or session storage when a maintained option exists. Check the library's current documentation for setup; APIs change.

## Core rules

- Passwords: argon2id, scrypt or bcrypt; enforce a sane minimum length; allow long passphrases; no composition theatre; check against breached lists if easy.
- Sessions: HttpOnly, Secure, SameSite=Lax (or Strict) cookies; rotate on login; expire and revoke on logout; CSRF protection for cookie-based state-changing requests.
- OAuth/social: use the provider's standard flow with state and PKCE via the library; restrict redirect URIs to known URLs.
- Email flows (verify, reset): single-use, short-lived, hashed tokens; same response whether or not the email exists.
- Rate limit login, signup, reset and OTP endpoints; add lockout/backoff.
- Secrets (auth secret, OAuth client secrets, JWT keys) in environment variables, different per environment.
- Roles: store in your database, check on the server; never trust a role the client sends or a user-editable metadata field.

## Ownership enforcement (the part apps get wrong)

1. Each user-owned table has `user_id NOT NULL` referencing the user.
2. The acting user id comes from the verified session/JWT on the server, never from the request body.
3. Every query is scoped: `WHERE id = :id AND user_id = :session_user`. Zero rows -> 404.
4. Inserts set `user_id` from the session; updates cannot change `user_id`.
5. Lists, exports, search, file downloads and background jobs obey the same scope.
6. With Supabase or any client-reachable database, add RLS policies (see `database-engineering`) in addition to client code; with a custom backend, centralize checks in one policy/helper layer.
7. Admin access is a separate role path with audit logging.

## Test the rule

Create users A and B. As A, create a record. As B, try to read, update, delete and list it directly by id (API call or SQL). Expect 404/403 or empty results every time. Keep this test in the suite.

## Client handling

- Do not store tokens in localStorage if cookie sessions are available.
- Hide UI the user cannot use, but never rely on hiding; the server enforces.
- Show generic login errors; show session expiry gracefully.

## Supabase quick pattern

Client uses the publishable key and the user's session; table has RLS owner policies; privileged work (webhooks, admin tasks, third-party secrets) runs in a server or edge function holding the secret/service key from environment variables, never in the browser.

## Better Auth quick pattern

Install the library in the backend, point it at your database, set the auth secret and base URL from env, run its schema migration through your migration tool, mount its handler, use its session helper in your route middleware to get the user id, and scope queries by it. Follow the current official docs for exact calls.
