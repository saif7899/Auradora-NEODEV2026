import { getBanners } from '../api'
import { buyBanner, equipBanner, formatAuds, useWallet } from '../store/wallet'
import { showToast } from '../store/toast'
import type { Banner } from '../types'

export default function BannerShop() {
  const { balance, owned, banner: equipped } = useWallet()

  const buy = (banner: Banner) => {
    if (buyBanner(banner)) showToast({ text: `${banner.title} is yours`, detail: `${banner.price} Auds of support for ${banner.artist}.` })
  }

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Banners by artists</h2>
      <p className="text-xs text-white/50">Buying one supports the artist who made it. Demo: these artists are made up and no money moves.</p>
      {getBanners().map((b) => {
        const has = owned.includes(b.id)
        const short = b.price - balance
        return (
          <div key={b.id} className="overflow-hidden rounded-2xl bg-panel">
            <img src={b.image} alt="" className="h-20 w-full object-cover" />
            <div className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{b.title}</div>
                <div className="truncate text-xs text-white/50">by {b.artist}</div>
              </div>
              {has ? (
                <button onClick={() => equipBanner(equipped === b.id ? null : b.id)} className="shrink-0 rounded-full bg-white/10 px-3 py-1.5 text-sm">
                  {equipped === b.id ? 'Remove' : 'Use'}
                </button>
              ) : (
                <button onClick={() => buy(b)} disabled={short > 0} className="bg-brand shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-black disabled:opacity-40">
                  {short > 0 ? `${b.price} Auds · need ${formatAuds(short)}` : `Buy · ${b.price} Auds`}
                </button>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
