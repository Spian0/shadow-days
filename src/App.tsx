import { useEffect, useState } from 'react'
import { ShadowCharacter } from './components/ShadowCharacter'
import { SLOT_LABEL, slotAt } from './engine/time'

function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export default function App() {
  const now = useNow()
  const time = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <main className="mx-auto flex min-h-full max-w-[1080px] flex-col items-center justify-center gap-6 p-6">
      <div className="flex items-center gap-3 rounded-blob border-2 border-ink bg-white/70 px-4 py-2 text-sm">
        <span className="font-semibold tabular-nums">{time}</span>
        <span className="rounded-full border-2 border-ink bg-butter px-2 py-0.5 text-xs">{SLOT_LABEL[slotAt(now)]}</span>
      </div>
      <ShadowCharacter />
      <p className="text-center text-ink-soft">
        풀을 뽑았다. 배가 고프다.
        <br />
        <span className="text-xs">(제작 중 · 타이틀 미정)</span>
      </p>
    </main>
  )
}
