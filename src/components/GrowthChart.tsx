// One artist's monthly plays, marking who got in and when.
import { useState, type PointerEvent } from 'react'
import { getArtist, getFriends } from '../api'
import { formatAuds, HISTORY_MONTHS, playsAt, useWallet } from '../store/wallet'

const W = 320, H = 150, LEFT = 34, RIGHT = 12, TOP = 8, BOTTOM = 18
const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 })

/** The next 1, 2, 4, 6 or 8 times a power of ten, so the axis labels stay round. */
const niceMax = (v: number) => {
  const power = 10 ** Math.floor(Math.log10(v))
  return [1, 2, 4, 6, 8, 10].map((n) => n * power).find((n) => n >= v)!
}

export default function GrowthChart({ artistId }: { artistId: string }) {
  const { lots, skipped } = useWallet()
  const [hover, setHover] = useState<number | null>(null)
  const { name } = getArtist(artistId)

  const months = Array.from({ length: HISTORY_MONTHS + skipped + 1 }, (_, i) => i - HISTORY_MONTHS)
  const values = months.map((m) => playsAt(artistId, m))
  const max = niceMax(Math.max(...values, 1))
  const x = (i: number) => LEFT + (i / (months.length - 1)) * (W - LEFT - RIGHT)
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM)
  const when = (month: number) => (month === skipped ? 'Now' : `${skipped - month} mo ago`)

  const mine = lots.filter((l) => l.artistId === artistId).map((l) => ({ name: 'You', color: '#f9c50b', month: l.month ?? 0, amount: l.amount }))
  const theirs = getFriends().flatMap((f) => f.wallet.lots.filter((l) => l.artistId === artistId).map((l) => ({ name: f.name, color: f.color, month: l.month, amount: l.amount })))
  const investors = [...theirs, ...mine].map((p) => ({ ...p, index: Math.max(p.month, -HISTORY_MONTHS) + HISTORY_MONTHS }))

  const shown = hover ?? months.length - 1
  const here = investors.filter((p) => p.index === shown)

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((((e.clientX - box.left) / box.width) * W - LEFT) / (W - LEFT - RIGHT)) * (months.length - 1))
    setHover(Math.min(Math.max(i, 0), months.length - 1))
  }

  return (
    <figure className="space-y-2 rounded-2xl bg-panel p-3">
      <figcaption>
        <div className="font-semibold">Monthly plays on Audius</div>
        <div className="text-xs text-fg/70" aria-live="polite">
          {when(months[shown])}: <b className="text-fg">{values[shown].toLocaleString()}</b>
          {here.map((p, i) => <span key={i}> · {p.name} put in {formatAuds(p.amount)}</span>)}
        </div>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y select-none" role="img" aria-label={`${name}'s monthly plays over ${months.length} months`}
        onPointerMove={point} onPointerDown={point} onPointerLeave={() => setHover(null)}>
        {[0, max / 2, max].map((v) => (
          <g key={v}>
            <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} className="stroke-fg" strokeOpacity="0.1" />
            <text x={LEFT - 6} y={y(v) + 3} textAnchor="end" fontSize="9" className="fill-fg/70">{compact.format(v)}</text>
          </g>
        ))}
        <text x={LEFT} y={H - 4} fontSize="9" className="fill-fg/70">{when(months[0])}</text>
        <text x={W - RIGHT} y={H - 4} textAnchor="end" fontSize="9" className="fill-fg/70">Now</text>
        {hover !== null && <line x1={x(shown)} x2={x(shown)} y1={TOP} y2={H - BOTTOM} className="stroke-fg" strokeOpacity="0.3" />}
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" className="stroke-gold" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(shown)} cy={y(values[shown])} r="4" className="fill-gold stroke-panel" strokeWidth="2" />
        {investors.map((p, i) => {
          // People who got in the same month stack upwards.
          const above = investors.slice(0, i).filter((q) => q.index === p.index).length
          const cy = Math.max(y(values[p.index]) - 13 - above * 17, TOP + 8)
          return (
            <g key={i}>
              <circle cx={x(p.index)} cy={cy} r="8" fill={p.color} className="stroke-panel" strokeWidth="2" />
              <text x={x(p.index)} y={cy + 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#000">{p.name[0]}</text>
              <title>{`${p.name} put in ${formatAuds(p.amount)}, ${when(months[p.index])}`}</title>
            </g>
          )
        })}
      </svg>
      <details className="text-xs text-fg/70">
        <summary className="cursor-pointer py-3.5">Show numbers</summary>
        <table className="mt-1 w-full">
          <tbody>
            {months.map((m, i) => (
              <tr key={m}><td>{when(m)}</td><td className="text-right text-fg">{values[i].toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="text-xs text-fg/70">{skipped ? 'Months you skipped are simulated.' : 'Real play counts from Audius.'}</p>
    </figure>
  )
}
