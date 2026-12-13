import AddedList from '../components/AddedList'
import AudsWallet from '../components/AudsWallet'
import BannerShop from '../components/BannerShop'
import ConnectServices from '../components/ConnectServices'
import PlaylistPicker from '../components/PlaylistPicker'
import ProfileHeader from '../components/ProfileHeader'
import SavedList from '../components/SavedList'
import WeeklyRecap from '../components/WeeklyRecap'
import { VIDEO_CACHE_KEY } from '../integrations/youtube'
import { discardPending } from '../store/undo'

export default function Profile({ onArtist }: { onArtist: (id: string) => void }) {
  const reset = () => {
    discardPending() // or the reload would add it to the cleared app
    // Keep the matched video ids: YouTube allows only 100 searches a day.
    const videos = localStorage.getItem(VIDEO_CACHE_KEY)
    localStorage.clear()
    sessionStorage.clear()
    if (videos) localStorage.setItem(VIDEO_CACHE_KEY, videos)
    location.reload()
  }
  return (
    <div className="mx-auto max-w-md space-y-6 p-4">
      <ProfileHeader />
      <ConnectServices />
      <PlaylistPicker />
      <AudsWallet onArtist={onArtist} />
      <WeeklyRecap />
      <SavedList />
      <AddedList />
      <BannerShop />
      <button onClick={reset} className="rounded-full bg-panel px-4 py-2">Reset demo</button>
    </div>
  )
}
