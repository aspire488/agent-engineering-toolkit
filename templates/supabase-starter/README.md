# Supabase starter: bookmarks

Vite + vanilla TypeScript app. Magic-link auth via `@supabase/supabase-js`; a `bookmarks` table protected by Row Level Security (RLS).

## Architecture
- `supabase/migrations/20260101000000_init.sql`: table, grants, RLS, four per-operation policies.
- `src/lib/bookmarks.ts`: pure URL/title normalisation (unit tested).
- `src/lib/supabase.ts`: client built from `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` only.
- `src/main.ts`: DOM UI (uses `textContent`, never `innerHTML`).

## Prerequisites
Node 20+. For a running app: Docker + Supabase CLI (local stack) **or** a Supabase project (account). No account is needed for build/tests.

## Setup
```
npm install
npm test && npm run build
# local backend (needs Docker; no login required):
npx supabase init        # creates supabase/config.toml (not committed here; the CLI generates it)
npx supabase start       # prints API URL and publishable key
npx supabase db reset    # applies supabase/migrations
cp .env.example .env.local   # fill URL and publishable key
npm run dev
```
For a hosted project, run the migration SQL in the SQL editor or `supabase link` + `supabase db push` (requires `supabase login`, which this template does not do for you).

## How data is protected
`user_id` defaults to `auth.uid()`. RLS is enabled, `anon` has no grants, `authenticated` gets CRUD, and each policy requires `(select auth.uid()) = user_id`. The browser only holds the publishable key, so the database, not the app code, enforces ownership. Never ship a secret / service-role key in a `VITE_` variable.

## Verified vs NOT verified
Verified locally: `npm run build` (tsc + vite) and `npm test` (15 tests): normalisation logic; static checks that every `create table` is followed by `enable row level security`, that all four policies use `(select auth.uid())`, and that no `src` file references the service-role key.
NOT verified: RLS policies were **not executed against a live database** (no pgTAP, no CI); the migration SQL was not run through Postgres; the magic-link flow and UI were not exercised in a browser. Static checks are regex-based and are not proof of security. Add pgTAP tests (`supabase test db`) before relying on it.

## Deploy
Build with `npm run build`, host `dist/` on any static host, and set the two `VITE_` variables at build time. Add the site URL to Auth > URL Configuration redirect allow-list so magic links return to it. Push migrations to the hosted project before first use.
