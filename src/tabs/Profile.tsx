import AddedList from '../components/AddedList'
import ConnectServices from '../components/ConnectServices'
import PlaylistPicker from '../components/PlaylistPicker'
import WeeklyRecap from '../components/WeeklyRecap'
import { VIDEO_CACHE_KEY } from '../integrations/youtube'

export default function Profile() {
  const reset = () => {
    // Keep the matched video ids: YouTube allows only 100 searches a day.
    const videos = localStorage.getItem(VIDEO_CACHE_KEY)
    localStorage.clear()
    sessionStorage.clear()
    if (videos) localStorage.setItem(VIDEO_CACHE_KEY, videos)
    location.reload()
  }
  return (
    <div className="mx-auto max-w-md space-y-6 p-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <WeeklyRecap />
      <ConnectServices />
      <PlaylistPicker />
      <AddedList />
      <button onClick={reset} className="rounded-full bg-panel px-4 py-2">Reset demo</button>
    </div>
  )
}
