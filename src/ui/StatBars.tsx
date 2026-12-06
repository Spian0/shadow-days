import type { RunState } from '../engine/state'

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-12 shrink-0">{label}</span>
      <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white" role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full transition-[width]" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="w-8 text-right tabular-nums">{value}</span>
    </div>
  )
}

export function StatBars({ run }: { run: RunState }) {
  const { hunger, stamina, mood } = run.stats
  const chips: string[] = []
  if (hunger <= 20) chips.push('배고픔')
  if (stamina <= 25) chips.push('과로 주의')
  if (mood <= 20) chips.push('무기력')
  if (run.flags.tiredDebuff) chips.push('피곤함')
  if (run.flags.allNightPenalty) chips.push('철야')
  return (
    <section className="flex flex-col gap-2 rounded-blob border-2 border-ink bg-white/70 p-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold">지금 상태</span>
        <span className="font-bold tabular-nums">{run.stats.money.toLocaleString()}원</span>
      </div>
      <Bar label="포만감" value={hunger} color="var(--color-butter)" />
      <Bar label="체력" value={stamina} color="var(--color-mint)" />
      <Bar label="기분" value={mood} color="var(--color-peach)" />
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {chips.map((c) => (
            <span key={c} className="rounded-full border-2 border-ink bg-lavender px-2 py-0.5 text-xs">
              {c}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
