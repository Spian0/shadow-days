import { useGame } from '../store/game'

export function Toasts() {
  const toasts = useGame((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 md:items-end md:pr-4">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="rounded-blob border-2 border-ink bg-butter px-4 py-2 text-sm shadow-[2px_2px_0_#3b302a]">
          {t.text}
        </div>
      ))}
    </div>
  )
}
