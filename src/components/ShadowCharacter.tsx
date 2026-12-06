// 임시 캐릭터: 이름 없는 그림자. 나중에 실제 그림으로 교체.
// 동그랗고 통통한 몸, 짧은 팔다리, 땅에 서 있다. 귀는 항상 있고, 단계·개성에 따라 모양이 바뀐다.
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

interface FigureProps {
  ears?: EarShape
  color?: string
}

/** 부모 SVG 안에 넣을 수 있는 캐릭터 도형 (좌표계 200x220, 발바닥 y≈209, 가로 중심 x=100). */
export function ShadowFigure({ ears = 'nub', color = '#77767f' }: FigureProps) {
  const ear = EARS[ears]
  const parts = [BODY, ARM_L, ARM_R]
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
