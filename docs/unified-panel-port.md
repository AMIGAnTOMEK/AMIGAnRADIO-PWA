# PWA unified panel port (Android build 178)

Development branch only; main, VERSION and PUBLISH_VERSION unchanged.
- Common CRT layout, two fixed Vintage Round meters, six persistent palette choices.
- Native-inspired volume knob finishes and bronze Walnut buttons; original DSP, EQ, RDS and playlists retained.
- Chopin: same official source as Android, white 256x256 square. If CDN fails, flatten the hash-verified existing picon; no change to the original archive.
- New skin script is in the service-worker shell.

Next stage: shared artwork resolver with direct browser MusicBrainz/CAA CORS verification, cancellation, global Retry-After/backoff, bounded IndexedDB cache and artist photos with attribution. Integrate with Media Session only for album covers; keep station picons in the list. Test iOS A/B/C, Android/AA Cielo, lock screen, landscape and desktop. Browser background suspension and CORS are independent of native support.
No publication until visual and functional review.

## Follow-up port
- Persistent last station and playback context (all/favorites/broadcaster), restored independently of visible list; previous/next and media-session use that context. Empty/removed favorites fall back safely.
- Direct MusicBrainz exact artist/title matching, CAA front images, verified single-artist Commons photo fallback with visible attribution. Bounded metadata cache (100 entries), cancellation and basic throttling. Artist photographs stay out of Media Session; album art replaces station picon there only when resolved. Station list picons unchanged.
- Consistent panel gradient direction and palette-matched VU frames; CRT artwork credit overlay. Browser HTTP caching rather than native disk bitmap cache; CORS, image redirects and OS Media Session require device verification.
- No version bump or publication. Further device testing needed.
