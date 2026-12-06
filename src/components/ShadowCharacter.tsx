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

export function ShadowCharacter({
  size = 200,
  ears = 'nub',
  color = '#4a4a50',
}: {
  size?: number
  ears?: EarShape
  color?: string
}) {
  const ear = EARS[ears]
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label="그림자 캐릭터">
      <ellipse cx="100" cy="208" rx="46" ry="7" fill="#3b302a" opacity="0.15" />
      <g
        className="motion-safe:animate-[breathe_4s_ease-in-out_infinite]"
        style={{ transformOrigin: '100px 205px' }}
        fill={color}
        stroke="#3b302a"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* 귀 */}
        <path d={ear.left} />
        <path d={ear.right ?? mirror(ear.left)} />
        {/* 다리 */}
        <path d="M78 186c-1 8 0 16 2 19 3 3 9 3 11 0 2-3 2-10 1-17" />
        <path d="M108 188c-1 7-1 14 1 17 2 3 8 3 11 0 2-3 3-11 2-19" />
        {/* 몸 */}
        <path d="M100 32c-46 0-74 32-74 78 0 34 14 60 36 74 12 7 24 9 38 9s26-2 38-9c22-14 36-40 36-74 0-46-28-78-74-78z" />
        {/* 팔 */}
        <path d="M36 146c-8 3-13 10-12 15 3 4 10 3 16-2" />
        <path d="M164 146c8 3 13 10 12 15-3 4-10 3-16-2" />
      </g>
      <g fill="#fffdf7" opacity="0.3">
        <ellipse cx="82" cy="100" rx="3" ry="4" />
        <ellipse cx="118" cy="100" rx="3" ry="4" />
      </g>
      <style>{`@keyframes breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.015)}}`}</style>
    </svg>
  )
}
