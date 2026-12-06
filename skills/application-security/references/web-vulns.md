# Web vulnerability patterns and defences

Load for focused review of web/API features. Everything here is for defending systems you own or are authorised to test.

## Authentication
- Prefer a vetted provider or library (OIDC, passkeys/WebAuthn, framework auth). Do not invent token formats.
- Passwords: Argon2id, scrypt, or bcrypt with per-user salt and tuned cost; enforce a minimum length (at least 8, preferably 12+), allow long passphrases and paste, check against known-breached lists; skip composition-rule theatre.
- Login, reset, signup: generic messages (no user enumeration), rate limit per account and IP, throttle or lock out carefully to avoid self-inflicted DoS, MFA for admin and sensitive actions.
- Reset and verify tokens: random, single-use, short-lived, stored hashed, invalidated on use and on password change.
- Re-authenticate for sensitive actions (change email, password, payment).

## Sessions and tokens
- Server-side session id: random, at least 128 bits of entropy, rotated on login and privilege change, invalidated on logout and expiry.
- Cookies: `HttpOnly; Secure; SameSite=Lax` (or `Strict`), narrow `Path`/domain, `__Host-` prefix where possible.
- JWTs: pin the algorithm server-side; verify signature, `exp`, `iss`, `aud`; never accept `alg: none`; keep short-lived with refresh rotation; avoid `localStorage` when XSS would expose tokens; plan for revocation.
- API keys: scoped, hashed at rest, revocable, never in URLs.

## CSRF
- Needed when the browser attaches credentials automatically (cookies, HTTP auth).
- Defences: framework CSRF tokens (synchroniser or signed double-submit), `SameSite` cookies, check `Origin` / `Sec-Fetch-Site`, require a custom header for APIs, no state change on GET.
- Bearer-token APIs sent via `Authorization` headers are not CSRF-prone but are XSS-sensitive.

## CORS
- CORS relaxes the same-origin policy; it does not authenticate. Allow-list exact origins; never reflect an arbitrary `Origin` with credentials; never `*` with credentials; restrict methods and headers; send `Vary: Origin`.
- Do not treat CORS as access control for server-to-server data.

## XSS and output encoding
- Use framework auto-escaping; avoid `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `document.write`, `eval`, inline event handlers.
- When HTML must be rendered, sanitise with a maintained library (DOMPurify) and a strict allow-list; encode per context (HTML body, attribute, JS, URL, CSS).
- Validate URLs against an `https:`/`http:` allow-list to block `javascript:` links.
- Deploy CSP: no `unsafe-inline` scripts (use nonces or hashes), `object-src 'none'`, `base-uri 'none'`, `frame-ancestors`; consider Trusted Types. Start with report-only.

## SQL and other injection
- Parameterised queries or ORM builders; no string-built SQL, including `ORDER BY` and `LIMIT` (allow-list column names).
- NoSQL: reject operator objects in user input (`$ne`, `$where`); validate types.
- OS commands: avoid; use library APIs; pass argument arrays without a shell; allow-list.
- Templates: never render user-supplied template source (SSTI).
- Headers and logs: strip CR/LF from user input placed in headers or logs.
- Paths: resolve and verify the final path stays inside the intended base directory; reject `..`, absolute paths, and symlink escapes.

## SSRF
- Applies wherever the server fetches a user-influenced URL (webhooks, image fetch, URL preview, import, PDF render).
- Allow-list hosts and schemes; resolve DNS, then connect to the validated IP (prevents rebinding); block loopback, private, and link-local ranges (169.254.0.0/16 includes cloud metadata) and IPv6 equivalents; disable or re-validate redirects; set timeouts and response size caps; run fetchers in a network segment without internal access; never return raw upstream responses.

## File upload
- Authenticate and rate limit; enforce size limits; allow-list extensions and verify content by magic bytes, not only the header or filename.
- Rename to a random id; store outside the web root or in object storage on a separate, non-executable domain; serve with `Content-Disposition: attachment` or a safe content type plus `X-Content-Type-Options: nosniff`.
- Re-encode images to strip metadata and polyglots; scan for malware where the context needs it; guard archive extraction against zip-slip and decompression bombs; treat SVG and HTML uploads as active content (sanitise or serve as download).
- Never execute or include uploaded files.

## Deserialisation and parsing
- Avoid native object deserialisation (Java serialization, Python pickle, PHP unserialize, YAML full load) on untrusted data; use JSON with schema validation. Limit depth, size, and entity expansion (XXE: disable DTDs and external entities).

## Access control patterns
- Central policy layer; test matrix of role x resource x action; ownership checks inside queries (`WHERE id = ? AND tenant_id = ?`); non-guessable ids are a bonus, not a control.
- Admin and internal endpoints on a separate network or behind strong authn; audit logs.

## Business logic and races
- Idempotency keys for payments and submissions; atomic operations or transactions for check-then-act (coupon use, balance, inventory); server-side recomputation of prices and totals; limits on quantity and frequency.

## API-specific
- Validate request and response schemas; paginate and cap page size; return only needed fields; rate limit and quota; version and deprecate; GraphQL: depth and complexity limits, introspection off where appropriate, authorise per resolver or field.

## Security headers (baseline)
`Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors` (or `X-Frame-Options`), `Cross-Origin-Opener-Policy` / `Cross-Origin-Resource-Policy` as appropriate. Verify the headers actually served, including on errors and static assets.

## Denial of service
Request size and time limits; pagination; regex review (ReDoS); bounded concurrency and queues; rate limits on expensive operations; image and PDF processing in sandboxed workers.

## Testing these defences (own systems)
Write negative tests: cross-tenant access returns 403/404; CSRF without token rejected; oversized or odd uploads rejected; SSRF to `127.0.0.1` and the metadata IP blocked; SQL metacharacters stored literally; expired and tampered tokens rejected. Use SAST and, on your own staging environment with permission and without production data, DAST (for example the OWASP ZAP baseline scan).
