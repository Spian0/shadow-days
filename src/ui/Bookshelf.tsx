import { useState } from 'react'
import { ShadowCharacter } from '../components/ShadowCharacter'
import { foods } from '../data'
import { archetypeById, archiveEntryOf, currentArchetype, type ArchiveEntry } from '../engine/growth'
import type { RunState } from '../engine/state'
import { useGame } from '../store/game'
import { Diary } from './Diary'
import { Modal } from './Modal'

const ORDER = ['P01', 'P02', 'P03', 'P04', 'P05', 'P06']
const fmtDate = (t: number) => new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })

export function DiaryAndDex({ run }: { run: RunState }) {
  const [sub, setSub] = useState<'diary' | 'dex'>('diary')
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {(
          [
            ['diary', '일기'],
            ['dex', '기억의 책장'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} className={`min-h-11 rounded-full border-2 border-ink px-4 ${sub === id ? 'bg-butter font-bold' : 'bg-white/70'}`} onClick={() => setSub(id)}>
            {label}
          </button>
        ))}
      </div>
      {sub === 'diary' ? <Diary run={run} /> : <Bookshelf run={run} />}
    </div>
  )
}

function ArchetypeCard({ id, entry }: { id: string; entry: ArchiveEntry | null }) {
  const a = archetypeById.get(id)!
  if (!entry) {
    return (
      <div className="flex flex-col items-center gap-1 rounded-blob border-2 border-dashed border-ink/40 p-2 text-center text-xs text-ink-soft">
        <div className="opacity-40">
          <ShadowCharacter size={64} />
        </div>
        <span>{a.hidden ? '???' : '아직 만나지 못한 모습'}</span>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-1 rounded-blob border-2 border-ink bg-white/80 p-2 text-center text-xs">
      <ShadowCharacter size={64} ears={a.visual.ears} color={a.visual.accentColor} prop={a.visual.prop} face />
      <span className="font-bold">{a.name}</span>
      <span className="text-ink-soft">
        {fmtDate(entry.awakenedAt)} · {entry.days}일째
      </span>
    </div>
  )
}

function Bookshelf({ run }: { run: RunState }) {
  const archive = useGame((s) => s.archive)
  const foodDex = useGame((s) => s.foodDex)
  const [confirm, setConfirm] = useState(false)
  const current = archiveEntryOf(run)
  const all = current && !archive.some((a) => a.runId === current.runId) ? [...archive, current] : archive
  const firstOf = (id: string) => all.find((e) => e.archetypeId === id) ?? null
  const tasted = new Set([...foodDex, ...run.foods.tastedFoodIds])
  const dexFoods = foods

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-blob border-2 border-ink bg-white/70 p-3">
        <h3 className="mb-2 text-sm font-bold">만난 모습들</h3>
        <div className="grid grid-cols-3 gap-2">
          {ORDER.map((id) => (
            <ArchetypeCard key={id} id={id} entry={firstOf(id)} />
          ))}
        </div>
        {all.length > 0 && <p className="mt-2 text-xs text-ink-soft">지금까지 {all.length}번의 그림자가 자기 모습을 찾았다.</p>}
      </div>

      <div className="rounded-blob border-2 border-ink bg-white/70 p-3">
        <h3 className="mb-2 text-sm font-bold">먹어 본 음식</h3>
        <ul className="grid grid-cols-2 gap-1 text-sm">
          {dexFoods.map((f) => (
            <li key={f.id} className={tasted.has(f.id) ? '' : 'text-ink-soft'}>
              {tasted.has(f.id) ? `${f.name}` : '???'}
              {run.foods.discoveredLikedIds.includes(f.id) && <span className="ml-1 text-peach">♥</span>}
            </li>
          ))}
        </ul>
      </div>

      {currentArchetype(run) ? (
        <button className="min-h-11 rounded-full border-2 border-ink bg-lavender px-4 text-sm font-bold" onClick={() => setConfirm(true)}>
          지금 모습을 책장에 꽂고, 새 그림자로 시작하기
        </button>
      ) : (
        <p className="text-center text-xs text-ink-soft">자기 모습을 찾으면 이 책장에 기록하고 새 그림자로 다시 시작할 수 있어요.</p>
      )}
      {confirm && <NewShadowModal onClose={() => setConfirm(false)} />}
    </section>
  )
}

function NewShadowModal({ onClose }: { onClose: () => void }) {
  const start = useGame((s) => s.startNewShadow)
  const [keep, setKeep] = useState(true)
  return (
    <Modal title="새 그림자로 시작할까요?" onClose={onClose}>
      <p className="mb-3 text-sm leading-relaxed">
        지금의 모습과 먹어 본 음식은 책장에 남아요. 돈, 상태, 소문 노트, 좋아하는 음식은 처음부터 다시 찾아야 해요. 책장에 모습이 하나 늘 때마다 다음 그림자는 조금 운이 좋아져요.
      </p>
      <label className="mb-4 flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="h-5 w-5" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
        지금 일과 그대로 쓰기
      </label>
      <div className="flex gap-2">
        <button className="min-h-11 flex-1 rounded-full border-2 border-ink bg-white" onClick={onClose}>
          조금 더 지내기
        </button>
        <button
          className="min-h-11 flex-1 rounded-full border-2 border-ink bg-butter font-bold"
          onClick={() => {
            start(keep)
            onClose()
          }}
        >
          새로 시작
        </button>
      </div>
    </Modal>
  )
}
