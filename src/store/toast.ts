import { create } from 'zustand'

export interface Toast {
  text: string
  detail?: string
  tone?: 'error'
  badge?: string
  sticky?: boolean
  link?: { label: string; href: string }
  action?: { label: string; run: () => void }
}

export const useToast = create<{ toast: Toast | null }>()(() => ({ toast: null }))

let timer: number | undefined
export function showToast(toast: Toast) {
  clearTimeout(timer)
  useToast.setState({ toast })
  // Leave time to press a link or button.
  if (toast.sticky) return
  timer = window.setTimeout(dismissToast, toast.action ? 12000 : toast.link ? 8000 : toast.tone || toast.badge ? 5000 : 1800)
}
export const dismissToast = () => useToast.setState({ toast: null })
