# Security Baseline for Small Apps

Run through this before calling any app done. Deeper review belongs to `application-security`.

## Input and output

- [ ] All input validated on the server with a schema (type, length, range, enum); unknown fields rejected.
- [ ] Database access via ORM or parameterized queries only.
- [ ] No `eval`, dynamic `require`, shell execution or template compilation of user-controlled strings.
- [ ] HTML rendered by the framework's escaping; any raw HTML sanitized with a maintained sanitizer.
- [ ] Redirect targets and outbound URLs from users are allow-listed (open redirect and SSRF).
- [ ] Request body size limit set.

## Identity and access

- [ ] Auth only where needed; uses a maintained library or platform.
- [ ] Ownership check on every read/write of user data; actor taken from the session.
- [ ] Deny by default: new routes are private unless explicitly public.
- [ ] Admin functions separately protected.
- [ ] RLS enabled and tested where clients can reach the database.
- [ ] Rate limiting on login, signup, reset, OTP, upload, and expensive endpoints.

## Secrets and config

- [ ] No keys, tokens or passwords in source, history, logs, error messages or client bundles.
- [ ] `.env` in `.gitignore`; `.env.example` with names only.
- [ ] Service-role/secret keys only on the server; only publishable keys in the browser.
- [ ] Only variables intentionally exposed carry the framework's public prefix (e.g. `NEXT_PUBLIC_`, `VITE_`); never put secrets in those.
- [ ] Separate credentials per environment; rotate if leaked (and treat a committed secret as leaked even after deletion).

## Transport and browser

- [ ] HTTPS everywhere in production; secure cookies.
- [ ] CORS allow-list of exact origins, never `*` with credentials.
- [ ] Sensible security headers (CSP where feasible, `X-Content-Type-Options`, frame protections, referrer policy), often via a helper middleware.
- [ ] CSRF protection for cookie-authenticated state-changing requests.

## Data

- [ ] Schema changes only via migrations; production not edited by hand.
- [ ] Backups exist and a restore was thought through.
- [ ] Personal data minimized; deletion path exists; sensitive fields not logged.
- [ ] Uploads: size/type limits, generated filenames, private storage with ownership checks, signed URLs.

## Code execution and AI features

- [ ] Untrusted or user-supplied code (user scripts, notebooks, AI-generated code) never runs in the app server process; use an isolated sandbox (container/microVM or a hosted sandbox service) with CPU, memory, time, filesystem and network limits and no access to app secrets.
- [ ] If an LLM is used, treat its output as untrusted input; keep API keys server-side; cap usage per user.

## Dependencies and delivery

- [ ] Lockfile committed; dependencies kept minimal; run the package manager's audit command and review results.
- [ ] CI runs tests and, where cheap, lint/type checks.
- [ ] Error pages and logs show no stack traces to users.
- [ ] Logs carry request ids, not secrets or full personal data.

## Report format

State what was checked, what was fixed, and what remains (with risk). Do not claim "secure"; claim what was verified.
