import { Check, Plus } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { activeId, activeService, handleError, setDefaultPlaylist } from '../integrations'
import type { Playlist } from '../integrations/types'
import { useConnections } from '../store/connections'

export default function PlaylistPicker() {
  const { service, account, expired, defaults } = useConnections()
  const chosen = defaults[activeId()]
  const [lists, setLists] = useState<Playlist[] | null>(null)
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setError('')
    setLists(null)
    return activeService().listPlaylists().then(setLists, (e) => setError(handleError(e)))
  }, [])

  useEffect(() => {
    if (!expired) void load()
  }, [service, account, expired, load])

  const create = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setCreating(true)
    setError('')
    try {
      const made = await activeService().createPlaylist(name.trim())
      // YouTube can take a while to list a new playlist, so add it here.
      setLists((l) => [made, ...(l ?? [])])
      setDefaultPlaylist(made)
      setName('')
    } catch (err) {
      setError(handleError(err))
    }
    setCreating(false)
  }

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Default playlist</h2>
      <p className="text-xs text-fg/70">
        {chosen ? <>Swipe right adds to <b className="text-gold">{chosen.name}</b>.</> : 'Pick where right swipes go.'}
      </p>
      {expired && <p className="text-sm text-fg/70">Reconnect to see your playlists.</p>}
      {!expired && !lists && !error && (
        <div role="status" aria-label="Loading playlists" className="space-y-1">
          {[0, 1, 2].map((i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-panel" />)}
        </div>
      )}
      {error && (
        <p className="text-sm text-danger">{error} <button onClick={() => void load()} className="underline">Retry</button></p>
      )}
      {!expired && lists && (
        <div className="max-h-56 space-y-1 overflow-y-auto">
          {lists.map((p) => (
            <button key={p.id} onClick={() => setDefaultPlaylist(p)} className="flex w-full items-center justify-between gap-2 rounded-xl bg-panel px-3 py-2 text-left">
              <span className="truncate">{p.name}</span>
              {chosen?.id === p.id && <Check size={18} className="shrink-0 text-gold" />}
            </button>
          ))}
          {lists.length === 0 && <p className="text-sm text-fg/70">No playlists yet. Create one below.</p>}
        </div>
      )}
      {!expired && (
        <form onSubmit={create} className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Create new" maxLength={150} className="min-w-0 flex-1 rounded-xl bg-panel px-3 py-2 outline-none focus:ring-1 focus:ring-gold" />
          <button disabled={creating || !name.trim()} aria-label="Create playlist" className="flex items-center justify-center rounded-xl bg-brand px-3 text-onaccent disabled:opacity-50"><Plus size={18} /></button>
        </form>
      )}
    </section>
  )
}
