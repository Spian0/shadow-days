import { useGame } from '../store/game'

const HOUR = 3600_000

// 주소 뒤에 ?debug=1 을 붙이면 보인다. 현실 시간 게임을 빠르게 확인하기 위한 도구.
export function DebugPanel() {
  const { advance, resetRun, clockOffset, debugClarity, run } = useGame()
  if (!new URLSearchParams(location.search).has('debug')) return null
  return (
    <div className="fixed bottom-20 left-2 z-30 flex flex-wrap gap-1 rounded-blob border-2 border-dashed border-ink bg-paper/95 p-2 text-xs md:bottom-2">
      <span className="self-center px-1">디버그 (+{Math.round(clockOffset / HOUR)}h)</span>
      <button className="rounded-full border-2 border-ink px-2 py-1" onClick={() => advance(6 * HOUR)}>+6시간</button>
      <button className="rounded-full border-2 border-ink px-2 py-1" onClick={() => advance(24 * HOUR)}>+1일</button>
      <button className="rounded-full border-2 border-ink px-2 py-1" onClick={() => advance(7 * 24 * HOUR)}>+7일</button>
      <button className="rounded-full border-2 border-ink px-2 py-1" onClick={() => debugClarity(30)}>선명도+30 ({run?.growth.clarity ?? 0})</button>
      <button className="rounded-full border-2 border-ink px-2 py-1" onClick={resetRun}>새 회차</button>
    </div>
  )
}
