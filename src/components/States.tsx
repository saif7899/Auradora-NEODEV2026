import { Loader2, type LucideIcon } from 'lucide-react'

export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex h-full items-center justify-center p-8">
      <Loader2 className="animate-spin text-accent" size={28} />
    </div>
  )
}

export function Empty({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: { label: string; run: () => void } }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <Icon size={36} className="text-white/30" />
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="max-w-xs text-sm text-white/50">{text}</p>
      {action && <button onClick={action.run} className="rounded-full bg-accent px-5 py-2 font-medium text-black">{action.label}</button>}
    </div>
  )
}
