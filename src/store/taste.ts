import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getTracks } from '../api'
import { rerank, type Weights } from '../rank'
import type { Reaction, Track } from '../types'

// [genre and mood, artist]
const DELTA: Record<Reaction, [number, number]> = { like: [3, 5], dislike: [-4, -10], save: [2, 2] }
const QUICK_SKIP = -1.5
const allIds = () => getTracks().map((t) => t.id)
const add = (map: Record<string, number>, key: string, d: number) => ({ ...map, [key]: (map[key] ?? 0) + d })

interface Taste extends Weights {
  feed: string[]
  inspectorOn: boolean
  react: (track: Track, kind: Reaction, quickSkip: boolean) => void
  restart: () => void
  toggleInspector: () => void
}

export const useTaste = create<Taste>()(
  persist(
    (set) => ({
      genre: {},
      mood: {},
      artist: {},
      feed: allIds(),
      inspectorOn: false,
      react: (t, kind, quickSkip) =>
        set((s) => {
          const extra = kind === 'dislike' && quickSkip ? QUICK_SKIP : 0
          const [g, a] = DELTA[kind]
          const weights = {
            genre: add(s.genre, t.genre, g + extra),
            mood: add(s.mood, t.mood, g + extra),
            artist: add(s.artist, t.artistId, a + extra),
          }
          // The next two cards are already on screen or preloaded; rank everything after.
          return { ...weights, feed: rerank(s.feed.filter((id) => id !== t.id), weights, 2) }
        }),
      restart: () => set({ feed: allIds() }),
      toggleInspector: () => set((s) => ({ inspectorOn: !s.inspectorOn })),
    }),
    { name: 'pulse-taste', version: 1 },
  ),
)
