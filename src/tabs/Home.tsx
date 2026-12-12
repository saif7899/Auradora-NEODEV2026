import { Home as HomeIcon } from 'lucide-react'
import { Empty } from '../components/States'

export default function Home({ onDiscover }: { onDiscover: () => void }) {
  return <Empty icon={HomeIcon} title="Home" text="Nothing here yet. Your next favourite artist is in Discover." action={{ label: 'Start swiping', run: onDiscover }} />
}
