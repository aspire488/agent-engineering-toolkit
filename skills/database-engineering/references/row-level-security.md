# Row-Level Security (Postgres)

## What it is

RLS makes the database filter rows per request: a policy is a boolean expression attached to a table and an operation. When enabled, a role that is subject to RLS sees and changes only rows the policy allows. With no policy and RLS on, access is denied by default. It is a second line of defence, and the primary one when clients talk to the database through an API layer such as PostgREST (as Supabase does).

## Key facts

- `ALTER TABLE t ENABLE ROW LEVEL SECURITY;` turns it on. `FORCE ROW LEVEL SECURITY` also applies it to the table owner.
- Policies are per command: `SELECT`, `INSERT`, `UPDATE`, `DELETE`, or `ALL`. `USING` filters existing rows (read, and the rows eligible for update/delete). `WITH CHECK` validates new or changed rows (insert/update).
- Multiple permissive policies are OR-ed; restrictive ones are AND-ed.
- Superusers and roles with `BYPASSRLS` ignore it. Service-role keys in Supabase bypass RLS: they must stay on the server.
- Views run with the view owner's rights by default and can bypass RLS; use security-invoker views where supported.

## Pattern: owner-only table

```sql
create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(body) <= 10000),
  created_at timestamptz not null default now()
);
create index notes_user_id_idx on notes(user_id);

alter table notes enable row level security;

create policy "notes_select_own" on notes for select
  using (user_id = (select auth.uid()));
create policy "notes_insert_own" on notes for insert
  with check (user_id = (select auth.uid()));
create policy "notes_update_own" on notes for update
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "notes_delete_own" on notes for delete
  using (user_id = (select auth.uid()));
```

Wrapping `auth.uid()` in a `select` lets the planner evaluate it once per statement. Index the column the policy filters on.

## Supabase specifics

- `auth.uid()` returns the id from the verified JWT; policies target roles `authenticated` or `anon` via `to authenticated`.
- Tables in the exposed schema (`public`) are reachable through the auto API: enable RLS on every one, including join and lookup tables.
- The publishable (anon) key may be in the browser **only because** RLS protects the data. The service-role/secret key never goes client-side.
- Storage buckets have their own policies on `storage.objects`; scope by path prefix equal to the user id.
- Keep policies in migration files, not only in the dashboard.

## Other patterns

- **Shared/team data**: membership table `(team_id, user_id, role)`; policy `exists (select 1 from memberships m where m.team_id = t.team_id and m.user_id = (select auth.uid()))`. Index `(user_id, team_id)`. Use a `security definer` helper function with a fixed `search_path` to avoid recursive policy evaluation.
- **Public read, owner write**: `for select using (true)` plus owner insert/update/delete policies.
- **Role-based**: put role in a table or a signed claim; never trust a user-editable metadata field for authorization.
- **Non-Supabase Postgres**: set the identity per transaction (`set_config('app.user_id', $1, true)`) from a trusted backend and read it with `current_setting` in policies; connect with a non-owner role.

## Testing

1. Create two users A and B with data.
2. As A: select returns only A's rows; insert with B's `user_id` fails; update/delete of B's rows affect zero rows.
3. As anon: expect nothing or denial.
4. Test in SQL by switching role and claims (`set local role authenticated; set local request.jwt.claims ...`) or via the client with real sessions.
5. Add these as automated tests; run them on every migration.

## Pitfalls

- Forgetting `enable row level security` on a new table (add a CI query listing public tables without RLS).
- Policy on SELECT only, so updates are unchecked; or `UPDATE` with `USING` but no `WITH CHECK`, letting a user reassign ownership.
- Subqueries in policies without indexes (slow); policies that query the same table (recursion).
- Relying on RLS but exposing a service key; or skipping app-side checks where the backend connects as an owner/bypass role (RLS does nothing there).
- `security definer` functions without `set search_path` (privilege escalation).
