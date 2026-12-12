// Auds: 10 a month, invested in artists, spent on their cosmetics. All client-side.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getArtist, getArtists } from '../api'
import type { Banner } from '../types'

export const MONTHLY_AUDS = 10
// Listeners are fake, so growth is too. The past is in the seed; this is the monthly factor from
// now on per artist, in seed order. Some shrink.
const GROWTH = [1.6, 0.95, 1.25, 1.02, 1.4, 0.85, 1.15, 1.05]

export const HISTORY_MONTHS = 6

/** Money put into an artist, and the month: 0 is the first visit, negative is before it. */
export interface Lot { artistId: string; amount: number; month: number }

interface Wallet {
  balance: number
  spent: number
  lots: Lot[]
  owned: string[]
  banner: string | null
  /** "YYYY-MM" of the first visit. */
  start: string
  granted: number
  /** Months fast-forwarded with the demo button. */
  skipped: number
}

const thisMonth = () => new Date().toISOString().slice(0, 7)
const monthsSince = (start: string) => {
  const [y, m] = start.split('-').map(Number)
  const [ny, nm] = thisMonth().split('-').map(Number)
  return (ny - y) * 12 + (nm - m)
}
const cents = (n: number) => Math.round(n * 100) / 100
export const formatAuds = (n: number) => cents(n).toLocaleString(undefined, { maximumFractionDigits: 1 })

export const useWallet = create<Wallet>()(
  persist(
    (): Wallet => ({ balance: 0, spent: 0, lots: [], owned: [], banner: null, start: thisMonth(), granted: 0, skipped: 0 }),
    { name: 'audora-wallet', version: 1 },
  ),
)

/** The one source of listener numbers: graphs, cards, your gains and your friends' all read it. */
export function listenersAt(artistId: string, month: number): number {
  const artist = getArtist(artistId)
  if (month < 0) return artist.history[Math.max(HISTORY_MONTHS + month, 0)]
  const index = getArtists().findIndex((a) => a.id === artistId)
  return Math.round(artist.monthlyListeners * (GROWTH[index] ?? 1.1) ** month)
}

export const listenersNow = (artistId: string, skipped = useWallet.getState().skipped) => listenersAt(artistId, skipped)

/** An investment grows and shrinks in proportion to the artist's listeners. */
export const lotValue = (lot: Lot, skipped: number) => lot.amount * (listenersAt(lot.artistId, skipped) / listenersAt(lot.artistId, lot.month ?? 0))

export type Holding = Pick<Wallet, 'balance' | 'spent' | 'lots'>

export function netWorth({ balance, spent, lots }: Holding, skipped: number) {
  const invested = lots.reduce((sum, lot) => sum + lotValue(lot, skipped), 0)
  return { invested, now: balance + invested, allTime: balance + invested + spent }
}

/** Pay out every month that has started and hasn't been paid yet. */
export function grantMonthly() {
  useWallet.setState((s) => {
    const due = monthsSince(s.start) + s.skipped + 1
    return due > s.granted ? { balance: cents(s.balance + MONTHLY_AUDS * (due - s.granted)), granted: due } : s
  })
}

export function skipMonth() {
  useWallet.setState((s) => ({ skipped: s.skipped + 1 }))
  grantMonthly()
}

export function invest(artistId: string, amount: number): boolean {
  const { balance, lots, skipped } = useWallet.getState()
  if (amount <= 0 || amount > balance) return false
  useWallet.setState({ balance: cents(balance - amount), lots: [...lots, { artistId, amount, month: skipped }] })
  return true
}

/** Turn everything held in one artist back into spendable Auds. */
export function cashOut(artistId: string): number {
  const { balance, lots, skipped } = useWallet.getState()
  const value = cents(lots.filter((l) => l.artistId === artistId).reduce((sum, l) => sum + lotValue(l, skipped), 0))
  useWallet.setState({ balance: cents(balance + value), lots: lots.filter((l) => l.artistId !== artistId) })
  return value
}

export function buyBanner({ id, price }: Banner): boolean {
  const { balance, spent, owned } = useWallet.getState()
  if (owned.includes(id) || price > balance) return false
  useWallet.setState({ balance: cents(balance - price), spent: cents(spent + price), owned: [...owned, id], banner: id })
  return true
}

export const equipBanner = (id: string | null) => useWallet.setState({ banner: id })
