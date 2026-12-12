import { ArrowLeft, Play } from 'lucide-react'
import { getArtist, getTracks } from '../api'
import { playFull } from '../audio'
import GrowthChart from '../components/GrowthChart'
import { Change } from '../components/Holdings'
import InvestPanel from '../components/InvestPanel'
import Investors from '../components/Investors'
import { HISTORY_MONTHS, playsAt, useWallet } from '../store/wallet'

export default function ArtistProfile({ artistId, onBack }: { artistId: string; onBack: () => void }) {
  const artist = getArtist(artistId)
  const tracks = getTracks().filter((t) => t.artistId === artistId)
  const skipped = useWallet((s) => s.skipped)
  const now = playsAt(artistId, skipped)
  const since = (month: number) => Math.round((now / playsAt(artistId, month) - 1) * 100)

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <button onClick={onBack} className="flex items-center gap-1 text-fg/70"><ArrowLeft size={18} /> Back</button>
      <div className="flex items-center gap-4">
        <img src={artist.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover" />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">{artist.name}</h1>
          <p className="text-gold">{now.toLocaleString()} plays a month on Audius</p>
          <p className="text-xs text-fg/70">{artist.followers.toLocaleString()} followers</p>
          <p className="text-xs text-fg/70">
            <Change percent={since(skipped - 1)} /> this month · <Change percent={since(skipped - HISTORY_MONTHS)} /> in {HISTORY_MONTHS} months
          </p>
        </div>
      </div>
      <p className="line-clamp-2 text-sm text-fg/70">{artist.bio}</p>
      <GrowthChart artistId={artistId} />
      <InvestPanel artistId={artistId} />
      <Investors artistId={artistId} />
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
