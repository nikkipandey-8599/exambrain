-- Apply only after the activity table is deployed and tested.
-- Review extension availability and project limits before applying.
begin;
create extension if not exists pg_cron;
select cron.schedule('exambrain-activity-retention','17 3 * * *',
  $job$delete from public.daily_account_activity where activity_day < ((now() at time zone 'utc')::date - 29)$job$);
commit;
-- Verify: select jobname,schedule,active from cron.job where jobname='exambrain-activity-retention';
-- Rollback scheduling only: select cron.unschedule('exambrain-activity-retention');
