# RDS 0.1.86
- Wnet (MiŚ) and Pop (Ciężkoranni) approved as programme-only from 0.1.85 user report, kept in playlist and removed from pending cohort.
- Remaining tests: Centrum, Hit, Oko; default 5 min per station (15 min total). Centrum needs at least two fresh distinct tracks; Oko needs WASM/PCM repeat after network drop; Hit needs a verified title source.
- HTML entity decoding in shared cleanRds, numeric and named, text rendering only. Export programmeCount, programmes, programmeSources, observations and provider when known; tracks remain separate. Existing event logs retained.
- Hit candidates: RadioTrucker shows a title without verified timestamp; GetMeRadio and MyRadioOnline currently show blank track; ORB playlist empty. Add bounded read-only diagnostics, no unverified live source enabled.
- Preserve official-first source order, no DSP changes, no Worker version bump. User device test remains necessary.
