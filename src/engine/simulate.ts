import { activities, foods, items, luckyDrops, weathers } from '../data'
import type { Activity, Food, TimeSlot, TraitAxis, Weather } from '../data/types'
import { pickOne, pickWeighted, rngFor, type Rng } from './rng'
import { LOG_LIMIT, type LogEntry, type RunState } from './state'
import { SLOT_LABEL, SLOT_ORDER, SLOT_START_HOUR, gameDateKey, slotAt } from './time'
import { passiveAdd, passiveMul, queueStories } from './growth'
import { josa, line } from './voice'

// 기획서 03·05·09 수치
export const HUNGER_DECAY = 18
export const MAX_CATCHUP_SLOTS = 56 // 14일
export const LUCKY_DROP_BASE = 0.15
export const STAGE_THRESHOLDS = [30, 65] as const
export const CLARITY_CAP_BEFORE_EVE = 99
export const FIRST_LIKED_CLARITY = 8
export const NEW_RUMOR_CLARITY = 3

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v))
const activityById = new Map(activities.map((a) => [a.id, a]))
const foodById = new Map(foods.map((f) => [f.id, f]))
const weatherById = new Map(weathers.map((w) => [w.id, w]))

/** 슬롯 시작 시각 목록: (from, to] 구간에서 끝난 슬롯들의 시작 시각 */
export function completedSlotStarts(from: number, to: number): number[] {
  const out: number[] = []
  // from은 항상 슬롯 경계라고 가정하고, 다음 경계로 계속 전진
  let start = from
  for (;;) {
    const end = nextSlotBoundary(start)
    if (end > to) break
    out.push(start)
    start = end
  }
  return out
}

export function slotStartOf(t: number): number {
  const d = new Date(t)
  const slot = slotAt(d)
  const s = new Date(d)
  s.setMinutes(0, 0, 0)
  s.setHours(SLOT_START_HOUR[slot])
  if (slot === 'night' && d.getHours() < 6) s.setDate(s.getDate() - 1)
  return s.getTime()
}

export function nextSlotBoundary(slotStart: number): number {
  const d = new Date(slotStart)
  const slot = slotAt(d)
  const idx = SLOT_ORDER.indexOf(slot)
  const n = new Date(d)
  if (slot === 'night') {
    n.setDate(n.getDate() + 1)
    n.setHours(6, 0, 0, 0)
  } else {
    n.setHours(SLOT_START_HOUR[SLOT_ORDER[idx + 1]], 0, 0, 0)
  }
  return n.getTime()
}

function toolEffect(s: RunState, key: string): number {
  let v = 0
  for (const id of s.inventory.permanentTools) {
    const it = items.find((i) => i.id === id)
    for (const e of it?.effects ?? []) if (e.key === key) v += e.value
  }
  return v
}

interface SlotCtx {
  s: RunState
  at: number
  dateKey: string
  slot: TimeSlot
  weather: Weather
  rng: Rng
  /** 말투 고르기 전용. 결과 난수 흐름을 바꾸지 않도록 따로 둔다. */
  voiceRng: Rng
  logs: LogEntry[]
}

/** 비·흐림 날씨 보정. 마이페이스는 페널티 절반, 관찰자는 기분 페널티를 막는다. */
function weatherFor(s: RunState, w: Weather): Weather {
  const half = passiveMul(s, 'weather_penalty_mul')
  const shield = passiveAdd(s, 'bad_weather_shield') > 0
  if (half === 1 && !shield) return w
  const soften = (v: number, base: number) => base + (v - base) * half
  return {
    ...w,
    outdoorStaminaMul: soften(w.outdoorStaminaMul, 1),
    outdoorMoodAdd: shield ? Math.max(0, w.outdoorMoodAdd) : soften(w.outdoorMoodAdd, 0),
    moodRecoveryMul: shield ? Math.max(1, w.moodRecoveryMul) : soften(w.moodRecoveryMul, 1),
  }
}

function log(ctx: SlotCtx, kind: LogEntry['kind'], text: string) {
  ctx.logs.push({ at: ctx.at, dateKey: ctx.dateKey, slot: ctx.slot, kind, text })
}

function addMood(ctx: SlotCtx, delta: number) {
  const v = delta > 0 ? Math.round(delta * ctx.weather.moodRecoveryMul) : delta
  ctx.s.stats.mood = clamp(ctx.s.stats.mood + v)
}

function addTrait(ctx: SlotCtx, axis: TraitAxis, v: number) {
  ctx.s.growth.traits[axis] += v
}

