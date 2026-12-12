import { useRef } from 'react'
import { brand } from '../brand'

/** Five quick taps open the hidden debug screen. */
export default function Logo({ className }: { className: string }) {
  const taps = useRef({ count: 0, last: 0 })
  const tap = () => {
    const now = Date.now()
    const t = taps.current
    t.count = now - t.last < 600 ? t.count + 1 : 1
    t.last = now
    if (t.count === 5) window.dispatchEvent(new Event('open-debug'))
  }
  return (
    <h1 onClick={tap} className={`select-none ${className}`}>
      {brand.name}
    </h1>
  )
}
