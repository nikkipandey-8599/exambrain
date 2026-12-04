-- Synthetic accounts only; run after bootstrap and both migration scripts.
begin;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","email":"first@example.invalid","is_anonymous":false}',true);
insert into public.daily_account_activity(user_id) values ('10000000-0000-4000-8000-000000000001');
insert into public.product_email_preferences(user_id,email,subscribed) values ('10000000-0000-4000-8000-000000000001','first@example.invalid',true);
insert into public.product_email_preferences(user_id,email,subscribed) values ('10000000-0000-4000-8000-000000000001','first@example.invalid',false) on conflict(user_id) do update set user_id=excluded.user_id,email=excluded.email,subscribed=excluded.subscribed;
do $$ begin
 if (select subscribed from public.product_email_preferences) is distinct from false then raise exception 'Own unsubscribe failed'; end if;
 if (select count(*) from public.daily_account_activity)<>1 then raise exception 'Own activity read failed'; end if;
 begin insert into public.daily_account_activity(user_id) values ('10000000-0000-4000-8000-000000000002'); raise exception 'Foreign activity allowed'; exception when insufficient_privilege then null; end;
 begin insert into public.daily_account_activity(user_id,activity_day) values ('10000000-0000-4000-8000-000000000001',current_date-1); raise exception 'Historical activity allowed'; exception when insufficient_privilege then null; end;
 begin insert into public.daily_account_activity(user_id) values ('10000000-0000-4000-8000-000000000001'); raise exception 'Duplicate activity allowed'; exception when unique_violation then null; end;
 begin update public.product_email_preferences set email='spoof@example.invalid'; raise exception 'Forged email allowed'; exception when insufficient_privilege then null; end;
 begin insert into public.product_email_preferences(user_id,email,subscribed) values ('10000000-0000-4000-8000-000000000002','first@example.invalid',true); raise exception 'Foreign email insert allowed'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000002","email":"second@example.invalid","is_anonymous":false}',true);
do $$ begin
 if exists(select 1 from public.daily_account_activity) or exists(select 1 from public.product_email_preferences) then raise exception 'Cross-account read allowed'; end if;
 delete from public.daily_account_activity;
 if found then raise exception 'Foreign delete allowed'; end if;
 update public.product_email_preferences set subscribed=true;
 if found then raise exception 'Foreign email update allowed'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform 1 from public.daily_account_activity; raise exception 'Anonymous activity read allowed'; exception when insufficient_privilege then null; end;
 begin perform 1 from public.product_email_preferences; raise exception 'Anonymous preference read allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role service_role;
do $$ begin if (select count(*) from public.daily_account_activity)<>1 then raise exception 'Service-role report read failed'; end if; end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","email":"first@example.invalid","is_anonymous":false}',true);
delete from public.daily_account_activity;
do $$ begin if exists(select 1 from public.daily_account_activity) then raise exception 'Own activity deletion failed'; end if; end $$;
rollback;
select 'Preference RLS smoke tests passed' as result;
