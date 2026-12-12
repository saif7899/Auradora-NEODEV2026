import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { applyTheme, savedTheme } from './theme'

applyTheme(savedTheme())

createRoot(document.getElementById('root')!).render(<App />)
