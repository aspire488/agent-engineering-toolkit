# API Design

## Choosing a style

| Situation | Pick |
|---|---|
| Public API, CRUD-shaped data, many unknown clients | REST + JSON, OpenAPI |
| One TypeScript team owns client and server | Typed RPC (tRPC, framework server functions) |
| Service-to-service, strict schemas, streaming | gRPC / Protobuf |
| Many client types need different nested reads | GraphQL (add depth/complexity limits, persisted queries) |
| One form posts to one handler in a full-stack framework | Framework-native action; no separate API |

Do not mix styles without a reason. Do not build an API layer for a single page that the framework can serve directly.

## Resource modelling

- Collections are plural nouns: `/projects`, `/projects/{id}/tasks`.
- Nest at most two levels; beyond that expose the child at top level with a filter.
- Actions that are not CRUD: `POST /invoices/{id}/send`. Return the updated resource or a job resource.
- Use `GET` safe, `PUT`/`DELETE` idempotent, `POST` neither unless given an idempotency key.
- Filtering and sorting via query params with an allow-list of fields (`?status=open&sort=-created_at`). Never pass raw query fragments to the database.
- Return the representation the client needs; do not leak internal columns (password hashes, tenant ids, flags).

## Status codes

200 OK, 201 Created (+ `Location`), 202 Accepted (async), 204 No Content, 400 malformed, 401 unauthenticated, 403 authenticated but forbidden, 404 not found (also used to hide existence of others' resources), 409 conflict, 412/428 preconditions, 413 too large, 415 unsupported media type, 422 semantic validation failure, 429 rate limited, 5xx server fault. Pick one convention for 400 vs 422 and keep it.

## Pagination

- **Cursor**: response `{ items, next_cursor }`; cursor is opaque, encodes the sort key plus a tiebreaker (id). Stable under inserts. Default for feeds and large tables.
- **Offset/limit**: simple, fine for small admin lists; slows and drifts on large or changing data.
- Always set a default and maximum `limit`. Return total counts only when cheap or requested.
- Sorting must be deterministic: add a unique tiebreaker.

## Versioning and evolution

- Additive changes (new optional field, new endpoint) are not breaking. Removing, renaming, changing type or meaning is.
- Clients must ignore unknown fields; document it.
- When a break is unavoidable: new version in path (`/v2`) or media type, run both, announce deprecation with `Deprecation`/`Sunset` headers and a date.

## Idempotency

- `Idempotency-Key` header on create and payment-like POSTs. Store key + request hash + response for a bounded time; same key and same body replays the stored response; same key and different body returns 409/422.
- Webhooks: dedupe on provider event id; verify signature on the raw body before parsing; respond quickly, process in a job.
- Use database unique constraints as the final guard.
- Optimistic concurrency: `ETag`/`If-Match` or a `version` column to prevent lost updates.

## Rate limiting and abuse control

- Limit by user id when authenticated, else by IP; stricter on login, signup, password reset, OTP, search and anything costly.
- Return `429` with `Retry-After`. Use a shared store (Redis or the platform's limiter) when running multiple instances; in-memory limits are per process only.
- Combine with body size caps, request timeouts and query depth limits.

## Background jobs

- Enqueue after the transaction commits (or use a transactional outbox) so jobs never see uncommitted data.
- Jobs take ids, not large payloads; re-read current state.
- Idempotent handlers, bounded retries with exponential backoff and jitter, a failed-jobs record, and visibility (status endpoint or logs).
- Cron-style work: single scheduler or a lock so two instances do not both run it.
- Pick the simplest runner the stack offers (database-backed queue, platform cron, Redis queue) before adding a broker.

## OpenAPI contracts

- Describe paths, parameters, request and response schemas, error schema, security schemes.
- Prefer generating the spec from code or schemas (FastAPI, NestJS, Spring, zod/typebox plugins) so it cannot drift; otherwise write spec first and validate requests against it.
- Lint it in CI; generate typed clients from it instead of hand-writing them.
- Provide examples for each error response.

## Observability basics

Structured logs with a request id, method, route, status and duration; never log tokens, passwords or full card/personal data. Health endpoint (`/healthz`) that does not touch heavy dependencies; separate readiness if needed.
