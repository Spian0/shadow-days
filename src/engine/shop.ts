import { foods, items } from '../data'
import { rngFor, pickOne } from './rng'
import type { RunState } from './state'

export type BuyResult = { ok: true; state: RunState } | { ok: false; reason: 'unknown' | 'money' | 'owned' }

/** 잡화점 구매. 영구 도구는 회차당 1번, 소모품은 횟수만큼 쌓인다. */
export function buyItem(prev: RunState, itemId: string): BuyResult {
  const item = items.find((i) => i.id === itemId)
  if (!item) return { ok: false, reason: 'unknown' }
  if (item.type === 'run_permanent' && prev.inventory.permanentTools.includes(itemId)) return { ok: false, reason: 'owned' }
  if (prev.stats.money < item.price) return { ok: false, reason: 'money' }
  const s = structuredClone(prev)
  s.stats.money -= item.price
  if (item.type === 'run_permanent') s.inventory.permanentTools.push(itemId)
  else s.inventory.consumables[itemId] = (s.inventory.consumables[itemId] ?? 0) + item.charges
  return { ok: true, state: s }
}

export type SnackResult = { ok: true; state: RunState; foodId: string } | { ok: false; reason: 'none' | 'all_known' }

/** 소문 잡담 간식: 아직 모르는 (희귀 제외) 음식 소문 하나를 바로 듣는다. */
export function shareRumorSnack(prev: RunState, now: number): SnackResult {
  if ((prev.inventory.consumables.IT_RUMOR_SNACK ?? 0) <= 0) return { ok: false, reason: 'none' }
  const known = new Set(prev.foods.unlockedRumors)
  const pool = foods.filter((f) => f.sourceType === 'rumor' && !f.rare && !known.has(f.id))
  if (!pool.length) return { ok: false, reason: 'all_known' }
  const s = structuredClone(prev)
  s.inventory.consumables.IT_RUMOR_SNACK -= 1
  const f = pickOne(pool, rngFor(s.runId, 'snack', String(now)))
  s.foods.unlockedRumors.push(f.id)
  s.growth.clarity = Math.min(s.growth.eveChoiceId ? 100 : 99, s.growth.clarity + 3)
  s.growth.traits.curiosity += 2
  return { ok: true, state: s, foodId: f.id }
}
