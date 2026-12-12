// Auds: 10 a month, invested in artists, spent on their cosmetics. All client-side.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getArtist } from '../api'
import type { Banner } from '../types'

export const MONTHLY_AUDS = 10
// Past months are real Audius plays. The future hasn't happened, so "skip a month" simulates it:
// each artist gets one of these monthly factors. Some shrink.
const GROWTH = [1.6, 0.95, 1.25, 1.02, 1.4, 0.85, 1.15, 1.05]
// Seeded artists in seed order, so the demo's numbers are fixed; others by their id.
const SEEDED = ['a-z87gz', 'a-g4vaPp9', 'a-aAX9O6A', 'a-gY578aq', 'a-JbgW2', 'a-xdJY2', 'a-PPQ3dk', 'a-LjvkM']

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

/** The one source of play counts: graphs, cards, your gains and your friends' all read it. */
export function playsAt(artistId: string, month: number): number {
  const artist = getArtist(artistId)
  // At least 1: a month with no plays must not divide by zero.
  if (month < 0) return Math.max(artist.history[Math.max(HISTORY_MONTHS + month, 0)], 1)
  const seeded = SEEDED.indexOf(artistId)
  const factor = GROWTH[seeded >= 0 ? seeded : [...artistId].reduce((n, c) => n + c.charCodeAt(0), 0) % GROWTH.length]
  return Math.max(Math.round(artist.monthlyPlays * factor ** month), 1)
}

export const playsNow = (artistId: string, skipped = useWallet.getState().skipped) => playsAt(artistId, skipped)

/** An investment grows and shrinks in proportion to the artist's plays. */
export const lotValue = (lot: Lot, skipped: number) => lot.amount * (playsAt(lot.artistId, skipped) / playsAt(lot.artistId, lot.month ?? 0))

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
