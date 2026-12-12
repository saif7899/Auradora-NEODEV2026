// Day-1 Scout: an artist you added while they were still underground.
import { getArtist, getTrack } from './api'
import { UNDERGROUND_LIMIT } from './rank'
import type { Artist } from './types'

export function scoutArtists(added: { trackId: string; listeners?: number }[]): Artist[] {
  const ids = added.flatMap(({ trackId, listeners }) => {
    const artistId = getTrack(trackId)?.artistId
    return artistId && (listeners ?? getArtist(artistId).monthlyListeners) < UNDERGROUND_LIMIT ? [artistId] : []
  })
  return [...new Set(ids)].map(getArtist)
}
