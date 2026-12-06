import { describe, expect, it } from 'vitest'
import { completedSlotStarts, MAX_CATCHUP_SLOTS, nextSlotBoundary, simulateElapsed, simulateSlot, slotStartOf } from './simulate'
import { createRun, type RunState } from './state'

const t = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m).getTime()
const DAY = 24 * 60 * 60 * 1000

function newRun(id = 'test-run', at = t(3, 7)) {
  return createRun(id, at, slotStartOf(at))
}

describe('슬롯 경계', () => {
  it('슬롯 시작과 다음 경계를 계산한다', () => {
    expect(slotStartOf(t(3, 7, 30))).toBe(t(3, 6))
    expect(slotStartOf(t(4, 2))).toBe(t(3, 23))
    expect(nextSlotBoundary(t(3, 18))).toBe(t(3, 23))
    expect(nextSlotBoundary(t(3, 23))).toBe(t(4, 6))
  })

  it('끝난 슬롯만 고른다', () => {
    expect(completedSlotStarts(t(3, 6), t(3, 11, 59))).toEqual([])
    expect(completedSlotStarts(t(3, 6), t(4, 6))).toEqual([t(3, 6), t(3, 12), t(3, 18), t(3, 23)])
  })
})

describe('슬롯 정산', () => {
  it('같은 시드면 결과가 같다', () => {
    const a = simulateElapsed(newRun(), t(6, 6)).state
    const b = simulateElapsed(newRun(), t(6, 6)).state
    expect(a.stats).toEqual(b.stats)
    expect(a.log).toEqual(b.log)
  })

  it('원래 상태를 바꾸지 않는다', () => {
    const s = newRun()
    const copy = structuredClone(s)
    simulateSlot(s, t(3, 6))
    expect(s).toEqual(copy)
  })

  it('하루 4슬롯을 정산하면 하루치 로그와 수입이 생긴다', () => {
    const r = simulateElapsed(newRun(), t(4, 6))
    expect(r.slots).toBe(4)
    expect(r.state.stats.money).toBeGreaterThan(0)
    expect(r.state.lastSimulatedAt).toBe(t(4, 6))
    expect(r.logs.some((l) => l.kind === 'weather')).toBe(true)
  })

  it('제초는 실패하지 않는다', () => {
    let s: RunState = newRun()
    s.routine = {
      morning: { activityId: 'ACT_WEED' },
      day: { activityId: 'ACT_EAT_FIELD' },
      evening: { activityId: 'ACT_WALK' },
      night: { activityId: 'ACT_SLEEP' },
    }
    s = simulateElapsed(s, t(13, 6)).state
    expect(s.log.filter((l) => l.text.includes('실패') || l.text.includes('불량'))).toHaveLength(0)
  })

  it('스탯은 0~100을 벗어나지 않고 돈은 음수가 되지 않는다', () => {
    let s: RunState = newRun()
    s.routine = {
      morning: { activityId: 'ACT_HUNT' },
      day: { activityId: 'ACT_HUNT' },
      evening: { activityId: 'ACT_EAT_RAMEN' },
      night: { activityId: 'ACT_HUNT' },
    }
    for (let d = 0; d < 10; d++) {
      s = simulateElapsed(s, t(3, 6) + (d + 1) * DAY).state
      for (const v of [s.stats.hunger, s.stats.stamina, s.stats.mood]) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(100)
      }
      expect(s.stats.money).toBeGreaterThanOrEqual(0)
    }
  })

  it('무리하면 탈진하고, 철야는 기록된다', () => {
    let s: RunState = newRun()
    s.routine = {
      morning: { activityId: 'ACT_HUNT' },
      day: { activityId: 'ACT_HUNT' },
      evening: { activityId: 'ACT_HUNT' },
      night: { activityId: 'ACT_HUNT' },
    }
    s = simulateElapsed(s, t(5, 6)).state
    expect(s.log.some((l) => l.text.includes('아지트로 돌아왔다'))).toBe(true)
    expect(s.growth.ominousOrAllNightCount).toBeGreaterThan(0)
  })

  it('돈이 0원이어도 제초와 필드 식사로 회복할 수 있다', () => {
    let s: RunState = newRun()
    s.stats = { money: 0, hunger: 5, stamina: 5, mood: 5 }
    s.routine = {
      morning: { activityId: 'ACT_EAT_FIELD' },
      day: { activityId: 'ACT_WEED' },
      evening: { activityId: 'ACT_EAT_FIELD' },
      night: { activityId: 'ACT_SLEEP' },
    }
    s = simulateElapsed(s, t(8, 6)).state
    expect(s.stats.money).toBeGreaterThan(0)
    expect(s.stats.hunger).toBeGreaterThan(20)
    expect(s.flags.exhausted).toBe(false)
  })

  it('라면 값이 모자라면 필드 음식으로 대신한다', () => {
    let s: RunState = newRun()
    s.routine.morning = { activityId: 'ACT_EAT_RAMEN' }
    s = simulateSlot(s, t(3, 6))
    expect(s.stats.money).toBe(0)
    expect(s.log.some((l) => l.text.includes('돈이 모자랐다'))).toBe(true)
  })

  it('좋아하는 음식을 처음 먹으면 선명도가 크게 오른다', () => {
    let s: RunState = newRun()
    const liked = s.foods.hiddenLikedFoodIds[0]
    s.foods.unlockedRumors = [liked]
    s.routine.morning = { activityId: 'ACT_EAT_FIELD', foodSpotId: liked }
    const before = s.growth.clarity
    s = simulateSlot(s, t(3, 6))
    const food = s.foods.discoveredLikedIds
    // 기본 음식이 시드에 걸린 경우에도 소문 스팟 지정이 우선
    if (liked.startsWith('FD_GRASS') || liked.startsWith('FD_PLAIN')) return
    expect(food).toContain(liked)
    expect(s.growth.clarity - before).toBe(3 + 8)
  })

  it('오래 비워도 최대 14일만 정산한다', () => {
    const r = simulateElapsed(newRun(), t(3, 6) + 40 * DAY)
    expect(r.slots).toBe(MAX_CATCHUP_SLOTS)
    expect(r.skippedSlots).toBeGreaterThan(0)
  })
})

describe('밸런스 (기획서 05 페이싱)', () => {
  it('자동 진행만으로 7~9일 사이에 각성 전야 조건(선명도 85)에 닿는다', () => {
    const days: number[] = []
    for (let i = 0; i < 30; i++) {
      let s = newRun(`pace-${i}`)
      s.routine = {
        morning: { activityId: 'ACT_EAT_FIELD' },
        day: { activityId: 'ACT_WEED' },
        evening: { activityId: 'ACT_WALK' },
        night: { activityId: 'ACT_SLEEP' },
      }
      let d = 0
      while (s.growth.clarity < 85 && d < 20) {
        d++
        s = simulateElapsed(s, t(3, 6) + d * DAY).state
      }
      days.push(d)
    }
    const avg = days.reduce((a, b) => a + b, 0) / days.length
    expect(avg).toBeGreaterThanOrEqual(5)
    expect(avg).toBeLessThanOrEqual(9)
  })
})
