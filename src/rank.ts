import { getTrack } from './api'
import { listenersNow } from './store/wallet'
import type { Friend, Track } from './types'

export interface Weights { genre: Record<string, number>; mood: Record<string, number>; artist: Record<string, number> }

export const UNDERGROUND_LIMIT = 10_000
export const UNDERGROUND_BONUS = 2

export function scoreParts(t: Track, w: Weights) {
  const genre = w.genre[t.genre] ?? 0
  const mood = w.mood[t.mood] ?? 0
  const artist = w.artist[t.artistId] ?? 0
  const bonus = listenersNow(t.artistId) < UNDERGROUND_LIMIT ? UNDERGROUND_BONUS : 0
  return { genre, mood, artist, bonus, total: genre + mood + artist + bonus }
}

/** Keep the first `locked` cards (already on screen or preloaded), rank the rest. */
export function rerank(ids: string[], w: Weights, locked: number) {
  const total = (id: string) => scoreParts(getTrack(id)!, w).total
  return [...ids.slice(0, locked), ...ids.slice(locked).sort((a, b) => total(b) - total(a))]
}

type Vector = Pick<Weights, 'genre' | 'mood'>

/** Cosine similarity of two genre + mood vectors as 0-100, or null before there is any signal. */
export function tasteMatch(a: Vector, b: Vector): number | null {
  const flat = (v: Vector) => new Map([
    ...Object.entries(v.genre).map(([k, n]) => [`genre:${k}`, n] as const),
    ...Object.entries(v.mood).map(([k, n]) => [`mood:${k}`, n] as const),
  ])
  const [x, y] = [flat(a), flat(b)]
  const length = (m: Map<string, number>) => Math.hypot(...m.values())
  const scale = length(x) * length(y)
  if (!scale) return null
  let dot = 0
  for (const [k, n] of x) dot += n * (y.get(k) ?? 0)
  return Math.round(Math.max(0, dot / scale) * 100)
}

/** The seed tracks a friend's taste leans clearly towards, their current one first. */
export function friendLikes(friend: Friend, tracks: Track[]): string[] {
  const score = (t: Track) => (t.id === friend.nowPlaying ? Infinity : (friend.taste.genre[t.genre] ?? 0) + (friend.taste.mood[t.mood] ?? 0))
  return tracks.filter((t) => score(t) >= 4).sort((a, b) => score(b) - score(a)).map((t) => t.id)
}
