# Pulse (working name; brand lives in src/brand.ts)

Hackathon MVP, 8-hour build. Spotify alternative: no audio ads, free song
ordering, customizable home, swipe discovery, search, non-monetary loyalty
tokens. Optimize for a 3-minute live demo. Don't build anything docs/DEMO.md
doesn't touch.

## Platform and stack
- One React codebase shipped two ways: a responsive website (Vercel) and a
  native mobile app via Capacitor (Android first; iOS only if we have a Mac).
  No React Native, no Tauri, no backend.
- React 18, TypeScript, Vite, Tailwind, zustand (persist to localStorage),
  lucide-react, framer-motion, @use-gesture/react, @dnd-kit/core + sortable.
  Dark mode only.
- Layouts: phone = bottom nav + full-screen cards; desktop (>=1024px) = left
  sidebar + centered feed card with arrow-key controls. Same components,
  Tailwind breakpoints. The native app always uses the phone layout.
  Respect safe-area insets (env(safe-area-inset-*)).
- Tabs: Home, Discover, Search, Playlists, Profile.
- All data access goes through src/api.ts so a backend can be swapped in later.
- Lazy-load non-feed tabs. Preload audio for only the next 2 feed cards.

## Data and music
- Seeded content (src/data/seed.json) is the guaranteed demo path, built once
  by scripts/build_seed.py: iTunes Search API for art/genre/preview, plus
  user-supplied audius_track_id per track.
- Full songs come from Audius stream URLs played in a single HTML5 <audio>
  element so playback survives screen-off. NEVER use a YouTube iframe.
- iTunes Search API provides live search, artwork, genre, and 30s previews
  (play the first 15s in the feed). Tracks with no Audius match play the
  preview and show a "preview only" label.
- src/audio.ts owns playback, queue, and navigator.mediaSession (lock-screen
  metadata + controls). No component creates its own <audio> element.
- We never insert audio ads. Ads are visual only (banner card every 7 swipes)
  and never pause music.
- Monthly listeners are fake (seeded, or generated for search-only artists).
  One demo user, 500 starting tokens, no auth.

## Mechanics
- Feed is a Tinder-style card stack. Swipe up = artist profile; tap = full
  song; long press = save for later.
- Taste vector lives client-side in zustand. Weights: swipe right +3 genre/mood,
  +5 artist; swipe left -4 / -10; long press +2; skip under 3s -1.5.
  Ranking = dot product with taste vector + exploration bonus for artists under
  10,000 monthly listeners. Live Algorithm Inspector toggle shows the weights.
- Investment value = tokens_staked * (1 + ln(max(1, current / entry))).
- "Simulate +100K Growth" button on artist profiles. Leaderboard = 5 seeded
  backers + the user; rank recomputes on growth. Day-1 Scout badge for early
  entry.

## Conventions
- Small files, no premature abstraction, no tests beyond type-checking.
- Run `npm run build` after each slice. Commit after every working slice.
- Ask before adding any dependency not listed above.
- Be economical: don't re-read files you just wrote, don't narrate at length.

## Run
- Web: npm run dev
- App: npm run build:app && npm run open:android