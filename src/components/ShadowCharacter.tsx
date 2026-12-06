// 임시 캐릭터: 이름 없는 그림자 (Stage 0).
// 동그랗고 통통한 몸, 작은 둥근 귀, 짧은 팔다리, 짙은 회색 단색. 땅에 서 있다. 나중에 실제 그림으로 교체.
export function ShadowCharacter({ size = 200 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label="이름 없는 그림자">
      <ellipse cx="100" cy="208" rx="46" ry="7" fill="#3b302a" opacity="0.15" />
      <g
        className="motion-safe:animate-[breathe_4s_ease-in-out_infinite]"
        style={{ transformOrigin: '100px 205px' }}
        fill="#4a4a50"
        stroke="#3b302a"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* 귀 */}
        <path d="M52 44c-6-12 4-24 15-21 8 2 11 10 9 16" />
        <path d="M124 39c-2-6 1-14 9-16 11-3 21 9 15 21" />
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
