import { useState } from 'react'
import { ShadowCharacter } from '../components/ShadowCharacter'
import type { RunState } from '../engine/state'
import { slotAt } from '../engine/time'
import { LOCATION, SHADOW_MURMURS, activityById } from './labels'

export function Stage({ run, now }: { run: RunState; now: Date }) {
  const act = activityById.get(run.routine[slotAt(now)].activityId)
  const exhausted = run.flags.exhausted
  const loc = LOCATION[exhausted ? 'LOC_HIDEOUT' : (act?.location ?? 'LOC_HIDEOUT')]
  const [murmur, setMurmur] = useState<string | null>(null)

  return (
    <section
      className="relative flex flex-col items-center justify-end overflow-hidden rounded-blob border-2 border-ink px-4 pt-10 pb-4"
      style={{ background: loc.bg, minHeight: 280 }}
    >
      <span className="absolute top-2 left-3 rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-xs">{loc.name}</span>
      <div className="mb-1 min-h-8 rounded-blob border-2 border-ink bg-paper px-3 py-1 text-sm">
        {murmur ?? (exhausted ? '…쉬는 중' : `${act?.name ?? ''} 중`)}
      </div>
      <button
        className="rounded-full"
        aria-label="그림자 쓰다듬기"
        onClick={() => {
          setMurmur(SHADOW_MURMURS[Math.floor(Math.random() * SHADOW_MURMURS.length)])
          setTimeout(() => setMurmur(null), 2000)
        }}
      >
        <ShadowCharacter size={170} />
      </button>
    </section>
  )
}
