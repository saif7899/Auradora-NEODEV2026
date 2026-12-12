export interface Backer { name: string; staked: number; entryListeners: number }
export interface Artist {
  id: string; name: string; genre: string; imageUrl: string; bio: string
  followers: number; monthlyListeners: number; backers: Backer[]
}
export interface Track {
  id: string; artistId: string; title: string; genre: string; mood: string
  artworkUrl: string; previewUrl: string | null; audiusTrackId: string | null; durationSec: number
}
export interface Merch { id: string; artistId: string; title: string; imageUrl: string; priceTokens: number }
export type Reaction = 'like' | 'dislike' | 'save'
