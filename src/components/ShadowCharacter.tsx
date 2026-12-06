// 캐릭터 그림. 단계 0~2는 이름 없는 그림자, 발현 후에는 개성별 모습 (사용자 시안 기준).
// 머리와 몸이 구분되고, 그 경계에 팔, 발과 몸 사이에는 경계선이 없다. 나중에 실제 그림으로 교체할 수 있다.
import { useId } from 'react'
import type { EarShape } from './ears'
import { SPRITES, type Sprite } from './sprites'

const INK = '#2b2421'
const SHADOW_INK = '#3b302a'

// 왼쪽 귀 경로. 오른쪽은 x를 뒤집어서 쓴다 (asymmetric 제외). inner는 귀 안쪽 색 영역.
const EARS: Record<EarShape, { left: string; right?: string; inner?: string; front?: boolean }> = {
  nub: { left: 'M56 46c-5-10 3-20 12-18 7 1 10 8 8 14' },
  round: { left: 'M50 50c-10-12-2-30 14-28 11 2 15 12 12 20' },
  pointy: { left: 'M50 54c-6-14-6-32-2-44 12 4 24 16 30 28', inner: 'M56 48c-3-9-4-20-2-28 8 4 15 11 19 19' },
  droopy: { left: 'M70 40c-22-6-46 4-48 30-1 18 8 28 18 22 10-6 16-30 30-48', front: true },
  asymmetric: {
    left: 'M60 42c-10-16-8-36 4-40 12-3 16 14 14 34',
    right: 'M138 42c14-10 34-6 38 8 3 11-6 16-15 11-7-3-15-11-23-15',
  },
  long: { left: 'M58 44c-10-14-16-34-8-42 8-6 18 8 22 30 1 4 1 8 0 10' },
  none: { left: '' },
}

const mirror = (d: string) =>
  // 이 경로들은 첫 M만 절대 좌표이고 나머지는 상대 좌표라서, 시작 x를 뒤집고 상대 x 부호만 바꾸면 된다.
  d.replace(/^M(-?\d+(?:\.\d+)?)/, (_, x) => `M${200 - Number(x)}`).replace(/([cs])([^a-zA-Z]+)/g, (_, cmd: string, nums: string) => {
    const vals = nums.trim().split(/[\s,]+|(?=-)/).filter(Boolean).map(Number)
    return cmd + vals.map((v, i) => (i % 2 === 0 ? -v : v)).join(' ')
  })

// 몸·팔·다리는 한 덩어리로 보이도록, 외곽선 층을 먼저 그리고 그 위에 채움 층을 덮는다.
const BODY =
  'M100 30C142 30 174 60 174 100C174 124 164 142 154 150C158 160 158 176 150 188C146 194 140 196 134 196L134 202C134 207 128 209 122 209S112 207 112 202L112 196C106 194 94 194 88 196L88 202C88 207 84 209 78 209S66 207 66 202L66 196C60 196 54 194 50 188C42 176 42 160 46 150C36 142 26 124 26 100C26 60 58 30 100 30Z'
const ARM_L = 'M50 146C40 145 30 150 29 157C29 162 36 163 43 159C47 157 50 154 52 151Z'
const ARM_R = 'M150 146C160 145 170 150 171 157C171 162 164 163 157 159C153 157 150 154 148 151Z'

export type Expression = 'calm' | 'fierce' | 'happy' | 'teary' | 'wink' | 'sleepy'
export type MouthStyle = 'open' | 'small'

// ── 얼굴 ──────────────────────────────────────────────
const EYE_Y = 110
const EYE_DX = 27

function Eye({ x, sparkle = false }: { x: number; sparkle?: boolean }) {
  return (
    <g>
      <ellipse cx={x} cy={EYE_Y} rx="8.6" ry="10" fill={INK} />
      <circle cx={x + 2.4} cy={EYE_Y - 3.4} r={sparkle ? 3.8 : 3.3} fill="#fff" />
      <circle cx={x - 3} cy={EYE_Y + 4} r="1.5" fill="#fff" />
      {sparkle && <circle cx={x + 3.6} cy={EYE_Y + 3.6} r="1" fill="#fff" />}
    </g>
  )
}

const OMEGA = (y: number) => `M91 ${y}q4.5 5 9 0q4.5 5 9 0`

