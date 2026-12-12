import { getArtist, getTrack } from './api'
import type { Track } from './types'

export interface Weights { genre: Record<string, number>; mood: Record<string, number>; artist: Record<string, number> }

export const UNDERGROUND_LIMIT = 10_000
export const UNDERGROUND_BONUS = 2

export function scoreParts(t: Track, w: Weights) {
  const genre = w.genre[t.genre] ?? 0
  const mood = w.mood[t.mood] ?? 0
  const artist = w.artist[t.artistId] ?? 0
  const bonus = getArtist(t.artistId).monthlyListeners < UNDERGROUND_LIMIT ? UNDERGROUND_BONUS : 0
  return { genre, mood, artist, bonus, total: genre + mood + artist + bonus }
}

/** Keep the first `locked` cards (already on screen or preloaded), rank the rest. */
export function rerank(ids: string[], w: Weights, locked: number) {
  const total = (id: string) => scoreParts(getTrack(id)!, w).total
  return [...ids.slice(0, locked), ...ids.slice(locked).sort((a, b) => total(b) - total(a))]
}
