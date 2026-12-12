import { FastForward } from 'lucide-react'
import { getArtist } from '../api'
import { cashOut, formatAuds, lotValue, MONTHLY_AUDS, netWorth, skipMonth, useWallet } from '../store/wallet'
import { showToast } from '../store/toast'

export default function AudsWallet() {
  const wallet = useWallet()
  const { now, allTime } = netWorth(wallet)
  const artistIds = [...new Set(wallet.lots.map((l) => l.artistId))]

  const stat = (label: string, value: number, hint: string) => (
    <div className="rounded-2xl bg-panel p-3">
      <div className="text-[10px] uppercase text-white/40">{label}</div>
      <div className="text-brand w-fit text-2xl font-black">{formatAuds(value)} Auds</div>
      <div className="text-xs text-white/40">{hint}</div>
    </div>
  )

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Your Auds</h2>
      <div className="grid grid-cols-2 gap-2">
        {stat('Net worth now', now, `${formatAuds(wallet.balance)} to spend`)}
        {stat('All-time net worth', allTime, 'includes what you spent')}
      </div>
      {artistIds.length === 0 && <p className="text-sm text-white/50">Swipe up on a song to invest in its artist.</p>}
      {artistIds.map((id) => {
        const lots = wallet.lots.filter((l) => l.artistId === id)
        const put = lots.reduce((sum, l) => sum + l.amount, 0)
        const worth = lots.reduce((sum, l) => sum + lotValue(l, wallet.skipped), 0)
        const change = Math.round((worth / put - 1) * 100)
        const name = getArtist(id).name
        return (
          <div key={id} className="flex items-center gap-3 rounded-xl bg-panel p-3">
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{name}</div>
              <div className="text-xs text-white/50">
                {formatAuds(put)} in, worth {formatAuds(worth)}{' '}
                <span className={change < 0 ? 'text-rose-400' : 'text-accent'}>{change > 0 ? '+' : ''}{change}%</span>
              </div>
            </div>
            <button onClick={() => showToast({ text: `${formatAuds(cashOut(id))} Auds back from ${name}` })} className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-sm">Cash out</button>
          </div>
        )
      })}
      <button
        onClick={() => { skipMonth(); showToast({ text: 'A month later…', detail: `+${MONTHLY_AUDS} Auds, and your artists' listeners have moved.` }) }}
        className="flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-sm text-white/60"
      >
        <FastForward size={16} /> Demo: skip a month
      </button>
    </section>
  )
}
