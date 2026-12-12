import { Compass, User, Users } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import Logo from './components/Logo'
import MiniPlayer from './components/MiniPlayer'
import { Loading } from './components/States'
import Toast from './components/Toast'
import VideoPicker from './components/VideoPicker'
import { initIntegrations } from './integrations'
import { grantMonthly } from './store/wallet'
import Discover from './tabs/Discover'

const Friends = lazy(() => import('./tabs/Friends'))
const Profile = lazy(() => import('./tabs/Profile'))
const ArtistProfile = lazy(() => import('./tabs/ArtistProfile'))
const Debug = lazy(() => import('./tabs/Debug'))

const TABS = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'friends', label: 'Friends', icon: Users },
  { id: 'profile', label: 'Profile', icon: User },
] as const
type TabId = (typeof TABS)[number]['id']

export default function App() {
  const [tab, setTab] = useState<TabId>('discover')
  const [artistId, setArtistId] = useState<string | null>(null)
  const [friendId, setFriendId] = useState<string | null>(null)

  const [debug, setDebug] = useState(false)
  useEffect(initIntegrations, [])
  useEffect(grantMonthly, [])
  useEffect(() => {
    const open = () => setDebug(true)
    window.addEventListener('open-debug', open)
    return () => window.removeEventListener('open-debug', open)
  }, [])

  return (
    <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:flex-row-reverse">
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <div key={artistId ?? tab} className="min-h-0 flex-1 overflow-y-auto">
          <Suspense fallback={<Loading />}>
            {artistId ? (
              <ArtistProfile artistId={artistId} onBack={() => setArtistId(null)} />
            ) : tab === 'discover' ? (
              <Discover onArtist={setArtistId} />
            ) : tab === 'friends' ? (
              <Friends openId={friendId} onOpen={setFriendId} onSwipe={() => setTab('discover')} onArtist={setArtistId} />
            ) : (
              <Profile onArtist={setArtistId} />
            )}
          </Suspense>
        </div>
        <MiniPlayer />
      </main>
      <nav className="flex justify-around border-t border-fg/10 bg-panel px-2 pt-1 pb-[env(safe-area-inset-bottom)] lg:w-56 lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:border-t-0 lg:p-3">
        <Logo className="hidden px-3 py-4 text-2xl font-bold lg:flex" />
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setArtistId(null); setFriendId(null) }}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs lg:flex-row lg:gap-3 lg:text-sm ${tab === id ? 'bg-accent font-semibold text-onaccent' : 'text-fg/70'}`}
          >
            <Icon size={22} />
            {label}
          </button>
        ))}
      </nav>
      <VideoPicker />
      <Toast />
      {debug && (
        <Suspense fallback={null}>
          <Debug onClose={() => setDebug(false)} />
        </Suspense>
      )}
    </div>
  )
}
