import { useGame } from '../store/game'
import { SLOT_LABEL } from '../engine/time'
import { Modal } from './Modal'

function Delta({ label, v, unit = '' }: { label: string; v: number; unit?: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span>{label}</span>
      <span className="tabular-nums">
        {v > 0 ? '+' : ''}
        {v.toLocaleString()}
        {unit}
      </span>
    </div>
  )
}

/** 재접속했을 때 자리를 비운 동안 지나간 시간대를 한 번에 보여준다 (기획서 08 M03). */
export function AwayModal() {
  const away = useGame((s) => s.away)
  const dismiss = useGame((s) => s.dismissAway)
  if (!away) return null
  const { before, after } = away
  const notable = away.logs.filter((l) => l.kind !== 'weather')
  return (
    <Modal title="자리를 비운 동안의 하루" onClose={dismiss}>
      <p className="mb-3 text-sm text-ink-soft">
        {away.slots}개 시간대가 지나갔어요.
        {away.skippedSlots > 0 && ` 너무 오래 비워서 앞의 ${away.skippedSlots}개 시간대는 건너뛰었어요.`}
      </p>
      <div className="mb-3 flex flex-col gap-1 rounded-blob border-2 border-ink bg-white/70 p-3">
        <Delta label="소지금" v={after.money - before.money} unit="원" />
        <Delta label="포만감" v={after.hunger - before.hunger} />
        <Delta label="체력" v={after.stamina - before.stamina} />
        <Delta label="기분" v={after.mood - before.mood} />
      </div>
      <ul className="mb-4 flex max-h-64 flex-col gap-1 overflow-y-auto text-sm">
        {notable.map((l, i) => (
          <li key={i}>
            <span className="mr-1 text-xs text-ink-soft">
              {l.dateKey.slice(5)} {SLOT_LABEL[l.slot]}
            </span>
            {l.text}
          </li>
        ))}
      </ul>
      <button className="min-h-11 w-full rounded-full border-2 border-ink bg-butter font-bold" onClick={dismiss}>
        확인
      </button>
    </Modal>
  )
}
