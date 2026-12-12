import { Loader2, Pause, Play } from 'lucide-react'
import { getArtist, getTrack } from '../api'
import { toggle } from '../audio'
import { usePlayer } from '../store/player'

export default function MiniPlayer() {
  const { trackId, isPlaying, loading, mode, position, duration } = usePlayer()
  const track = getTrack(trackId ?? '')
  if (!track) return null
  const progress = mode === 'full' && duration ? (position / duration) * 100 : (position / 15) * 100

  return (
    <div className="border-t border-white/10 bg-panel">
      <div className="h-0.5 bg-accent" style={{ width: `${Math.min(progress, 100)}%` }} />
      <div className="flex items-center gap-3 px-3 py-2">
        <img src={track.artworkUrl} alt="" className="h-10 w-10 rounded object-cover" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{track.title}</div>
          <div className="truncate text-xs text-white/50">{getArtist(track.artistId).name}</div>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase ${mode === 'full' ? 'bg-accent text-black' : 'bg-white/10'}`}>
          {mode === 'full' ? 'Full' : 'Preview'}
        </span>
        <button onClick={toggle} aria-label={isPlaying ? 'Pause' : 'Play'} className="p-2">
          {loading ? <Loader2 size={22} className="animate-spin" /> : isPlaying ? <Pause size={22} /> : <Play size={22} />}
        </button>
      </div>
    </div>
  )
}
