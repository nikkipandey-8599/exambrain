-- Staging review required; do not apply to production before verification.
begin;
create table if not exists public.product_email_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 email text not null check (length(email)<=320),
 subscribed boolean not null default false,
 updated_at timestamptz not null default now()
);
alter table public.product_email_preferences enable row level security;
revoke all on public.product_email_preferences from public,anon,authenticated;
grant select on public.product_email_preferences to authenticated;
grant insert(user_id,email,subscribed),update(user_id,email,subscribed) on public.product_email_preferences to authenticated;
drop policy if exists email_own_read on public.product_email_preferences;
create policy email_own_read on public.product_email_preferences for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists email_own_insert on public.product_email_preferences;
create policy email_own_insert on public.product_email_preferences for insert to authenticated with check ((select auth.uid())=user_id and email=(select auth.jwt()->>'email') and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
drop policy if exists email_own_update on public.product_email_preferences;
create policy email_own_update on public.product_email_preferences for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id and email=(select auth.jwt()->>'email') and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create or replace function public.set_product_email_updated_at() returns trigger language plpgsql security invoker set search_path='' as $$ begin new.updated_at=now();return new;end;$$;
revoke execute on function public.set_product_email_updated_at() from public,anon,authenticated;
drop trigger if exists product_email_updated on public.product_email_preferences;
create trigger product_email_updated before update on public.product_email_preferences for each row execute function public.set_product_email_updated_at();
commit;
-- Owner-only SQL editor export, never expose as a public view/RPC:
-- select p.email,p.updated_at from public.product_email_preferences p join auth.users u on u.id=p.user_id
-- where p.subscribed and u.email_confirmed_at is not null and u.email=p.email;
-- Before every campaign reconcile withdrawals and deleted/changed accounts with Resend.
-- Never re-subscribe a Resend-suppressed contact via CSV. No historical user backfill.
