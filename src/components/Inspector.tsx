import { getArtist } from '../api'
import { scoreParts, UNDERGROUND_BONUS } from '../rank'
import { useTaste } from '../store/taste'
import type { Track } from '../types'

function Weights({ title, map, label = (k: string) => k }: { title: string; map: Record<string, number>; label?: (k: string) => string }) {
  const rows = Object.entries(map).sort((a, b) => b[1] - a[1])
  return (
    <div>
      <div className="text-xs font-semibold text-white/65">{title}</div>
      {rows.length === 0 && <div className="text-white/60">no signal yet</div>}
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-2">
          <span className="truncate">{label(k)}</span>
          <span className={v < 0 ? 'text-rose-400' : 'text-accent'}>{v > 0 ? '+' : ''}{v}</span>
        </div>
      ))}
    </div>
  )
}

export default function Inspector({ track }: { track: Track }) {
  const { genre, mood, artist } = useTaste()
  const s = scoreParts(track, { genre, mood, artist })
  return (
    <div className="max-h-48 space-y-2 overflow-y-auto rounded-2xl border border-accent/30 bg-panel p-3 text-sm">
      <div className="font-mono text-xs">
        This card: genre {s.genre} + mood {s.mood} + artist {s.artist} + underground {s.bonus} = <b className="text-accent">{s.total}</b>
      </div>
      {!s.bonus && <div className="text-xs text-white/60">+{UNDERGROUND_BONUS} applies under 10,000 listeners.</div>}
      <div className="grid grid-cols-3 gap-3">
        <Weights title="Genre" map={genre} />
        <Weights title="Mood" map={mood} />
        <Weights title="Artist" map={artist} label={(id) => getArtist(id).name} />
      </div>
    </div>
  )
}
