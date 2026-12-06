import { describe, expect, it } from 'vitest'
import { appearanceOf, archiveEntryOf, chooseStory, collectionBonusOf, dominantAxis, judgeArchetype, storyChoices, SELF_EVENT_GRACE_MS } from './growth'
import { simulateElapsed, simulateSlot, slotStartOf } from './simulate'
import { createRun, type RunState } from './state'
import { fill, josa } from './voice'

const t = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m).getTime()
const DAY = 24 * 60 * 60 * 1000

function newRun(id = 'growth-run', at = t(3, 7)) {
  return createRun(id, at, slotStartOf(at))
}

function withTraits(s: RunState, traits: Partial<RunState['growth']['traits']>): RunState {
  return { ...s, growth: { ...s.growth, traits: { ...s.growth.traits, ...traits } } }
}

describe('개성 판정 (기획서 04 §3)', () => {
  it('1위가 2위보다 20% 이상 높으면 그 축의 개성', () => {
    const s = withTraits(newRun(), { diligence: 60, bravery: 49, curiosity: 30, sensitivity: 10 })
    expect(dominantAxis(s.growth.traits)).toBe('diligence')
    expect(judgeArchetype(s).id).toBe('P01')
  })

  it('격차가 20% 미만이면 균형형', () => {
    const s = withTraits(newRun(), { diligence: 60, bravery: 55, curiosity: 30, sensitivity: 10 })
    expect(judgeArchetype(s).id).toBe('P05')
  })

  it('히든 조건을 채우고 E를 고르면 밤안개 개성', () => {
    let s = withTraits(newRun(), { diligence: 80, bravery: 25, sensitivity: 20 })
    s = { ...s, growth: { ...s.growth, ominousOrAllNightCount: 3, eveChoiceId: 'E' } }
    expect(judgeArchetype(s).id).toBe('P06')
    // 조건 미달이면 일반 판정
    s = { ...s, growth: { ...s.growth, ominousOrAllNightCount: 2 } }
    expect(judgeArchetype(s).id).toBe('P01')
  })
})

describe('성장 이야기', () => {
  it('단계 1에 들어가면 물웅덩이 이야기가 대기하고, 답하면 선명도가 오른다', () => {
    let s = newRun()
    s = { ...s, growth: { ...s.growth, clarity: 29 } }
    s = simulateSlot(s, t(3, 6))
    expect(s.growth.stage).toBe(1)
    expect(s.growth.pendingStory?.id).toBe('EV_SELF_01')
    const before = s.growth.clarity
    const r = chooseStory(s, 'B', t(3, 13))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.state.growth.clarity).toBe(before + 5)
    expect(r.state.growth.traits.sensitivity).toBe(s.growth.traits.sensitivity + 3)
    expect(r.state.growth.pendingStory).toBeNull()
    expect(s.growth.pendingStory).not.toBeNull() // 원본 유지
  })

  it('물웅덩이 이야기에 오래 답하지 않으면 기본 선택으로 지나간다', () => {
    let s = newRun()
    s = { ...s, growth: { ...s.growth, clarity: 29 } }
    s = simulateSlot(s, t(3, 6))
    const since = s.growth.pendingStory!.since
    s = simulateElapsed(s, since + SELF_EVENT_GRACE_MS + 6 * 60 * 60 * 1000).state
    expect(s.growth.seenStories).toContain('EV_SELF_01')
  })

  it('선명도 85 이상, 단계 2에서 저녁이 끝나면 각성 전야가 찾아오고, 고르면 바로 각성한다', () => {
    let s = newRun()
    s = { ...s, growth: { ...s.growth, clarity: 90, stage: 2, seenStories: ['EV_SELF_01'], traits: { diligence: 40, bravery: 10, curiosity: 10, sensitivity: 10 } } }
    s = simulateSlot(s, t(3, 12))
    expect(s.growth.pendingStory).toBeNull()
    s = simulateSlot(s, t(3, 18))
    expect(s.growth.pendingStory?.id).toBe('EV_AWAKEN_EVE')
    expect(s.growth.clarity).toBeLessThanOrEqual(99)
    expect(storyChoices(s, 'EV_AWAKEN_EVE').map((c) => c.id)).toEqual(['A', 'B', 'C', 'D'])
    const r = chooseStory(s, 'A', t(3, 23, 30))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.state.growth.stage).toBe(3)
    expect(r.state.growth.clarity).toBe(100)
    expect(r.state.growth.archetypeId).toBe('P01')
    expect(r.state.growth.cutsceneSeen).toBe(false)
  })

  it('히든 조건을 채우면 각성 전야에 다섯 번째 선택지가 보인다', () => {
    let s = newRun()
    s = { ...s, growth: { ...s.growth, ominousOrAllNightCount: 4, traits: { diligence: 0, bravery: 30, curiosity: 0, sensitivity: 20 } } }
    expect(storyChoices(s, 'EV_AWAKEN_EVE').map((c) => c.id)).toContain('E')
  })
})

