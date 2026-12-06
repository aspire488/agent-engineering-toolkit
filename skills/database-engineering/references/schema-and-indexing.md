# Schema and Indexing

## Modelling steps

1. Nouns become tables; one fact in one place.
2. Relationships: one-to-many = foreign key on the "many" side; many-to-many = join table with composite key or unique pair; one-to-one = FK with UNIQUE.
3. Choose keys: `bigint identity` or UUID (v7 or time-ordered preferred for index locality) as surrogate primary key; add a UNIQUE constraint on natural keys (email, slug).
4. Types: use the precise type. Money as integer minor units or `numeric`; timestamps as `timestamptz` stored in UTC; booleans as boolean; enums as a CHECK or lookup table (lookup tables are easier to change); JSON columns only for genuinely schemaless payloads.
5. Constraints: NOT NULL by default; CHECK for ranges and states; FOREIGN KEY with an explicit `ON DELETE` (CASCADE for owned children, RESTRICT for shared references, SET NULL for optional links).
6. Ownership: `user_id`/`tenant_id` on every user-owned table, NOT NULL, indexed, used in policies and queries.
7. Soft delete (`deleted_at`) only when undo or audit is required; remember every query and unique index must account for it (partial unique index `WHERE deleted_at IS NULL`).
8. Audit columns: `created_at`, `updated_at`; keep an append-only event/audit table for sensitive changes.

## Normalize vs denormalize

Normalize to 3NF by default: it prevents update anomalies. Denormalize when a measured read path is too slow or too complex, and choose the lightest option first: a covering index, a view, a materialized view, then a stored counter or copied column kept in sync by a transaction or trigger. Document each denormalization and how it stays correct. Never denormalize to "save a join" without a measurement.

## Indexes

| Index | Use |
|---|---|
| B-tree (default) | equality, range, ORDER BY, prefix match |
| Composite `(a, b)` | queries filtering `a` or `a` and `b`; order columns by equality first, then range/sort |
| Unique | enforce rules; also serve lookups |
| Partial (`WHERE ...`) | small hot subset, soft-delete uniqueness |
| Covering (`INCLUDE`) | index-only scans |
| GIN | JSONB containment, arrays, full-text search (Postgres) |
| GiST / BRIN | ranges and geometry / huge append-only time-ordered tables |
| Expression | lookups on `lower(email)` |

Rules: index every foreign key (Postgres does not do it automatically); each index slows writes and uses space, so drop unused ones; `LIKE '%x%'` cannot use a B-tree (use trigram or full-text); functions on a column in WHERE defeat a plain index.

## Explain plans

- Postgres: `EXPLAIN (ANALYZE, BUFFERS) <query>` (run writes inside a transaction you roll back). SQLite: `EXPLAIN QUERY PLAN`. MySQL: `EXPLAIN` / `EXPLAIN ANALYZE`.
- Look for sequential scans on large tables with selective filters, row estimate vs actual mismatches (stale statistics: `ANALYZE`), sorts spilling to disk, nested loops over large sets, N+1 patterns in the application log.
- Fix in order: correct query shape and pagination (keyset instead of big OFFSET) -> right index -> statistics -> schema change -> caching.
- Test with realistic row counts; plans on ten rows mislead.
- Enable slow-query logging or the host's query insights to find real offenders.

## Transactions and concurrency

- Wrap multi-row invariants in one transaction; keep it short.
- Default isolation (Postgres read committed) is fine for most; use `SERIALIZABLE` or explicit locks for check-then-write logic and retry on serialization failure.
- Prefer constraints and atomic statements (`UPDATE ... SET qty = qty - 1 WHERE qty > 0`, `INSERT ... ON CONFLICT`) over read-modify-write in application code.
- Idempotent writes: unique key on the external event or idempotency key.
- Connection pooling: serverless functions need a pooler or HTTP driver; respect pool limits.

## ORM vs SQL

| Tool | Notes |
|---|---|
| Drizzle (TS) | SQL-like typed builder, schema in TS, generates SQL migrations; light runtime |
| Prisma (TS) | schema DSL, generated client, strong DX; raw SQL available for complex queries |
| Kysely / sqlc / SQLx / jOOQ | typed SQL; you write SQL, types are generated or inferred |
| SQLAlchemy (Python) | Core for SQL, ORM for mapping; Alembic for migrations |
| Django ORM | tight with Django admin and migrations |
| Eloquent, EF Core, Hibernate/JPA, Diesel/SeaORM, GORM/ent | idiomatic per ecosystem |

Guidance: use the ORM for CRUD and relations, raw parameterized SQL for reports, bulk operations and tuned queries; watch for N+1 (eager load or join); never build SQL by string concatenation; keep the ORM's migration tool as the single source of schema truth; do not hand-edit the DB behind it.
