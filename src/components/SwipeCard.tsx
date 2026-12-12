import { useDrag } from '@use-gesture/react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { Music } from 'lucide-react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { getArtist } from '../api'
import { playsNow } from '../store/wallet'
import type { Reaction, Track } from '../types'

export interface CardHandle { fling: (kind: 'like' | 'dislike') => void }

interface Props {
  handle: Ref<CardHandle>
  track: Track
  onReact: (kind: Reaction) => void
  onTap: () => void
  onUp: () => void
}

const LONG_PRESS_MS = 500

export default function SwipeCard({ handle, track, onReact, onTap, onUp }: Props) {
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-15, 15])
  const likeOpacity = useTransform(x, [20, 120], [0, 1])
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0])
  const timer = useRef<number>()
  const held = useRef(false)
  const gone = useRef(false)
  const artist = getArtist(track.artistId)
  const [art, setArt] = useState<'loading' | 'ready' | 'failed'>('loading')

  const fling = (kind: 'like' | 'dislike') => {
    if (gone.current) return
    gone.current = true
    void animate(x, kind === 'like' ? 600 : -600, { duration: 0.2 }).then(() => onReact(kind))
  }
  useImperativeHandle(handle, () => ({ fling }))

  // A still finger never reaches useDrag until release, so long press has its own timer.
  const release = () => clearTimeout(timer.current)
  const press = () => {
    held.current = false
    timer.current = window.setTimeout(() => {
      held.current = true
      gone.current = true
      onReact('save')
    }, LONG_PRESS_MS)
  }
  useEffect(() => release, [])

  const bind = useDrag(
    ({ last, tap, movement: [mx, my], velocity: [vx, vy] }) => {
      if (gone.current || held.current) return
      if (tap) return onTap()
      if (Math.hypot(mx, my) > 8) release()
      if (!last) {
        x.set(mx)
        y.set(Math.min(my, 0))
        return
      }
      if (my < -100 && Math.abs(my) > Math.abs(mx)) onUp()
      else if (Math.abs(mx) > 100 || (vx > 0.5 && Math.abs(mx) > 40 && vx > vy)) return fling(mx > 0 ? 'like' : 'dislike')
      void animate(x, 0)
      void animate(y, 0)
    },
    { filterTaps: true },
  )

  return (
    <div
      {...bind()}
      onPointerDownCapture={press}
      onPointerUpCapture={release}
      onPointerCancelCapture={release}
      onContextMenu={(e) => e.preventDefault()} className="absolute inset-0 cursor-grab touch-none select-none">
      <motion.div
        style={{ x, y, rotate }}
        initial={reduced ? false : { scale: 0.96 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-panel shadow-lg"
      >
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {art !== 'ready' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Music size={64} className={`text-fg/20 ${art === 'loading' ? 'animate-pulse' : ''}`} />
            </div>
          )}
          {art !== 'failed' && (
            <>
              {/* A blurred copy fills whatever the square cover leaves over. */}
              <div aria-hidden="true" className="absolute inset-0 scale-125 bg-cover bg-center opacity-60 blur-2xl" style={{ backgroundImage: `url(${track.artworkUrl})` }} />
              <img src={track.artworkUrl} alt="" draggable={false} onLoad={() => setArt('ready')} onError={() => setArt('failed')} className="absolute inset-0 h-full w-full object-contain" />
            </>
          )}
        </div>
        <div className="shrink-0 px-4 py-3">
          <div className="line-clamp-2 text-xl font-bold leading-tight">{track.title}</div>
          <div className="truncate text-sm text-fg/70">{artist.name}</div>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
            <span className="rounded-full bg-fg/10 px-2 py-1">{track.genre}</span>
            {track.mood && <span className="rounded-full bg-fg/10 px-2 py-1">{track.mood}</span>}
            <span className="rounded-full bg-fg/10 px-2 py-1">{playsNow(track.artistId).toLocaleString()} plays a month</span>
          </div>
        </div>
        <motion.div style={{ opacity: likeOpacity }} className="absolute left-5 top-5 rounded-lg border-4 border-accent bg-black/70 px-3 text-2xl font-black text-accent">LIKE</motion.div>
        <motion.div style={{ opacity: nopeOpacity }} className="absolute right-5 top-5 rounded-lg border-4 border-rose-400 bg-black/70 px-3 text-2xl font-black text-rose-400">NOPE</motion.div>
      </motion.div>
    </div>
  )
}
