// Songs and artists pulled from Audius after the seeded ones. Kept so saved ids still resolve.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Artist, Track } from '../types'

interface Catalog {
  tracks: Track[]
  artists: Artist[]
  /** Which page of Audius to ask for next. */
  page: number
}

export const useCatalog = create<Catalog>()(
  persist((): Catalog => ({ tracks: [], artists: [], page: 0 }), { name: 'audora-catalog', version: 1 }),
)
