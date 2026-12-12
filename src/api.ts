// The only module that knows where data comes from. Swap for a backend here.
import cosmetics from './data/cosmetics.json'
import seed from './data/seed.json'
import { useCatalog } from './store/catalog'
import type { Artist, Banner, Friend, Track } from './types'

const tracks: Track[] = seed.tracks
const artists: Artist[] = seed.artists
const banners: Banner[] = cosmetics.banners
// JSON types each friend's weights by their own keys.
const friends = seed.friends as unknown as Friend[]

// The seeded songs come first; whatever Audius has added follows.
export const getTracks = () => [...tracks, ...useCatalog.getState().tracks]
export const getFriends = () => friends
export const getFriend = (id: string) => friends.find((f) => f.id === id)
export const getTrack = (id: string) => tracks.find((t) => t.id === id) ?? useCatalog.getState().tracks.find((t) => t.id === id)
export const getArtist = (id: string) => (artists.find((a) => a.id === id) ?? useCatalog.getState().artists.find((a) => a.id === id))!
export const getBanners = () => banners

const streamUrl = (audiusId: string) => `https://api.audius.co/v1/tracks/${audiusId}/stream?app_name=audora`

export const fullUrl = (t: Track) => (t.audiusTrackId ? streamUrl(t.audiusTrackId) : null)
/** Feed audio: the iTunes preview, else the start of the full stream. */
export const previewUrl = (t: Track) => t.previewUrl ?? fullUrl(t)!

// ---- more songs, live from Audius ----

const AUDIUS = 'https://api.audius.co/v1'
const PAGE = 30
// Every mix of these is a different trending chart, each paged through in turn.
const GENRES = ['Electronic', 'Hip-Hop/Rap', 'Alternative', 'Lo-Fi', 'Pop', 'R&B/Soul', 'House', 'Techno', 'Rock', 'Jazz', 'Ambient', 'Folk']
const PERIODS = ['month', 'week', 'year', 'allTime']
// The demo goes on a projector: no unlicensed-looking remixes, no profanity.
const SKIP_TITLE = /remix|remake|bootleg|flip\b|edit\b|cover\b|mashup|type beat|snippet|\bmix\b|preview|demo\b|fuck|shit|bitch|nigg|sex/i

interface AudiusTrack {
  id: string; title: string; genre: string; mood: string | null; duration: number
  is_streamable: boolean; is_stream_gated: boolean; artwork: Record<string, string> | null
  user: { id: string; name: string; bio: string | null; follower_count: number; profile_picture: Record<string, string> | null }
}

async function audius<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${AUDIUS}${path}?${new URLSearchParams({ ...params, app_name: 'audora' })}`, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`Audius ${res.status}`)
  return (await res.json()).data
}

/** The last seven full months, oldest first, as "YYYY-MM". */
function months() {
  const now = new Date()
  return Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 7 + i, 1)).toISOString().slice(0, 7))
}

async function toArtist(user: AudiusTrack['user'], genre: string, fallbackImage: string): Promise<Artist> {
  const wanted = months()
  const raw = await audius<Record<string, { totalListens: number }>>(`/users/${user.id}/listen_counts_monthly`, {
    start_time: `${wanted[0]}-01`,
    end_time: `${new Date().toISOString().slice(0, 7)}-01`,
  })
  const plays = wanted.map((m) => Object.entries(raw ?? {}).find(([k]) => k.startsWith(m))?.[1].totalListens ?? 0)
  return {
    id: `a-${user.id}`,
    name: user.name.trim(),
    genre,
    imageUrl: user.profile_picture?.['480x480'] ?? fallbackImage,
    bio: (user.bio ?? '').replace(/\s+/g, ' ').trim().slice(0, 200) || `Independent ${genre} artist on Audius.`,
    followers: user.follower_count,
    history: plays.slice(0, 6),
    monthlyPlays: plays[6],
    playsMonth: wanted[6],
  }
}

let loading: Promise<string[]> | null = null

/** Fetch the next page of songs. Resolves to the new track ids, or none if Audius can't be reached. */
export function loadMore(): Promise<string[]> {
  return (loading ??= nextPage().finally(() => { loading = null }))
}

async function nextPage(): Promise<string[]> {
  const { page } = useCatalog.getState()
  const chart = page % (GENRES.length * PERIODS.length)
  try {
    const raw = await audius<AudiusTrack[]>('/tracks/trending', {
      genre: GENRES[chart % GENRES.length],
      time: PERIODS[Math.floor(chart / GENRES.length)],
      limit: String(PAGE),
      offset: String(Math.floor(page / (GENRES.length * PERIODS.length)) * PAGE),
    })
    const known = new Set(getTracks().map((t) => t.id))
    const usable = (raw ?? []).filter((t) => t.is_streamable && !t.is_stream_gated && t.artwork && t.duration >= 60 && t.duration <= 600 && !SKIP_TITLE.test(t.title) && !known.has(`t-${t.id}`))
    const have = new Set([...artists, ...useCatalog.getState().artists].map((a) => a.id))
    const users = new Map(usable.filter((t) => !have.has(`a-${t.user.id}`)).map((t) => [t.user.id, t]))
    const found = (await Promise.allSettled([...users.values()].map((t) => toArtist(t.user, t.genre, t.artwork!['480x480']))))
      .flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
    found.forEach((a) => have.add(a.id))
    const added: Track[] = usable.filter((t) => have.has(`a-${t.user.id}`)).map((t) => ({
      id: `t-${t.id}`,
      artistId: `a-${t.user.id}`,
      title: t.title.trim(),
      genre: t.genre,
      mood: t.mood && t.mood !== 'Other' ? t.mood : '',
      artworkUrl: t.artwork!['480x480'],
      previewUrl: null, // the feed plays the first 15 seconds of the stream
      audiusTrackId: t.id,
      durationSec: t.duration,
    }))
    useCatalog.setState((s) => ({ tracks: [...s.tracks, ...added], artists: [...s.artists, ...found], page: s.page + 1 }))
    return added.map((t) => t.id)
  } catch {
    return [] // offline: the seeded songs still work, and the next swipe tries again
  }
}
