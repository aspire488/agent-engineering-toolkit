---
name: backend-api-engineering
description: Design and implement server-side APIs and services - REST/RPC/GraphQL choice, resource modelling, versioning, pagination, error format, idempotency, input validation at trust boundaries, authentication and authorization enforcement, rate limiting, background jobs and OpenAPI contracts. Stack-aware for Node (Express, Hono, Fastify, Nest), Python (FastAPI, Django, Flask), Go, Rust (Axum), Java/Kotlin (Spring), PHP (Laravel) and C#/.NET; detects the existing stack and never imposes one. Use when adding or reviewing endpoints, webhooks, queues or API contracts. Not for schema/index design (database-engineering), UI work, whole-app scaffolding (fullstack-app-development) or deep security audits (application-security).
license: MIT
metadata:
  version: "1.0.0"
  domain: build
---

# Backend API Engineering

Build APIs that are boring, predictable and safe. Match the project's existing stack and conventions; propose a stack only when the repo is empty.

## Workflow

1. **Detect the stack.** Run `scripts/detect-stack.mjs` (prints JSON of languages, frameworks, package manager). If unavailable, read manifest files by hand (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`/`build.gradle*`, `composer.json`, `*.csproj`). Learn existing routing, validation, error and test patterns and copy them. See [stack notes](references/stack-notes.md) for idiomatic choices per stack.
2. **Clarify the contract before code.** Who calls this (browser, mobile, other service, third party)? What data, what auth, what volume? If a simple function or a server action in the existing framework suffices, do not add a new API layer.
3. **Choose the style.** Default REST/JSON over HTTP for public and CRUD-shaped APIs; RPC (tRPC, gRPC, framework server functions) for same-team typed clients or internal service calls; GraphQL only when many clients need flexible, nested reads. Decide once and state why. Details: [API design](references/api-design.md).
4. **Model resources and routes.** Nouns for resources, HTTP verbs for actions, plural collections, stable ids. Non-CRUD actions become sub-resources or explicit action endpoints (`POST /orders/{id}/cancel`).
5. **Write the contract first for anything shared.** Produce or update an OpenAPI document (or the framework's generated equivalent) so request, response and error shapes are reviewable. Keep it in the repo and checked in CI where feasible.
6. **Validate at every trust boundary.** Parse and validate body, query, path, headers and webhook payloads on the server with the stack's schema tool. Reject unknown or oversized input. Never rely on client validation. See [validation and errors](references/validation-and-errors.md).
7. **Enforce authn and authz in the server, per request.** Authenticate first, then authorize against the specific resource (ownership or role), not just "is logged in". Deny by default. Derive the acting user from the session or token, never from a client-sent user id.
8. **Return consistent errors.** One error envelope, correct status codes, no stack traces or internals, a correlation id. Log details server-side.
9. **Make writes safe to retry.** Accept an idempotency key on non-idempotent creates and payments; make webhook handlers idempotent by event id; use transactions for multi-step writes.
10. **Add limits.** Pagination on every list, request body size caps, timeouts, and rate limits on auth, expensive and public endpoints.
11. **Move slow or unreliable work to background jobs.** Return `202 Accepted` with a status resource. Jobs must be idempotent, retried with backoff, and have a dead-letter or failure record.
12. **Test and document.** Contract/integration tests for happy path, validation failure, unauthenticated, unauthorized (another user's resource), not found and conflict. Update README or OpenAPI.

## Defaults worth stating

- Pagination: cursor-based for growing or mutable data, offset only for small bounded sets. Always cap page size.
- Versioning: avoid breaking changes; add fields rather than change them; version in the path (`/v1`) or header only when a break is unavoidable. Do not version speculatively.
- Time: ISO 8601 UTC strings. Money: integer minor units plus currency code. Ids: opaque strings or UUIDs; do not expose sequential ids when enumeration matters.
- PATCH for partial update, PUT for full replace, DELETE idempotent.
- CORS: explicit allow-list of origins, never `*` with credentials.
- Secrets and connection strings come from environment or a secret manager; never committed, never logged.
- Untrusted code or user-supplied scripts are never executed in the API process; use an isolated sandbox service.

## Rules for agents

- Do not add auth, queues, caches or GraphQL when the task does not need them; name what you skipped.
- Do not invent endpoints the caller did not ask for.
- Do not edit generated clients or lockfiles by hand.
- When a vendor feature or limit matters (rate limits, quotas), check the vendor's official docs rather than assume.
- Longer sources and links will be listed in `references/resources.md` (generated separately).

## References (load when needed)

- [API design](references/api-design.md): load when choosing REST/RPC/GraphQL, modelling resources, pagination, versioning, idempotency, rate limits, jobs, OpenAPI.
- [Validation and errors](references/validation-and-errors.md): load when writing request validation, error envelopes, authn/authz checks, file or webhook inputs.
- [Stack notes](references/stack-notes.md): load once the stack is detected, for idiomatic validation, routing, auth and test choices.

## Verification

- [ ] Every endpoint validates all inputs server-side and rejects unknown or oversized data.
- [ ] Authn and per-resource authz tested, including "another user's id" returns 403/404.
- [ ] Lists are paginated with a capped page size.
- [ ] Errors use one envelope and leak no internals.
- [ ] Retried POSTs and webhooks do not duplicate effects.
- [ ] No secrets in code, logs or responses; CORS is an allow-list.
- [ ] OpenAPI (or equivalent) matches the implementation.
- [ ] Tests run and pass; command and result reported.

## Hand-offs

- Schema, indexes, migrations, RLS: `database-engineering`.
- Whole-app scaffolding and auth choice: `fullstack-app-development`; quick starters: `starter-projects`.
- UI consuming the API: `frontend-engineering`.
- Threat modelling, dependency and secret audits: `application-security`.
- Test strategy and coverage: `testing-qa`.
- CI/CD, containers, hosting, observability: `devops-deployment`.
- Splitting work across agents or models: `model-routing-orchestration`.
