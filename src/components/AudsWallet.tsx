import { FastForward } from 'lucide-react'
import { getArtist } from '../api'
import { cashOut, formatAuds, MONTHLY_AUDS, skipMonth, useWallet } from '../store/wallet'
import { showToast } from '../store/toast'
import { Investments, NetWorthStats } from './Holdings'

export default function AudsWallet({ onArtist }: { onArtist: (id: string) => void }) {
  const wallet = useWallet()

  return (
    <section className="space-y-2">
      <h2 className="font-semibold">Your Auds</h2>
      <NetWorthStats holding={wallet} skipped={wallet.skipped} />
      {wallet.lots.length === 0 && <p className="text-sm text-white/50">Swipe up on a song to invest in its artist.</p>}
      <Investments lots={wallet.lots} skipped={wallet.skipped} onArtist={onArtist} onCashOut={(id) => showToast({ text: `${formatAuds(cashOut(id))} Auds back from ${getArtist(id).name}` })} />
      <button
        onClick={() => { skipMonth(); showToast({ text: 'A month later…', detail: `+${MONTHLY_AUDS} Auds, and listeners have moved.` }) }}
        className="flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-sm text-white/60"
      >
        <FastForward size={16} /> Demo: skip a month
      </button>
    </section>
  )
}
