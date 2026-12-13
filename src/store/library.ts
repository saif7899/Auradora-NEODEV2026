import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useLibrary = create<{ saved: string[]; save: (id: string) => void; remove: (id: string) => void }>()(
  persist(
    (set) => ({
      saved: [],
      save: (id) => set((s) => (s.saved.includes(id) ? s : { saved: [...s.saved, id] })),
      remove: (id) => set((s) => ({ saved: s.saved.filter((x) => x !== id) })),
    }),
    { name: 'audora-library', version: 1 },
  ),
)
