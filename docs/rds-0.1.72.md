# PWA 0.1.72

23 stations initially remain in Test. Four candidates are removed locally after two different titles, repeated successful polls and at least 120 seconds of continuous evidence (maximum gap 65 seconds). No stations removed from main playlist.

URadio: latest item only, explicit duration if available, otherwise 480 seconds. Native Android sources: RDC player_info, Muzyczne Radio current_playing.txt, Radio Hit ORB alias. Other regional sources already present. RMF Vibe remains unverified. Exact mount fallback and Tunzilla status probes are experimental; browser CORS and live title matching still require verification. Radio Oko raw and normalized PCM peaks are logged separately.

Automatic two-minute test: fixed snapshot of current Test tab, foreground time including startup, screen wake lock where supported, independent per-station log report, checkpoints after each completed station, manual resume after reload. The four stability candidates may pass after a full slot with at least 110 s playback, 90 s continuous metadata and a title change. Background/paused time does not count. URadio regression fixture corrected to use an older item outside the new freshness window.
