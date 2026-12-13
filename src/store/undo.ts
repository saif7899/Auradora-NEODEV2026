// The last swipe can be taken back for a few seconds. A right swipe only reaches
// the playlist once that window closes, so undoing it never has to delete anything.
import { create } from 'zustand'

export const UNDO_MS = 4000

interface Pending {
  label: string
  undo: () => void
  /** Runs when the window closes without an undo. */
  commit?: () => void
}

export const useUndo = create<{ pending: Pending | null }>()(() => ({ pending: null }))

let timer: number | undefined
function take() {
  clearTimeout(timer)
  const { pending } = useUndo.getState()
  useUndo.setState({ pending: null })
  return pending
}

export const commitPending = () => take()?.commit?.()
export const undoPending = () => take()?.undo()
export const discardPending = () => void take()

export function offerUndo(next: Pending) {
  commitPending()
  useUndo.setState({ pending: next })
  timer = window.setTimeout(commitPending, UNDO_MS)
}

// Switching apps or closing the tab shouldn't lose a song.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) commitPending()
})
