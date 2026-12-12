import { Search as SearchIcon } from 'lucide-react'
import { Empty } from '../components/States'

export default function Search({ onDiscover }: { onDiscover: () => void }) {
  return <Empty icon={SearchIcon} title="Search" text="Search isn't ready yet. Swipe through Discover for now." action={{ label: 'Go to Discover', run: onDiscover }} />
}
