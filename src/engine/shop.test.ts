import { describe, expect, it } from 'vitest'
import { buyItem, shareRumorSnack } from './shop'
import { createRun } from './state'

const run = () => {
  const s = createRun('shop-test', 0, 0)
  s.stats.money = 3000
  return s
}

describe('잡화점', () => {
  it('영구 도구를 사면 돈이 빠지고 다시 살 수 없다', () => {
    const r = buyItem(run(), 'IT_GLOVES')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.state.stats.money).toBe(1800)
    expect(r.state.inventory.permanentTools).toContain('IT_GLOVES')
    expect(buyItem(r.state, 'IT_GLOVES')).toEqual({ ok: false, reason: 'owned' })
  })

  it('소모품은 횟수만큼 쌓인다', () => {
    const a = buyItem(run(), 'IT_UMBRELLA')
    if (!a.ok) throw new Error()
    const b = buyItem(a.state, 'IT_UMBRELLA')
    if (!b.ok) throw new Error()
    expect(b.state.inventory.consumables.IT_UMBRELLA).toBe(6)
  })

  it('돈이 모자라면 살 수 없다', () => {
    const s = run()
    s.stats.money = 100
    expect(buyItem(s, 'IT_CUSHION')).toEqual({ ok: false, reason: 'money' })
  })

  it('소문 간식을 쓰면 모르는 소문 하나를 듣는다', () => {
    const b = buyItem(run(), 'IT_RUMOR_SNACK')
    if (!b.ok) throw new Error()
    const r = shareRumorSnack(b.state, 1)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.state.foods.unlockedRumors).toEqual([r.foodId])
    expect(r.state.inventory.consumables.IT_RUMOR_SNACK).toBe(0)
    expect(shareRumorSnack(r.state, 2)).toEqual({ ok: false, reason: 'none' })
  })
})
