import { X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { addSong } from '../integrations'
import { videoIdFrom } from '../integrations/youtube'
import { useConnections } from '../store/connections'

/** Shown when the app isn't sure which video is the song: you decide, nothing is guessed. */
export default function VideoPicker() {
  const song = useConnections((s) => s.failed.find((f) => f.trackId === s.picking))
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (song && !dialog.current?.open) dialog.current?.showModal()
  }, [song])
  if (!song) return null

  const close = () => {
    setLink('')
    setError('')
    useConnections.setState({ picking: null })
  }
  const add = (videoId: string, videoTitle: string) => {
    close()
    void addSong({ id: song.trackId, title: song.title, artist: song.artist, video: { id: videoId, title: videoTitle } })
  }
  const paste = (e: FormEvent) => {
    e.preventDefault()
    const id = videoIdFrom(link)
    if (id) add(id, 'Video you picked')
    else setError("That doesn't look like a YouTube link.")
  }
  const query = encodeURIComponent(`${song.title} ${song.artist}`)

  return (
    <dialog
      ref={dialog}
      role="dialog"
      aria-label="Choose a video"
      onCancel={(e) => { e.preventDefault(); close() }}
      className="mb-0 mt-auto max-h-[85%] w-full max-w-md overflow-y-auto rounded-t-3xl bg-panel p-0 text-fg backdrop:bg-black/50 lg:my-auto lg:rounded-3xl"
    >
      <div className="space-y-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Which one is it?</h2>
            <p className="truncate text-sm text-fg/70">{song.title} · {song.artist}</p>
          </div>
          <button onClick={close} aria-label="Close" className="flex items-center justify-center rounded-full p-1"><X size={20} /></button>
        </div>

        {song.candidates?.length === 0 && <p className="text-sm text-fg/70">YouTube's search found nothing for this one.</p>}
        {song.candidates?.map((v) => (
          <div key={v.id} className="flex items-center gap-3 rounded-xl bg-fg/5 p-2">
            <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" aria-label={`Watch ${v.title}`} className="shrink-0">
              <img src={`https://i.ytimg.com/vi/${v.id}/default.jpg`} alt="" className="h-12 w-16 rounded object-cover" />
            </a>
            <div className="min-w-0 flex-1">
              <div className="line-clamp-2 text-sm">{v.title}</div>
              <div className="truncate text-xs text-fg/70">{v.channel}</div>
            </div>
            <button onClick={() => add(v.id, v.title)} className="bg-brand shrink-0 rounded-full px-3 py-1 text-sm font-medium text-onaccent">Add</button>
          </div>
        ))}

        <p className="text-sm text-fg/70">
          Not here? <a href={`https://www.youtube.com/results?search_query=${query}`} target="_blank" rel="noreferrer" className="text-gold underline">Find it on YouTube</a> and paste the link.
        </p>
        <form onSubmit={paste} className="flex gap-2">
          <input value={link} onChange={(e) => { setLink(e.target.value); setError('') }} placeholder="https://youtu.be/…" className="min-w-0 flex-1 rounded-xl bg-fg/5 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gold" />
          <button disabled={!link.trim()} className="bg-brand rounded-xl px-4 text-sm font-medium text-onaccent disabled:opacity-50">Add</button>
        </form>
        {error && <p className="text-xs text-danger">{error}</p>}
      </div>
    </dialog>
  )
}
