// Day-1 Scout: an artist you added while they were still underground.
import { getArtist, getTrack } from './api'
import { UNDERGROUND_LIMIT } from './rank'
import type { Artist } from './types'

export function scoutArtists(added: { trackId: string }[]): Artist[] {
  const ids = new Set(added.flatMap((a) => getTrack(a.trackId)?.artistId ?? []))
  return [...ids].map(getArtist).filter((a) => a.monthlyListeners < UNDERGROUND_LIMIT)
}
