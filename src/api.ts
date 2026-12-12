// The only module that knows where data comes from. Swap for a backend here.
import cosmetics from './data/cosmetics.json'
import seed from './data/seed.json'
import type { Artist, Banner, Friend, Track } from './types'

const tracks: Track[] = seed.tracks
const artists: Artist[] = seed.artists
const banners: Banner[] = cosmetics.banners
// JSON types each friend's weights by their own keys.
const friends = seed.friends as unknown as Friend[]

export const getTracks = () => tracks
export const getFriends = () => friends
export const getFriend = (id: string) => friends.find((f) => f.id === id)
export const getTrack = (id: string) => tracks.find((t) => t.id === id)
export const getArtist = (id: string) => artists.find((a) => a.id === id)!
export const getArtists = () => artists
export const getBanners = () => banners

const streamUrl = (audiusId: string) => `https://api.audius.co/v1/tracks/${audiusId}/stream?app_name=audora`

export const fullUrl = (t: Track) => (t.audiusTrackId ? streamUrl(t.audiusTrackId) : null)
/** Feed audio: the iTunes preview, else the start of the full stream. */
export const previewUrl = (t: Track) => t.previewUrl ?? fullUrl(t)!
