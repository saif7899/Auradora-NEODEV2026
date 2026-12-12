import { ArrowLeft } from 'lucide-react'
import { getArtist, getBanners, getTrack } from '../api'
import { useWallet } from '../store/wallet'
import type { Friend } from '../types'
import Avatar from './Avatar'
import { Investments, NetWorthStats } from './Holdings'

interface Props {
  friend: Friend
  match: number | null
  onBack: () => void
  onSwipe: () => void
  onArtist: (id: string) => void
}

export default function FriendProfile({ friend, match, onBack, onSwipe, onArtist }: Props) {
  const skipped = useWallet((s) => s.skipped)
  const banners = getBanners()
  const equipped = banners.find((b) => b.id === friend.wallet.banner)
  const owned = banners.filter((b) => friend.wallet.owned.includes(b.id))
  const track = getTrack(friend.nowPlaying)

  return (
    <div className="mx-auto max-w-md space-y-5 p-4">
      <button onClick={onBack} className="flex items-center gap-1 text-white/60"><ArrowLeft size={18} /> Friends</button>
      <div>
        {equipped
          ? <img src={equipped.image} alt={`${equipped.title} banner by ${equipped.artist}`} className="h-28 w-full rounded-3xl object-cover" />
          : <div className="h-28 rounded-3xl bg-panel" />}
        <div className="-mt-7 flex items-end gap-3 px-4">
          <Avatar friend={friend} className="h-14 w-14 border-4 border-ink" />
          <h1 className="flex-1 text-2xl font-bold">{friend.name}</h1>
          <span className="font-bold text-accent">{match === null ? '' : `${match}% match`}</span>
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="font-semibold">{friend.name}'s Auds</h2>
        <NetWorthStats holding={friend.wallet} skipped={skipped} />
        {friend.wallet.lots.length === 0 && <p className="text-sm text-white/50">No investments yet.</p>}
        <Investments lots={friend.wallet.lots} skipped={skipped} onArtist={onArtist} />
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Banners</h2>
        {owned.length === 0 && <p className="text-sm text-white/50">None. {friend.name} hasn't bought any.</p>}
        {owned.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-2xl bg-panel">
            <img src={b.image} alt="" className="h-16 w-full object-cover" />
            <div className="px-3 py-2 text-sm">{b.title} <span className="text-white/50">by {b.artist}</span></div>
          </div>
        ))}
      </section>

      {track && (
        <section className="flex items-center gap-3 rounded-2xl bg-panel p-3">
          <img src={track.artworkUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase text-white/40">Now playing</div>
            <div className="truncate text-sm font-medium">{track.title}</div>
            <div className="truncate text-xs text-white/50">{getArtist(track.artistId).name}</div>
          </div>
          <button onClick={onSwipe} className="bg-brand shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-black">Swipe their music</button>
        </section>
      )}
    </div>
  )
}
