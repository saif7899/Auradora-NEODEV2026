import { getArtist, getFriends, getTrack, getTracks } from '../api'
import { playPreview } from '../audio'
import { friendLikes, tasteMatch } from '../rank'
import { useSocial } from '../store/social'
import { useTaste } from '../store/taste'
import { showToast } from '../store/toast'
import type { Friend } from '../types'

const EMOJI = ['🔥', '❤️', '😮', '🙌']

export default function Friends({ onSwipe }: { onSwipe: () => void }) {
  const { genre, mood, openFriendFeed } = useTaste()
  const { reactions, toggleReaction } = useSocial()
  const friends = getFriends()
    .map((friend) => ({ friend, match: tasteMatch({ genre, mood }, friend.taste) }))
    .sort((a, b) => (b.match ?? 0) - (a.match ?? 0))

  const swipeTheirs = (friend: Friend) => {
    const ids = friendLikes(friend, getTracks())
    openFriendFeed(friend.id, ids)
    const first = getTrack(ids[0] ?? '')
    if (first) playPreview(first) // inside the tap, so the browser allows audio
    onSwipe()
  }

  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-2xl font-bold">Friends</h1>
      {friends[0]?.match === null && <p className="text-sm text-white/50">Swipe a few songs to see your taste match.</p>}
      {friends.map(({ friend, match }) => {
        const track = getTrack(friend.nowPlaying)
        if (!track) return null
        const key = `${friend.id}:${track.id}`
        return (
          <div key={friend.id} className="space-y-3 rounded-2xl bg-panel p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-black" style={{ background: friend.color }}>{friend.name[0]}</div>
              <div className="flex-1 font-semibold">{friend.name}</div>
              <div className="text-right">
                <div className="text-lg font-bold text-accent">{match === null ? '—' : `${match}%`}</div>
                <div className="text-[10px] uppercase text-white/40">match</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <img src={track.artworkUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase text-white/40">Now playing</div>
                <div className="truncate text-sm font-medium">{track.title}</div>
                <div className="truncate text-xs text-white/50">{getArtist(track.artistId).name}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1">
                {EMOJI.map((emoji) => (
                  <button
                    key={emoji}
                    aria-label={`React ${emoji}`}
                    aria-pressed={reactions[key] === emoji}
                    onClick={() => {
                      if (reactions[key] !== emoji) showToast({ text: `You reacted ${emoji} to ${friend.name}'s song` })
                      toggleReaction(key, emoji)
                    }}
                    className={`rounded-full px-2 py-1 active:scale-125 ${reactions[key] === emoji ? 'bg-accent/25 ring-1 ring-accent' : 'bg-white/5'}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <button onClick={() => swipeTheirs(friend)} className="rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-black active:scale-95">Swipe their music</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
