begin;
insert into public.product_email_preferences(user_id,email,subscribed) values ('10000000-0000-4000-8000-000000000001','first@example.invalid',true);
insert into public.reviews(stars,hidden) values (5,false),(1,true);
insert into public.generation_feedback(rating) values ('yes'),('no');
set local role anon;
do $$ begin
 if has_function_privilege(current_user,'public.exambrain_admin_overview()','execute') or has_function_privilege(current_user,'public.exambrain_record_ai_metrics(jsonb)','execute') or has_table_privilege(current_user,'public.exambrain_ai_daily_metrics','select,insert,update,delete') then raise exception 'anon access'; end if;
end $$;
reset role;
set local role authenticated;
do $$ begin
 if has_function_privilege(current_user,'public.exambrain_admin_overview()','execute') or has_function_privilege(current_user,'public.exambrain_record_ai_metrics(jsonb)','execute') or has_table_privilege(current_user,'public.exambrain_ai_daily_metrics','select,insert,update,delete') then raise exception 'authenticated access'; end if;
end $$;
reset role;
set local role service_role;
select public.exambrain_record_ai_metrics('{"exam:success":1,"groq:success":1}'::jsonb);
select public.exambrain_record_ai_metrics('{"exam:success":1}'::jsonb);
do $$ declare report jsonb; begin
 report:=public.exambrain_admin_overview();
 if (report#>>'{registrations,total}')::int is distinct from 2 or (report#>>'{ai,exam:success}')::int is distinct from 2 or (report->>'subscribers')::int is distinct from 1 or (report#>>'{reviews,total}')::int is distinct from 1 or (report#>>'{feedback,yes}')::int is distinct from 1 or jsonb_array_length(report->'dailyActivity') is distinct from 30 then raise exception 'Unexpected report: %',report; end if;
end $$;
rollback;
