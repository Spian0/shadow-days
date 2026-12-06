import { useEffect, useState, type ReactNode } from 'react'
import { useGame } from './store/game'
import { DebugPanel } from './ui/DebugPanel'
import { LogTicker } from './ui/Diary'
import { DiaryAndDex } from './ui/Bookshelf'
import { StoryBanner } from './ui/Story'
import { Cutscene } from './ui/Cutscene'
import { Hud } from './ui/Hud'
import { Scheduler } from './ui/Scheduler'
import { World } from './ui/world/World'
import { StatBars } from './ui/StatBars'
import { Toasts } from './ui/Toasts'
import { AwayModal } from './ui/AwayModal'
import { RumorsAndShop } from './ui/Rumors'

type Tab = 'live' | 'routine' | 'rumor' | 'diary'
const TABS: { id: Tab; label: string }[] = [
  { id: 'live', label: '생활' },
  { id: 'routine', label: '일과' },
  { id: 'rumor', label: '소문·상점' },
  { id: 'diary', label: '일기·도감' },
]

function useClock() {
  const now = useGame((s) => s.now)
  const tick = useGame((s) => s.tick)
  const clockOffset = useGame((s) => s.clockOffset)
  const [t, setT] = useState(() => now())
  useEffect(() => {
    const update = () => {
      tick()
      setT(now())
    }
    update()
    const id = setInterval(update, 30_000)
    const onVisible = () => document.visibilityState === 'visible' && update()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [now, tick, clockOffset])
  return new Date(t)
}


export default function App() {
  const init = useGame((s) => s.init)
  const run = useGame((s) => s.run)
  const now = useClock()
  const [tab, setTab] = useState<Tab>('live')
  const [panel, setPanel] = useState<Exclude<Tab, 'live'>>('routine')

  useEffect(() => init(), [init])
  if (!run) return null

  const live = (
    <div className="flex flex-col gap-3">
      <Hud run={run} now={now} />
      <StoryBanner run={run} />
      <World run={run} now={now} />
      <button className="text-left" onClick={() => (window.innerWidth < 768 ? setTab('diary') : setPanel('diary'))}>
        <LogTicker run={run} />
      </button>
    </div>
  )
  const panels: Record<Exclude<Tab, 'live'>, ReactNode> = {
    routine: (
      <div className="flex flex-col gap-3">
        <StatBars run={run} />
        <Scheduler run={run} now={now} />
      </div>
    ),
    rumor: <RumorsAndShop run={run} />,
    diary: <DiaryAndDex run={run} />,
  }

  return (
    <>
      {/* 모바일: 단일 컬럼 + 하단 탭 */}
      <div className="mx-auto max-w-md p-3 pb-24 md:hidden">{tab === 'live' ? live : panels[tab]}</div>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t-2 border-ink bg-paper md:hidden">
        {TABS.map((t) => (
          <button key={t.id} className={`min-h-14 text-sm ${tab === t.id ? 'bg-butter font-bold' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>

      {/* PC: 좌 라이브 / 우 탭 패널 */}
      <div className="mx-auto hidden max-w-[1080px] grid-cols-[45fr_55fr] gap-4 p-4 md:grid">
        <div className="sticky top-4 self-start">{live}</div>
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            {TABS.filter((t) => t.id !== 'live').map((t) => (
              <button
                key={t.id}
                className={`min-h-11 rounded-full border-2 border-ink px-4 ${panel === t.id ? 'bg-butter font-bold' : 'bg-white/70'}`}
                onClick={() => setPanel(t.id as Exclude<Tab, 'live'>)}
              >
                {t.label}
              </button>
            ))}
          </div>
          {panels[panel]}
        </div>
      </div>

      <Toasts />
      <AwayModal />
      <Cutscene key={run.runId} run={run} />
      <DebugPanel />
    </>
  )
}
