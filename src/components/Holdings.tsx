// Net worth and investments, for your own profile and a friend's.
import { getArtist } from '../api'
import { formatAuds, lotValue, netWorth, type Holding, type Lot } from '../store/wallet'
import Sparkline from './Sparkline'

export function NetWorthStats({ holding, skipped }: { holding: Holding; skipped: number }) {
  const { now, allTime } = netWorth(holding, skipped)
  const stat = (label: string, value: number, hint: string) => (
    <div className="rounded-2xl bg-panel p-3">
      <div className="text-xs text-white/65">{label}</div>
      <div className="text-2xl font-black">{formatAuds(value)} <span className="text-base font-bold text-accent">Auds</span></div>
      <div className="text-xs text-white/60">{hint}</div>
    </div>
  )
  return (
    <div className="grid grid-cols-2 gap-2">
      {stat('Net worth now', now, `${formatAuds(holding.balance)} to spend`)}
      {stat('All-time net worth', allTime, 'includes what was spent')}
    </div>
  )
}

/** Gain or loss across these investments in percent, or null with none. */
export function change(lots: Lot[], skipped: number): number | null {
  const put = lots.reduce((sum, l) => sum + l.amount, 0)
  if (!put) return null
  return Math.round((lots.reduce((sum, l) => sum + lotValue(l, skipped), 0) / put - 1) * 100)
}

export function Change({ percent }: { percent: number }) {
  return <span className={percent < 0 ? 'text-rose-400' : 'text-accent'}>{percent > 0 ? '+' : ''}{percent}%</span>
}

interface Props {
  lots: Lot[]
  skipped: number
  onArtist: (artistId: string) => void
  onCashOut?: (artistId: string) => void
}

export function Investments({ lots, skipped, onArtist, onCashOut }: Props) {
  return [...new Set(lots.map((l) => l.artistId))].map((id) => {
    const mine = lots.filter((l) => l.artistId === id)
    const put = mine.reduce((sum, l) => sum + l.amount, 0)
    const worth = mine.reduce((sum, l) => sum + lotValue(l, skipped), 0)
    return (
      <div key={id} className="flex items-center gap-3 rounded-xl bg-panel p-3">
        <button onClick={() => onArtist(id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{getArtist(id).name}</div>
            <div className="text-xs text-white/65">{formatAuds(put)} in, worth {formatAuds(worth)} <Change percent={change(mine, skipped)!} /></div>
          </div>
          <Sparkline artistId={id} month={mine[0].month ?? 0} skipped={skipped} />
        </button>
        {onCashOut && <button onClick={() => onCashOut(id)} className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-sm">Cash out</button>}
      </div>
    )
  })
}
