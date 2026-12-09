# 0.1.81 — targeted RDS trial

Only five existing presets in the pending test tab; full playlist and audio engine unchanged. Previous 20-station report remains valid and exportable until a new test starts. Start a NEW test in scope 'Do testów', 5 min each (25 min planned), WASM and background enabled.

- Muzyczne Radio: exact ORB alias age <=120s, separately labelled partial official text, experimental same-mount Revma JSONP fallback.
- Radio Jard: native MyRadioOnline history endpoint; exact station URL and rid=190, timestamps <=360s, never label history as live. Browser cannot set native Referer; CORS/header restrictions may still prevent access.
- Radio Kraków: native exact Małopolskie-Media panel, timestamp <=239s, exact song link; independently attempt official schedule after failed live request.
- Radio Kolor FM: exact Małopolskie-Media fallback after official API/Revma.
- Folk Radio: independent programme request when live JSON fails; programme labelled approximate, not live track.

New diagnostics RDS_TRIAL_081_ATTEMPT/RESULT, RDS_HISTORY, RDS_PARTIAL, separate summary status and observations. New sources are candidates, not proven on-device; browser CORS may still reject them. No new public proxies, no cross-station substitutes. Other 14 unresolved stations deferred, Gniezno remains excluded due to broadcaster-stale metadata. Native repository unchanged.
