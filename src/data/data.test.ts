import { describe, expect, it } from 'vitest'
import { activities, archetypes, events, foods, items, luckyDrops, weathers } from './index'

const all = { activities, archetypes, events, foods, items, luckyDrops, weathers }

describe('마스터 데이터', () => {
  it('기획서 06의 레코드 수와 맞는다', () => {
    expect(activities).toHaveLength(8)
    expect(foods).toHaveLength(10)
    expect(luckyDrops).toHaveLength(6)
    expect(items).toHaveLength(6)
    expect(weathers).toHaveLength(4)
    expect(events).toHaveLength(13)
    expect(archetypes).toHaveLength(6)
  })

  it('테이블마다 id가 겹치지 않는다', () => {
    for (const [name, rows] of Object.entries(all)) {
      const ids = rows.map((r) => r.id)
      expect(new Set(ids).size, name).toBe(ids.length)
    }
  })

  it('취향 시드 대상 필드 음식은 9종이다', () => {
    expect(foods.filter((f) => f.tasteEligible)).toHaveLength(9)
  })

  it('가중치 합이 100이다', () => {
    expect(weathers.reduce((s, w) => s + w.weight, 0)).toBe(100)
    expect(luckyDrops.reduce((s, d) => s + d.weight, 0)).toBe(100)
  })

  it('이벤트 자동 선택지는 실제 선택지를 가리킨다', () => {
    for (const ev of events) {
      if (ev.autoDefaultChoiceId === null || ev.autoDefaultChoiceId === 'TOP_TRAIT') continue
      expect(ev.choices.map((c) => c.id), ev.id).toContain(ev.autoDefaultChoiceId)
    }
  })

  it('이벤트 트리거의 활동·날씨 id가 존재한다', () => {
    const actIds = new Set(activities.map((a) => a.id))
    const wthIds = new Set(weathers.map((w) => w.id))
    for (const ev of events) {
      for (const a of ev.trigger.activities ?? []) expect(actIds.has(a), `${ev.id} ${a}`).toBe(true)
      for (const w of ev.trigger.weathers ?? []) expect(wthIds.has(w), `${ev.id} ${w}`).toBe(true)
    }
  })

  it('화면에 나오는 문구에 원작 고유명이나 메타 명칭이 없다', () => {
    const text = JSON.stringify(all)
    for (const banned of ['치이카와', '하치와레', '우사기', '갑옷씨', '로우', '키메라']) {
      expect(text, banned).not.toContain(banned)
    }
  })
})
