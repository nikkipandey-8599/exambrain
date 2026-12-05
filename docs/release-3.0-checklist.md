# ExamBrain 3.0 release verification

## Local verification
- npm test (all tests must pass)
- npm run build (compare main bundle with 550.30 kB / 157.02 kB gzip baseline)
- npm audit --omit=dev
- npm run dev:full (requires private .env.local; never commit credentials)

## Browser acceptance
- Generate 20 MCQs, 7 short answers and 20 flashcards.
- Complete quiz, open report and export PDF.
- Verify keyboard controls, flashcard speech and mobile navigation.
- Verify account A and B never see each other's study history.
- Verify cloud sync, restore and delete. Never import ownerless legacy local records.
- Test password recovery email and direct /reset-password navigation.
- Verify review submission, own-review editing, one helpful vote per signed-in account, and admin reply/delete.
- Test installed PWA and offline interface; AI and cloud operations need network.
- Verify reduced motion and visible keyboard focus.

## Production release
- Verify Production/Preview Vercel environment variables privately; at least one real provider must work.
- Verify Supabase recovery redirect allowlist.
- Deploy preview first, complete browser checks, then merge the reviewed PR.
- Verify exambrain.me, robots.txt, sitemap.xml and password recovery noindex header.
- Check AI logs, sync and voting after deployment.
- Do not revert database security policies to restore an older insecure voting client.
- Old production direct helpful-vote updates are intentionally denied by the new database permissions.
- No automatic claim of unowned legacy local records; they remain preserved.
- Do not publish secrets or delete stored data during testing.

## Phase 4 additional checks
- Confirm quota refusal and unavailable quota service never reach AI providers.
- Confirm malformed OCR data is refused before provider access.
- Confirm admin review reply remains saved if email delivery fails.
- Confirm API responses are no-store; test with preview, never production user data.
