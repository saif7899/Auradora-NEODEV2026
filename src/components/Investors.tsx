import { getFriends } from '../api'
import { formatAuds, listenersAt, useWallet } from '../store/wallet'
import Avatar from './Avatar'
import { Change, change } from './Holdings'

/** Friends who hold this artist, with the same numbers their profiles show. */
export default function Investors({ artistId }: { artistId: string }) {
  const skipped = useWallet((s) => s.skipped)
  const friends = getFriends()
    .map((friend) => ({ friend, lots: friend.wallet.lots.filter((l) => l.artistId === artistId) }))
    .filter((f) => f.lots.length > 0)
  if (friends.length === 0) return null

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Friends who invested</h2>
      {friends.map(({ friend, lots }) => (
        <div key={friend.id} className="flex items-center gap-3 rounded-xl bg-panel p-3">
          <Avatar friend={friend} className="h-9 w-9" />
          <div className="min-w-0 flex-1">
            <div className="font-medium">{friend.name}</div>
            <div className="text-xs text-white/65">
              {lots.map((l) => `${formatAuds(l.amount)} in at ${listenersAt(artistId, l.month).toLocaleString()} listeners`).join(', ')}
            </div>
          </div>
          <div className="text-sm font-semibold"><Change percent={change(lots, skipped)!} /></div>
        </div>
      ))}
    </section>
  )
}
