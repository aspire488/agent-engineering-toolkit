create table public.bookmarks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null,
  created_at timestamptz not null default now()
);

create index bookmarks_user_id_idx on public.bookmarks using btree (user_id);

alter table public.bookmarks enable row level security;

revoke all on table public.bookmarks from anon, authenticated;
grant select, insert, update, delete on table public.bookmarks to authenticated;

create policy "Users can view their own bookmarks"
on public.bookmarks for select to authenticated
using ( (select auth.uid()) = user_id );

create policy "Users can insert their own bookmarks"
on public.bookmarks for insert to authenticated
with check ( (select auth.uid()) = user_id );

create policy "Users can update their own bookmarks"
on public.bookmarks for update to authenticated
using ( (select auth.uid()) = user_id )
with check ( (select auth.uid()) = user_id );

create policy "Users can delete their own bookmarks"
on public.bookmarks for delete to authenticated
using ( (select auth.uid()) = user_id );