function addClarity(ctx: SlotCtx, v: number) {
  const cap = ctx.s.growth.eveChoiceId ? 100 : CLARITY_CAP_BEFORE_EVE
  ctx.s.growth.clarity = Math.min(cap, ctx.s.growth.clarity + v)
}

function consumeUmbrella(ctx: SlotCtx): boolean {
  const n = ctx.s.inventory.consumables.IT_UMBRELLA ?? 0
  if (n <= 0) return false
  ctx.s.inventory.consumables.IT_UMBRELLA = n - 1
  return true
}

function unlockRandomRumor(ctx: SlotCtx, allowRare: boolean): Food | null {
  const known = new Set(ctx.s.foods.unlockedRumors)
  const pool = foods.filter((f) => f.sourceType === 'rumor' && !known.has(f.id) && (allowRare || !f.rare))
  if (!pool.length) return null
  const f = pickOne(pool, ctx.rng)
  ctx.s.foods.unlockedRumors.push(f.id)
  addClarity(ctx, NEW_RUMOR_CLARITY)
  addTrait(ctx, 'curiosity', 2)
  log(ctx, 'discovery', `소문을 들었다. "${f.rumorText}"`)
  return f
}

function eatFood(ctx: SlotCtx, food: Food) {
  const st = ctx.s.stats
  st.hunger = clamp(st.hunger + food.hunger)
  const liked = ctx.s.foods.hiddenLikedFoodIds.includes(food.id)
  if (!ctx.s.foods.tastedFoodIds.includes(food.id)) ctx.s.foods.tastedFoodIds.push(food.id)
  let mood = food.fixedMood ?? (liked ? Math.round(food.likedMood * passiveMul(ctx.s, 'liked_mood_mul')) : 0)
  if (food.warm) mood = Math.round(mood * ctx.weather.warmMealMoodMul)
  addMood(ctx, mood)
  if (liked && !ctx.s.foods.discoveredLikedIds.includes(food.id)) {
    ctx.s.foods.discoveredLikedIds.push(food.id)
    addClarity(ctx, FIRST_LIKED_CLARITY)
    addTrait(ctx, 'curiosity', 4)
    log(ctx, 'discovery', line(ctx.s, 'likedFirst', { food: food.name, spot: food.spotName }, ctx.voiceRng))
  } else if (liked) {
    addTrait(ctx, 'curiosity', 1)
  }
  return liked
}

function runLabor(ctx: SlotCtx, act: Activity, hungry: boolean, depressed: boolean, overworked: boolean) {
  const { s, weather, rng } = ctx
  const st = s.stats
  const rainy = weather.id === 'WTH_RAINY'
  const umbrella = act.outdoor && rainy ? consumeUmbrella(ctx) : false

  let staminaCost = -act.stamina
  if (act.outdoor && !umbrella) staminaCost *= weather.outdoorStaminaMul
  if (hungry) staminaCost *= 1.2
  if (act.id === 'ACT_WEED') staminaCost -= toolEffect(s, 'weed_stamina_save')
  staminaCost *= passiveMul(s, 'labor_stamina_mul')
  staminaCost = Math.round(staminaCost)

  let reward = act.rewardMoney
  if (act.id === 'ACT_STICKER') reward *= weather.stickerBonusMul
  if (act.id === 'ACT_HUNT') reward *= weather.huntRewardMul * passiveMul(s, 'hunt_reward_mul')
  if (hungry) reward *= 0.8
  if (depressed) reward *= 0.85

  let failRate = act.failRate
  if (act.id === 'ACT_STICKER') failRate += toolEffect(s, 'sticker_fail_rate_add') + (overworked ? 0.2 : 0)
  if (act.id === 'ACT_HUNT') failRate += toolEffect(s, 'hunt_fail_rate_add') + weather.huntFailAdd + (overworked ? 0.25 : 0) - passiveAdd(s, 'hunt_success_add')
  failRate = clamp(failRate, 0, 0.95)

  const failed = act.failRate > 0 && rng() < failRate
  if (failed) {
    reward *= act.failRewardMul ?? 0
    staminaCost += -(act.failStamina ?? 0)
    addMood(ctx, act.failMood ?? 0)
  }

  st.stamina = clamp(st.stamina - staminaCost)
  st.money += Math.round(reward)
  addMood(ctx, act.mood + (act.outdoor && !umbrella ? weather.outdoorMoodAdd : 0))

  let text = failed
    ? act.id === 'ACT_HUNT'
      ? '토벌에 실패했다. 아무것도 받지 못했다.'
      : `${act.name}. 불량이 나서 일당이 깎였다. ${Math.round(reward)}원.`
    : `${act.name}. ${Math.round(reward)}원을 받았다.`
  if (failed) {
    const feel = line(s, 'laborFail', {}, ctx.voiceRng)
    if (feel) text += ` ${feel}`
  }

  if (act.id === 'ACT_WEED') {
    const dropRate =
      LUCKY_DROP_BASE +
      weather.weedDropAdd +
      toolEffect(s, 'weed_lucky_drop_add') +
      passiveAdd(s, 'weed_drop_add') +
      (weather.ominous ? passiveAdd(s, 'night_rare_bonus') : 0) +
      s.collectionBonus
    if (rng() < dropRate) {
      const d = pickWeighted(luckyDrops, rng)
      st.money += d.money
      addMood(ctx, d.mood)
      text += ` ${line(s, 'weedLucky', { drop: d.name, money: d.money }, ctx.voiceRng)}`
      if (d.grantsRumor) unlockRandomRumor(ctx, false)
    }
  }
  log(ctx, 'activity', text)
  return !failed
}

