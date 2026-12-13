import { X } from 'lucide-react'
import { getArtist, getTrack } from '../api'
import { play } from '../audio'
import { addSong } from '../integrations'
import { useLibrary } from '../store/library'

/** Songs long-pressed or bookmarked on Discover, newest first. */
export default function SavedList() {
  const { saved, remove } = useLibrary()
  const tracks = saved.flatMap((id) => getTrack(id) ?? []).reverse()

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Saved ({tracks.length})</h2>
      {tracks.length === 0 && <p className="text-sm text-fg/70">Long press a song, or tap the bookmark, to keep it here.</p>}
      {tracks.map((t) => {
        const artist = getArtist(t.artistId).name
        return (
          <div key={t.id} className="flex items-center gap-2 rounded-xl bg-panel p-2">
            <button onClick={() => play(t, tracks.map((x) => x.id))} aria-label={`Play ${t.title}`} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              <img src={t.artworkUrl} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{t.title}</span>
                <span className="block truncate text-xs text-fg/70">{artist}</span>
              </span>
            </button>
            <button onClick={() => void addSong({ id: t.id, title: t.title, artist })} className="shrink-0 rounded-full bg-brand px-3 text-sm font-medium text-onaccent">Add</button>
            <button onClick={() => remove(t.id)} aria-label={`Remove ${t.title} from saved`} className="flex shrink-0 items-center justify-center rounded-full text-fg/70"><X size={18} /></button>
          </div>
        )
      })}
    </section>
  )
}
