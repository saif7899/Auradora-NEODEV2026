export interface Backer { name: string; staked: number; entryListeners: number }
export interface Artist {
  id: string; name: string; genre: string; imageUrl: string; bio: string
  followers: number; monthlyListeners: number; backers: Backer[]
  /** Listeners in each month before the first visit, oldest first. */
  history: number[]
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
