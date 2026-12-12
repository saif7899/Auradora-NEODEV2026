// The only module that knows where data comes from. Swap for a backend here.
import seed from './data/seed.json'
import type { Artist, Merch, Track } from './types'

const tracks: Track[] = seed.tracks
const artists: Artist[] = seed.artists
const merch: Merch[] = seed.merch

export const getTracks = () => tracks
export const getTrack = (id: string) => tracks.find((t) => t.id === id)
export const getArtist = (id: string) => artists.find((a) => a.id === id)!
export const getMerch = (artistId: string) => merch.filter((m) => m.artistId === artistId)

const streamUrl = (audiusId: string) => `https://api.audius.co/v1/tracks/${audiusId}/stream?app_name=pulse`

export const fullUrl = (t: Track) => (t.audiusTrackId ? streamUrl(t.audiusTrackId) : null)
/** Feed audio: the iTunes preview, else the start of the full stream. */
export const previewUrl = (t: Track) => t.previewUrl ?? fullUrl(t)!
