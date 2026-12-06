import { useState } from 'react'
import { activities, foods } from '../data'
import type { TimeSlot } from '../data/types'
import type { RunState } from '../engine/state'
import { SLOT_LABEL, SLOT_ORDER, slotAt } from '../engine/time'
import { useGame } from '../store/game'
import { Modal } from './Modal'
import { SLOT_RANGE, activityById } from './labels'

function ActivityBadges({ id }: { id: string }) {
  const a = activityById.get(id)!
  const badges: string[] = []
  if (a.rewardMoney) badges.push(`+${a.rewardMoney}원`)
  if (a.cost) badges.push(`-${a.cost}원`)
  if (a.stamina) badges.push(`체력 ${a.stamina > 0 ? '+' : ''}${a.stamina}`)
  if (a.mood) badges.push(`기분 ${a.mood > 0 ? '+' : ''}${a.mood}`)
  if (a.failRate) badges.push(`실패 ${Math.round(a.failRate * 100)}%`)
  if (a.id === 'ACT_WEED') badges.push('실패 없음')
  return (
    <span className="flex flex-wrap gap-1">
      {badges.map((b) => (
        <span key={b} className="rounded-full bg-white px-2 py-0.5 text-[11px] text-ink-soft">
          {b}
        </span>
      ))}
    </span>
  )
}

export function Scheduler({ run, now }: { run: RunState; now: Date }) {
  const setRoutine = useGame((s) => s.setRoutine)
  const [editing, setEditing] = useState<TimeSlot | null>(null)
  const current = slotAt(now)
  const spots = foods.filter((f) => run.foods.unlockedRumors.includes(f.id))

  return (
    <section className="flex flex-col gap-3">
      <p className="rounded-full border-2 border-ink bg-mint px-3 py-1 text-xs">설정한 일과는 매일 자동으로 반복되고, 언제든 바꿀 수 있어요.</p>
      {SLOT_ORDER.map((slot) => {
        const entry = run.routine[slot]
        const act = activityById.get(entry.activityId)!
        const spot = entry.foodSpotId ? foods.find((f) => f.id === entry.foodSpotId) : undefined
        return (
          <div
            key={slot}
            className={`flex items-center justify-between gap-3 rounded-blob border-2 border-ink p-3 ${slot === current ? 'bg-butter' : 'bg-white/70'}`}
          >
            <div className="flex flex-col gap-1">
              <span className="text-xs text-ink-soft">
                {SLOT_LABEL[slot]} {SLOT_RANGE[slot]} {slot === current && '· 지금'}
              </span>
              <span className="font-bold">
                {act.name}
                {spot && <span className="font-normal text-ink-soft"> · {spot.spotName}</span>}
              </span>
              <ActivityBadges id={act.id} />
            </div>
            <button className="min-h-11 shrink-0 rounded-full border-2 border-ink bg-paper px-4" onClick={() => setEditing(slot)}>
              변경
            </button>
          </div>
        )
      })}

      {editing && (
        <Modal title={`${SLOT_LABEL[editing]} 일과 고르기`} onClose={() => setEditing(null)}>
          <div className="flex flex-col gap-2">
            {activities.map((a) => (
              <div key={a.id} className="flex flex-col gap-1">
                <button
                  className={`flex min-h-11 flex-col items-start gap-1 rounded-blob border-2 border-ink p-3 text-left ${run.routine[editing].activityId === a.id ? 'bg-butter' : 'bg-white'}`}
                  onClick={() => {
                    setRoutine(editing, { activityId: a.id })
                    if (a.id !== 'ACT_EAT_FIELD' || spots.length === 0) setEditing(null)
                  }}
                >
                  <span className="font-bold">{a.name}</span>
                  <ActivityBadges id={a.id} />
                </button>
                {a.id === 'ACT_EAT_FIELD' && run.routine[editing].activityId === 'ACT_EAT_FIELD' && spots.length > 0 && (
                  <div className="ml-3 flex flex-wrap gap-1">
                    <button className="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs" onClick={() => { setRoutine(editing, { activityId: a.id }); setEditing(null) }}>
                      아무 데서나
                    </button>
                    {spots.map((f) => (
                      <button key={f.id} className="rounded-full border-2 border-ink bg-white px-3 py-1 text-xs" onClick={() => { setRoutine(editing, { activityId: a.id, foodSpotId: f.id }); setEditing(null) }}>
                        {f.spotName}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </section>
  )
}
