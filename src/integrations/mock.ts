// Demo mode: fake playlists kept in localStorage. Never fails on the network.
import { IntegrationError, type MusicService, type Playlist, type SongRef } from './types'

interface MockPlaylist extends Playlist { songs: SongRef[] }

const KEY = 'audora-mock-playlists'
export const DEMO_DEFAULT: Playlist = { id: 'demo-finds', name: 'Underground Finds' }

const starters = (): MockPlaylist[] =>
  [DEMO_DEFAULT, { id: 'demo-night', name: 'Late Night' }, { id: 'demo-gym', name: 'Gym' }].map((p) => ({ ...p, songs: [] }))

function read(): MockPlaylist[] {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return Array.isArray(stored) ? stored : starters()
  } catch {
    return starters()
  }
}
const write = (lists: MockPlaylist[]) => localStorage.setItem(KEY, JSON.stringify(lists))

export const mock: MusicService = {
  connect: async () => 'Demo listener',
  disconnect: () => {},
  listPlaylists: async () => read().map(({ id, name }) => ({ id, name })),
  async createPlaylist(name) {
    const playlist = { id: `demo-${Date.now()}`, name }
    write([...read(), { ...playlist, songs: [] }])
    return playlist
  },
  async addTrack(playlistId, track) {
    const lists = read()
    const list = lists.find((p) => p.id === playlistId)
    if (!list) throw new IntegrationError('That demo playlist no longer exists.')
    if (!list.songs.some((s) => s.id === track.id)) list.songs.push(track)
    write(lists)
    return { ok: true }
  },
  playlistUrl: () => undefined,
}
