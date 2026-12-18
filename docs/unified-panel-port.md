# PWA unified panel port (Android build 178)

Development branch only; main, VERSION and PUBLISH_VERSION unchanged.
- Common CRT layout, two fixed Vintage Round meters, six persistent palette choices.
- Native-inspired volume knob finishes and bronze Walnut buttons; original DSP, EQ, RDS and playlists retained.
- Chopin: same official source as Android, white 256x256 square. If CDN fails, flatten the hash-verified existing picon; no change to the original archive.
- New skin script is in the service-worker shell.

Next stage: shared artwork resolver with direct browser MusicBrainz/CAA CORS verification, cancellation, global Retry-After/backoff, bounded IndexedDB cache and artist photos with attribution. Integrate with Media Session only for album covers; keep station picons in the list. Test iOS A/B/C, Android/AA Cielo, lock screen, landscape and desktop. Browser background suspension and CORS are independent of native support.
No publication until visual and functional review.
