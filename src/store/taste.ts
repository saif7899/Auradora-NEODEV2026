import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getTracks } from '../api'
import { rerank, type Weights } from '../rank'
import type { Reaction, Track } from '../types'

// [genre and mood, artist]
const DELTA: Record<Reaction, [number, number]> = { like: [3, 5], dislike: [-4, -10], save: [2, 2] }
const QUICK_SKIP = -1.5
const allIds = () => getTracks().map((t) => t.id)
// Some Audius songs have no mood; an empty key would become a taste of its own.
const add = (map: Record<string, number>, key: string, d: number) => (key ? { ...map, [key]: (map[key] ?? 0) + d } : map)

interface Taste extends Weights {
  feed: string[]
  /** Set while swiping one friend's picks instead of the main feed. */
  friendFeed: { friendId: string; ids: string[] } | null
  openFriendFeed: (friendId: string, ids: string[]) => void
  closeFriendFeed: () => void
  /** Move past a card without judging it, e.g. when its audio won't load. */
  skip: (id: string) => void
  /** Put newly loaded songs at the end of the feed. */
  append: (ids: string[]) => void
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
      friendFeed: null,
      openFriendFeed: (friendId, ids) => set({ friendFeed: { friendId, ids } }),
      closeFriendFeed: () => set({ friendFeed: null }),
      skip: (id) =>
        set((s) => ({
          feed: s.feed.includes(id) ? [...s.feed.filter((x) => x !== id), id] : s.feed,
          friendFeed: s.friendFeed && { ...s.friendFeed, ids: s.friendFeed.ids.filter((x) => x !== id) },
        })),
      append: (ids) => set((s) => ({ feed: [...s.feed, ...ids.filter((id) => !s.feed.includes(id))] })),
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
          const without = (ids: string[]) => ids.filter((id) => id !== t.id)
          return {
            ...weights,
            feed: rerank(without(s.feed), weights, 2),
            friendFeed: s.friendFeed && { ...s.friendFeed, ids: without(s.friendFeed.ids) },
          }
        }),
      restart: () => set({ feed: allIds(), friendFeed: null }),
      toggleInspector: () => set((s) => ({ inspectorOn: !s.inspectorOn })),
    }),
    { name: 'audora-taste', version: 1 },
  ),
)
