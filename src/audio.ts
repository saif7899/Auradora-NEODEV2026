// Owns playback, queue and the lock-screen session. Nothing else creates <audio>.
import { MediaSession } from '@capgo/capacitor-media-session'
import { fullUrl, getArtist, getTrack, previewUrl } from './api'
import { brand } from './brand'
import { usePlayer } from './store/player'
import type { Track } from './types'

const PREVIEW_SEC = 15
const el = new Audio()
const preloaded = new Map<string, HTMLAudioElement>()
const set = usePlayer.setState

function load(track: Track, mode: 'full' | 'preview') {
  const full = fullUrl(track)
  const actual = mode === 'full' && full ? 'full' : 'preview'
  el.src = actual === 'full' ? full! : previewUrl(track)
  set({ trackId: track.id, mode: actual, position: 0, duration: 0 })
  setMetadata(track)
  void el.play().catch(() => {}) // interrupted by the next load, or blocked
}

export function playPreview(track: Track) {
  set({ queue: [track.id] })
  load(track, 'preview')
}

export function playFull(track: Track, queue: string[] = [track.id]) {
  set({ queue })
  load(track, 'full')
}

export function toggle() {
  if (el.paused) void el.play().catch(() => {})
  else el.pause()
}

export function step(delta: 1 | -1) {
  const { queue, trackId, mode } = usePlayer.getState()
  const next = getTrack(queue[queue.indexOf(trackId ?? '') + delta])
  if (next) load(next, mode)
}

/** Buffer only the next two feed cards. */
export function preload(tracks: Track[]) {
  const urls = tracks.slice(0, 2).map(previewUrl)
  for (const [url, audio] of preloaded) {
    if (urls.includes(url)) continue
    audio.removeAttribute('src')
    audio.load()
    preloaded.delete(url)
  }
  for (const url of urls) {
    if (preloaded.has(url)) continue
    const audio = new Audio()
    audio.preload = 'auto'
    audio.src = url
    preloaded.set(url, audio)
  }
}

// Native foreground service in the app, navigator.mediaSession on the web.
const quiet = (p: Promise<unknown>) => void p.catch(() => {}) // unsupported browser

function setMetadata(track: Track) {
  quiet(MediaSession.setMetadata({
    title: track.title,
    artist: getArtist(track.artistId).name,
    album: brand.name,
    artwork: [{ src: track.artworkUrl, sizes: '480x480' }],
  }))
}

// Only on state changes: the OS advances the position itself, and each call redraws the notification.
function syncPosition() {
  const { duration } = el
  if (!Number.isFinite(duration) || !duration) return
  quiet(MediaSession.setPositionState({ duration, position: Math.min(el.currentTime, duration), playbackRate: 1 }))
}

function setPlaying(isPlaying: boolean) {
  set({ isPlaying })
  quiet(MediaSession.setPlaybackState({ playbackState: isPlaying ? 'playing' : 'paused' }))
  syncPosition()
}

el.addEventListener('play', () => setPlaying(true))
el.addEventListener('pause', () => setPlaying(false))
el.addEventListener('durationchange', syncPosition)
el.addEventListener('seeked', syncPosition)
el.addEventListener('ended', () => step(1))
el.addEventListener('timeupdate', () => {
  if (usePlayer.getState().mode === 'preview' && el.currentTime >= PREVIEW_SEC) el.currentTime = 0
  set({ position: el.currentTime, duration: Number.isFinite(el.duration) ? el.duration : 0 })
})

// Explicit play and pause: a stale lock-screen button must not invert the state.
const actions = {
  play: () => void el.play().catch(() => {}),
  pause: () => el.pause(),
  nexttrack: () => step(1),
  previoustrack: () => step(-1),
} as const
for (const [action, handler] of Object.entries(actions)) {
  quiet(MediaSession.setActionHandler({ action: action as keyof typeof actions }, handler))
}
quiet(MediaSession.setActionHandler({ action: 'seekto' }, (d) => {
  if (d.seekTime != null) el.currentTime = d.seekTime
}))
