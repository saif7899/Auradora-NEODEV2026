import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Social {
  /** "friendId:trackId" to the emoji you left. */
  reactions: Record<string, string>
  toggleReaction: (key: string, emoji: string) => void
}

export const useSocial = create<Social>()(
  persist(
    (set) => ({
      reactions: {},
      toggleReaction: (key, emoji) =>
        set((s) => {
          const { [key]: current, ...rest } = s.reactions
          return { reactions: current === emoji ? rest : { ...rest, [key]: emoji } }
        }),
    }),
    { name: 'audora-social', version: 1 },
  ),
)
