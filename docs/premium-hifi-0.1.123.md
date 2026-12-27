# PWA Premium Hi-Fi — stage 1 (27.12.2026)

- Replace the six build-178 skins with the four Android HiFiPalette color roles: Graphite Gold, Sapphire, Black Diamond, Titanium Copper.
- Reproduce the native round dial artwork using Canvas, with per-channel cached static face; existing PCM RMS / dBFS and smoothing remain unchanged.
- Options → Appearance: separate palette and interface mode preferences stored on this device. Existing color shortcut still cycles through palettes. Legacy matching IDs remain; Champagne migrates to Titanium Copper, other retired finishes to Graphite Gold.
- Auto: recognized TV user agent → TV; coarse-pointer landscape with viewport height ≤600 CSS px → Automotive; otherwise Standard. Auto is a heuristic, not vehicle detection. Explicit selection overrides it. Desktop monitors are not automatically treated as televisions.
- Standard retains existing responsive PWA geometry. Automotive expands touch targets; TV expands controls and adds spatial arrow-key focus. Vertical arrows leave editable controls; horizontal arrows preserve native editing and Enter opens native selection. No Android Auto protocol integration. No separate audio engine, playback restart, new station database or native media-library feature.
- CSS/Canvas adaptation is not a verified pixel-identical Android build 203 port. TV currently retains the round PWA meter and needs real-device D-pad and visual validation; Android TV's rectangular meter and native layout parity are not claimed.
- Source-only stage; manual workflow includes appearance regression tests, no workflow or build launched. Version 0.1.123 prepared; PUBLISH_VERSION remains 0.1.122 until explicit publication approval.
