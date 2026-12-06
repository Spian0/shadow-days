import type { RunState } from '../engine/state'
import { SLOT_LABEL } from '../engine/time'

export function LogTicker({ run }: { run: RunState }) {
  const last = run.log[run.log.length - 1]
  return (
    <p className="truncate rounded-blob border-2 border-ink bg-white/70 px-3 py-2 text-sm text-ink-soft">
      {last ? last.text : '아직 아무 일도 없었다.'}
    </p>
  )
}

export function Diary({ run }: { run: RunState }) {
  const byDate = new Map<string, typeof run.log>()
  for (const l of [...run.log].reverse()) byDate.set(l.dateKey, [...(byDate.get(l.dateKey) ?? []), l])
  if (byDate.size === 0) return <p className="text-sm text-ink-soft">아직 쓸 일기가 없다. 첫 시간대가 지나면 기록이 생겨요.</p>
  return (
    <section className="flex flex-col gap-3">
      {[...byDate].map(([date, logs]) => (
        <article key={date} className="rounded-blob border-2 border-ink bg-white/70 p-3">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-bold">
            {date}
            {logs.find((l) => l.kind === 'weather') && (
              <span className="rounded-full border-2 border-ink bg-white px-2 text-xs font-normal">{logs.find((l) => l.kind === 'weather')!.text.replace('오늘의 날씨: ', '')}</span>
            )}
          </h3>
          <ul className="flex flex-col gap-1 text-sm">
            {[...logs].reverse().filter((l) => l.kind !== 'weather').map((l, i) => (
              <li key={i}>
                <span className="mr-1 text-xs text-ink-soft">{SLOT_LABEL[l.slot]}</span>
                {l.text}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  )
}
