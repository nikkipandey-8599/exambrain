# Phase 6: free-tier efficiency

## Implemented
- Respect Retry-After for rate limiting and temporary AI outages in the browser. Identical active requests and cached valid responses still take precedence.
- Clear transient AI state on account changes and sign-out; prevent old pending requests from repopulating the cache.
- Bound browser fetch time and server time-budget configuration; keep existing provider fallback and full study-kit quantities.
- Encourage concise explanations without reducing question counts.
- Add retry/backpressure regression tests.

## Operational checks before release
- Confirm actual provider free quotas and billing settings in each provider dashboard. A model's availability or free tier may change. Do not enable paid fallback automatically.
- Test repeated generation, quota response, offline grading and logout/account switching.
- Track successful generations, fallback rates, 429/503 responses and provider latency using existing server metrics. Never log student notes, tokens or API keys.
- Inspect Supabase table sizes, query statistics, index coverage and API usage with the project dashboard. Cloud history presently retrieves full session and result lists; pagination and incremental sync need careful testing to avoid losing records. No database migration or production quota change is included.
- Check Vercel function usage and build limits. Keep public guides static.
- Define thresholds from actual dashboards before claiming a traffic capacity; no unlimited usage or zero-cost scaling guarantee.
