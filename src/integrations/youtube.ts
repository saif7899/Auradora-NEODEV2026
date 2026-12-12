// YouTube Data API v3 from the browser: Google Identity Services token flow, no backend.
// Quota per day: search.list has its own 100 calls; inserts cost 50 of 10,000 units, lists cost 1.
import { getTrack } from '../api'
import { IntegrationError, type Candidate, type MusicService, type Playlist, type SongRef, type Video } from './types'

const SCOPE = 'https://www.googleapis.com/auth/youtube'
const API = 'https://www.googleapis.com/youtube/v3'
const GIS = 'https://accounts.google.com/gsi/client'
const TOKEN_KEY = 'audora-yt-token' // sessionStorage: survives a reload, not the tab
export const VIDEO_CACHE_KEY = 'audora-yt-videos'
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

interface TokenResponse { access_token?: string; expires_in?: number; error?: string; error_description?: string }
interface Gis {
  initTokenClient(config: {
    client_id: string
    scope: string
    callback: (r: TokenResponse) => void
    error_callback: (e: { type: string }) => void
  }): { requestAccessToken(o?: { prompt?: string }): void }
  hasGrantedAllScopes(r: TokenResponse, scope: string): boolean
  revoke(token: string): void
}
const gis = () => (window as { google?: { accounts?: { oauth2?: Gis } } }).google?.accounts?.oauth2

let loading: Promise<void> | undefined

/** Call before the user can press Connect: a popup opened after a network wait gets blocked. */
export function loadGoogle(): Promise<void> {
  if (gis()) return Promise.resolve()
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GIS
    script.onload = () => resolve()
    script.onerror = () => {
      loading = undefined
      script.remove()
      reject(new IntegrationError("Couldn't load Google sign-in. Check your connection."))
    }
    document.head.append(script)
  })
  return loading
}

function storedToken(): string | null {
  try {
    const t = JSON.parse(sessionStorage.getItem(TOKEN_KEY) ?? 'null')
    return t && Date.now() < t.expiresAt ? t.token : null
  } catch {
    return null
  }
}
const dropToken = () => sessionStorage.removeItem(TOKEN_KEY)
export const hasToken = () => storedToken() !== null

function requestToken(prompt?: string): Promise<void> {
  const oauth = gis()!
  return new Promise((resolve, reject) => {
    const client = oauth.initTokenClient({
      client_id: clientId!,
      scope: SCOPE,
      callback: (r) => {
        if (!r.access_token) return reject(new IntegrationError(r.error_description ?? 'Google sign-in failed.'))
        if (!oauth.hasGrantedAllScopes(r, SCOPE)) return reject(new IntegrationError('YouTube access was not granted. Sign in again and tick the YouTube box.'))
        const expiresAt = Date.now() + ((r.expires_in ?? 3600) - 60) * 1000
        sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token: r.access_token, expiresAt }))
        resolve()
      },
      error_callback: (e) => reject(new IntegrationError(
        e.type === 'popup_failed_to_open' ? 'The browser blocked the sign-in window. Allow pop-ups and try again.'
          : e.type === 'popup_closed' ? 'The sign-in window was closed.'
            : 'Google sign-in failed.',
      )),
    })
    client.requestAccessToken(prompt === undefined ? undefined : { prompt })
  })
}

const expired = () => new IntegrationError('Google sign-in expired.', 'auth')

async function call<T>(path: string, params: Record<string, string>, body?: unknown): Promise<T> {
  const token = storedToken()
  if (!token) throw expired()
  let res: Response
  try {
    res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new IntegrationError("Couldn't reach YouTube. Check your connection.")
  }
  if (res.ok) return res.json()

  const error = (await res.json().catch(() => null))?.error
  const reason: string = error?.errors?.[0]?.reason ?? ''
  // YouTube also answers 401 for an account with no channel; signing in again would not help.
  if (reason === 'youtubeSignupRequired') throw new IntegrationError('This Google account has no YouTube channel. Create one on youtube.com first.')
  if (res.status === 401) {
    dropToken()
    throw expired()
  }
  if (res.status === 429 || /quota|ratelimit|dailylimit/i.test(reason)) throw new IntegrationError('YouTube daily quota is used up.', 'quota')
  if (res.status === 409) throw new BusyError()
  throw new IntegrationError(error?.message?.replace(/<[^>]*>/g, '') ?? `YouTube error ${res.status}.`)
}

