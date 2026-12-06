# Validation, Errors, Authn/Authz

## Trust boundaries

Everything crossing into the server is untrusted: body, query, path, headers, cookies, uploaded files, webhook payloads, data from third-party APIs, and values read back from client-controlled storage. Validate at the edge, once, into typed values; the rest of the code uses only the parsed result.

## Validation rules

1. Use the stack's schema library (see [stack notes](stack-notes.md)); do not hand-write regex checks scattered through handlers.
2. Allow-list: define exactly the accepted fields; strip or reject unknown ones (prevents mass assignment such as a client setting `role` or `owner_id`).
3. Check type, length, range, format and enum membership. Cap string, array and body sizes.
4. Normalize (trim, lower-case emails) before uniqueness checks.
5. Validate business rules in the service layer (stock available, state transition allowed), and enforce invariants again with database constraints.
6. Parameterized queries or the ORM only; never concatenate input into SQL, shell commands, file paths, or templates.
7. Output encoding is the client's job for HTML, but never return raw user HTML unsanitized.
8. File uploads: check size, extension and sniffed content type; generate the storage name yourself; store outside the web root or in object storage; serve with a safe `Content-Type` and `Content-Disposition`; scan if the risk warrants.
9. Outbound URLs supplied by users (webhooks, image fetch): block private/loopback/metadata addresses, limit redirects and size (SSRF).
10. Never execute user-supplied code, expressions or templates in the API process. If the product needs it, use an isolated sandbox with CPU, memory, time and network limits.

## Error envelope

Pick one shape and use it everywhere. Suggested (compatible with RFC 9457 problem details):

```json
{
  "type": "validation_error",
  "title": "Invalid request",
  "status": 422,
  "detail": "One or more fields are invalid.",
  "request_id": "req_123",
  "errors": [{ "field": "email", "code": "invalid_format", "message": "Enter a valid email address." }]
}
```

- Stable machine `code`s; human `message`s may change.
- 4xx tells the client how to fix; 5xx says only that it was not their fault, with a request id.
- Do not reveal whether an email exists on login/reset (same message and timing class), stack traces, SQL, file paths or library versions.
- A global error handler maps known exceptions to the envelope and logs unknown ones with the request id.

## Authentication

- Prefer a maintained library or the platform's auth (see `fullstack-app-development` authentication reference); do not invent crypto or session schemes.
- Passwords: slow salted hash (argon2id, scrypt or bcrypt), never reversible, never logged.
- Browser sessions: HttpOnly, Secure, SameSite cookies plus CSRF protection for cookie-authenticated state-changing routes.
- Tokens (JWT or opaque): verify signature, issuer, audience and expiry on every request; short lifetime; revocation story for refresh tokens. Do not store tokens in localStorage if cookies are viable.
- API keys: store hashed, show once, scope them, allow rotation.
- Rate-limit and lock out credential endpoints; verify email and use MFA where the risk justifies.

## Authorization

- Authenticate, then authorize **per resource**: "may this user act on this record?" Scope queries by owner or tenant (`WHERE id = $1 AND owner_id = $2`) so a wrong id returns nothing.
- Centralize policy (middleware, guards, policy classes, or database RLS) rather than ad-hoc checks per handler; deny by default; new routes are private unless marked public.
- Take the actor from the verified session or token, never from body/query.
- Check on every verb, including list, export, bulk and background-job endpoints.
- Return 404 instead of 403 when existence itself is sensitive.
- Admin routes need separate role checks and audit logs.
- Test: user A requests user B's resource for read, update, delete; expect denial.

## Secrets and config

Read from environment or a secret manager at startup; fail fast if missing; never commit `.env`; never echo values in logs or errors; use separate keys per environment; rotate on suspected leak.
