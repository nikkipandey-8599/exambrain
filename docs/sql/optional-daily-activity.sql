-- Review and test on a non-production project before applying.
begin;
create table if not exists public.daily_account_activity (
 user_id uuid not null references auth.users(id) on delete cascade,
 activity_day date not null default ((now() at time zone 'utc')::date),
 primary key(user_id,activity_day)
);
create index if not exists daily_account_activity_day_idx on public.daily_account_activity(activity_day);
alter table public.daily_account_activity enable row level security;
revoke all on public.daily_account_activity from public,anon,authenticated;
grant insert(user_id,activity_day) on public.daily_account_activity to authenticated;
drop policy if exists activity_own_today on public.daily_account_activity;
create policy activity_own_today on public.daily_account_activity for insert to authenticated
with check ((select auth.uid())=user_id and activity_day=((now() at time zone 'utc')::date));
grant select,delete on public.daily_account_activity to authenticated;
grant select on public.daily_account_activity to service_role;
drop policy if exists activity_own_read on public.daily_account_activity;
create policy activity_own_read on public.daily_account_activity for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists activity_own_delete on public.daily_account_activity;
create policy activity_own_delete on public.daily_account_activity for delete to authenticated using ((select auth.uid())=user_id);
commit;
-- Service role reads through the server endpoint, never in the browser.
-- Set EXAMBRAIN_ADMIN_USER_ID to the verified administrator's auth UUID, server only.
-- Before enabling: confirm opt-in and delete workflow; schedule retention purge of rows older than 30 days.
