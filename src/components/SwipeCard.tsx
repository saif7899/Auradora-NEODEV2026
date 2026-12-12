import { useDrag } from '@use-gesture/react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { Music } from 'lucide-react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { getArtist } from '../api'
import { listenersNow } from '../store/wallet'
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
      <motion.div style={{ x, y, rotate }} className="relative h-full overflow-hidden rounded-3xl bg-panel shadow-lg">
        {art !== 'ready' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Music size={64} className={`text-fg/20 ${art === 'loading' ? 'animate-pulse' : ''}`} />
          </div>
        )}
        {art !== 'failed' && (
          <img src={track.artworkUrl} alt="" draggable={false} onLoad={() => setArt('ready')} onError={() => setArt('failed')} className="relative h-full w-full object-cover" />
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-5 pt-16 text-white">
          <div className="line-clamp-2 text-2xl font-bold">{track.title}</div>
          <div className="text-[#fff]/80">{artist.name}</div>
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[#fff]/20 px-2 py-1">{track.genre}</span>
            <span className="rounded-full bg-[#fff]/20 px-2 py-1">{track.mood}</span>
            <span className="rounded-full bg-[#fff]/20 px-2 py-1">{listenersNow(track.artistId).toLocaleString()} listeners</span>
          </div>
        </div>
        <motion.div style={{ opacity: likeOpacity }} className="absolute left-5 top-5 rounded-lg border-4 border-accent px-3 text-2xl font-black text-accent">LIKE</motion.div>
        <motion.div style={{ opacity: nopeOpacity }} className="absolute right-5 top-5 rounded-lg border-4 border-rose-500 px-3 text-2xl font-black text-rose-500">NOPE</motion.div>
      </motion.div>
    </div>
  )
}