describe('발현 후', () => {
  function awakened(id: string): RunState {
    const s = newRun()
    return { ...s, growth: { ...s.growth, stage: 3, clarity: 100, archetypeId: id, awakenedAt: t(3, 7) } }
  }

  it('성실한 제초꾼은 풀뽑기 체력 소모가 줄어든다', () => {
    const plain = newRun()
    const p01 = awakened('P01')
    const a = simulateSlot(plain, t(3, 12))
    const b = simulateSlot(p01, t(3, 12))
    expect(b.stats.stamina).toBeGreaterThanOrEqual(a.stats.stamina)
  })

  it('겉모습: 단계 0은 작은 귀의 회색, 발현 후에는 개성 색과 귀', () => {
    expect(appearanceOf(newRun())).toMatchObject({ ears: 'nub', glow: null })
    expect(appearanceOf(awakened('P04'))).toMatchObject({ ears: 'droopy', color: '#FBFDFF', earColor: '#D6E6F5' })
    const s2 = withTraits({ ...newRun(), growth: { ...newRun().growth, stage: 2 } }, { bravery: 30 })
    expect(appearanceOf(s2)).toMatchObject({ ears: 'pointy', glow: '#F4A79D' })
  })

  it('말투가 개성에 맞게 바뀐다', () => {
    const s = simulateElapsed(awakened('P02'), t(5, 6)).state
    expect(s.log.some((l) => l.text.includes('오늘도 잘 버텼다!'))).toBe(true)
  })

  it('기억의 책장 기록과 수집 보너스', () => {
    const e = archiveEntryOf(awakened('P03'))
    expect(e?.archetypeId).toBe('P03')
    expect(archiveEntryOf(newRun())).toBeNull()
    expect(collectionBonusOf([e!, e!, { ...e!, archetypeId: 'P01' }])).toBeCloseTo(0.04)
  })
})

describe('조사', () => {
  it('받침에 맞춰 조사를 붙인다', () => {
    expect(josa('라면', '을')).toBe('라면을')
    expect(josa('들풀빵', '이')).toBe('들풀빵이')
    expect(josa('네잎클로버', '이')).toBe('네잎클로버가')
    expect(fill('{food:은} 맛있다', { food: '주먹밥' })).toBe('주먹밥은 맛있다')
  })
})

describe('밸런스: 이야기에 답하며 자동 진행', () => {
  it('평균 5~9일 사이에 개성이 발현한다', () => {
    const days: number[] = []
    for (let i = 0; i < 20; i++) {
      let s = newRun(`awaken-${i}`)
      s.routine = {
        morning: { activityId: 'ACT_EAT_FIELD' },
        day: { activityId: 'ACT_WEED' },
        evening: { activityId: 'ACT_WALK' },
        night: { activityId: 'ACT_SLEEP' },
      }
      let d = 0
      while (s.growth.stage < 3 && d < 20) {
        d++
        s = simulateElapsed(s, t(3, 6) + d * DAY).state
        if (s.growth.pendingStory) {
          const r = chooseStory(s, 'A', t(3, 6) + d * DAY)
          if (r.ok) s = r.state
        }
      }
      days.push(d)
    }
    const avg = days.reduce((a, b) => a + b, 0) / days.length
    expect(avg).toBeGreaterThanOrEqual(5)
    expect(avg).toBeLessThanOrEqual(9)
  })
})
