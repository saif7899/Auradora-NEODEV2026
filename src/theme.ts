// Dark unless the user picked light. index.html applies the class before first paint.
import { SystemBars, SystemBarsStyle } from '@capacitor/core'

export type Theme = 'dark' | 'light'
const KEY = 'audora-theme'

export const savedTheme = (): Theme => (localStorage.getItem(KEY) === 'light' ? 'light' : 'dark')

export function applyTheme(theme: Theme) {
  const light = theme === 'light'
  document.documentElement.classList.toggle('light', light)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#ffffff' : '#141413')
  // The style names the background: Dark gives light status bar icons.
  void SystemBars.setStyle({ style: light ? SystemBarsStyle.Light : SystemBarsStyle.Dark }).catch(() => {})
}

export function setTheme(theme: Theme) {
  localStorage.setItem(KEY, theme)
  applyTheme(theme)
}