function Face({ expression, closed, mouth }: { expression: Expression; closed: boolean; mouth: MouthStyle }) {
  const [lx, rx] = [100 - EYE_DX, 100 + EYE_DX]
  const my = EYE_Y + 10
  const stroke = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' }
  const closedEye = (x: number) => <path key={x} d={`M${x - 8} ${EYE_Y + 1}q8 6 16 0`} {...stroke} strokeWidth={3} />

  let eyes
  if (closed) eyes = [closedEye(lx), closedEye(rx)]
  else if (expression === 'wink') eyes = [<Eye key="l" x={lx} />, <path key="r" d={`M${rx - 8} ${EYE_Y - 4}l9 4-9 5`} {...stroke} strokeWidth={3} />]
  else if (expression === 'sleepy')
    // 반쯤 내려온 눈꺼풀: 눈 아래쪽 60%만 보인다
    eyes = [lx, rx].map((x) => (
      <g key={x}>
        <path d={`M${x - 8.6} ${EYE_Y - 3}a8.6 9 0 0 0 17.2 0Z`} fill={INK} />
        <path d={`M${x - 10} ${EYE_Y - 2}q10 -3 20 0`} {...stroke} strokeWidth={3} />
        <circle cx={x + 2.6} cy={EYE_Y + 1.5} r="1.8" fill="#fff" />
      </g>
    ))
  else eyes = [<Eye key="l" x={lx} sparkle={expression === 'happy'} />, <Eye key="r" x={rx} sparkle={expression === 'happy'} />]

  const open = mouth === 'open' || expression === 'happy'
  let mouthEl
  if (open && !closed)
    mouthEl = (
      <g>
        <path d={OMEGA(my)} {...stroke} />
        <path d={`M93 ${my + 3}Q93 ${my + 14} 100 ${my + 14}Q107 ${my + 14} 107 ${my + 3}Q100 ${my + 6} 93 ${my + 3}Z`} fill="#f38e9b" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      </g>
    )
  else if (expression === 'fierce' && !closed) mouthEl = <path d={`M92 ${my + 5}q4 -5 8 0q4 -5 8 0`} {...stroke} />
  else if (expression === 'teary' && !closed) mouthEl = <path d={`M90 ${my + 3}q2.5 -3 5 0t5 0t5 0t5 0`} {...stroke} strokeWidth={2.2} />
  else mouthEl = <path d={OMEGA(my)} {...stroke} />

  return (
    <g>
      {/* 볼터치: 분홍 타원 + 짧은 사선 */}
      {[100 - EYE_DX - 20, 100 + EYE_DX + 20].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={EYE_Y + 13} rx="12" ry="7.5" fill="#f8b4c0" />
          <path d={`M${x - 7} ${EYE_Y + 16}l3.2 -6.5M${x - 1.6} ${EYE_Y + 16}l3.2 -6.5M${x + 3.8} ${EYE_Y + 16}l3.2 -6.5`} stroke="#e98299" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ))}
      {eyes}
      {/* 눈썹 */}
      {expression === 'fierce' && !closed && <path d={`M${lx - 9} ${EYE_Y - 18}l14 6M${rx + 9} ${EYE_Y - 18}l-14 6`} {...stroke} strokeWidth={3} />}
      {expression === 'teary' && !closed && (
        <g>
          <path d={`M${lx - 8} ${EYE_Y - 14}q6 -6 14 -4M${rx + 8} ${EYE_Y - 14}q-6 -6 -14 -4`} {...stroke} strokeWidth={2.4} />
          {/* 눈물과 식은땀 */}
          <path d={`M${lx + 4} ${EYE_Y + 10}q-3 6 0 9q3 -3 0 -9Z`} fill="#8fc1ea" stroke="#5f97c6" strokeWidth="1" />
          <path d={`M${rx - 4} ${EYE_Y + 10}q-3 6 0 9q3 -3 0 -9Z`} fill="#8fc1ea" stroke="#5f97c6" strokeWidth="1" />
          <path d="M128 66q-6 9 0 13q6 -4 0 -13Z" fill="#cfe6f7" stroke="#5f97c6" strokeWidth="1.4" />
        </g>
      )}
      {mouthEl}
    </g>
  )
}

