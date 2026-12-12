import { getBanners } from '../api'
import { useWallet } from '../store/wallet'

export default function ProfileHeader() {
  const equipped = useWallet((s) => s.banner)
  const banner = getBanners().find((b) => b.id === equipped)
  return (
    <div>
      {banner
        ? <img src={banner.image} alt={`${banner.title} banner by ${banner.artist}`} className="h-28 w-full rounded-3xl object-cover" />
        : <div className="h-28 rounded-3xl bg-panel" />}
      <div className="-mt-7 flex items-end gap-3 px-4">
        <div className="bg-brand flex h-14 w-14 items-center justify-center rounded-full border-4 border-ink font-bold text-black">You</div>
        <h1 className="text-2xl font-bold">Profile</h1>
      </div>
    </div>
  )
}
