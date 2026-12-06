// 임시 캐릭터: 이름 없는 그림자 (Stage 0).
// 땅에 서 있는 길쭉한 종 모양 몸, 짙은 회색 단색, 모자·장식 없음. 나중에 실제 그림으로 교체.
export function ShadowCharacter({ size = 180 }: { size?: number }) {
  return (
    <svg width={size * 0.8} height={size} viewBox="0 0 160 200" role="img" aria-label="이름 없는 그림자">
      <ellipse cx="80" cy="186" rx="40" ry="6" fill="#3b302a" opacity="0.15" />
      <g
        className="motion-safe:animate-[breathe_4s_ease-in-out_infinite]"
        style={{ transformOrigin: '80px 184px' }}
        fill="#4a4a50"
        stroke="#3b302a"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {/* 발 */}
        <path d="M60 176c-2 6 2 9 9 9s10-3 8-9" />
        <path d="M83 176c-2 6 1 9 8 9s11-3 9-9" />
        {/* 몸통 */}
        <path d="M54 178C40 160 37 128 45 104C51 80 57 42 80 42S109 80 115 104C123 128 120 160 106 178Z" />
        {/* 팔 */}
        <path d="M43 138c-9 3-14 10-11 15 4 3 10-1 14-6" />
        <path d="M117 138c9 3 14 10 11 15-4 3-10-1-14-6" />
      </g>
      <g fill="#fffdf7" opacity="0.35">
        <ellipse cx="68" cy="92" rx="2.6" ry="3.4" />
        <ellipse cx="92" cy="92" rx="2.6" ry="3.4" />
      </g>
      <style>{`@keyframes breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.015)}}`}</style>
    </svg>
  )
}
