import { describe, expect, it } from 'vitest'
import { gameDateKey, slotAt, slotKey } from './time'

const at = (h: number, m = 0) => new Date(2026, 11, 3, h, m)

describe('시간 슬롯', () => {
  it('경계 시각을 올바른 슬롯으로 나눈다', () => {
    expect(slotAt(at(5, 59))).toBe('night')
    expect(slotAt(at(6))).toBe('morning')
    expect(slotAt(at(11, 59))).toBe('morning')
    expect(slotAt(at(12))).toBe('day')
    expect(slotAt(at(18))).toBe('evening')
    expect(slotAt(at(22, 59))).toBe('evening')
    expect(slotAt(at(23))).toBe('night')
    expect(slotAt(at(0))).toBe('night')
  })

  it('새벽은 전날 게임 날짜로 친다', () => {
    expect(gameDateKey(at(3))).toBe('2026-12-02')
    expect(gameDateKey(at(6))).toBe('2026-12-03')
    expect(slotKey(at(13))).toBe('2026-12-03_day')
  })
})
