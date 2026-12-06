# Security review checklist

Load for reviews, audits, or release gates. Mark each item pass / fail / not applicable / not checked. Names follow the OWASP Top 10 (2021 categories; check the owasp.org project page for newer revisions).

## OWASP Top 10 as checks

**A01 Broken access control**
- Every endpoint and handler enforces authn and object-level authz server-side (IDOR/BOLA): can user A read, edit, or delete user B's object by changing an id?
- Function-level authz: admin routes and actions protected, not just hidden in the UI.
- Multi-tenancy: tenant id derived from the session and applied in every query.
- Mass assignment: whitelisted fields only; role, price, owner not client-settable.
- CORS not wildcard with credentials; directory listing and backup/dev files not served; JWT/session claims verified.

**A02 Cryptographic failures**
- TLS enforced; HSTS; no sensitive data in URLs; sensitive data encrypted at rest where needed; keys managed outside code; modern algorithms (AES-GCM, ChaCha20-Poly1305, Ed25519/ECDSA, SHA-256 or better); no MD5/SHA-1 for security, no ECB, no hardcoded IVs; randomness from a CSPRNG; password hashing with Argon2id/scrypt/bcrypt.

**A03 Injection**
- SQL/NoSQL/ORM raw queries parameterised; OS commands avoid shells (argument arrays, allow-lists); template, LDAP, XPath, header, and log injection handled; output encoded per context (XSS).

**A04 Insecure design**
- Threat model exists; abuse cases and rate limits for expensive or sensitive flows (login, reset, signup, search, export); business-logic limits (quantity, price, coupon reuse, race conditions); secure defaults; separation of tenants and environments.

**A05 Security misconfiguration**
- Debug off in production; default credentials removed; least-privilege cloud roles; unnecessary ports and features off; security headers set; generic error pages; storage buckets private; CI/CD and container configs reviewed.

**A06 Vulnerable and outdated components**
- Dependency inventory; lockfile committed; audits run; end-of-life runtimes and frameworks flagged; update plan; no unreviewed install scripts.

**A07 Identification and authentication failures**
- Brute-force protection and rate limits; breached-password and length checks (favour length over composition rules); MFA option; secure reset flow (single-use, short-lived tokens, no user enumeration); session rotation on login; logout invalidates server-side; no credentials in code.

**A08 Software and data integrity failures**
- Updates and artefacts verified (checksums, signatures, provenance); CI pipelines protected; no insecure deserialisation of untrusted data; pinned CI actions; reviewed third-party scripts (Subresource Integrity).

**A09 Security logging and monitoring failures**
- Auth events, access-control failures, and admin actions logged with time, actor, and object; logs tamper-resistant and free of secrets and PII; alerts exist; incident contacts known.

**A10 Server-side request forgery**
- Outbound fetches of user-supplied URLs go through an allow-list, resolve and pin IPs, block private/link-local/metadata ranges, restrict schemes and redirects; cloud metadata protected (IMDSv2 or equivalent).

## ASVS levels (OWASP Application Security Verification Standard)

Use as a requirement catalogue; pick the level by risk and cite requirement ids from the current ASVS version when reporting.
- **L1** (all apps, largely testable black-box): baseline auth, session, access control, input validation and encoding, error handling, TLS, dependency hygiene, no obvious secrets exposure.
- **L2** (most apps with sensitive data or business value): adds stronger authentication and session management, comprehensive access-control design, cryptographic key management, data protection, logging and monitoring, API and configuration hardening, supply-chain controls, and a documented threat model.
- **L3** (high value or safety: finance, health, critical infrastructure): adds architecture-level controls, hardened build and deployment, high-assurance cryptography and key custody, validation of every trust boundary, and deep review of code and dependencies.

## Pre-release gate (small app, L1 target)

1. Auth and authz tests pass, including cross-user and cross-tenant denial.
2. Secrets scan clean (working tree and history); `.env` ignored; no keys in client bundle.
3. Dependency audit has no unaddressed high/critical issues reachable by the app.
4. SAST run; findings triaged.
5. HTTPS only; cookies flagged; CSP and headers set; CORS restricted; CSRF protection on state-changing cookie-authenticated routes.
6. Input validation on every external input; file uploads constrained.
7. Rate limits on auth and costly endpoints.
8. Errors generic; logs free of secrets; admin routes protected.
9. Backups and restore tested; update path for dependencies and runtime exists.
10. Security contact and `SECURITY.md` present.

## Severity guide

- **Critical:** unauthenticated remote code execution, auth bypass, mass data exposure, exposed production secrets.
- **High:** authenticated privilege escalation, IDOR on sensitive data, SQL injection, stored XSS in a privileged context, SSRF to internal services.
- **Medium:** reflected XSS, CSRF on important actions, weak session handling, missing rate limits, information leaks.
- **Low:** missing hardening headers, verbose errors, minor misconfigurations.
Adjust by exposure, data sensitivity, and compensating controls; explain the reasoning.

## Report format

```
ID | Severity | Title | Location (file:line / route) | Evidence | Impact | Fix | Status
```
Then: scope, method (manual review, tools with versions), not reviewed, and residual risks.
