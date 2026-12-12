import { getBanners } from '../api'
import { useWallet } from '../store/wallet'
import ThemeToggle from './ThemeToggle'

export default function ProfileHeader() {
  const equipped = useWallet((s) => s.banner)
  const banner = getBanners().find((b) => b.id === equipped)
  return (
    <div>
      <div className="relative">
        {banner
          ? <img src={banner.image} alt={`${banner.title} banner by ${banner.artist}`} className="h-28 w-full rounded-3xl object-cover" />
          : <div className="flex h-28 items-center justify-center rounded-3xl bg-panel text-sm text-fg/70">No banner yet. Pick one below.</div>}
        <ThemeToggle />
      </div>
      <div className="relative -mt-7 flex items-end gap-3 px-4">
        <div className="bg-brand flex h-14 w-14 items-center justify-center rounded-full border-4 border-ink font-bold text-onaccent">You</div>
        <h1 className="text-2xl font-bold">Profile</h1>
      </div>
    </div>
  )
}
