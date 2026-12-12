import { Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { savedTheme, setTheme } from '../theme'

export default function ThemeToggle() {
  const [theme, set] = useState(savedTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const Icon = next === 'light' ? Sun : Moon
  return (
    <button onClick={() => { setTheme(next); set(next) }} className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-ink px-3 text-sm shadow-md">
      <Icon size={16} /> {next === 'light' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}
