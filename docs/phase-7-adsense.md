# Phase 7: AdSense-only monetization

- Remove the UPI contribution component and QR asset. No payment feature, premium tier or affiliate links are introduced.
- Review the draft About, Contact, Privacy and Terms pages before production. Confirm contact mailbox access, provider retention and applicable child-user consent and deletion procedures.
- Review GA4 enhanced measurement and query-string redaction on preview; optional analytics is separate from ad consent.
- In AdSense, add exambrain.me under Sites. Use the actual account's verification meta tag or ads.txt entry. Never invent a publisher ID. Deploy the reviewed public site before requesting review; wait for Ready status before serving ads.
- Configure Google-certified CMP where required, update advertising privacy disclosures, determine appropriate child-user ad treatment, and restrict ad placements to useful public content (initially study guides). Do not place ads in login, private study workspace, quiz, payment or error screens.
- Review ad placement manually and avoid misleading placements or incentivized clicks. Do not enable ads automatically before approval.
- Google documentation: https://support.google.com/adsense/answer/7584263 and https://support.google.com/adsense/answer/13554116

Owner-provided publisher ID is configured in the homepage verification meta tag and public/ads.txt. Select Meta tag or Ads.txt snippet in AdSense after production deployment. No ad-serving script is activated. No revenue is guaranteed. The existing free study kit quantities stay unchanged.
