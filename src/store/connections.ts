import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEMO_DEFAULT } from '../integrations/mock'
import type { Candidate, Playlist } from '../integrations/types'

export type ServiceId = 'youtube' | 'mock'

export interface AddedSong {
  trackId: string
  title: string
  artist: string
  service: ServiceId
  playlist: Playlist
  matchedTitle?: string
  /** The artist's monthly listeners when added. */
  listeners?: number
  at: number
}

export interface FailedSong {
  trackId: string
  title: string
  artist: string
  reason: string
  candidates?: Candidate[]
}

interface Connections {
  service: ServiceId
  account: string | null
  /** The YouTube token ran out or was rejected. */
  expired: boolean
  defaults: { youtube: Playlist | null; mock: Playlist }
  added: AddedSong[]
  failed: FailedSong[]
  /** Track whose video the user is choosing. */
  picking: string | null
}

export const useConnections = create<Connections>()(
  persist(
    (): Connections => ({
      service: 'mock',
      account: null,
      expired: false,
      defaults: { youtube: null, mock: DEMO_DEFAULT },
      added: [],
      failed: [],
      picking: null,
    }),
    { name: 'audora-connections', version: 1 },
  ),
)
