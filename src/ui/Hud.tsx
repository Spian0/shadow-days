import type { RunState } from '../engine/state'
import { SLOT_LABEL, slotAt } from '../engine/time'
import { WEATHER_ICON, weatherById } from './labels'

export function Hud({ run, now }: { run: RunState; now: Date }) {
  const time = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
  const weather = weatherById.get(run.weather.weatherId)
  return (
    <header className="flex items-center justify-between gap-2 rounded-blob border-2 border-ink bg-white/70 px-3 py-2 text-sm">
      <div className="flex items-center gap-2">
        <span className="font-bold tabular-nums">{time}</span>
        <span className="rounded-full border-2 border-ink bg-butter px-2 py-0.5 text-xs">{SLOT_LABEL[slotAt(now)]}</span>
        <span title={weather?.name} aria-label={`날씨 ${weather?.name}`}>
          {WEATHER_ICON[run.weather.weatherId]} <span className="text-xs text-ink-soft">{weather?.name}</span>
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-ink-soft">{run.dayCount}일째</span>
        <span className="font-bold tabular-nums">{run.stats.money.toLocaleString()}원</span>
      </div>
    </header>
  )
}
