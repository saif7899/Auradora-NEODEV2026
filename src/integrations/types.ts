export interface Playlist { id: string; name: string }

export interface SongRef { id: string; title: string; artist: string }

export type AddResult =
  | { ok: true; matchedTitle?: string }
  | { ok: false; reason: string; code?: ErrorCode }

/** auth: sign in again. quota: the daily API limit is used up. */
export type ErrorCode = 'auth' | 'quota'

export class IntegrationError extends Error {
  code?: ErrorCode
  constructor(message: string, code?: ErrorCode) {
    super(message)
    this.code = code
  }
}

export interface MusicService {
  /** Resolves with the account name. */
  connect(): Promise<string>
  disconnect(): void
  listPlaylists(): Promise<Playlist[]>
  createPlaylist(name: string): Promise<Playlist>
  addTrack(playlistId: string, track: SongRef): Promise<AddResult>
  playlistUrl(playlistId: string): string | undefined
}
