import { ArrowLeft, Play } from 'lucide-react'
import { getArtist, getTracks } from '../api'
import { play } from '../audio'
import GrowthChart from '../components/GrowthChart'
import { Change } from '../components/Holdings'
import InvestPanel from '../components/InvestPanel'
import Investors from '../components/Investors'
import { HISTORY_MONTHS, playsAt, useWallet } from '../store/wallet'

const MIN_BASE = 10

export default function ArtistProfile({ artistId, onBack }: { artistId: string; onBack: () => void }) {
  const artist = getArtist(artistId)
  const tracks = getTracks().filter((t) => t.artistId === artistId)
  const skipped = useWallet((s) => s.skipped)
  const now = playsAt(artistId, skipped)
  // A percentage over a handful of plays is noise, so those comparisons are left out.
  const growth = [[1, 'this month'], [HISTORY_MONTHS, `in ${HISTORY_MONTHS} months`]].flatMap(([back, label]) => {
    const then = playsAt(artistId, skipped - (back as number))
    return then >= MIN_BASE ? [{ label, percent: Math.round((now / then - 1) * 100) }] : []
  })

  return (
    <div className="mx-auto max-w-md space-y-4 p-4">
      <button onClick={onBack} className="flex items-center gap-1 text-fg/70"><ArrowLeft size={18} /> Back</button>
      <div className="flex items-center gap-4">
        <img src={artist.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover" />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">{artist.name}</h1>
          <p className="text-gold">{now.toLocaleString()} plays a month on Audius</p>
          <p className="text-xs text-fg/70">{artist.followers.toLocaleString()} followers</p>
          {growth.length > 0 && (
            <p className="text-xs text-fg/70">
              {growth.map((g, i) => <span key={g.label}>{i > 0 && ' · '}<Change percent={g.percent} /> {g.label}</span>)}
            </p>
          )}
        </div>
      </div>
      <p className="line-clamp-2 text-sm text-fg/70">{artist.bio}</p>
      <GrowthChart artistId={artistId} />
      <InvestPanel artistId={artistId} />
      <Investors artistId={artistId} />
      {tracks.map((t) => (
        <button key={t.id} onClick={() => play(t, tracks.map((x) => x.id))} className="flex w-full items-center gap-3 rounded-xl bg-panel p-2 text-left">
          <img src={t.artworkUrl} alt="" className="h-12 w-12 rounded object-cover" />
          <span className="min-w-0 flex-1 truncate">{t.title}</span>
          <Play size={18} />
        </button>
      ))}
    </div>
  )
}
