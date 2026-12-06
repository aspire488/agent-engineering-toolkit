# Database Selection

Choose the least complex option that fits the data shape, users and team. Check the vendor's official pricing and limits page before quoting any number; none are stated here.

## Decision order

1. **Is the data only for one device and one user?** Browser storage (IndexedDB/localStorage) or a local file/SQLite. No server needed.
2. **One server, modest traffic, simple ops?** SQLite (WAL mode) in the app's persistent volume, backed up (e.g. Litestream or scheduled copies). Fast, zero service to run. Not suited to many app servers writing, or ephemeral/serverless filesystems.
3. **Relational data, several users, reports, constraints?** PostgreSQL. This is the default for anything that will grow.
4. **Need hosted auth, row-level access from the client, storage, realtime in one product?** Supabase (Postgres + auth + storage + realtime; relies on RLS).
5. **Serverless app that wants Postgres with branching and scale-to-zero?** Neon (serverless Postgres), used with an ORM and your own backend/auth.
6. **Edge or per-tenant SQLite databases, low-latency reads near users?** Turso (libSQL, SQLite-compatible).
7. **Reactive UI state with server functions, TypeScript end to end, minimal backend code?** Convex (document store with live queries and a TypeScript function layer). Trade-off: its own data model and query API, not SQL.
8. **Mobile-first realtime sync, Google ecosystem?** Firebase (Firestore/Realtime DB, Auth). Trade-off: document model, query limits, security rules to learn, harder relational queries.

## Comparison

| Option | Strengths | Watch out for |
|---|---|---|
| Postgres (self/managed) | constraints, joins, RLS, extensions, JSONB, mature tooling | ops burden if self-hosted; pooling for serverless |
| SQLite | zero-config, fast, one file, great for small apps and tests | single writer, needs persistent disk, scaling out is manual |
| Neon | Postgres compatibility, branching for previews, serverless scaling | cold starts, connection model; bring your own auth |
| Supabase | Postgres + auth + storage + realtime + dashboard | RLS discipline mandatory; service key secrecy; vendor features couple you |
| Turso | SQLite semantics, replicas near users, many small DBs | SQLite limits; different consistency characteristics |
| Convex | reactive queries, type-safe functions, less glue code | non-SQL model, data portability, vendor lock-in |
| Firebase | realtime sync, auth, hosting, mobile SDKs | denormalized modelling, rules complexity, query limits |

## Questions that decide it

- Do I need joins, transactions and constraints across entities? Prefer SQL.
- Will clients talk to the database directly? Then access rules (RLS or security rules) are the real backend; budget time to test them.
- Is realtime collaboration or live UI the core feature? Consider Convex, Supabase realtime or Firebase.
- Where will it run (serverless, single VPS, edge)? Match connection model to runtime.
- Can the user export their data and leave? Favor open formats and standard SQL.
- Does the team already know one? Familiarity beats novelty for small projects.

## Pairings that work

- Postgres + Drizzle/Prisma + own backend + Better Auth or similar.
- Supabase (auth + Postgres + RLS) + a thin client; add edge/server functions for secrets and third-party calls.
- SQLite + Drizzle/Prisma/sqlc + single-server backend.
- Convex alone for small reactive apps, with its auth integration.

## Migration between choices

Start on the simplest choice; keep data access behind a small module so a swap is possible. Moving from SQLite to Postgres is straightforward with a standard SQL layer; moving from a document store to SQL is a remodel. Do not switch databases mid-project without a concrete problem.
