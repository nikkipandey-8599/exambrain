CREATE OR REPLACE FUNCTION public.consume_ai_quota()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  -- LIMITS ------------------------------------------------------------
  c_user_per_minute   constant int := 10;   -- requests per user per minute
  c_user_per_day      constant int := 120;  -- requests per user per 24 hours
  c_global_per_minute constant int := 30;   -- requests from ALL users per minute
  -- -------------------------------------------------------------------
  v_uid           uuid := auth.uid();   -- read from the caller's verified JWT; cannot be spoofed
  v_user_minute   int;
  v_user_day      int;
  v_global_minute int;
begin
  if v_uid is null then
    return jsonb_build_object('allowed', false, 'reason', 'unauthenticated', 'retry_after', 0);
  end if;

  -- Serialise requests from the same user so parallel calls can't both slip past a limit
  perform pg_advisory_xact_lock(82731, 1);
  perform pg_advisory_xact_lock(hashtext(v_uid::text));

  -- Occasional housekeeping so the table stays small
  if random() < 0.02 then
    delete from public.ai_usage where created_at < now() - interval '2 days';
  end if;

  select count(*) into v_user_minute
    from public.ai_usage
   where user_id = v_uid and created_at > now() - interval '1 minute';
  if v_user_minute >= c_user_per_minute then
    return jsonb_build_object('allowed', false, 'reason', 'user_minute', 'retry_after', 30);
  end if;

  select count(*) into v_user_day
    from public.ai_usage
   where user_id = v_uid and created_at > now() - interval '24 hours';
  if v_user_day >= c_user_per_day then
    return jsonb_build_object('allowed', false, 'reason', 'user_day', 'retry_after', 3600);
  end if;

  select count(*) into v_global_minute
    from public.ai_usage
   where created_at > now() - interval '1 minute';
  if v_global_minute >= c_global_per_minute then
    return jsonb_build_object('allowed', false, 'reason', 'global', 'retry_after', 20);
  end if;

  insert into public.ai_usage (user_id) values (v_uid);
  return jsonb_build_object('allowed', true);
end;
$function$
;
