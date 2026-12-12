// Picks the active service and turns its results into app state and toasts.
import { Capacitor } from '@capacitor/core'
import { getTrack } from '../api'
import { scoutArtists } from '../scout'
import { useConnections, type ServiceId } from '../store/connections'
import { showToast } from '../store/toast'
import { listenersNow } from '../store/wallet'
import { mock } from './mock'
import type { Candidate, IntegrationError, Playlist, SongRef } from './types'
import { hasToken, loadGoogle, youtube } from './youtube'

/** Google blocks OAuth in embedded WebViews, so the app is always in demo mode. */
export const isNative = Capacitor.isNativePlatform()

export const activeId = (): ServiceId => (isNative ? 'mock' : useConnections.getState().service)
const serviceFor = (id: ServiceId) => (id === 'youtube' ? youtube : mock)
export const activeService = () => serviceFor(activeId())

export function initIntegrations() {
  if (activeId() !== 'youtube') return
  useConnections.setState({ expired: !hasToken() })
  void loadGoogle().catch(() => {}) // so Reconnect can open its window at once
}

export async function connectYouTube(): Promise<void> {
  const previous = useConnections.getState()
  const account = await youtube.connect()
  const sameAccount = previous.account === account
  useConnections.setState((s) => ({
    service: 'youtube',
    account,
    expired: false,
    // Another account's playlist id would be rejected.
    defaults: sameAccount ? s.defaults : { ...s.defaults, youtube: null },
  }))
}

export function disconnectYouTube() {
  youtube.disconnect()
  useConnections.setState((s) => ({ service: 'mock', account: null, expired: false, defaults: { ...s.defaults, youtube: null } }))
}

export function setDefaultPlaylist(playlist: Playlist) {
  useConnections.setState((s) => ({ defaults: { ...s.defaults, [activeId()]: playlist } }))
}

/** React to a failed call: ask to reconnect on auth, drop to demo mode on quota. */
export function handleError(e: unknown): string {
  const { message, code } = e as IntegrationError
  if (code === 'auth') useConnections.setState({ expired: true })
  if (code === 'quota') {
    useConnections.setState({ service: 'mock', expired: false })
    showToast({ tone: 'error', text: 'YouTube daily quota is used up', detail: 'Switched to demo mode.' })
  }
  return message
}

const clearFailed = (trackId: string) => useConnections.setState((s) => ({ failed: s.failed.filter((f) => f.trackId !== trackId) }))

function markFailed(song: SongRef, reason: string, candidates?: Candidate[]) {
  clearFailed(song.id)
  useConnections.setState((s) => ({ failed: [{ trackId: song.id, title: song.title, artist: song.artist, reason, candidates }, ...s.failed] }))
}

export async function addSong(song: SongRef): Promise<void> {
  const id = activeId()
  const service = serviceFor(id)
  const playlist = useConnections.getState().defaults[id]
  if (!playlist) {
    markFailed(song, 'No default playlist was picked.')
    return showToast({ tone: 'error', text: "Couldn't add it", detail: 'Pick a default playlist in Profile.' })
  }
  const link = service.playlistUrl(playlist.id)
  const openLink = link ? { label: 'Open in YouTube', href: link } : undefined
  if (useConnections.getState().added.some((a) => a.trackId === song.id && a.service === id && a.playlist.id === playlist.id)) {
    return showToast({ text: `Already in ${playlist.name}`, link: openLink })
  }

  clearFailed(song.id)
  showToast({ text: `Adding to ${playlist.name}…`, sticky: true })
  const result = await service.addTrack(playlist.id, song).catch((e: IntegrationError) => ({ ok: false as const, reason: e.message, code: e.code }))

  if (result.ok) {
    const scoutsBefore = scoutArtists(useConnections.getState().added).length
    const artistId = getTrack(song.id)?.artistId
    const listeners = artistId ? listenersNow(artistId) : undefined
    useConnections.setState((s) => ({
      added: [{ listeners, trackId: song.id, title: song.title, artist: song.artist, service: id, playlist, matchedTitle: result.matchedTitle, at: Date.now() }, ...s.added],
    }))
    const scouts = scoutArtists(useConnections.getState().added)
    const badge = scouts.length > scoutsBefore ? `Day-1 Scout: ${song.artist}` : undefined
    return showToast({ text: `Added to ${playlist.name}`, detail: id === 'mock' ? 'Demo mode' : undefined, link: openLink, badge })
  }

  if (result.code === 'quota') {
    useConnections.setState({ service: 'mock', expired: false })
    await addSong(song)
    return showToast({ tone: 'error', text: 'YouTube daily quota is used up', detail: 'Switched to demo mode. This song is saved there.' })
  }
  const candidates = 'candidates' in result ? result.candidates : undefined
  markFailed(song, result.reason, candidates)
  if (candidates) {
    return showToast({
      tone: 'error',
      text: "Couldn't add it yet",
      detail: result.reason,
      action: { label: 'Choose video', run: () => useConnections.setState({ picking: song.id }) },
    })
  }
  if (result.code === 'auth') {
    useConnections.setState({ expired: true })
    return showToast({
      tone: 'error',
      text: "Couldn't add it",
      detail: result.reason,
      action: { label: 'Reconnect', run: () => void reconnect(song) },
    })
  }
  showToast({ tone: 'error', text: "Couldn't add it", detail: result.reason })
}

export async function reconnect(retry?: SongRef): Promise<void> {
  try {
    await connectYouTube()
  } catch (e) {
    return showToast({ tone: 'error', text: "Couldn't reconnect", detail: handleError(e) })
  }
  if (retry) await addSong(retry)
  else showToast({ text: 'Reconnected to YouTube' })
}