class BusyError extends IntegrationError {
  constructor() {
    super('YouTube was busy. Try again.')
  }
}

// --- Matching a song to a video ---

const squash = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
const ALTERED = /karaoke|instrumental|reaction|tutorial|\bcover\b|nightcore|sped.?up|slowed|8d audio|\blive\b|remix/gi
const decode = (s: string) => new DOMParser().parseFromString(s, 'text/html').documentElement.textContent ?? s

/** The video title must name the song, and the title or channel must name the artist. */
export function isMatch(track: SongRef, videoTitle: string, channel: string): boolean {
  const song = squash(track.title.replace(/[([].*?[)\]]/g, ' ').split(/\s(?:feat\.?|ft\.?)\s|\s-\s|\|/i)[0]) || squash(track.title)
  const artists = track.artist.split(/\s*(?:,|&|\sx\s|\sfeat\.?\s|\sft\.?\s)\s*/i).map(squash).filter(Boolean)
  const title = squash(videoTitle)
  const who = title + ' ' + squash(channel)
  // A remix or live take is only right if the song itself is one.
  const altered = (videoTitle.match(ALTERED) ?? []).some((word) => !track.title.toLowerCase().includes(word.toLowerCase()))
  return !altered && title.includes(song) && artists.some((a) => who.includes(a))
}

export const PICKED = 'Video you picked' // a link the user pasted
const keyOf = (track: SongRef) => `${squash(track.title)}|${squash(track.artist)}`

/** The video id in a watch, share, shorts or YouTube Music link. */
export const videoIdFrom = (link: string) =>
  link.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/)?.[1] ?? null

