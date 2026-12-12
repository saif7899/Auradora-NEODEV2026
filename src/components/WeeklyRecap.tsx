import { Award, Share2 } from 'lucide-react'
import { getArtist } from '../api'
import { brand } from '../brand'
import { scoutArtists } from '../scout'
import { useConnections } from '../store/connections'
import { useTaste } from '../store/taste'
import { showToast } from '../store/toast'

/** The three highest positive weights. */
const top3 = (map: Record<string, number>) =>
  Object.entries(map).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k)

export default function WeeklyRecap() {
  const { genre, artist } = useTaste()
  const scouts = scoutArtists(useConnections((s) => s.added))
  const genres = top3(genre)
  const artists = top3(artist).flatMap((id) => getArtist(id)?.name ?? [])

  const share = async () => {
    const text = [
      `My week on ${brand.name}`,
      `Top genres: ${genres.join(', ') || 'none yet'}`,
      `Top artists: ${artists.join(', ') || 'none yet'}`,
      `Day-1 Scout artists: ${scouts.length}`,
    ].join('\n')
    if (navigator.share) {
      try {
        return await navigator.share({ title: `My ${brand.name} recap`, text })
      } catch (e) {
        if ((e as Error).name === 'AbortError') return // the user closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      showToast({ text: 'Recap copied' })
    } catch {
      showToast({ tone: 'error', text: "Couldn't share your recap" })
    }
  }

  const column = (title: string, items: string[]) => (
    <div className="min-w-0">
      <div className="text-[10px] uppercase text-black/60">{title}</div>
      {items.length === 0 && <div className="text-sm">Swipe to find out</div>}
      {items.map((item, i) => (
        <div key={item} className="truncate text-sm font-semibold">{i + 1}. {item}</div>
      ))}
    </div>
  )

  return (
    <section className="space-y-3">
      <div className="space-y-4 rounded-3xl bg-gradient-to-br from-accent to-emerald-500 p-5 text-black">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-black">Weekly Recap</h2>
          <span className="text-sm font-bold">{brand.name}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {column('Top genres', genres)}
          {column('Top artists', artists)}
        </div>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-3xl font-black">{scouts.length}</div>
            <div className="text-[10px] uppercase text-black/60">Day-1 Scout artists</div>
          </div>
          <button onClick={() => void share()} className="flex items-center gap-1 rounded-full bg-black px-4 py-2 text-sm font-medium text-white active:scale-95">
            <Share2 size={16} /> Share
          </button>
        </div>
      </div>
      {scouts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {scouts.map((a) => (
            <span key={a.id} className="flex items-center gap-1 rounded-full border border-accent px-3 py-1 text-xs text-accent">
              <Award size={14} /> Day-1 Scout · {a.name}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
