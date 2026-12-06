# Architecture Decision Matrix

Pick the first row that meets the requirements. Re-check vendor limits and pricing on official pages before committing; none are claimed here.

## Quick matrix

| Need | Architecture | Data | Auth | Good for |
|---|---|---|---|---|
| One user, one device, works offline | Static/SPA frontend only | localStorage or IndexedDB (SQLite in WASM if relational) | none | calculators, habit/todo for yourself, offline utilities |
| A few server-side actions (send email, call a paid API with a hidden key, form submit) | Frontend + serverless functions | none or a tiny store | optional | contact forms, webhooks, proxying secrets |
| Relational data + user accounts, minimal backend code | Frontend + Supabase | Postgres with RLS | Supabase Auth | notes with login, expense tracker, inventory with roles |
| Live-updating UI, server functions in TypeScript, little glue | Frontend + Convex | Convex documents | Convex auth integrations | collaborative lists, dashboards, chat-like apps |
| Own backend, SQL, portable | Frontend + backend + Neon (Postgres) + ORM (Drizzle/Prisma/SQLAlchemy) | Postgres | Better Auth or framework auth | apps needing custom logic, jobs, integrations |
| Self-managed TypeScript auth with your own DB | Any TS backend + Better Auth | your DB | Better Auth | when you want no vendor-hosted auth |
| Single server, low traffic, simplest ops | One app process + SQLite file on persistent disk | SQLite | session cookie or Better Auth | internal tools, small SaaS prototype, self-hosted |
| Content site with an admin | Static generator or CMS-backed framework | files or hosted DB | admin login only | portfolio with admin, blog |

## Questions in order

1. Does data need to leave the device? No -> local storage. Yes -> continue.
2. Is it private per user? Yes -> accounts and ownership enforcement. No -> maybe public read plus admin-only write.
3. Relational (joins, totals, constraints)? Yes -> Postgres or SQLite. Live collaboration or reactive UI first? -> Convex or Supabase realtime.
4. Do you want to write and host a backend? No -> Supabase or Convex. Yes -> framework backend + Postgres/SQLite.
5. Where will it run? Serverless hosts need pooled or HTTP database connections and cannot keep a SQLite file; a VPS or container with a volume can.
6. How long will it live and how much data? Throwaway demo -> least setup. Real users -> migrations, backups, monitoring.

## Trade-offs to state to the user

- **Local storage**: no server, private by default, but lost if the browser data is cleared and not shared across devices. Offer JSON export/import.
- **Serverless functions**: cheap and simple, but cold starts, time limits and no persistent disk; secrets stay server-side.
- **Supabase**: fastest path to auth + Postgres; security depends on RLS policies you write and test; the publishable key is public by design, the service key is not.
- **Convex**: very little backend code and live queries; its own query model and hosting, so portability is lower.
- **Neon + ORM + own backend**: most control and portability; you build auth, validation and API.
- **Better Auth**: auth lives in your app and database (you own sessions and users); you are responsible for config, email delivery and updates.
- **SQLite**: simplest to run; one writer, needs persistent disk and backups.

## Default recommendation by request

| Request | Start with |
|---|---|
| Expense tracker for myself | local storage with export; upgrade to SQLite/Supabase when sync is needed |
| Expense tracker for family/users | Supabase or Neon + ORM + auth, `user_id` ownership |
| Notes app with auth | Supabase (RLS) or Better Auth + SQLite/Postgres |
| Portfolio with admin | static site + one admin-protected content store (Supabase/SQLite) |
| Mini inventory | Postgres/SQLite with constraints (non-negative stock), roles if multi-user |
| Realtime shared board | Convex or Supabase realtime |

## Record the decision

In the README: chosen architecture, why, what was rejected, and the first thing to change if requirements grow.
