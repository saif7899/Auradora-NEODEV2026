export interface Playlist { id: string; name: string }

/** `full` marks one that was checked and is not a Short. */
export interface Video { id: string; title: string; full?: boolean }
export interface Candidate extends Video { channel: string }

/** `video` is set when the user chose it, which skips the search. */
export interface SongRef { id: string; title: string; artist: string; video?: Video }

export type AddResult =
  | { ok: true; matchedTitle?: string }
  /** candidates: nothing matched for sure, so the user can choose. */
  | { ok: false; reason: string; code?: ErrorCode; candidates?: Candidate[] }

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
