---
name: database-engineering
description: Design and change databases safely - schema design, normalization vs denormalization, constraints, indexes and explain plans, forward-only migrations (never edit applied ones), transactions, Postgres row-level security (with a Supabase example), ORM vs SQL choices (Drizzle, Prisma, SQLAlchemy, Django ORM, sqlc and others), and choosing between Postgres, SQLite, managed hosts (Neon, Supabase, Turso) and document/reactive backends (Convex, Firebase). Use when modelling data, writing or reviewing migrations, fixing slow queries, or picking a database. Not for HTTP API design (backend-api-engineering), whole-app scaffolding (fullstack-app-development), or analytics/BI dashboards.
license: MIT
metadata:
  version: "1.0.0"
  domain: build
---

# Database Engineering

Model the data honestly, let the database enforce the rules, change it only through migrations, and measure before tuning.

## Workflow

1. **Detect what exists.** Run `scripts/detect-stack.mjs` if present; otherwise look for `prisma/`, `drizzle.config.*`, `alembic/`, `migrations/`, `db/migrate`, `*.sql`, `supabase/`, `convex/`, `sqlc.yaml`, `docker-compose.yml`, `.env.example`. Use the project's database, ORM and migration tool. Never swap them without being asked.
2. **Understand the data and access patterns.** List entities, who owns each row, the top reads and writes, expected size, consistency needs, retention and privacy (personal data, deletion). Write them down in a few lines.
3. **Choose the database only if undecided.** Default to PostgreSQL for relational, multi-user data and SQLite for single-server or local apps. See [database selection](references/database-selection.md).
4. **Design the schema.** Third normal form first; denormalize only for a measured read problem. Every table: primary key, `created_at`, owner/tenant column where data is user-owned. Encode rules as constraints (NOT NULL, UNIQUE, CHECK, FOREIGN KEY). See [schema and indexing](references/schema-and-indexing.md).
5. **Index for real queries.** Index foreign keys and the columns used in WHERE, JOIN and ORDER BY of known queries. Verify with the engine's explain plan; do not index speculatively.
6. **Change through migrations.** One migration per change, generated or written, reviewed, committed. Forward-only; reversible where practical; **never edit a migration that has been applied** anywhere shared - add a new one. See [migrations](references/migrations.md).
7. **Use transactions for multi-statement invariants.** Keep them short; no network calls inside; pick the isolation level deliberately; handle serialization and deadlock retries; use `SELECT ... FOR UPDATE` or constraints for contention.
8. **Enforce access in the right layer.** Application-side ownership checks always; where the database is reachable by clients (Supabase, PostgREST) enable and test row-level security. See [row-level security](references/row-level-security.md).
9. **Pick the data-access tool.** Typed ORM or query builder for CRUD; plain SQL (or sqlc/jOOQ/SQLx) for complex reporting. Always parameterize. Details in [schema and indexing](references/schema-and-indexing.md#orm-vs-sql).
10. **Seed, back up, test.** Provide a seed script for dev, a migration test on an empty database and on a copy of realistic data, and a backup/restore note. Test constraints and ownership rules.

## Safety rules

- Destructive changes (drop column/table, type narrowing, backfills of large tables) use expand-contract: add, backfill, switch reads/writes, then remove in a later release.
- Never run migrations or ad-hoc writes against production without explicit user approval and a backup path; default to dev/local databases.
- Never print connection strings or passwords; they live in environment variables or a secret manager.
- Do not store plaintext passwords or secrets; hash passwords (argon2id/scrypt/bcrypt); encrypt sensitive fields when required.
- Service-role or admin database keys never go to browsers or mobile clients.
- Do not trust vendor pricing or free-tier claims from memory; check the vendor's official page or leave them out.
- Do not add a cache, replica, queue or search engine until a measured need exists.

## References (load when needed)

- [Schema and indexing](references/schema-and-indexing.md): modelling, normalization, constraints, index types, explain plans, ORM vs SQL.
- [Migrations](references/migrations.md): writing, ordering, zero-downtime changes, rollback, per-tool commands, CI checks.
- [Row-level security](references/row-level-security.md): Postgres RLS policies, Supabase example, testing, pitfalls.
- [Database selection](references/database-selection.md): Postgres, SQLite/Turso, Neon, Supabase, Convex, Firebase decision guide.
- A generated `references/resources.md` will list official docs.

## Verification

- [ ] Every table has a primary key; relationships have foreign keys; rules are constraints, not only app code.
- [ ] Indexes exist for foreign keys and known hot queries; an explain plan was checked for the slow ones.
- [ ] Migrations apply cleanly on an empty database; no applied migration was edited.
- [ ] User-owned rows carry an owner column and access is enforced (app checks and/or RLS), with a test using two users.
- [ ] No secrets in code or logs; no service key in client code.
- [ ] Queries are parameterized.
- [ ] Destructive steps follow expand-contract and were approved.
- [ ] Commands run and results reported.

## Hand-offs

- Endpoints, validation, authz in code: `backend-api-engineering`.
- End-to-end small apps and architecture choice: `fullstack-app-development`; quick starters: `starter-projects`.
- UI for the data: `frontend-engineering`.
- Injection, privilege and data-exposure review: `application-security`.
- Test plans and fixtures: `testing-qa`.
- Hosting, backups, environments, CI migrations: `devops-deployment`.
- Parallelizing work across agents: `model-routing-orchestration`.
