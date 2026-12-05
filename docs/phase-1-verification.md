# Phase 1 release verification

## Monitoring
Use the authenticated Vercel project Logs dashboard. Filter for AI metric. Each attempt logs provider, outcome, HTTP status where available, and elapsed milliseconds. No prompts, answers, API keys or user identifiers are included in these events. These are operational logs, not a persistent usage dashboard or a token billing meter. Retention depends on the hosting plan.

## Release gates
- npm ci; npm test; npm run build; npm audit --omit=dev; npm audit
- Check UI for hardcoded question counts and verify quiz, flashcards, grading and OCR.
- Verify consume_ai_quota exists in Supabase and fails closed when unavailable.
- Use a preview deployment with working, server-only provider credentials and non-sensitive sample notes.
- Verify model IDs and provider quotas in their dashboards; optional Cloudflare remains disabled until configured and usage limits are understood.
- Verify rate-limit fallback and malformed output regression tests.
- Do not merge until these checks pass. Do not use npm audit fix --force blindly.
- Rollback: revert the release merge and redeploy the previous working deployment if needed.

## Known limitations
Browser cache and provider cooldowns are in memory, not durable or distributed. Free-tier availability and quota exhaustion cannot be eliminated. No new paid service is required by the code.
