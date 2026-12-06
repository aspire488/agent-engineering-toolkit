# Stack Notes (detect, then follow the project's own conventions)

These are idiomatic defaults when the repo has no established pattern. If it does, copy it. Verify current package names and versions from official docs before adding dependencies.

## Node / TypeScript

- **Express**: minimal; add `helmet`, a CORS allow-list, a body size limit, a central error middleware (4-arg), and a schema validator (zod, valibot, ajv) in middleware. Async handler wrapping needed on older versions.
- **Hono**: runs on Node, edge and workers; built-in validator middleware with zod; typed RPC client; good for small APIs and serverless.
- **Fastify**: JSON-schema validation and serialization built in (typebox pairs well), plugins for CORS, rate limit and auth, fast and structured.
- **NestJS**: modules, controllers, providers, guards for authz, pipes (`class-validator` or zod) for validation, `@nestjs/swagger` for OpenAPI. Follow its layering; do not bypass DI.
- Queues: BullMQ (Redis) or a database-backed queue; platform cron for simple schedules.
- Tests: vitest or jest with supertest or the framework's inject helper.

## Python

- **FastAPI**: Pydantic models for request/response, dependency injection for auth and DB sessions, OpenAPI generated automatically; use `response_model` to avoid leaking fields; async only with async drivers.
- **Django (+ DRF or Ninja)**: serializers/forms validate; permissions classes and queryset scoping (`get_queryset` filtered by user) enforce ownership; ORM migrations; built-in CSRF, auth, admin.
- **Flask**: small; add marshmallow or pydantic for validation, a blueprint structure, Flask-Limiter, and an app-factory for testing.
- Jobs: Celery, RQ, Dramatiq, or Django-Q/Huey; keep tasks idempotent.
- Tests: pytest with the framework's test client; use factories and a test database.

## Go

- Standard `net/http` with the 1.22+ pattern router is enough for many APIs; chi or gin/echo for middleware ecosystems.
- Validate with explicit decode (`json.Decoder` with `DisallowUnknownFields`, `http.MaxBytesReader`) plus a validator package or hand checks.
- Pass `context.Context` everywhere; set server and client timeouts; use `sqlc` or `pgx` for typed SQL.
- Errors are values: wrap with `%w`, map to the envelope at the edge.
- Jobs: goroutine workers with a durable queue (river, asynq) rather than fire-and-forget goroutines.
- Tests: `httptest`, table-driven tests.

## Rust (Axum)

- Extractors (`Json`, `Query`, `Path`) with serde types; add `validator` or custom checks; tower middleware for auth, tracing, timeouts and limits.
- Implement `IntoResponse` for an app error enum to produce the envelope.
- SQLx (compile-time checked queries) or SeaORM/Diesel; share state via `State`.
- Jobs: tokio tasks with a durable queue crate or database table.
- Tests: `tower::ServiceExt::oneshot` against the router.

## Java / Kotlin (Spring Boot)

- Bean Validation (`@Valid`, `jakarta.validation`) on DTOs; never bind entities directly to requests.
- Spring Security for authn/authz (method security `@PreAuthorize`), `@ControllerAdvice` for error mapping, springdoc for OpenAPI.
- JPA/Hibernate or jOOQ; Flyway or Liquibase for migrations; `@Transactional` at the service layer.
- Jobs: `@Scheduled` plus ShedLock for multi-instance, or a queue (Spring AMQP/Kafka) for real workloads.
- Tests: `@SpringBootTest`/`MockMvc`, Testcontainers for the database.

## PHP (Laravel)

- Form Requests validate and authorize; API Resources shape output (avoid returning raw models); policies and gates for ownership; Sanctum for SPA/token auth.
- Eloquent: guard against mass assignment with `$fillable`; scope queries by user.
- Queues with Horizon/Redis or database driver; scheduler for cron; built-in rate limiting middleware (`throttle`).
- Tests: Pest or PHPUnit feature tests with `RefreshDatabase`.

## C# / .NET

- Minimal APIs or controllers; model validation via DataAnnotations or FluentValidation; endpoint filters for cross-cutting checks.
- ASP.NET Core authentication/authorization policies, `[Authorize]` by default with `[AllowAnonymous]` exceptions; `ProblemDetails` for errors; built-in rate-limiting middleware.
- EF Core with migrations (or Dapper for plain SQL); built-in OpenAPI support or Swashbuckle.
- Jobs: `BackgroundService`, Hangfire or Quartz.
- Tests: `WebApplicationFactory` integration tests.

## Cross-stack reminders

- Deny-by-default routing, central error handler, validated config at startup.
- Use the stack's migration tool (see `database-engineering`), never ad hoc DDL.
- Pin dependencies via the lockfile; avoid adding a library for a few lines.