// ── 소품 (사용자 시안 기준) ───────────────────────────────
type PropLayer = 'back' | 'front'

function Prop({ id, layer }: { id: string; layer: PropLayer }) {
  const line = { stroke: INK, strokeWidth: 3.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (id) {
    case 'straw_hat_grass':
      return layer === 'front' ? (
        <g {...line}>
          {/* 밀짚모자와 새싹 */}
          <path d="M100 6C108 0 120 2 122 10C114 12 106 10 100 6Z" fill="#9cc97f" />
          <path d="M100 18V6M100 6C92 0 80 2 78 10C86 12 94 10 100 6Z" fill="#9cc97f" />
          <path d="M60 52C60 26 78 16 100 16S140 26 140 52Z" fill="#d9b77c" />
          <path d="M62 46C80 40 120 40 138 46" fill="none" stroke="#a5824c" strokeWidth={5} />
          <path d="M14 60C34 44 166 44 186 60C170 70 30 70 14 60Z" fill="#dcbb80" />
          {/* 손에 쥔 풀 한 줌 */}
          <path d="M156 160C150 140 140 128 132 124C142 132 150 142 154 152C150 132 152 118 158 110C156 126 158 142 160 154C162 138 170 128 178 124C170 134 164 146 162 162Z" fill="#8fc46f" />
        </g>
      ) : null
    case 'wooden_sasumata':
      return layer === 'back' ? (
        <g {...line} fill="none">
          <path d="M40 200L18 70" stroke="#8a6a4a" strokeWidth={7} />
          <path d="M18 70L10 36M18 70L30 38M14 52C16 58 24 58 26 52" stroke="#8b8f95" strokeWidth={4.5} />
        </g>
      ) : null
    case 'spoon_apron':
      return layer === 'front' ? (
        <g {...line}>
          {/* 앞치마 */}
          <path d="M60 156C70 150 130 150 140 156C142 176 136 190 124 194C110 197 90 197 76 194C64 190 58 176 60 156Z" fill="#ffffff" />
          <path d="M88 172C92 178 108 178 112 172" fill="none" strokeWidth={2.4} />
          {/* 나무 숟가락 */}
          <path d="M46 156L26 104" stroke="#9a6a3c" strokeWidth={7} fill="none" />
          <ellipse cx="22" cy="92" rx="12" ry="17" transform="rotate(-20 22 92)" fill="#b07a46" />
        </g>
      ) : null
    case 'handkerchief_blanket':
      return layer === 'front' ? (
        <g {...line}>
          {/* 어깨에 두른 담요 */}
          <path d="M46 132C30 150 28 186 40 206C50 210 62 206 66 198C58 180 58 156 62 140Z" fill="#a9b6d8" />
          <path d="M154 132C170 150 172 186 160 206C150 210 138 206 134 198C142 180 142 156 138 140Z" fill="#a9b6d8" />
          {/* 손수건 */}
          <path d="M86 148C96 140 110 142 114 150C118 162 112 174 102 178C96 170 88 164 86 148Z" fill="#ffffff" />
          <path d="M96 150C98 158 100 166 102 174M106 150C108 156 108 164 106 170" fill="none" strokeWidth={1.8} />
        </g>
      ) : null
    case 'firefly_lantern':
      return layer === 'front' ? (
        <g {...line}>
          <circle cx="34" cy="178" r="22" fill="#ffd77a" opacity="0.35" stroke="none" className="motion-safe:animate-pulse" />
          <path d="M44 152C40 158 36 160 34 164" fill="none" />
          <path d="M26 166H42L44 172V188L40 192H28L24 188V172Z" fill="#ffe08a" />
          <path d="M26 166L34 160L42 166" fill="#7b6a58" />
          {/* 반딧불 */}
          {[
            [18, 96],
            [182, 70],
          ].map(([x, y]) => (
            <g key={x}>
              <circle cx={x} cy={y} r="9" fill="#fff1a8" opacity="0.5" stroke="none" className="motion-safe:animate-pulse" />
              <ellipse cx={x} cy={y} rx="3.5" ry="3" fill="#3b3330" strokeWidth={1} />
            </g>
          ))}
        </g>
      ) : null
    default:
      return null
  }
}

interface FigureProps {
  ears?: EarShape
  color?: string
  /** 귀 색 (없으면 몸 색) */
  earColor?: string | null
  /** 귀 안쪽 색 (뾰족 귀 등) */
  earInner?: string | null
  /** 단계 2: 그림자 안쪽에 희미하게 비치는 색 */
  glow?: string | null
  /** 발현 후 소품 */
  prop?: string | null
  /** 발현 후에만 얼굴이 생긴다 (그림자일 때는 눈 없음). 'closed'는 잠든 얼굴 */
  face?: boolean | 'closed'
  /** 평소 표정 */
  expression?: Expression
  /** 먹을 때는 벌린 입 */
  mouth?: MouthStyle
  /** 직접 그린 그림이 있으면 발현 후에는 그 그림을 쓴다 */
  sprite?: Sprite | null
  /** SPRITES의 id (개성 데이터의 assetId) */
  spriteId?: string
}

// 그림 1px을 캐릭터 좌표 몇 단위로 볼지. 모든 그림에 같은 배율을 써서 시안의 크기 차이를 그대로 살린다.
const SPRITE_SCALE = 0.7

function SpriteImage({ sprite, variant }: { sprite: Sprite; variant: 'src' | 'eat' | 'sleep' }) {
  const w = sprite.w * SPRITE_SCALE
  const h = sprite.h * SPRITE_SCALE
  return <image href={sprite[variant]} x={100 - sprite.centerX * SPRITE_SCALE} y={212 - h} width={w} height={h} />
}

/** 부모 SVG 안에 넣을 수 있는 캐릭터 도형 (좌표계 200x220, 발바닥 y≈209, 가로 중심 x=100). */
export function ShadowFigure({ ears = 'nub', color = '#77767f', earColor = null, earInner = null, glow = null, prop = null, face = false, expression = 'calm', mouth = 'small', sprite = null, spriteId }: FigureProps) {
  const uid = useId()
  const art = sprite ?? (spriteId ? SPRITES[spriteId] : undefined)
  if (face && art) return <SpriteImage sprite={art} variant={face === 'closed' ? 'sleep' : mouth === 'open' ? 'eat' : 'src'} />
  const ear = EARS[ears]
  const parts = [BODY, ARM_L, ARM_R]
  const ink = face ? INK : SHADOW_INK
  // 귀: 보통은 머리 뒤에, 늘어진 귀는 머리 앞에 그린다
  const earsEl = ear.left ? (
    <g fill={earColor ?? color} stroke={ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      <path d={ear.left} />
      <path d={ear.right ?? mirror(ear.left)} />
      {ear.inner && earInner && (
        <g fill={earInner} stroke="none">
          <path d={ear.inner} />
          <path d={mirror(ear.inner)} />
        </g>
      )}
    </g>
  ) : null
  return (
    <g filter={face ? `url(#wob${uid})` : undefined}>
      {face && (
        <defs>
          <filter id={`wob${uid}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="2" />
          </filter>
        </defs>
      )}
      {prop && <Prop id={prop} layer="back" />}
      {!ear.front && earsEl}
      {/* 외곽선 층 */}
      <g fill={ink} stroke={ink} strokeWidth={8} strokeLinejoin="round">
        {parts.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {/* 채움 층 */}
      <g fill={color}>
        {parts.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {ear.front && earsEl}
      {glow && (
        <>
          <defs>
            <radialGradient id={`glow${uid}`}>
              <stop offset="0" stopColor={glow} stopOpacity="0.85" />
              <stop offset="1" stopColor={glow} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="100" cy="120" rx="58" ry="62" fill={`url(#glow${uid})`} className="shadow-glow" />
        </>
      )}
      {face && <Face expression={expression} closed={face === 'closed'} mouth={mouth} />}
      {prop && <Prop id={prop} layer="front" />}
    </g>
  )
}

export function ShadowCharacter({ size = 200, ...rest }: FigureProps & { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" overflow="visible" role="img" aria-label="캐릭터">
      <ellipse cx="100" cy="210" rx="44" ry="6" fill="#3b302a" opacity="0.15" />
      <g className="motion-safe:animate-[breathe_4s_ease-in-out_infinite]" style={{ transformOrigin: '100px 208px' }}>
        <ShadowFigure {...rest} />
      </g>
      <style>{`@keyframes breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.012)}}`}</style>
    </svg>
  )
}
