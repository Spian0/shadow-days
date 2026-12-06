// 임시 캐릭터: 이름 없는 그림자. 나중에 실제 그림으로 교체.
// 동그랗고 통통한 몸, 짧은 팔다리, 땅에 서 있다. 귀는 항상 있고, 단계·개성에 따라 모양이 바뀐다.
import { useId } from 'react'
import type { EarShape } from './ears'

// 왼쪽 귀 경로. 오른쪽은 x를 뒤집어서 쓴다 (asymmetric 제외).
const EARS: Record<EarShape, { left: string; right?: string }> = {
  nub: { left: 'M56 46c-5-10 3-20 12-18 7 1 10 8 8 14' },
  round: { left: 'M50 48c-9-14 0-30 15-28 11 2 15 13 12 21' },
  pointy: { left: 'M52 50c-4-14-4-30 0-40 10 6 20 18 24 30' },
  droopy: { left: 'M60 40c-12-6-28-2-32 10-3 9 5 14 14 10 6-3 12-9 18-14' },
  asymmetric: {
    left: 'M50 48c-9-14 0-30 15-28 11 2 15 13 12 21',
    right: 'M128 40c8-6 22-6 30 4 6 8 0 16-9 14-7-2-14-8-19-12',
  },
  long: { left: 'M58 44c-10-14-16-34-8-42 8-6 18 8 22 30 1 4 1 8 0 10' },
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

// 발현 후 소품. 좌표계는 캐릭터와 같다 (200x220). 원작 그림을 따라 그리지 않은 간단한 도형.
function Prop({ id }: { id: string }) {
  const line = { stroke: '#3b302a', strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (id) {
    case 'straw_hat_grass':
      return (
        <g {...line} fill="#9cc58a">
          <path d="M100 34c-2-12-8-20-16-24 8 0 14 8 16 18" />
          <path d="M100 34c1-14 6-24 14-28-4 10-8 18-10 28" />
        </g>
      )
    case 'wooden_sasumata':
      return (
        <g {...line} fill="none" stroke="#8a6a4a" strokeWidth={6}>
          <path d="M166 170L186 58" />
          <path d="M176 52c0 10 6 16 12 16s12-6 12-16" />
        </g>
      )
    case 'spoon_apron':
      return (
        <g {...line}>
          <path d="M164 156L180 122" fill="none" stroke="#b9a27a" strokeWidth={6} />
          <ellipse cx="183" cy="112" rx="8" ry="11" fill="#f2ead8" transform="rotate(24 183 112)" />
        </g>
      )
    case 'handkerchief_blanket':
      // 손에 꼭 쥔 작은 손수건
      return <path {...line} d="M166 146C176 140 190 142 192 152C194 164 186 176 178 178C174 170 170 160 166 146Z" fill="#d6e6f5" />
    case 'firefly_lantern':
      return (
        <g {...line}>
          <path d="M168 158C176 150 182 150 186 160" fill="none" />
          <circle cx="186" cy="176" r="18" fill="#ffe9a8" opacity="0.35" stroke="none" className="motion-safe:animate-pulse" />
          <rect x="178" y="164" width="16" height="22" rx="6" fill="#ffe08a" />
        </g>
      )
    default:
      return null
  }
}

interface FigureProps {
  ears?: EarShape
  color?: string
  /** 귀 색 (없으면 몸 색) */
  earColor?: string | null
  /** 단계 2: 그림자 안쪽에 희미하게 비치는 색 */
  glow?: string | null
  /** 발현 후 소품 */
  prop?: string | null
  /** 발현 후에만 얼굴이 생긴다 (그림자일 때는 눈 없음). 'closed'는 잠든 얼굴 */
  face?: boolean | 'closed'
  /** 입 모양: 평소에는 작은 곡선, 먹거나 기쁠 때는 작게 벌린 입 */
  mouth?: MouthStyle
}

export type MouthStyle = 'open' | 'small'

// 발현 후 몸: 머리와 몸이 하나로 이어진 동글동글한 찹쌀떡 모양, 짧은 팔, 아래로 살짝 나온 발.
const MOCHI = 'M100 42C152 42 182 80 182 124C182 168 150 199 100 199C50 199 18 168 18 124C18 80 48 42 100 42Z'
const MOCHI_FEET = ['M66 192C64 204 70 210 79 210S93 204 91 194Z', 'M134 192C136 204 130 210 121 210S107 204 109 194Z']
const MOCHI_ARM_L = 'M24 138C12 136 6 146 10 153C14 159 24 156 30 150Z'
const MOCHI_ARM_R = 'M176 138C188 136 194 146 190 153C186 159 176 156 170 150Z'

// 발현 후 얼굴 (원작 풍 배치):
// 작은 까만 점 눈을 넓게 벌려 얼굴 중심보다 아래에, 하이라이트는 작은 점 하나.
// 입은 두 눈 사이 조금 아래에 ω 모양 윗입술과 벌린 입, 안에 분홍 혀. 볼터치는 눈 바깥 아래 큰 분홍 타원에 짧은 사선.
const EYE_Y = 130
const EYE_DX = 34
const INK = '#231d1a'

function Face({ closed, mouth = 'small' }: { closed: boolean; mouth?: MouthStyle }) {
  const eyes = [100 - EYE_DX, 100 + EYE_DX]
  const my = EYE_Y + 9
  return (
    <g>
      {[100 - EYE_DX - 20, 100 + EYE_DX + 20].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={EYE_Y + 13} rx="14" ry="9" fill="#f7a9b8" />
          <path d={`M${x - 8} ${EYE_Y + 17}l4 -8M${x - 2} ${EYE_Y + 17}l4 -8M${x + 4} ${EYE_Y + 17}l4 -8`} stroke="#e0738a" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
      {eyes.map((x) =>
        closed ? (
          <path key={x} d={`M${x - 7} ${EYE_Y + 1}q7 -6 14 0`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        ) : (
          <g key={x}>
            <circle cx={x} cy={EYE_Y} r="7.4" fill={INK} />
            <circle cx={x + 2.3} cy={EYE_Y - 2.4} r="2.3" fill="#ffffff" />
          </g>
        ),
      )}
      {mouth === 'open' || !closed ? (
        mouth === 'open' ? (
          <g stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M92 ${my}q4 4 8 0q4 4 8 0`} fill="none" />
            <path d={`M93.5 ${my + 2}Q93 ${my + 13} 100 ${my + 13}Q107 ${my + 13} 106.5 ${my + 2}Q100 ${my + 4} 93.5 ${my + 2}Z`} fill="#f58c9c" />
          </g>
        ) : (
          <path d={`M92 ${my}q4 4 8 0q4 4 8 0`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        )
      ) : (
        <path d={`M93 ${my}q3.5 3 7 0q3.5 3 7 0`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      )}
    </g>
  )
}

/** 부모 SVG 안에 넣을 수 있는 캐릭터 도형 (좌표계 200x220, 발바닥 y≈209, 가로 중심 x=100). */
export function ShadowFigure({ ears = 'nub', color = '#77767f', earColor = null, glow = null, prop = null, face = false, mouth = 'small' }: FigureProps) {
  const ear = EARS[ears]
  const parts = face ? [MOCHI, ...MOCHI_FEET, MOCHI_ARM_L, MOCHI_ARM_R] : [BODY, ARM_L, ARM_R]
  const uid = useId()
  // 발현 후에는 선을 조금 가늘게 하고 손으로 그린 듯 살짝 흔들리게 한다
  const line = face ? 10 : 8
  return (
    <g filter={face ? `url(#wob${uid})` : undefined}>
      {face && (
        <defs>
          <filter id={`wob${uid}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="2.6" />
          </filter>
        </defs>
      )}
      {/* 귀 (머리 뒤) */}
      <g fill={earColor ?? color} stroke={face ? INK : '#3b302a'} strokeWidth={face ? 5 : 4} strokeLinejoin="round" strokeLinecap="round">
        <path d={ear.left} />
        <path d={ear.right ?? mirror(ear.left)} />
      </g>
      {/* 외곽선 층 */}
      <g fill={face ? INK : '#3b302a'} stroke={face ? INK : '#3b302a'} strokeWidth={line} strokeLinejoin="round">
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
      {face && <Face closed={face === 'closed'} mouth={mouth} />}
      {prop && (face ? <g transform="translate(0 10)"><Prop id={prop} /></g> : <Prop id={prop} />)}
    </g>
  )
}

export function ShadowCharacter({ size = 200, ...rest }: FigureProps & { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label="그림자 캐릭터">
      <ellipse cx="100" cy="210" rx="44" ry="6" fill="#3b302a" opacity="0.15" />
      <g className="motion-safe:animate-[breathe_4s_ease-in-out_infinite]" style={{ transformOrigin: '100px 208px' }}>
        <ShadowFigure {...rest} />
      </g>
      <style>{`@keyframes breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.012)}}`}</style>
    </svg>
  )
}
