-- Job diario: ~90 search.list YouTube (cuota free ~100/día) para backfill
-- imslp_catalog.link_youtube. Reanudable; quota no marca youtube_searched_at.
-- 12:00 UTC = 09:00 ART (después del reset de cuota YT a medianoche PT).

SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'ofrn-imslp-youtube-daily';

SELECT cron.schedule(
  'ofrn-imslp-youtube-daily',
  '0 12 * * *',
  $$
  SELECT net.http_post(
    url := 'https://muxrbuivopnawnxlcjxq.supabase.co/functions/v1/imslp-youtube-daily-cron',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || COALESCE(
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'db_backup_service_role' LIMIT 1),
        ''
      ),
      'apikey', COALESCE(
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'db_backup_service_role' LIMIT 1),
        ''
      ),
      'x-db-backup-cron-secret', COALESCE(
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'db_backup_cron_secret' LIMIT 1),
        ''
      )
    ),
    body := '{"limit":90}'::jsonb,
    timeout_milliseconds := 120000
  ) AS request_id;
  $$
);
