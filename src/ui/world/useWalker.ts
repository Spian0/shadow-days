import { useEffect, useRef, useState } from 'react'
import { SPOTS, type Pose } from './layout'

const SPEED = 70 // SVG 단위/초
const STROLL_SPEED = 40

interface Walker {
  x: number
  dir: 1 | -1
  moving: boolean
}

/**
 * 심즈처럼 캐릭터를 목적지까지 걸어가게 하고, 도착하면 그 장소 안에서 가끔 자리를 옮긴다.
 * 게임 상태와 무관하게 화면이 켜져 있는 동안 계속 움직인다.
 */
export function useWalker(locationId: string, pose: Pose, reducedMotion: boolean): Walker {
  const spot = SPOTS[locationId] ?? SPOTS.LOC_HIDEOUT
  const [w, setW] = useState<Walker>({ x: spot.x, dir: 1, moving: false })
  const target = useRef(spot.x)
  const pauseUntil = useRef(0)
  const state = useRef(w)

  // 장소가 바뀌면 새 목적지로 출발
  useEffect(() => {
    target.current = spot.x
    pauseUntil.current = 0
  }, [spot.x])

  useEffect(() => {
    if (reducedMotion) return
    let raf = 0
    let last = performance.now()
    const loop = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000)
      last = t
      const cur = state.current
      const dx = target.current - cur.x
      const speed = pose === 'stroll' ? STROLL_SPEED : SPEED
      if (Math.abs(dx) > 1) {
        const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt)
        state.current = { x: cur.x + step, dir: dx > 0 ? 1 : -1, moving: true }
        setW(state.current)
      } else {
        if (cur.moving) {
          state.current = { ...cur, moving: false }
          setW(state.current)
          pauseUntil.current = t + (pose === 'stroll' ? 2000 + Math.random() * 3000 : 8000 + Math.random() * 12000)
        }
        // 도착 후 잠시 머물다가 장소 안에서 다른 자리로 이동
        const range = pose === 'sleep' ? 0 : pose === 'stroll' ? Math.max(spot.wander, 150) : spot.wander
        if (range > 0 && t > pauseUntil.current && pauseUntil.current !== 0) {
          target.current = spot.x + (Math.random() * 2 - 1) * range
          pauseUntil.current = 0
        } else if (range > 0 && pauseUntil.current === 0 && !cur.moving) {
          pauseUntil.current = t + 3000
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [pose, spot.x, spot.wander, reducedMotion])

  // 움직임 줄이기 설정이면 걷지 않고 바로 그 자리에 둔다
  if (reducedMotion) return { x: spot.x, dir: 1, moving: false }
  return w
}
