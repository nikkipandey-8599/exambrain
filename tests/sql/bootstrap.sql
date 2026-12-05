-- Disposable PostgreSQL test database only. Never run against a hosted database.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
grant usage on schema auth,public to anon,authenticated,service_role;
insert into auth.users values ('10000000-0000-4000-8000-000000000001'),('10000000-0000-4000-8000-000000000002');

alter table auth.users add column created_at timestamptz not null default now();
create table public.reviews(stars integer,hidden boolean);
create table public.generation_feedback(rating text);
create table public.ai_usage(created_at timestamptz);
grant select on public.reviews,public.generation_feedback,public.ai_usage to service_role;
