import { getArtist, getBanners, getFriends, getTrack, getTracks } from '../api'
import { playPreview } from '../audio'
import Avatar from '../components/Avatar'
import FriendProfile from '../components/FriendProfile'
import { Change, change } from '../components/Holdings'
import { friendLikes, tasteMatch } from '../rank'
import { formatAuds, netWorth, useWallet } from '../store/wallet'
import { useSocial } from '../store/social'
import { useTaste } from '../store/taste'
import { showToast } from '../store/toast'
import { ChevronRight } from 'lucide-react'
import type { Friend } from '../types'

const EMOJI = ['🔥', '❤️', '😮', '🙌']

interface Props {
  /** The friend whose profile is open. */
  openId: string | null
  onOpen: (id: string | null) => void
  onSwipe: () => void
  onArtist: (id: string) => void
}

export default function Friends({ openId, onOpen, onSwipe, onArtist }: Props) {
  const skipped = useWallet((s) => s.skipped)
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

  const open = friends.find((f) => f.friend.id === openId)
  if (open) return <FriendProfile friend={open.friend} match={open.match} onBack={() => onOpen(null)} onSwipe={() => swipeTheirs(open.friend)} onArtist={onArtist} />

  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <h1 className="text-2xl font-bold">Friends</h1>
      {friends[0]?.match === null && <p className="text-sm text-white/50">Swipe a few songs to see your taste match.</p>}
      {friends.map(({ friend, match }) => {
        const track = getTrack(friend.nowPlaying)
        if (!track) return null
        const key = `${friend.id}:${track.id}`
        const banner = getBanners().find((b) => b.id === friend.wallet.banner)
        const percent = change(friend.wallet.lots, skipped)
        return (
          <div key={friend.id} className="space-y-3 overflow-hidden rounded-2xl bg-panel p-3">
            {banner && <img src={banner.image} alt="" className="-mx-3 -mt-3 h-12 w-[calc(100%+1.5rem)] max-w-none object-cover" />}
            <button onClick={() => onOpen(friend.id)} aria-label={`${friend.name}'s profile`} className="flex w-full items-center gap-3 text-left">
              <Avatar friend={friend} className="h-10 w-10" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center font-semibold">{friend.name}<ChevronRight size={16} className="text-white/40" /></div>
                <div className="truncate text-xs text-white/50">
                  {formatAuds(netWorth(friend.wallet, skipped).now)} Auds
                  {percent !== null && <> · <Change percent={percent} /> invested</>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-accent">{match === null ? '—' : `${match}%`}</div>
                <div className="text-[10px] uppercase text-white/40">match</div>
              </div>
            </button>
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
              <button onClick={() => swipeTheirs(friend)} className="rounded-full bg-brand px-3 py-1.5 text-sm font-medium text-black active:scale-95">Swipe their music</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
