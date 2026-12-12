export interface Artist {
  id: string; name: string; genre: string; imageUrl: string; bio: string
  followers: number
  /** Plays on Audius in each of the six months before `playsMonth`, oldest first. */
  history: number[]
  /** Plays in `playsMonth` ("YYYY-MM"), the last full month when fetched. */
  monthlyPlays: number; playsMonth: string
}
export interface Track {
  id: string; artistId: string; title: string; genre: string; mood: string
  artworkUrl: string; previewUrl: string | null; audiusTrackId: string | null; durationSec: number
}
export interface Merch { id: string; artistId: string; title: string; imageUrl: string; priceTokens: number }
export interface Friend {
  id: string; name: string; color: string; nowPlaying: string
  taste: { genre: Record<string, number>; mood: Record<string, number> }
  wallet: {
    balance: number; spent: number; owned: string[]; banner: string | null
    lots: { artistId: string; amount: number; month: number }[]
  }
}
export interface Banner { id: string; title: string; artist: string; price: number; image: string }
export type Reaction = 'like' | 'dislike' | 'save'
