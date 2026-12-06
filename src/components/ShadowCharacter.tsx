// 임시 캐릭터: 이름 없는 그림자 (Stage 0). 나중에 실제 그림으로 교체.
export function ShadowCharacter({ size = 160 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label="이름 없는 그림자">
      <ellipse cx="80" cy="146" rx="42" ry="7" fill="#3b302a" opacity="0.12" />
      <g className="motion-safe:animate-[bob_3s_ease-in-out_infinite]" style={{ transformOrigin: '80px 140px' }}>
        <path
          d="M80 34c-30 0-50 24-50 56 0 30 20 50 50 50s50-20 50-50c0-32-20-56-50-56z"
          fill="#2a2a2e"
          stroke="#3b302a"
          strokeWidth="3"
        />
        <ellipse cx="66" cy="88" rx="3" ry="4" fill="#fffdf7" opacity="0.55" />
        <ellipse cx="94" cy="88" rx="3" ry="4" fill="#fffdf7" opacity="0.55" />
      </g>
      <style>{`@keyframes bob{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(-4px) scaleY(1.02)}}`}</style>
    </svg>
  )
}