function runActivity(ctx: SlotCtx, act: Activity) {
  const { s, weather } = ctx
  const st = s.stats
  const hungry = st.hunger <= 20
  const depressed = st.mood <= 20
  const overworked = st.stamina <= 25

  switch (act.category) {
    case 'labor':
      runLabor(ctx, act, hungry, depressed, overworked)
      break
    case 'meal': {
      if (act.id === 'ACT_EAT_RAMEN') {
        const ramen = foodById.get('FD_RAMEN')!
        if (st.money >= ramen.cost) {
          st.money -= ramen.cost
          eatFood(ctx, ramen)
          log(ctx, 'activity', `라면집에서 라면을 먹었다. 따끈했다.`)
          break
        }
        log(ctx, 'activity', '라면집 앞까지 갔지만 돈이 모자랐다.')
      }
      const entry = s.routine[ctx.slot]
      const spot = entry.foodSpotId && s.foods.unlockedRumors.includes(entry.foodSpotId) ? foodById.get(entry.foodSpotId) : undefined
      const food = spot ?? pickOne(foods.filter((f) => f.sourceType === 'default'), ctx.rng)
      st.stamina = clamp(st.stamina + act.stamina)
      const wasKnown = s.foods.discoveredLikedIds.includes(food.id)
      const liked = eatFood(ctx, food)
      const base = `${food.spotName}에서 ${josa(food.name, '을')} 먹었다.`
      log(ctx, 'activity', liked && wasKnown ? `${base} ${line(s, 'likedAgain', { food: food.name, spot: food.spotName }, ctx.voiceRng)}` : `${base}${liked ? '' : ' 배가 찼다.'}`)
      break
    }
    case 'rest': {
      let stamina = act.stamina
      let mood = act.mood
      if (act.id === 'ACT_SLEEP') {
        stamina += toolEffect(s, 'sleep_stamina_add')
        mood += toolEffect(s, 'sleep_mood_add')
        if (s.flags.tiredDebuff) stamina = Math.round(stamina * 0.5)
      }
      st.stamina = clamp(st.stamina + stamina)
      addMood(ctx, mood)
      log(ctx, 'activity', act.id === 'ACT_SLEEP' ? line(s, 'sleep', {}, ctx.voiceRng) : '잠깐 눈을 붙였다.')
      break
    }
    case 'leisure': {
      const umbrella = weather.id === 'WTH_RAINY' ? consumeUmbrella(ctx) : false
      st.stamina = clamp(st.stamina + act.stamina)
      addMood(ctx, act.mood + (umbrella ? 0 : weather.outdoorMoodAdd))
      log(ctx, 'activity', line(s, 'walk', {}, ctx.voiceRng))
      const rumorRate =
        (act.rumorChance ?? 0) +
        weather.walkRumorAdd +
        passiveAdd(s, 'rumor_rate_add') +
        (weather.ominous || ctx.slot === 'night' ? passiveAdd(s, 'night_rare_bonus') : 0) +
        s.collectionBonus
      if (ctx.rng() < rumorRate) unlockRandomRumor(ctx, !!weather.ominous)
      break
    }
  }
  if (hungry) addMood(ctx, -5)
}

function updateStage(ctx: SlotCtx) {
  const g = ctx.s.growth
  let stage = g.stage
  if (stage < 1 && g.clarity >= STAGE_THRESHOLDS[0]) stage = 1
  if (stage < 2 && g.clarity >= STAGE_THRESHOLDS[1]) stage = 2
  if (stage !== g.stage) {
    g.stage = stage
    log(ctx, 'stage', stage === 1 ? '그림자의 가장자리가 조금 일렁였다.' : '그림자 안쪽에 희미한 색이 비쳤다.')
  }
}

