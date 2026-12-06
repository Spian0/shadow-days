import { useEffect, useState } from 'react'
import { ShadowCharacter } from '../components/ShadowCharacter'
import { appearanceOf, STORY_TEXT, storyChoices, storyEvent } from '../engine/growth'
import type { RunState } from '../engine/state'
import { useGame } from '../store/game'
import { Modal } from './Modal'

const BANNER: Record<string, string> = {
  EV_SELF_01: '초원 한쪽 물웅덩이에 무언가 비친다',
  EV_AWAKEN_EVE: '오늘 밤은 그림자가 흔들린다',
}

/** 생활 화면 위에 뜨는 이야기 알림. 눌러야 열린다. */
export function StoryBanner({ run }: { run: RunState }) {
  // 답한 뒤에도 결과 문장을 보여 줄 수 있게, 열린 이야기는 따로 기억한다
  const [openId, setOpenId] = useState<string | null>(null)
  const pending = run.growth.pendingStory
  const eve = pending?.id === 'EV_AWAKEN_EVE'
  return (
    <>
      {pending && (
        <button
          className={`banner-bob flex min-h-12 items-center gap-2 rounded-blob border-2 border-ink px-3 py-2 text-left text-sm font-bold ${eve ? 'bg-[#2b2a3d] text-paper' : 'bg-sky'}`}
          onClick={() => setOpenId(pending.id)}
        >
          <span aria-hidden>{eve ? '🌙' : '💧'}</span>
          <span className="flex-1">{BANNER[pending.id]}</span>
          <span className="text-xs font-normal opacity-80">살펴보기</span>
        </button>
      )}
      {openId === 'EV_SELF_01' && <SelfModal run={run} onClose={() => setOpenId(null)} />}
      {openId === 'EV_AWAKEN_EVE' && pending?.id === 'EV_AWAKEN_EVE' && <EveOverlay run={run} onClose={() => setOpenId(null)} />}
    </>
  )
}

function SelfModal({ run, onClose }: { run: RunState; onClose: () => void }) {
  const answer = useGame((s) => s.answerStory)
  const [result, setResult] = useState<string | null>(null)
  const ev = storyEvent('EV_SELF_01')
  return (
    <Modal title={ev.title} onClose={onClose}>
      <div className="mb-3 flex justify-center rounded-blob border-2 border-ink bg-[linear-gradient(#cfe0ee,#a9c4dc)] py-2">
        <div className="scale-y-[-1] opacity-70">
          <ShadowCharacter size={96} {...appearanceOf(run)} />
        </div>
      </div>
      {result === null ? (
        <>
          <p className="mb-4 text-sm leading-relaxed">{STORY_TEXT.EV_SELF_01.body}</p>
          <div className="flex flex-col gap-2">
            {storyChoices(run, 'EV_SELF_01').map((c) => (
              <button key={c.id} className="min-h-11 rounded-full border-2 border-ink bg-white px-4 text-sm" onClick={() => setResult(answer(c.id) ?? '')}>
                {c.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mb-4 text-sm leading-relaxed">{result}</p>
          <button className="min-h-11 w-full rounded-full border-2 border-ink bg-butter font-bold" onClick={onClose}>
            돌아가기
          </button>
        </>
      )}
    </Modal>
  )
}

/** 각성 전야: 어두운 아지트, 그림자 안쪽에서 우세 성향의 빛이 맥동한다 (기획서 07 §4-2). */
function EveOverlay({ run, onClose }: { run: RunState; onClose: () => void }) {
  const answer = useGame((s) => s.answerStory)
  const look = appearanceOf(run)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setShown(true), 1200)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label={storyEvent('EV_AWAKEN_EVE').title} className="cut-fade fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-[#17162a]/95 p-5 text-paper">
      <button className="absolute right-3 top-3 min-h-11 min-w-11 rounded-full text-xl" aria-label="나중에" onClick={onClose}>
        ×
      </button>
      <div className="story-pulse" style={{ ['--pulse' as string]: look.glow ?? '#d9cff0' }}>
        <ShadowCharacter size={150} {...look} />
      </div>
      <p className="max-w-sm text-center text-sm leading-relaxed">{STORY_TEXT.EV_AWAKEN_EVE.body}</p>
      <div className={`flex w-full max-w-sm flex-col gap-2 transition-opacity ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {storyChoices(run, 'EV_AWAKEN_EVE').map((c) => (
          <button key={c.id} className={`min-h-11 rounded-full border-2 px-4 text-sm ${c.hidden ? 'border-lavender bg-lavender/20' : 'border-paper/70 bg-white/10'}`} onClick={() => answer(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
    </div>
  )
}
