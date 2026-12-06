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
      return <path {...line} d="M60 56C78 26 122 26 140 56C126 50 112 48 100 50C88 48 74 50 60 56Z" fill="#e6f0fa" />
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

// 발현 후 얼굴. 원작 풍의 비율을 따른다:
// 세로로 긴 까만 눈을 머리 가운데보다 조금 아래에 넓게 벌려 두고, 위쪽에 큰 하이라이트 하나와 작은 점 하나.
// 볼터치는 눈 바깥 아래에 분홍 타원과 짧은 사선 세 줄. 입은 두 눈 사이 조금 아래에 아주 작게.
const EYE_Y = 110
const EYE_DX = 30
const INK = '#3b302a'

function Face({ closed, mouth = 'small' }: { closed: boolean; mouth?: MouthStyle }) {
  const eyes = [100 - EYE_DX, 100 + EYE_DX]
  return (
    <g>
      {eyes.map((x) =>
        closed ? (
          <path key={x} d={`M${x - 8} ${EYE_Y}q8 7 16 0`} fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        ) : (
          <g key={x}>
            <ellipse cx={x} cy={EYE_Y} rx="8.4" ry="11.4" fill={INK} />
            <ellipse cx={x + 2} cy={EYE_Y - 4.5} rx="3.6" ry="4" fill="#fffdf7" />
            <circle cx={x - 3} cy={EYE_Y + 5} r="1.5" fill="#fffdf7" />
          </g>
        ),
      )}
      {/* 볼터치 */}
      {[100 - EYE_DX - 15, 100 + EYE_DX + 15].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={EYE_Y + 17} rx="11" ry="6.5" fill="#f6a8a4" opacity="0.55" />
          <path d={`M${x - 6} ${EYE_Y + 21}l3 -7M${x - 1} ${EYE_Y + 21}l3 -7M${x + 4} ${EYE_Y + 21}l3 -7`} stroke="#e98c86" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      ))}
      {/* 입 */}
      {mouth === 'open' ? (
        <g>
          <path d={`M93.5 ${EYE_Y + 9}Q100 ${EYE_Y + 20} 106.5 ${EYE_Y + 9}Z`} fill={INK} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          <path d={`M96.5 ${EYE_Y + 14.5}Q100 ${EYE_Y + 11.5} 103.5 ${EYE_Y + 14.5}Q100 ${EYE_Y + 18} 96.5 ${EYE_Y + 14.5}Z`} fill="#f08f8a" />
        </g>
      ) : (
        <path d={`M96 ${EYE_Y + 10}q4 4 8 0`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      )}
    </g>
  )
}

/** 부모 SVG 안에 넣을 수 있는 캐릭터 도형 (좌표계 200x220, 발바닥 y≈209, 가로 중심 x=100). */
export function ShadowFigure({ ears = 'nub', color = '#77767f', glow = null, prop = null, face = false, mouth = 'small' }: FigureProps) {
  const ear = EARS[ears]
  const parts = [BODY, ARM_L, ARM_R]
  const uid = useId()
  return (
    <g>
      {/* 귀 (머리 뒤) */}
      <g fill={color} stroke="#3b302a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d={ear.left} />
        <path d={ear.right ?? mirror(ear.left)} />
      </g>
      {/* 외곽선 층 */}
      <g fill="#3b302a" stroke="#3b302a" strokeWidth="8" strokeLinejoin="round">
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
      {prop && <Prop id={prop} />}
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
