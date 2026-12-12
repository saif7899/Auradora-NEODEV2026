// Owns playback, queue and the lock-screen session. Nothing else creates <audio>.
import { MediaSession } from '@capgo/capacitor-media-session'
import { fullUrl, getArtist, getTrack, previewUrl } from './api'
import { brand } from './brand'
import { usePlayer } from './store/player'
import { useTaste } from './store/taste'
import { showToast } from './store/toast'
import type { Track } from './types'

const PREVIEW_SEC = 15
const STALL_MS = 10_000
const FALLBACK_MS = 5_000 // shorter when there is still a preview to fall back on
const MAX_FAILURES = 3
const el = new Audio()
const preloaded = new Map<string, HTMLAudioElement>()
const set = usePlayer.setState
let failures = 0 // in a row, so a dead network doesn't skip through the whole feed
let stall: number | undefined

function load(track: Track, mode: 'full' | 'preview') {
  const full = fullUrl(track)
  const actual = mode === 'full' && full ? 'full' : 'preview'
  el.src = actual === 'full' ? full! : previewUrl(track)
  set({ trackId: track.id, mode: actual, position: 0, duration: 0 })
  setMetadata(track)
  start()
}

/** A full stream is playing and the iTunes preview is still untried. */
function hasBackup() {
  const { trackId, mode } = usePlayer.getState()
  return mode === 'full' && !!getTrack(trackId ?? '')?.previewUrl
}

function start() {
  clearTimeout(stall)
  set({ loading: true })
  // A connection that hangs never raises an error, so give up after a while.
  stall = window.setTimeout(() => { if (el.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) fail() }, hasBackup() ? FALLBACK_MS : STALL_MS)
  void el.play().catch((e: Error) => {
    if (e.name !== 'NotAllowedError') return // interrupted by the next load, or reported by 'error'
    settle() // autoplay was blocked: nothing is wrong with the file
    GESTURES.forEach((g) => window.addEventListener(g, resume))
  })
}

// Bubble-phase 'click', so a tap on the play button has already acted and is not undone.
const GESTURES = ['click', 'keydown'] as const
function resume() {
  GESTURES.forEach((g) => window.removeEventListener(g, resume))
  // After the event's own handlers, so a key that also means "play or pause" doesn't undo this.
  window.setTimeout(() => { if (el.paused) start() })
}

function settle() {
  clearTimeout(stall)
  set({ loading: false })
}

function fail() {
  settle()
  const { trackId, queue } = usePlayer.getState()
  const track = getTrack(trackId ?? '')
  if (!track) return
  if (hasBackup()) return load(track, 'preview') // the same song, so nothing to report
  if (++failures >= MAX_FAILURES) {
    el.pause()
    return showToast({ tone: 'error', text: "Audio isn't loading", detail: 'Check your connection, then press play.' })
  }
  showToast({ tone: 'error', text: `Couldn't play ${track.title}`, detail: 'Skipping to the next song.' })
  const { feed, friendFeed, skip } = useTaste.getState()
  // The feed plays one card at a time, so skipping a card means moving the feed on.
  if (queue.length === 1 && (friendFeed?.ids ?? feed)[0] === track.id) {
    skip(track.id)
    const state = useTaste.getState()
    const next = getTrack((state.friendFeed?.ids ?? state.feed)[0] ?? '')
    if (next) play(next)
  } else step(1)
}

function pause() {
  settle()
  el.pause()
}

/** The full song where there is one, else the preview. */
export function play(track: Track, queue: string[] = [track.id]) {
  set({ queue })
  load(track, 'full')
}

export function toggle() {
  if (!el.paused) return pause()
  failures = 0
  if (el.error || el.readyState === HTMLMediaElement.HAVE_NOTHING) el.load() // try the file again
  start()
}

export function step(delta: 1 | -1) {
  const { queue, trackId, mode } = usePlayer.getState()
  const next = getTrack(queue[queue.indexOf(trackId ?? '') + delta])
  if (next) load(next, mode)
}

/** Play this song, or pause and resume it if it is already the one loaded. */
export function playOrPause(track: Track) {
  if (usePlayer.getState().trackId === track.id) toggle()
  else play(track)
}

/** Buffer only the next two feed cards. */
export function preload(tracks: Track[]) {
  const urls = tracks.slice(0, 2).map((t) => fullUrl(t) ?? previewUrl(t))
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
el.addEventListener('playing', () => {
  failures = 0
  settle()
})
el.addEventListener('waiting', () => set({ loading: true }))
el.addEventListener('error', fail)
el.addEventListener('pause', () => {
  set({ loading: false })
  setPlaying(false)
})
el.addEventListener('durationchange', syncPosition)
el.addEventListener('seeked', syncPosition)
el.addEventListener('ended', () => {
  if (usePlayer.getState().queue.length > 1) return step(1)
  el.currentTime = 0
  start()
})
el.addEventListener('timeupdate', () => {
  if (usePlayer.getState().mode === 'preview' && el.currentTime >= PREVIEW_SEC) el.currentTime = 0
  set({ position: el.currentTime, duration: Number.isFinite(el.duration) ? el.duration : 0 })
})

// Explicit play and pause: a stale lock-screen button must not invert the state.
const actions = {
  play: () => void el.play().catch(() => {}),
  pause,
  nexttrack: () => step(1),
  previoustrack: () => step(-1),
} as const
for (const [action, handler] of Object.entries(actions)) {
  quiet(MediaSession.setActionHandler({ action: action as keyof typeof actions }, handler))
}
quiet(MediaSession.setActionHandler({ action: 'seekto' }, (d) => {
  if (d.seekTime != null) el.currentTime = d.seekTime
}))
