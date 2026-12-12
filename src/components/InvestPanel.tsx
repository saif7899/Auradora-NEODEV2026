import { getArtist } from '../api'
import { formatAuds, invest, lotValue, useWallet } from '../store/wallet'
import { showToast } from '../store/toast'

export default function InvestPanel({ artistId }: { artistId: string }) {
  const { balance, lots, skipped } = useWallet()
  const mine = lots.filter((l) => l.artistId === artistId)
  const put = mine.reduce((sum, l) => sum + l.amount, 0)
  const worth = mine.reduce((sum, l) => sum + lotValue(l, skipped), 0)
  const { name } = getArtist(artistId)

  const put_in = (amount: number) => {
    if (invest(artistId, amount)) showToast({ text: `Invested ${formatAuds(amount)} Auds in ${name}` })
  }

  const button = 'rounded-full px-4 py-1.5 text-sm font-medium disabled:opacity-40'
  return (
    <section className="space-y-2 rounded-2xl bg-panel p-3">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Invest Auds</h2>
        <span className="text-xs text-white/50">{formatAuds(balance)} to spend</span>
      </div>
      <p className="text-xs text-white/50">Your Auds grow or shrink with {name}'s monthly listeners.</p>
      <div className="flex gap-2">
        {[1, 5].map((n) => (
          <button key={n} onClick={() => put_in(n)} disabled={balance < n} className={`${button} bg-brand text-black`}>Invest {n}</button>
        ))}
        <button onClick={() => put_in(balance)} disabled={balance <= 0} className={`${button} bg-white/10`}>All in</button>
      </div>
      {put > 0 && <p className="text-sm">You put in {formatAuds(put)}. Worth <b className="text-accent">{formatAuds(worth)} Auds</b> now.</p>}
    </section>
  )
}
