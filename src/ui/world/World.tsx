import { useEffect, useId, useRef, useState } from 'react'
import { ShadowFigure } from '../../components/ShadowCharacter'
import { appearanceOf } from '../../engine/growth'
import type { RunState } from '../../engine/state'
import { slotAt } from '../../engine/time'
import { activityById } from '../labels'
import { GROUND, POSE_BY_ACTIVITY, SKY, SPOTS, WORLD_H, WORLD_W, type Pose } from './layout'
import { Scenery } from './Scenery'
import { useWalker } from './useWalker'

const VIEW_H = 280 // 화면에 그려지는 높이(px)
const SCALE = 0.5
const VIEW_TOP = 70 // 하늘 윗부분은 잘라서 캐릭터가 크게 보이게
const VIEW_SPAN = WORLD_H - VIEW_TOP // 캐릭터 크기

function usePrefersReducedMotion() {
  const [r, setR] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!m) return
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(360)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** 활동할 때 캐릭터 옆에 나오는 소품 */
function Prop({ pose, x }: { pose: Pose; x: number }) {
  const y = GROUND
  switch (pose) {
    case 'weed':
      return (
        <g className="world-pull" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <path d={`M${x + 30} ${y}l-4 -14M${x + 30} ${y}l0 -18M${x + 30} ${y}l4 -14`} stroke="#5d8a4f" strokeWidth={3} strokeLinecap="round" fill="none" />
        </g>
      )
    case 'sticker':
      return (
        <g className="world-slide">
          <rect x={x + 22} y={y - 50} width={18} height={14} rx={2} fill="#f7e3a1" stroke="#3b302a" strokeWidth={2} />
          <circle cx={x + 31} cy={y - 43} r={3} fill="#f4a79d" />
        </g>
      )
    case 'hunt':
      return (
        <g className="world-hop" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <ellipse cx={x + 62} cy={y - 14} rx={16} ry={14} fill="#a7a1c9" stroke="#3b302a" strokeWidth={3} />
          <circle cx={x + 57} cy={y - 18} r={2} fill="#3b302a" />
          <circle cx={x + 67} cy={y - 18} r={2} fill="#3b302a" />
        </g>
      )
    case 'eat':
      return (
        <g>
          <path d={`M${x + 20} ${y - 30}h22a11 11 0 0 1 -22 0z`} fill="#fffdf7" stroke="#3b302a" strokeWidth={2.5} />
          <path className="world-steam" d={`M${x + 28} ${y - 36}c-3 -5 3 -7 0 -12M${x + 35} ${y - 36}c-3 -5 3 -7 0 -12`} stroke="#9aa0a8" strokeWidth={2} fill="none" />
        </g>
      )
    case 'sleep':
      return (
        <text className="world-zz" x={x + 18} y={y - 70} fontSize={16} fontWeight={700} fill="#6b5d53">
          Z z
        </text>
      )
    default:
      return null
  }
}

export function World({ run, now }: { run: RunState; now: Date }) {
  const reduced = usePrefersReducedMotion()
  const uid = useId().replace(/:/g, '')
  const slot = slotAt(now)
  const act = activityById.get(run.routine[slot].activityId)
  const exhausted = run.flags.exhausted
  const locationId = exhausted ? 'LOC_HIDEOUT' : (act?.location ?? 'LOC_HIDEOUT')
  const activityPose: Pose = exhausted ? 'sleep' : (POSE_BY_ACTIVITY[act?.id ?? ''] ?? 'idle')
  const walker = useWalker(locationId, activityPose, reduced)
  const pose: Pose = walker.moving ? 'walk' : activityPose

  // 카메라: 캐릭터를 화면 가운데에 두되 마을 끝을 넘지 않게
  const [ref, width] = useWidth<HTMLDivElement>()
  const viewW = width * (VIEW_SPAN / VIEW_H)
  const camX = Math.max(0, Math.min(WORLD_W - viewW, walker.x - viewW / 2))

  const sky = SKY[slot]
  const weather = run.weather.weatherId
  const spot = SPOTS[locationId]
  const look = appearanceOf(run)

  return (
    <section ref={ref} className="relative overflow-hidden rounded-blob border-2 border-ink" style={{ height: VIEW_H }}>
      <svg width="100%" height={VIEW_H} viewBox={`${camX} ${VIEW_TOP} ${viewW} ${VIEW_SPAN}`} preserveAspectRatio="xMinYMid slice" role="img" aria-label={`${spot.label}에서 ${act?.name ?? ''}`}>
        <defs>
          <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky.top} />
            <stop offset="1" stopColor={sky.bottom} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={WORLD_W} height={WORLD_H} fill={`url(#sky${uid})`} />
        {slot === 'night' &&
          [80, 260, 430, 610, 820, 1040, 1230, 1420, 1590, 1750].map((x, i) => <circle key={x} cx={x} cy={30 + (i % 3) * 22} r={1.8} fill="#fffdf7" />)}
        <Scenery night={slot === 'night'} />

        {/* 캐릭터 */}
        <ellipse cx={walker.x} cy={GROUND + 2} rx={16} ry={3} fill="#3b302a" opacity={0.18} />
        <g transform={`translate(${walker.x} ${GROUND + 2}) scale(${walker.dir * SCALE} ${SCALE}) translate(-100 -209)`}>
          <g className={`world-pose-${pose}`} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
            <ShadowFigure {...look} face={run.growth.stage === 3 && (pose === 'sleep' && !walker.moving ? 'closed' : true)} mouth={pose === 'eat' && !walker.moving ? 'open' : 'small'} />
          </g>
        </g>
        {!walker.moving && <Prop pose={pose} x={walker.x} />}

        {/* 날씨·밤 */}
        {sky.dark > 0 && <rect x={camX} y={0} width={viewW} height={WORLD_H} fill="#1c1f33" opacity={sky.dark} pointerEvents="none" />}
        {weather === 'WTH_RAINY' && <rect className="world-rain" x={camX} y={0} width={viewW} height={WORLD_H} fill={`url(#rain${uid})`} />}
        {weather === 'WTH_OMINOUS' && <rect x={camX} y={0} width={viewW} height={WORLD_H} fill="#c96f6f" opacity={0.12} />}
        <defs>
          <pattern id={`rain${uid}`} width="24" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <line x1="12" y1="0" x2="12" y2="14" stroke="#7d93ad" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          </pattern>
        </defs>
      </svg>
    </section>
  )
}
