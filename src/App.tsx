import { Compass, Home as HomeIcon, ListMusic, Search as SearchIcon, User } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { brand } from './brand'
import MiniPlayer from './components/MiniPlayer'
import Discover from './tabs/Discover'

const Home = lazy(() => import('./tabs/Home'))
const Search = lazy(() => import('./tabs/Search'))
const Playlists = lazy(() => import('./tabs/Playlists'))
const Profile = lazy(() => import('./tabs/Profile'))
const ArtistProfile = lazy(() => import('./tabs/ArtistProfile'))

const TABS = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'search', label: 'Search', icon: SearchIcon },
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'profile', label: 'Profile', icon: User },
] as const
type TabId = (typeof TABS)[number]['id']

export default function App() {
  const [tab, setTab] = useState<TabId>('discover')
  const [artistId, setArtistId] = useState<string | null>(null)

  return (
    <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:flex-row-reverse">
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Suspense fallback={null}>
            {artistId ? (
              <ArtistProfile artistId={artistId} onBack={() => setArtistId(null)} />
            ) : tab === 'discover' ? (
              <Discover onArtist={setArtistId} />
            ) : tab === 'home' ? (
              <Home />
            ) : tab === 'search' ? (
              <Search />
            ) : tab === 'playlists' ? (
              <Playlists />
            ) : (
              <Profile />
            )}
          </Suspense>
        </div>
        <MiniPlayer />
      </main>
      <nav className="flex justify-around border-t border-white/10 bg-panel pb-[env(safe-area-inset-bottom)] lg:w-56 lg:flex-col lg:justify-start lg:gap-1 lg:border-r lg:border-t-0 lg:p-3">
        <div className="hidden px-3 py-4 text-2xl font-bold text-accent lg:block">{brand.name}</div>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setTab(id); setArtistId(null) }}
            className={`flex flex-col items-center gap-1 px-3 py-2 text-xs lg:flex-row lg:gap-3 lg:rounded-lg lg:text-sm ${tab === id ? 'text-accent lg:bg-white/5' : 'text-white/50'}`}
          >
            <Icon size={22} />
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}
