import { ArrowLeft, Play } from 'lucide-react'
import { getArtist, getTracks } from '../api'
import { playFull } from '../audio'
import InvestPanel from '../components/InvestPanel'
import { listenersNow, useWallet } from '../store/wallet'

export default function ArtistProfile({ artistId, onBack }: { artistId: string; onBack: () => void }) {
  const artist = getArtist(artistId)
  const tracks = getTracks().filter((t) => t.artistId === artistId)
  const skipped = useWallet((s) => s.skipped)

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <button onClick={onBack} className="flex items-center gap-1 text-white/60"><ArrowLeft size={18} /> Back</button>
      <img src={artist.imageUrl} alt="" className="mx-auto h-40 w-40 rounded-full object-cover" />
      <div className="text-center">
        <h1 className="text-2xl font-bold">{artist.name}</h1>
        <p className="text-accent">{listenersNow(artistId, skipped).toLocaleString()} monthly listeners</p>
        <p className="mt-2 text-sm text-white/60">{artist.bio}</p>
      </div>
      <InvestPanel artistId={artistId} />
      {tracks.map((t) => (
        <button key={t.id} onClick={() => playFull(t, tracks.map((x) => x.id))} className="flex w-full items-center gap-3 rounded-xl bg-panel p-2 text-left">
          <img src={t.artworkUrl} alt="" className="h-12 w-12 rounded object-cover" />
          <span className="min-w-0 flex-1 truncate">{t.title}</span>
          <Play size={18} />
        </button>
      ))}
    </div>
  )
}
