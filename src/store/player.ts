import { create } from 'zustand'

/** Written only by src/audio.ts. */
export const usePlayer = create(() => ({
  trackId: null as string | null,
  queue: [] as string[],
  isPlaying: false,
  loading: false,
  mode: 'preview' as 'full' | 'preview',
  position: 0,
  duration: 0,
}))
