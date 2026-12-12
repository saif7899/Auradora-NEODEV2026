import { listenersAt, HISTORY_MONTHS } from '../store/wallet'

/** A small listener trend, with a dot where the investment was made. */
export default function Sparkline({ artistId, month, skipped }: { artistId: string; month: number; skipped: number }) {
  const months = Array.from({ length: HISTORY_MONTHS + skipped + 1 }, (_, i) => i - HISTORY_MONTHS)
  const values = months.map((m) => listenersAt(artistId, m))
  const max = Math.max(...values)
  const x = (m: number) => 4 + ((m + HISTORY_MONTHS) / (months.length - 1)) * 56
  const y = (v: number) => 24 - (v / max) * 20
  const entry = Math.max(month, -HISTORY_MONTHS)

  return (
    <svg viewBox="0 0 64 28" className="h-7 w-16 shrink-0 text-gold" aria-hidden="true">
      <polyline points={months.map((m, i) => `${x(m)},${y(values[i])}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={x(entry)} cy={y(listenersAt(artistId, entry))} r="3.5" fill="#262624" className="stroke-panel" strokeWidth="1.5" />
    </svg>
  )
}
