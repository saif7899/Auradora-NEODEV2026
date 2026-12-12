import { ArrowLeft, Play } from 'lucide-react'
import { getArtist, getMerch, getTracks } from '../api'
import { playFull } from '../audio'

export default function ArtistProfile({ artistId, onBack }: { artistId: string; onBack: () => void }) {
  const artist = getArtist(artistId)
  const tracks = getTracks().filter((t) => t.artistId === artistId)
  const merch = getMerch(artistId)

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <button onClick={onBack} className="flex items-center gap-1 text-white/60"><ArrowLeft size={18} /> Back</button>
      <img src={artist.imageUrl} alt="" className="mx-auto h-40 w-40 rounded-full object-cover" />
      <div className="text-center">
        <h1 className="text-2xl font-bold">{artist.name}</h1>
        <p className="text-accent">{artist.monthlyListeners.toLocaleString()} monthly listeners</p>
        <p className="mt-2 text-sm text-white/60">{artist.bio}</p>
      </div>
      {tracks.map((t) => (
        <button key={t.id} onClick={() => playFull(t, tracks.map((x) => x.id))} className="flex w-full items-center gap-3 rounded-xl bg-panel p-2 text-left">
          <img src={t.artworkUrl} alt="" className="h-12 w-12 rounded object-cover" />
          <span className="min-w-0 flex-1 truncate">{t.title}</span>
          <Play size={18} />
        </button>
      ))}
      {merch.length > 0 && (
        <section>
          <h2 className="mb-2 font-semibold">Merch</h2>
          <div className="flex gap-3 overflow-x-auto">
            {merch.map((m) => (
              <div key={m.id} className="w-32 shrink-0 rounded-xl bg-panel p-2">
                <img src={m.imageUrl} alt="" className="aspect-square w-full rounded object-cover" />
                <div className="mt-1 text-sm">{m.title}</div>
                <div className="text-xs text-accent">{m.priceTokens} tokens</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