/** 슬롯 하나를 정산한다 (기획서 09 파이프라인). state를 직접 바꾸지 않고 새 state를 돌려준다. */
export function simulateSlot(prev: RunState, slotStart: number): RunState {
  return simulateSlotWithLogs(prev, slotStart).state
}

function simulateSlotWithLogs(prev: RunState, slotStart: number): { state: RunState; logs: LogEntry[] } {
  const s = structuredClone(prev)
  const d = new Date(slotStart)
  const slot = slotAt(d)
  const dateKey = gameDateKey(d)
  const rng = rngFor(s.runId, dateKey, slot)

  // 1. 날짜·날씨 갱신 (06:00 경계)
  if (s.weather.dateKey !== dateKey) {
    const w = pickWeighted(weathers, rngFor(s.runId, dateKey, 'weather'))
    if (s.weather.dateKey !== '') s.dayCount += 1
    s.weather = { dateKey, weatherId: w.id }
    s.flags.exhausted = false
    if (s.flags.tiredDebuff) s.stats.stamina = Math.max(s.stats.stamina, 30)
    if (w.ominous) s.growth.ominousOrAllNightCount += 1
  }
  const baseWeather = weatherById.get(s.weather.weatherId)!
  const weather = weatherFor(s, baseWeather)
  const ctx: SlotCtx = { s, at: slotStart, dateKey, slot, weather, rng, voiceRng: rngFor(s.runId, dateKey, slot, 'voice'), logs: [] }
  if (slot === 'morning') log(ctx, 'weather', `오늘의 날씨: ${weather.name}`)

  // 2. 포만감 자연 감소
  s.stats.hunger = clamp(s.stats.hunger - HUNGER_DECAY)

  // 3. 루틴 활동 실행 (탈진했으면 아지트에서 쉰다)
  // 탈진한 날에는 노동·산책 대신 아지트에서 쉰다 (식사와 수면은 그대로)
  let act = activityById.get(s.routine[slot].activityId) ?? activityById.get('ACT_NAP')!
  if (s.flags.exhausted && (act.category === 'labor' || act.category === 'leisure')) {
    log(ctx, 'status', `${SLOT_LABEL[slot]}에도 몸이 무거워 아지트에서 쉬었다.`)
    act = activityById.get('ACT_NAP')!
  }
  runActivity(ctx, act)
  // 5. 성향·선명도 누적 (자동 진행 기준)
  addTrait(ctx, act.traitAxis, act.traitGain)
  addClarity(ctx, act.clarity)

  // 밤 슬롯: 수면 여부로 철야 판정, 다음 날 디버프 정리
  if (slot === 'night') {
    if (act.id !== 'ACT_SLEEP') {
      s.flags.allNightPenalty = true
      s.growth.ominousOrAllNightCount += 1
      log(ctx, 'status', '잠들지 못한 채 밤을 보냈다.')
    } else {
      s.flags.allNightPenalty = false
      s.flags.tiredDebuff = false
    }
  }
  if (s.flags.allNightPenalty) s.stats.stamina = Math.min(s.stats.stamina, 80)

  // 4. 상태 이상 및 탈진 체크
  if (s.stats.stamina === 0 || s.stats.hunger === 0) {
    if (!s.flags.exhausted) log(ctx, 'status', '눈앞이 깜깜해졌다. 아지트로 돌아왔다.')
    s.flags.exhausted = true
    s.flags.tiredDebuff = true
  }

  updateStage(ctx)
  s.lastSimulatedAt = nextSlotBoundary(slotStart)
  ctx.logs.push(...queueStories(s, slotStart, s.lastSimulatedAt))
  s.log = [...s.log, ...ctx.logs].slice(-LOG_LIMIT)
  return { state: s, logs: ctx.logs }
}

export interface CatchUpResult {
  state: RunState
  slots: number
  logs: LogEntry[]
  skippedSlots: number
}

/** 마지막 정산 이후 끝난 슬롯을 모두 정산한다 (최대 14일). */
export function simulateElapsed(prev: RunState, now: number): CatchUpResult {
  let starts = completedSlotStarts(prev.lastSimulatedAt, now)
  let skipped = 0
  if (starts.length > MAX_CATCHUP_SLOTS) {
    skipped = starts.length - MAX_CATCHUP_SLOTS
    starts = starts.slice(-MAX_CATCHUP_SLOTS)
  }
  let state = prev
  if (skipped) state = { ...state, lastSimulatedAt: starts[0] }
  const logs: LogEntry[] = []
  for (const t of starts) {
    const r = simulateSlotWithLogs(state, t)
    state = r.state
    logs.push(...r.logs)
  }
  return { state, slots: starts.length, logs, skippedSlots: skipped }
}
