create extension if not exists pg_cron;
create extension if not exists pg_net;

-- pg_cron runs on UTC. Check the Denver clock hourly so the job fires at
-- 7:00 AM local time in both standard time and daylight saving time.
select cron.unschedule(jobid)
from cron.job
where jobname = 'daily-challenge-creator';

select cron.schedule(
  'daily-challenge-creator',
  '0 * * * *',
  $job$
    select case
      when extract(hour from timezone('America/Denver', now())) = 7 then
        net.http_post(
          url := 'https://jwzpyslljztqnokyduly.supabase.co/functions/v1/create-daily-challenge',
          headers := '{"Content-Type":"application/json"}'::jsonb,
          body := '{}'::jsonb
        )
      else null::bigint
    end;
  $job$
);
