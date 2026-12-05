-- Aggregate-only operational reporting. No new personal identifiers or study content.
begin;
create schema if not exists exambrain_admin_private;
revoke all on schema exambrain_admin_private from public,anon,authenticated;
grant usage on schema exambrain_admin_private to service_role;
create or replace function exambrain_admin_private.registration_summary()
returns jsonb language sql stable security definer set search_path='' as $$
 with bounds as (select (now() at time zone 'UTC')::date as d),
 daily as (select (created_at at time zone 'UTC')::date as day,count(*) as n from auth.users,bounds where created_at >= ((d-29)::timestamp at time zone 'UTC') group by 1)
 select jsonb_build_object(
 'total',(select count(*) from auth.users),
 'today',(select count(*) from auth.users,bounds where created_at>= (d::timestamp at time zone 'UTC')),
 'month',(select count(*) from auth.users,bounds where created_at >= (date_trunc('month',d::timestamp) at time zone 'UTC')),
 'daily',(select jsonb_agg(jsonb_build_object('day',s.day::date,'count',coalesce(daily.n,0)) order by s.day) from bounds cross join lateral generate_series(d-29,d,interval '1 day') s(day) left join daily on daily.day=s.day::date)
 ) where current_setting('role',true)='service_role'
$$;
revoke all on function exambrain_admin_private.registration_summary() from public,anon,authenticated;
grant execute on function exambrain_admin_private.registration_summary() to service_role;

create table if not exists public.exambrain_ai_daily_metrics(
 day date not null default ((now() at time zone 'UTC')::date),
 metric text not null check(metric ~ '^(exam|grade|other):(success|failure)$|^(groq|gemini|openrouter|cloudflare):(success|failure)$'),
 count bigint not null default 0 check(count>=0),
 primary key(day,metric)
);
alter table public.exambrain_ai_daily_metrics enable row level security;
revoke all on public.exambrain_ai_daily_metrics from public,anon,authenticated;
grant select,insert,update,delete on public.exambrain_ai_daily_metrics to service_role;

create or replace function public.exambrain_record_ai_metrics(p_metrics jsonb)
returns void language plpgsql security invoker set search_path='' as $$
begin
 if jsonb_typeof(p_metrics) is distinct from 'object' then raise exception 'Invalid metrics'; end if;
 if (select count(*) from jsonb_each(p_metrics))>14 then raise exception 'Too many metrics'; end if;
 insert into public.exambrain_ai_daily_metrics(day,metric,count)
 select (now() at time zone 'UTC')::date,key,value::text::bigint from jsonb_each(p_metrics)
 where jsonb_typeof(value)='number' and value::text ~ '^[1-9][0-9]?$'
 on conflict(day,metric) do update set count=public.exambrain_ai_daily_metrics.count+excluded.count;
end $$;
revoke all on function public.exambrain_record_ai_metrics(jsonb) from public,anon,authenticated;
grant execute on function public.exambrain_record_ai_metrics(jsonb) to service_role;

-- The report reads only the subscription flag; no subscriber email access needed.
grant select(subscribed) on public.product_email_preferences to service_role;

create or replace function public.exambrain_admin_overview()
returns jsonb language sql stable security invoker set search_path='' as $$
with bounds as (select (now() at time zone 'UTC')::date as d),
 days as (select s.day::date as day from bounds cross join lateral generate_series(d-29,d,interval '1 day') s(day)),
 activity as (select user_id,activity_day from public.daily_account_activity,bounds where activity_day between d-29 and d),
 accounts as (select user_id,count(*) as days,max(activity_day) as last from activity group by user_id),
 ai as (select metric,sum(count) as count from public.exambrain_ai_daily_metrics,bounds where day between d-29 and d group by metric)
select jsonb_build_object(
 'active',(select count(*) from accounts),
 'returning',(select count(*) from accounts where days>=2),
 'today',(select count(*) from activity,bounds where activity_day=d),
 'accounts',(select coalesce(jsonb_agg(jsonb_build_object('id',user_id,'days',days,'last',last) order by days desc,last desc,user_id),'[]'::jsonb) from (select * from accounts order by days desc,last desc,user_id limit 50) a),
 'truncated',false,
 'registrations',exambrain_admin_private.registration_summary(),
 'dailyActivity',(select jsonb_agg(jsonb_build_object('day',days.day,'count',(select count(*) from activity where activity_day=days.day)) order by days.day) from days),
 'subscribers',(select count(*) from public.product_email_preferences where subscribed),
 'reviews',(select jsonb_build_object('total',count(*),'average',round(avg(stars),1)) from public.reviews where hidden is not true),
 'feedback',(select jsonb_build_object('yes',count(*) filter(where rating='yes'),'somewhat',count(*) filter(where rating='somewhat'),'no',count(*) filter(where rating='no')) from public.generation_feedback),
 'ai',(select coalesce(jsonb_object_agg(metric,count),'{}'::jsonb) from ai),
 'aiFirstDay',(select min(day) from public.exambrain_ai_daily_metrics),
 'quotaRows',(select count(*) from public.ai_usage,bounds where created_at>=((d-29)::timestamp at time zone 'UTC'))
 )
$$;
revoke all on function public.exambrain_admin_overview() from public,anon,authenticated;
grant execute on function public.exambrain_admin_overview() to service_role;
commit;
