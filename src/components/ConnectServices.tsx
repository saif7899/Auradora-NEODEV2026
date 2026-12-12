import { useEffect, useState } from 'react'
import { connectYouTube, disconnectYouTube, handleError, isNative, reconnect } from '../integrations'
import { loadGoogle } from '../integrations/youtube'
import { useConnections } from '../store/connections'

export default function ConnectServices() {
  const { service, account, expired } = useConnections()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const connected = !isNative && service === 'youtube'

  useEffect(() => {
    if (!isNative) void loadGoogle().catch(() => {})
  }, [])

  const connect = async () => {
    setBusy(true)
    setError('')
    try {
      await connectYouTube()
    } catch (e) {
      setError(`${handleError(e)} You're still in demo mode.`)
    }
    setBusy(false)
  }

  const pill = 'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium disabled:opacity-50'
  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Connect Services</h2>
      <div className="rounded-xl bg-panel p-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-medium">YouTube Music</div>
            <div className="truncate text-xs text-white/50">
              {connected ? `Signed in as ${account}` : 'Adds songs to a YouTube playlist.'}
            </div>
          </div>
          {!connected && (
            <button onClick={connect} disabled={busy || isNative} className={`${pill} bg-accent text-black`}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          )}
          {connected && expired && <button onClick={() => void reconnect()} className={`${pill} bg-accent text-black`}>Reconnect</button>}
          {connected && <button onClick={disconnectYouTube} className={`${pill} bg-white/10`}>Disconnect</button>}
        </div>
        {connected && <p className="mt-2 text-xs text-white/50">Songs go to a YouTube playlist, which also shows up in YouTube Music.</p>}
        {connected && expired && <p className="mt-2 text-xs text-rose-400">Your Google sign-in expired. Reconnect to keep adding songs.</p>}
        {isNative && <p className="mt-2 text-xs text-white/50">Google doesn't allow sign-in inside the app, so this is demo mode. Use the website to connect.</p>}
        {error && !connected && <p className="mt-2 text-xs text-rose-400">{error}</p>}
      </div>
      {['Spotify', 'Apple Music'].map((name) => (
        <div key={name} className="flex items-center justify-between rounded-xl bg-panel p-3 opacity-50">
          <span className="font-medium">{name}</span>
          <span className="text-xs">Coming soon</span>
        </div>
      ))}
      {!connected && <p className="text-xs text-white/50">Demo mode: songs are saved in this app only.</p>}
    </section>
  )
}
