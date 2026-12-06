import { useEffect, useState } from 'react'
import { ShadowCharacter } from '../components/ShadowCharacter'
import { AWAKEN_CUTS, FIRST_WORDS, SHADOW_COLOR, appearanceOf, currentArchetype } from '../engine/growth'
import type { RunState } from '../engine/state'
import { useGame } from '../store/game'

const CUT_MS = 1500

/** 개성 발현 4컷 연출 (기획서 07 §4-3). 화면을 누르면 다음 컷으로 넘어간다. */
export function Cutscene({ run }: { run: RunState }) {
  const finish = useGame((s) => s.finishCutscene)
  const [cut, setCut] = useState(0)
  const archetype = currentArchetype(run)
  useEffect(() => {
    if (cut >= 3) return
    const id = setTimeout(() => setCut((c) => c + 1), CUT_MS)
    return () => clearTimeout(id)
  }, [cut])
  if (!archetype || run.growth.cutsceneSeen) return null
  const look = appearanceOf(run)
  const shadowEars = 'nub'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="개성 발현"
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center gap-5 overflow-hidden p-6 text-center transition-colors duration-700"
      style={{ background: cut === 0 ? '#121120' : cut === 1 ? '#2a2840' : '#fffdf7' }}
      onClick={() => (cut < 3 ? setCut(cut + 1) : finish())}
    >
      <div className="relative flex h-56 w-56 items-center justify-center">
        {cut === 1 && <div key="aura" className="cut-aura absolute h-40 w-40 rounded-full" style={{ background: `radial-gradient(${archetype.visual.earColor}, transparent 70%)` }} />}
        {cut < 2 ? (
          <div className={cut === 0 ? 'cut-shake' : ''}>
            <ShadowCharacter size={170} ears={shadowEars} color={SHADOW_COLOR} glow={cut === 1 ? archetype.visual.earColor : null} />
          </div>
        ) : (
          <div className="cut-pop">
            <ShadowCharacter size={170} {...look} face mouth={cut === 3 ? 'open' : 'small'} />
          </div>
        )}
      </div>

      {cut < 2 && (
        <p key={cut} className="cut-fade max-w-xs text-sm leading-relaxed text-paper">
          {AWAKEN_CUTS[cut]}
        </p>
      )}
      {cut >= 2 && (
        <p className="cut-fade rounded-full border-2 border-ink bg-white px-4 py-1 text-sm font-bold" style={{ background: archetype.visual.earColor }}>
          개성 발현: {archetype.name}
        </p>
      )}
      {cut === 3 && (
        <>
          <div className="cut-pop relative max-w-xs rounded-blob border-2 border-ink bg-white px-4 py-3 text-sm leading-relaxed">
            {FIRST_WORDS[archetype.id]}
          </div>
          <span className="text-xs text-ink-soft">눌러서 계속</span>
        </>
      )}
    </div>
  )
}
