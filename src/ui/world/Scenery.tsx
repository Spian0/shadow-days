import { memo } from 'react'
import { GROUND, WORLD_H, WORLD_W } from './layout'

const INK = '#3b302a'
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

function Tuft({ x, s = 1 }: { x: number; s?: number }) {
  return <path d={`M${x} ${GROUND}l${-4 * s} ${-12 * s}M${x} ${GROUND}l0 ${-15 * s}M${x} ${GROUND}l${4 * s} ${-12 * s}`} {...line} strokeWidth={2} fill="none" />
}

function Tree({ x, h = 1 }: { x: number; h?: number }) {
  return (
    <g>
      <rect x={x - 6} y={GROUND - 50 * h} width={12} height={50 * h} fill="#a98a6d" {...line} />
      <circle cx={x} cy={GROUND - 70 * h} r={34 * h} fill="#b9d6a8" {...line} />
      <circle cx={x - 22 * h} cy={GROUND - 52 * h} r={20 * h} fill="#b9d6a8" {...line} />
    </g>
  )
}

/** 움직이지 않는 배경: 땅, 건물, 나무, 풀. 시간대 색은 World에서 덧씌운다. */
export const Scenery = memo(function Scenery({ night }: { night: boolean }) {
  const win = night ? '#ffe9a8' : '#fffdf7'
  return (
    <g>
      {/* 먼 언덕 */}
      <path d={`M0 ${GROUND - 40}C300 ${GROUND - 90} 600 ${GROUND - 30} 900 ${GROUND - 70}S1500 ${GROUND - 40} ${WORLD_W} ${GROUND - 80}V${GROUND}H0Z`} fill="#d8ebd1" opacity="0.7" />
      {/* 땅 */}
      <rect x={0} y={GROUND} width={WORLD_W} height={WORLD_H - GROUND} fill="#e5f4e4" />
      <line x1={0} y1={GROUND} x2={WORLD_W} y2={GROUND} {...line} />
      <path d={`M0 ${GROUND + 26}H${WORLD_W}`} stroke="#c9b9a6" strokeWidth={10} strokeLinecap="round" opacity="0.5" />

      {/* 아지트 */}
      <g>
        <path d={`M90 ${GROUND}V${GROUND - 60}C90 ${GROUND - 110} 290 ${GROUND - 110} 290 ${GROUND - 60}V${GROUND}Z`} fill="#efe2cf" {...line} />
        <path d={`M170 ${GROUND}V${GROUND - 44}a20 20 0 0 1 40 0V${GROUND}`} fill="#c9a98a" {...line} />
        <circle cx={128} cy={GROUND - 62} r={11} fill={win} {...line} />
        <rect x={232} y={GROUND - 16} width={46} height={14} rx={6} fill="#bfd8ee" {...line} />
      </g>

      {/* 초원 */}
      {[380, 420, 470, 520, 600, 650, 700, 740, 455, 690].map((x, i) => (
        <Tuft key={x} x={x} s={i % 3 === 0 ? 1.2 : 0.9} />
      ))}
      <circle cx={505} cy={GROUND - 6} r={4} fill="#f4a79d" {...line} strokeWidth={2} />
      <circle cx={630} cy={GROUND - 5} r={4} fill="#f7e3a1" {...line} strokeWidth={2} />
      <ellipse cx={760} cy={GROUND - 8} rx={26} ry={10} fill="#d9d4cc" {...line} />

      {/* 노동소 */}
      <g>
        <rect x={900} y={GROUND - 120} width={180} height={120} fill="#f9eeda" {...line} />
        <path d={`M888 ${GROUND - 118}L990 ${GROUND - 160}L1092 ${GROUND - 118}Z`} fill="#d9a77f" {...line} />
        <rect x={950} y={GROUND - 112} width={80} height={24} rx={6} fill="#fffdf7" {...line} />
        <text x={990} y={GROUND - 94} textAnchor="middle" fontSize={15} fontWeight={700} fill={INK}>노동소</text>
        <rect x={912} y={GROUND - 72} width={26} height={22} fill={win} {...line} />
        <rect x={1042} y={GROUND - 72} width={26} height={22} fill={win} {...line} />
        {/* 작업대 */}
        <rect x={1005} y={GROUND - 36} width={64} height={8} fill="#c9a98a" {...line} />
        <path d={`M1012 ${GROUND - 28}V${GROUND}M1062 ${GROUND - 28}V${GROUND}`} {...line} />
      </g>

      {/* 라면집 */}
      <g>
        <rect x={1220} y={GROUND - 110} width={160} height={110} fill="#f9ece7" {...line} />
        <rect x={1210} y={GROUND - 124} width={180} height={18} fill="#f4a79d" {...line} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={1236 + i * 26} y={GROUND - 104} width={22} height={34} fill={i % 2 ? '#fffdf7' : '#e88f83'} {...line} strokeWidth={2} />
        ))}
        <text x={1300} y={GROUND - 110} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>라면</text>
        <path d={`M1352 ${GROUND - 140}c-6-8 6-12 0-20M1364 ${GROUND - 140}c-6-8 6-12 0-20`} stroke="#9aa0a8" strokeWidth={2} fill="none" opacity="0.7" />
        <rect x={1250} y={GROUND - 30} width={100} height={10} fill="#c9a98a" {...line} />
      </g>

      {/* 숲 외곽 */}
      <rect x={1460} y={GROUND - 4} width={340} height={4} fill="#b9d6a8" />
      <Tree x={1500} h={1.1} />
      <Tree x={1700} h={1.3} />
      <Tree x={1780} h={0.9} />
      <Tree x={1560} h={0.8} />
    </g>
  )
})
