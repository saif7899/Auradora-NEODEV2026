import { Capacitor } from '@capacitor/core'
import { getArtist, getTracks } from '../api'
import { playFull, toggle } from '../audio'
import { usePlayer } from '../store/player'

export default function Debug({ onClose }: { onClose: () => void }) {
  const { trackId, isPlaying, mode, position, duration } = usePlayer()
  const tracks = getTracks()
  const song = tracks[0]
  const button = 'w-full rounded-full px-4 py-3 font-medium'
  return (
    <div className="fixed inset-0 z-20 space-y-4 overflow-y-auto bg-ink p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <h1 className="text-xl font-bold">Playback debug</h1>
      <p className="text-sm text-white/60">{song.title} by {getArtist(song.artistId).name}</p>
      <button className={`${button} bg-accent text-black`} onClick={() => playFull(song, tracks.map((t) => t.id))}>Play full song</button>
      <button className={`${button} bg-panel`} onClick={toggle}>Pause / resume</button>
      <pre className="rounded-xl bg-panel p-3 text-xs">
        {[
          `platform: ${Capacitor.getPlatform()}`,
          `track:    ${tracks.find((t) => t.id === trackId)?.title ?? 'none'}`,
          `mode:     ${mode}`,
          `playing:  ${isPlaying}`,
          `time:     ${position.toFixed(0)} / ${duration.toFixed(0)} s`,
        ].join('\n')}
      </pre>
      <button className={`${button} bg-panel`} onClick={onClose}>Close</button>
    </div>
  )
}
