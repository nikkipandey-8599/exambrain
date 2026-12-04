# Database release audit — 2026-12-04
Read-only inspection of live ExamBrain: 1105 auth accounts, healthy project, one confirmed administrator matching the existing admin UI. Both consume_ai_quota and vote_review_helpful check auth.uid(), use empty search_path and deny anonymous EXECUTE. Both underlying tables have RLS enabled and deny direct CRUD to anon/authenticated. Retain the intended RPC grants; direct authenticated quota consumption remains an abuse consideration, not a complete penetration test.
Activity and email tables absent; pg_cron available but not installed; no development branch found. Do not use NotesHub as staging. No production migration applied.
## Release order
1. Use an isolated local Supabase instance or free staging project with synthetic accounts. Apply optional-daily-activity.sql and product-email-preferences.sql. Test own insert/read/delete, foreign and anonymous denial, date restriction, duplicate prevention, email update/withdrawal and verified email matching. No production student records needed.
2. Verify service-role read, server-only EXAMBRAIN_ADMIN_USER_ID and endpoint 401/403/200 behavior. Apply activity-retention.sql only after table verification and check scheduled job execution. Verify deletion with a synthetic account.
3. Rerun app tests/build, check account settings and founder links. Review privacy disclosures, actual hosting environment and provider limits. Then apply reviewed production migrations and verify.
4. Resend: only confirmed opted-in contacts, reconcile withdrawals and suppressions, use unsubscribe links; no bulk enrollment of existing users. No marketing send performed.
5. Merge only after verification. Verify public ads.txt, sitemap and pages before requesting AdSense review.
