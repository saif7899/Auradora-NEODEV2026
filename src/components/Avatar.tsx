import type { Friend } from '../types'

export default function Avatar({ friend, className }: { friend: Friend; className: string }) {
  return <div className={`flex shrink-0 items-center justify-center rounded-full font-bold text-onaccent ${className}`} style={{ background: friend.color }}>{friend.name[0]}</div>
}