function videoCache(): Record<string, Video> {
  try {
    return JSON.parse(localStorage.getItem(VIDEO_CACHE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

const remember = (track: SongRef, video: Video) =>
  localStorage.setItem(VIDEO_CACHE_KEY, JSON.stringify({ ...videoCache(), [keyOf(track)]: video }))

async function search(q: string): Promise<Candidate[]> {
  const { items } = await call<{ items: { id: { videoId: string }; snippet: { title: string; channelTitle: string } }[] }>('search', {
    part: 'snippet', type: 'video', maxResults: '8', q,
  })
  return items.map((i) => ({ id: i.id.videoId, title: decode(i.snippet.title), channel: decode(i.snippet.channelTitle) }))
}

// --- Shorts ---

interface Details {
  id: string
  snippet?: { title?: string; description?: string }
  contentDetails?: { duration?: string }
  /** Sized to the video's own shape when maxHeight is asked for. */
  player?: { embedWidth?: string | number; embedHeight?: string | number }
}

/** "PT2M5S" to seconds. */
const seconds = (iso = '') => {
  const [, h, m, s] = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/) ?? []
  return Number(h ?? 0) * 3600 + Number(m ?? 0) * 60 + Number(s ?? 0)
}

/**
 * Search doesn't say which results are Shorts, so judge by the hashtag, or by being three minutes
 * or less and either upright or clearly a cut of a longer song.
 */
function isShort(v: Details, songSec: number): boolean {
  if (/#shorts?\b/i.test(`${v.snippet?.title} ${v.snippet?.description}`)) return true
  const length = seconds(v.contentDetails?.duration)
  if (!length || length > 180) return false
  const upright = Number(v.player?.embedHeight) > Number(v.player?.embedWidth)
  return upright || (songSec > 0 && length < songSec * 0.75)
}

/** Which of these ids are Shorts. One quota unit; if it fails, none are ruled out. */
async function shortsAmong(ids: string[], songSec: number): Promise<Set<string>> {
  if (!ids.length) return new Set()
  try {
    const { items } = await call<{ items?: Details[] }>('videos', { part: 'snippet,contentDetails,player', id: ids.join(), maxHeight: '720' })
    return new Set((items ?? []).filter((v) => isShort(v, songSec)).map((v) => v.id))
  } catch (e) {
    if ((e as IntegrationError).code === 'auth') throw e
    return new Set()
  }
}

/** A sure match, or else what the user can choose from. */
async function findVideo(track: SongRef): Promise<{ video: Video } | { candidates: Candidate[] }> {
  if (track.video) return { video: track.video }
  const songSec = getTrack(track.id)?.durationSec ?? 0
  // A video remembered before Shorts were checked gets checked once. A link the user chose stays.
  const cached = videoCache()[keyOf(track)]
  if (cached && (cached.full || cached.title === PICKED || !(await shortsAmong([cached.id], songSec)).size)) return { video: cached }

  const seen = new Map<string, Candidate>()
  const shorts = new Set<string>()
  let short: Video | undefined
  // Small artists rarely label uploads "official audio", so also try without it. Each try is one of 100 daily searches.
  for (const q of [`${track.title} ${track.artist} official audio`, `${track.title} ${track.artist}`]) {
    const results = await search(q)
    for (const id of await shortsAmong(results.map((v) => v.id), songSec)) shorts.add(id)
    const hits = results.filter((v) => isMatch(track, v.title, v.channel))
    const hit = hits.find((v) => !shorts.has(v.id))
    if (hit) return { video: { id: hit.id, title: hit.title, full: true } }
    short ??= hits[0] && { id: hits[0].id, title: hits[0].title }
    for (const v of results) seen.set(v.id, v)
  }
  // Only a Short names this song: better than nothing.
  if (short) return { video: short }
  const candidates = [...seen.values()].sort((a, b) => Number(shorts.has(a.id)) - Number(shorts.has(b.id)))
  return { candidates: candidates.slice(0, 6) }
}

async function insert(playlistId: string, videoId: string) {
  const body = { snippet: { playlistId, resourceId: { kind: 'youtube#video', videoId } } }
  try {
    await call('playlistItems', { part: 'snippet' }, body)
  } catch (e) {
    if (!(e instanceof BusyError)) throw e
    // Quick swipes can collide on one playlist; one retry clears it.
    await new Promise((r) => setTimeout(r, 1000))
    await call('playlistItems', { part: 'snippet' }, body)
  }
}

let queue: Promise<unknown> = Promise.resolve()

export const youtube: MusicService = {
  async connect() {
    if (!clientId) throw new IntegrationError('VITE_GOOGLE_CLIENT_ID is not set (see .env.example).')
    if (!gis()) await loadGoogle()
    await requestToken()
    const { items } = await call<{ items?: { snippet: { title: string } }[] }>('channels', { part: 'snippet', mine: 'true' })
    if (!items?.length) {
      dropToken()
      throw new IntegrationError('This Google account has no YouTube channel. Create one on youtube.com first.')
    }
    return items[0].snippet.title
  },

  disconnect() {
    const token = storedToken()
    if (token) gis()?.revoke(token)
    dropToken()
  },

  async listPlaylists() {
    const lists: Playlist[] = []
    let pageToken = ''
    do {
      const page = await call<{ items: { id: string; snippet: { title: string } }[]; nextPageToken?: string }>(
        'playlists', { part: 'snippet', mine: 'true', maxResults: '50', ...(pageToken ? { pageToken } : {}) },
      )
      lists.push(...page.items.map((p) => ({ id: p.id, name: p.snippet.title })))
      pageToken = page.nextPageToken ?? ''
    } while (pageToken)
    return lists
  },

  async createPlaylist(name) {
    const p = await call<{ id: string; snippet: { title: string } }>(
      'playlists', { part: 'snippet,status' }, { snippet: { title: name }, status: { privacyStatus: 'private' } },
    )
    return { id: p.id, name: p.snippet.title }
  },

  addTrack(playlistId, track) {
    // One at a time: parallel inserts into a playlist fail.
    const run = queue.then(async () => {
      try {
        const found = await findVideo(track)
        if ('candidates' in found) return { ok: false as const, reason: "Not sure which video it is.", candidates: found.candidates }
        await insert(playlistId, found.video.id)
        // Only once it's in the playlist: a mistyped link must not stick.
        remember(track, found.video)
        return { ok: true as const, matchedTitle: found.video.title }
      } catch (e) {
        const { message, code } = e as IntegrationError
        return { ok: false as const, reason: message, code }
      }
    })
    queue = run
    return run
  },

  playlistUrl: (playlistId) => `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`,
}
