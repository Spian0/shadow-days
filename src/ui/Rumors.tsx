import { useState } from 'react'
import { foods, items } from '../data'
import type { Food, TimeSlot } from '../data/types'
import type { RunState } from '../engine/state'
import { SLOT_LABEL, SLOT_ORDER } from '../engine/time'
import { useGame } from '../store/game'
import { Modal } from './Modal'

function tasteBadge(run: RunState, f: Food) {
  if (run.foods.discoveredLikedIds.includes(f.id)) return { text: '좋아함 ♥', cls: 'bg-peach' }
  if (run.foods.tastedFoodIds.includes(f.id)) return { text: '무난함', cls: 'bg-white' }
  return { text: '미확인 ?', cls: 'bg-lavender' }
}

function RumorNote({ run }: { run: RunState }) {
  const setRoutine = useGame((s) => s.setRoutine)
  const [placing, setPlacing] = useState<Food | null>(null)
  const known = foods.filter((f) => f.sourceType === 'default' || run.foods.unlockedRumors.includes(f.id))
  const unknownCount = foods.filter((f) => f.sourceType === 'rumor' && !run.foods.unlockedRumors.includes(f.id)).length

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {known.map((f) => {
          const b = tasteBadge(run, f)
          return (
            <article key={f.id} className="flex flex-col gap-2 rounded-blob border-2 border-ink bg-white/70 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold">{f.name}</h3>
                  <p className="text-xs text-ink-soft">{f.spotName}</p>
                </div>
                <span className={`shrink-0 rounded-full border-2 border-ink px-2 py-0.5 text-xs ${b.cls}`}>{b.text}</span>
              </div>
              <p className="text-sm text-ink-soft">{f.rumorText ? `“${f.rumorText}”` : '어디서나 흔히 솟아나는 음식.'}</p>
              {f.sourceType === 'rumor' && (
                <button className="min-h-11 self-start rounded-full border-2 border-ink bg-mint px-3 text-sm" onClick={() => setPlacing(f)}>
                  이곳으로 식사 배치
                </button>
              )}
            </article>
          )
        })}
      </div>
      {unknownCount > 0 && <p className="text-center text-xs text-ink-soft">아직 듣지 못한 소문이 {unknownCount}개 있다. 산책을 하거나 풀숲을 뒤지다 보면 들려올지도.</p>}

      {placing && (
        <Modal title={`${placing.spotName}에서 먹을 시간대`} onClose={() => setPlacing(null)}>
          <div className="grid grid-cols-2 gap-2">
            {SLOT_ORDER.map((slot: TimeSlot) => (
              <button
                key={slot}
                className="min-h-11 rounded-blob border-2 border-ink bg-white p-3"
                onClick={() => {
                  setRoutine(slot, { activityId: 'ACT_EAT_FIELD', foodSpotId: placing.id })
                  setPlacing(null)
                }}
              >
                {SLOT_LABEL[slot]}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}

function Shop({ run }: { run: RunState }) {
  const buy = useGame((s) => s.buy)
  const shareSnack = useGame((s) => s.shareSnack)
  const [confirm, setConfirm] = useState<string | null>(null)
  const item = items.find((i) => i.id === confirm)
  const snacks = run.inventory.consumables.IT_RUMOR_SNACK ?? 0

  return (
    <div className="flex flex-col gap-2">
      <p className="text-right text-sm">
        가진 돈 <b className="tabular-nums">{run.stats.money.toLocaleString()}원</b>
      </p>
      {items.map((i) => {
        const owned = i.type === 'run_permanent' && run.inventory.permanentTools.includes(i.id)
        const count = run.inventory.consumables[i.id] ?? 0
        const short = run.stats.money < i.price
        return (
          <article key={i.id} className="flex items-center justify-between gap-3 rounded-blob border-2 border-ink bg-white/70 p-3">
            <div className="flex flex-col gap-1">
              <h3 className="font-bold">
                {i.name}
                {i.type === 'consumable' && count > 0 && <span className="ml-1 text-xs font-normal text-ink-soft">남은 횟수 {count}</span>}
              </h3>
              <p className="text-sm text-ink-soft">{i.description}</p>
              <p className="text-xs text-ink-soft">{i.type === 'consumable' ? `소모품 · ${i.charges}회` : '이번 회차 동안 계속'}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                disabled={owned || short}
                className="min-h-11 rounded-full border-2 border-ink bg-butter px-4 disabled:bg-white disabled:text-ink-soft"
                onClick={() => setConfirm(i.id)}
              >
                {owned ? '보유 중' : `${i.price.toLocaleString()}원`}
              </button>
              {short && !owned && <span className="text-[11px] text-ink-soft">{(i.price - run.stats.money).toLocaleString()}원 부족</span>}
              {i.id === 'IT_RUMOR_SNACK' && snacks > 0 && (
                <button className="min-h-11 rounded-full border-2 border-ink bg-mint px-3 text-sm" onClick={shareSnack}>
                  나눠 주기
                </button>
              )}
            </div>
          </article>
        )
      })}

      {item && (
        <Modal title="살까요?" onClose={() => setConfirm(null)}>
          <p className="mb-1 font-bold">{item.name}</p>
          <p className="mb-4 text-sm text-ink-soft">
            {item.description} {item.price.toLocaleString()}원을 내면 {(run.stats.money - item.price).toLocaleString()}원이 남아요.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button className="min-h-11 rounded-full border-2 border-ink bg-white" onClick={() => setConfirm(null)}>
              취소
            </button>
            <button
              className="min-h-11 rounded-full border-2 border-ink bg-butter font-bold"
              onClick={() => {
                buy(item.id)
                setConfirm(null)
              }}
            >
              사기
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function RumorsAndShop({ run }: { run: RunState }) {
  const [tab, setTab] = useState<'rumor' | 'shop'>('rumor')
  return (
    <section className="flex flex-col gap-3">
      <div className="flex gap-2">
        {(['rumor', 'shop'] as const).map((t) => (
          <button key={t} className={`min-h-11 rounded-full border-2 border-ink px-4 text-sm ${tab === t ? 'bg-butter font-bold' : 'bg-white/70'}`} onClick={() => setTab(t)}>
            {t === 'rumor' ? '소문 노트' : '잡화점'}
          </button>
        ))}
      </div>
      {tab === 'rumor' ? <RumorNote run={run} /> : <Shop run={run} />}
    </section>
  )
}
