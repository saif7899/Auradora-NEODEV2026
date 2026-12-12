import { Loader2 } from 'lucide-react'

export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex h-full items-center justify-center p-8">
      <Loader2 className="animate-spin text-accent" size={28} />
    </div>
  )
}
