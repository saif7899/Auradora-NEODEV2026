import { addSong } from '../integrations'
import { youtube } from '../integrations/youtube'
import { useConnections } from '../store/connections'

export default function AddedList() {
  const added = useConnections((s) => s.added)
  const failed = useConnections((s) => s.failed)

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Added ({added.length})</h2>
      {failed.map((f) => (
        <div key={f.trackId} className="flex items-center gap-3 rounded-xl border border-rose-400/50 bg-rose-400/10 p-3">
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{f.title}</div>
            <div className="text-xs text-rose-300">Couldn't add it: {f.reason}</div>
          </div>
          <button
            onClick={() => f.candidates ? useConnections.setState({ picking: f.trackId }) : void addSong({ id: f.trackId, title: f.title, artist: f.artist })}
            className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-sm"
          >
            {f.candidates ? 'Choose video' : 'Retry'}
          </button>
        </div>
      ))}
      {added.length === 0 && failed.length === 0 && <p className="text-sm text-white/50">Swipe right on a song and it shows up here.</p>}
      {added.map((a) => (
        <div key={`${a.service}-${a.playlist.id}-${a.trackId}`} className="rounded-xl bg-panel p-3">
          <div className="truncate font-medium">{a.title}</div>
          <div className="truncate text-xs text-white/50">{a.artist} · {a.playlist.name}{a.service === 'mock' && ' (demo)'}</div>
          {a.matchedTitle && <div className="truncate text-xs text-white/40">Matched: {a.matchedTitle}</div>}
          {a.service === 'youtube' && (
            <a href={youtube.playlistUrl(a.playlist.id)} target="_blank" rel="noreferrer" className="text-xs text-accent underline">Open in YouTube</a>
          )}
        </div>
      ))}
    </section>
  )
}
