# Migrations

## Principles

1. Schema changes live in version-controlled, ordered migration files; the database records which have run.
2. **Never edit a migration that has been applied** to any shared database (staging, production, a teammate's). Fix forward with a new migration. Editing an unapplied local one is fine.
3. Forward-only is the baseline. Write a `down`/revert when it is safe and cheap; for destructive changes, the real rollback is a backup plus a new forward migration.
4. One logical change per migration; small and reviewable; named by intent (`add_invoices_status_index`).
5. Migrations are deterministic and idempotent-friendly (`IF NOT EXISTS` where the tool allows) and do not depend on application code that may change.
6. Generate from the schema source (Prisma, Drizzle, Django, Alembic autogenerate) but always read the generated SQL before applying.
7. Data migrations (backfills) are separate from schema migrations, batched, and resumable.
8. CI applies all migrations to an empty database and fails if the resulting schema differs from the declared one (drift check).

## Zero-downtime pattern (expand and contract)

- **Add column**: nullable or with a constant default first. Backfill in batches. Add NOT NULL/constraint after (in Postgres use `NOT VALID` then `VALIDATE CONSTRAINT`).
- **Rename**: add new column, dual-write, backfill, switch reads, stop writing old, drop old in a later release.
- **Drop**: remove all code uses first, deploy, then drop.
- **Type change**: new column + backfill + swap, not in-place rewrite on large tables.
- **Indexes** on live Postgres tables: `CREATE INDEX CONCURRENTLY` (cannot run inside a transaction block; configure the tool accordingly).
- Avoid long locks: set `lock_timeout`, keep DDL fast, avoid rewriting big tables during peak.

## Tool commands (confirm against the project's version)

| Tool | Create | Apply |
|---|---|---|
| Prisma | `prisma migrate dev` | `prisma migrate deploy` (prod) |
| Drizzle | `drizzle-kit generate` | `drizzle-kit migrate` |
| Alembic | `alembic revision --autogenerate -m "..."` | `alembic upgrade head` |
| Django | `makemigrations` | `migrate` |
| Supabase CLI | `supabase migration new name` | `supabase db push` / `supabase db reset` locally |
| Rails/Laravel/EF/Flyway/Liquibase/goose/sqlx | idiomatic generator | idiomatic apply |

Dev-only shortcuts (`prisma db push`, `drizzle-kit push`, `synchronize: true`) skip history; do not use them against shared or production data.

## Workflow for the agent

1. Read the current schema and last few migrations.
2. Make the change in the schema source; generate the migration.
3. Read the SQL. Check for locks, data loss, defaults on large tables, and missing indexes/constraints.
4. Apply to a **local or throwaway** database; run tests; run the app.
5. Commit schema + migration together. Never apply to production without explicit approval and a backup/restore plan.
6. If a mistake was already applied elsewhere, write a corrective migration.

## Seeds and fixtures

Separate seed scripts for development data; reference data (countries, roles) can be a migration or an idempotent seed. Never seed fake users into production.

## Rollback thinking

Ask before applying: if this fails halfway or the release must revert, what state is the database in, and can the previous app version run against it? Expand-contract keeps the old app version working during rollout.
