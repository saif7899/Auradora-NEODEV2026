import { Award } from 'lucide-react'
import { useTaste } from '../store/taste'
import { dismissToast, useToast } from '../store/toast'
import { undoPending, useUndo } from '../store/undo'

export default function Toast() {
  const toast = useToast((s) => s.toast)
  const pending = useUndo((s) => s.pending)
  // Sit below the Algorithm Inspector so its score stays readable.
  const inspector = useTaste((s) => s.inspectorOn)
  return (
    <div role="status" className={`pointer-events-none fixed inset-x-0 z-20 flex flex-col items-center gap-2 px-4 ${inspector ? 'top-[calc(env(safe-area-inset-top)+16rem)]' : 'top-[calc(env(safe-area-inset-top)+3.5rem)]'}`}>
      {toast && (
        <div className={`pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-2 text-sm text-onaccent shadow-xl ${toast.tone === 'error' ? 'bg-rose-400' : 'bg-brand'}`}>
          <div className="min-w-0">
            <div className="font-semibold">{toast.text}</div>
            {toast.detail && <div className="text-xs">{toast.detail}</div>}
            {toast.badge && (
              <div className="mt-1 flex w-fit items-center gap-1 rounded-full bg-onaccent px-2 py-0.5 text-xs font-semibold text-[#f9c50b]"><Award size={12} /> {toast.badge}</div>
            )}
          </div>
          {toast.link && (
            <a href={toast.link.href} target="_blank" rel="noreferrer" className="shrink-0 font-semibold underline">{toast.link.label}</a>
          )}
          {toast.action && (
            <button onClick={() => { dismissToast(); toast.action!.run() }} className="shrink-0 rounded-full bg-onaccent px-3 py-1 text-[#fff]">{toast.action.label}</button>
          )}
        </div>
      )}
      {pending && (
        <div className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-full border border-fg/15 bg-panel py-1 pl-4 pr-1 text-sm shadow-xl">
          <span className="min-w-0 truncate">{pending.label}</span>
          <button onClick={undoPending} className="shrink-0 rounded-full bg-brand px-4 font-semibold text-onaccent">Undo</button>
        </div>
      )}
    </div>
  )
}
