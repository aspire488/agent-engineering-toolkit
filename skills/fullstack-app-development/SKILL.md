---
name: fullstack-app-development
description: Guide beginners and agents to build small real full-stack apps (expense tracker, notes app with auth, portfolio with admin, mini inventory) without overengineering. Covers discovery, minimum feature set, an architecture decision matrix (local storage, light serverless, Supabase, Convex, Neon plus ORM, Better Auth, SQLite), user-owned data and ownership enforcement, CRUD, validation, file uploads, env config, deploy, tests and docs, with a security baseline. Use for "build me an app that..." requests needing data, accounts or a backend. Not for static pages with no data (starter-projects or frontend-engineering), isolated API or schema questions (backend-api-engineering, database-engineering) or security audits (application-security).
license: MIT
metadata:
  version: "1.0.0"
  domain: build
---

# Full-Stack App Development

Ship the smallest app that really works: real persistence, real interactions, safe by default. Every layer you add must earn its place.

## Workflow

1. **Discovery (ask at most 4 questions, assume the rest and say so).** Who uses it, one device or many? Does data need to survive across devices? Do users need accounts, or is it single-user? Anything sensitive (money, health, files)? Preferred language or host?
2. **Minimum feature set.** List 3-6 must-have features and a "later" list. Name what is skipped. Example expense tracker v1: add, list, edit, delete, monthly total, category filter.
3. **Detect tools and constraints.** Run `scripts/detect-stack.mjs` (prints JSON of languages, frameworks, package manager); fallback: read `package.json`, `pyproject.toml`, etc. Check Node/Python versions and whether the user already has accounts (Supabase, Vercel...). Continue an existing stack rather than replacing it.
4. **Choose the architecture** with the [decision matrix](references/architecture-decision-matrix.md). Default to the simplest row that satisfies the requirements; record the choice and one-line reason in the README.
5. **Decide whether auth is needed.** Single-user local tools and public read-only sites need none. If multiple people have private data, add auth using [authentication](references/authentication.md): prefer a managed or well-maintained library; never hand-roll password or session crypto.
6. **Model data around ownership.** Every user-owned row has `user_id`; every query is scoped by it. Sketch the tables (hand off schema details to `database-engineering`).
7. **Build vertical slices.** One feature end-to-end at a time: UI -> validated request -> server/db -> UI update. CRUD first, then filters and totals. No placeholder buttons; no mock backend presented as real. If something is stubbed, label it in the UI and README.
8. **Validate on the server.** Parse every input with a schema; never rely on form validation alone. Return clear errors the UI can show.
9. **File uploads (only if needed).** Limit size and type, store in object storage (not the database or web root), generate your own filenames, check ownership on download, use signed URLs for private files.
10. **Config and secrets.** Read from environment variables; commit `.env.example` with placeholder names, never real values; fail fast if required variables are missing.
11. **Tests.** At minimum: validation, the ownership rule (user A cannot touch user B's data), and one end-to-end happy path. Hand off to `testing-qa` for depth.
12. **Run it, look at it.** Start the app, exercise each feature in a browser, check console and network errors, take a screenshot.
13. **Deploy and document.** Follow [deployment](references/deployment.md); README with setup, env vars, scripts, deploy steps and known limits.

## Security non-negotiables

Full list in [security baseline](references/security-baseline.md). Never skip:

- Server-side validation of all input.
- Ownership/authorization check on every read and write of user data.
- No service-role, admin or secret keys in client code or the repo.
- Secrets in environment variables; `.env` ignored by git.
- Migrations for schema changes; no manual production edits.
- Rate limiting on login, signup, password reset and any costly or public endpoint.
- Never execute untrusted or user-supplied code inside the app server; use an isolated sandbox with resource limits if the product truly needs it.

## Anti-overengineering rules

- No microservices, queues, caches, GraphQL, Kubernetes or monorepo tooling for a small app.
- One repo, one deployable if possible; one language if possible.
- Use the framework's built-ins before adding libraries.
- Do not add auth, a database or a backend the requirements do not need; state the trade-off (e.g. local-only data is lost if the browser is cleared; offer export).
- Prefer boring, documented tools. Check vendor pricing and limits on the official site before promising anything about cost.

## References (load when needed)

- [Architecture decision matrix](references/architecture-decision-matrix.md): picking the stack.
- [Authentication](references/authentication.md): sessions, Supabase Auth, Better Auth, ownership patterns.
- [Security baseline](references/security-baseline.md): checklist for every app.
- [Deployment](references/deployment.md): hosting choices, env, migrations in deploy, post-deploy checks.
- A generated `references/resources.md` will list official docs.

## Verification

- [ ] App runs from a clean clone using only README steps.
- [ ] Every listed feature works in the browser; no dead buttons; no fake data presented as real.
- [ ] Inputs validated server-side; bad input shows a clear error.
- [ ] Two-user test proves ownership isolation (when accounts exist).
- [ ] No secrets in repo or client bundle; `.env.example` present.
- [ ] Tests pass; commands and results reported.
- [ ] Deployed URL or deploy steps verified; README accurate.
- [ ] Skipped features and known limits are listed.

## Hand-offs

- API contracts and endpoints: `backend-api-engineering`.
- Schema, migrations, RLS: `database-engineering`.
- Fast templates by app type: `starter-projects`.
- UI and visual design: `frontend-engineering`.
- Deeper security review: `application-security`.
- Test strategy: `testing-qa`.
- CI/CD, hosting, monitoring: `devops-deployment`.
- Splitting work across agents or models: `model-routing-orchestration`.
