<!-- # Audora (brand lives in src/brand.ts)

Hackathon MVP. Competes with social music apps like Airbuds, not with Spotify.
Pitch: swipe to discover music from underground artists, and add it to a real
playlist on your connected music service in one gesture. Optimize for a
3-minute live demo. Don't build anything docs/DEMO.md doesn't touch.

## Platform and stack
- One React codebase shipped two ways: a responsive website (Vercel) and a
  native mobile app via Capacitor (Android first; iOS only if we have a Mac).
  No React Native, no Tauri, no backend.
- React 18, TypeScript, Vite, Tailwind, zustand (persist to localStorage),
  lucide-react, framer-motion, @use-gesture/react. Dark by default, with a light/dark
  toggle on Profile; the logo's yellow and charcoal in both (tokens in src/index.css).
- Layouts: phone = bottom nav + full-screen cards; desktop (>=1024px) = left
  sidebar + centered feed card with arrow-key controls. Same components,
  Tailwind breakpoints. The native app always uses the phone layout.
  Respect safe-area insets (env(safe-area-inset-*)).
- Tabs: Discover, Friends, Profile.
- All data access goes through src/api.ts so a backend can be swapped in later.
- Lazy-load non-feed tabs. Preload audio for only the next 2 feed cards.

## Data and music
- We do NOT stream full songs. The feed plays iTunes 30s previews (first 15s)
  via the existing src/audio.ts. Leave any Audius playback code as is; no more
  work on it. src/audio.ts owns playback and queue; no component creates its own
  <audio> element.
- Seeded content (src/data/seed.json) is the guaranteed demo path.
- iTunes Search API provides live search, artwork, genre, and previews.
- Integrations live in src/integrations/ behind one interface:
  connect(), disconnect(), listPlaylists(), createPlaylist(name),
  addTrack(playlistId, track). mock.ts (demo mode) is the guaranteed fallback;
  youtube.ts is real (browser-only Google token flow, no backend, client ID in
  VITE_GOOGLE_CLIENT_ID); Spotify and Apple Music are shown as "coming soon".
- Google blocks OAuth in embedded WebViews, so inside the Capacitor native app
  always use demo mode.
- Matching a song to a video: search "{title} {artist} official audio", cache
  resolved IDs in localStorage. Never add silently on a bad match; show
  "couldn't add it".
- We never insert audio ads. Ads are visual only (banner card every 7 swipes)
  and never pause music.
- Play counts are real monthly plays from Audius (seeded, or fetched with each new song);
  Audius has no monthly-listener figure, so never call them listeners.
  One demo user, no auth of our own.

## Mechanics
- Feed is a Tinder-style card stack. Right = add to default playlist on the
  connected service; left = not interested; up = artist page; tap = longer
  preview; long press = save for later.
- Taste vector lives client-side in zustand. Weights: swipe right +3 genre/mood,
  +5
dont look at this again   -->