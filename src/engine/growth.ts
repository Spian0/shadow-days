import { archetypes, events } from '../data'
import type { Archetype, EventChoice, GameEvent, TraitAxis } from '../data/types'
import type { EarShape } from '../components/ears'
import type { LogEntry, RunState, StoryId } from './state'
import { gameDateKey, slotAt } from './time'

// 기획서 04·07: 단계, 각성 전야, 개성 판정
export const EVE_MIN_CLARITY = 85
export const SELF_EVENT_GRACE_MS = 120 * 60 * 1000
export const COLLECTION_BONUS_PER_ARCHETYPE = 0.02

const AXES: TraitAxis[] = ['diligence', 'bravery', 'curiosity', 'sensitivity']
const DOMINANT_ARCHETYPE: Record<TraitAxis, string> = { diligence: 'P01', bravery: 'P02', curiosity: 'P03', sensitivity: 'P04' }
const BALANCED_ARCHETYPE = 'P05'
const HIDDEN_ARCHETYPE = 'P06'

export const archetypeById = new Map(archetypes.map((a) => [a.id, a]))
const eventById = new Map(events.map((e) => [e.id, e]))

export function storyEvent(id: StoryId): GameEvent {
  return eventById.get(id)!
}

/** 화면에 나오는 이야기 본문과 선택 결과 (기획서 07 §4). */
export const STORY_TEXT: Record<StoryId, { body: string; results: Record<string, string> }> = {
  EV_SELF_01: {
    body: '초원 한쪽의 작은 물웅덩이를 들여다보았다. 검은 그림자뿐이던 가장자리가 오늘은 조금 다르게 보인다. 귀… 같은 모양이 흔들리고 있다.',
    results: {
      A: '손끝에 아주 희미한 온기가 닿았다.',
      B: '아직은 잘 모르겠다. 조금 두렵기도 하다.',
    },
  },
  EV_AWAKEN_EVE: {
    body: '잠들기 전, 어둠 속에서 작은 목소리가 들린 것 같다. 매일 풀을 뽑고, 밥을 찾아 먹고, 버텨 온 날들이 겹쳐진다. 나는 어떤 모습으로 이 세계를 살아가고 싶은 걸까?',
    results: {},
  },
}

/** 각성 컷신 문구 (기획서 07 §4-3). */
export const AWAKEN_CUTS = ['오랫동안 나를 감싸고 있던 그림자가 서서히 옅어진다.', '매일의 노동과, 따뜻한 음식과, 지나온 밤들이 하나의 형태가 되어…']

export const FIRST_WORDS: Record<string, string> = {
  P01: '이제야 내 손이 제대로 보여. 내일도 초원에서 차근차근 시작해 볼게.',
  P02: '좋아, 이제 도망만 치진 않을 거야! 사스마타, 꽉 잡았어!',
  P03: '우와, 나 이렇게 생겼구나! 당장 맛있는 소문부터 찾으러 가자!',
  P04: '아… 아직 조금 떨리지만, 이게 진짜 내 모습이구나. 다행이야.',
  P05: '오, 꽤 괜찮은데? 앞으로도 내 기분대로 느긋하게 살아 보자~',
  P06: '그림자가 사라진 자리에 작은 등불이 남았어. 밤길도 이제는 외롭지 않아.',
}

/** 성향 순위. 동점이면 AXES 순서. */
export function rankAxes(traits: Record<TraitAxis, number>): TraitAxis[] {
  return [...AXES].sort((a, b) => traits[b] - traits[a])
}

/** 1위가 2위보다 20% 이상 높으면 그 축, 아니면 null(균형). */
export function dominantAxis(traits: Record<TraitAxis, number>): TraitAxis | null {
  const [first, second] = rankAxes(traits)
  const a = traits[first]
  const b = traits[second]
  if (a <= 0) return null
  const rule = archetypeById.get(DOMINANT_ARCHETYPE[first])!.condition
  const ratio = rule.type === 'dominant_axis' ? rule.minLeadRatio : 1.2
  return a >= b * ratio ? first : null
}

export function hiddenConditionMet(s: RunState): boolean {
  const rule = archetypeById.get(HIDDEN_ARCHETYPE)!.condition
  if (rule.type !== 'hidden') return false
  const t = s.growth.traits
  return s.growth.ominousOrAllNightCount >= rule.minOminousOrAllNight && t.sensitivity + t.bravery >= rule.minSensitivityPlusBravery
}

/** 개성 판정: 히든 → 단독 우세 → 균형 (기획서 04 §3). */
export function judgeArchetype(s: RunState): Archetype {
  if (s.growth.eveChoiceId === 'E' && hiddenConditionMet(s)) return archetypeById.get(HIDDEN_ARCHETYPE)!
  const axis = dominantAxis(s.growth.traits)
  return archetypeById.get(axis ? DOMINANT_ARCHETYPE[axis] : BALANCED_ARCHETYPE)!
}

export function currentArchetype(s: RunState): Archetype | null {
  return s.growth.stage === 3 && s.growth.archetypeId ? (archetypeById.get(s.growth.archetypeId) ?? null) : null
}

/** 발현한 개성의 패시브 합계 (없으면 0). */
export function passiveAdd(s: RunState, key: string): number {
  const a = currentArchetype(s)
  return a?.passives.filter((p) => p.key === key).reduce((n, p) => n + p.value, 0) ?? 0
}

/** 곱셈형 패시브 (없으면 1). */
export function passiveMul(s: RunState, key: string): number {
  const a = currentArchetype(s)
  return a?.passives.filter((p) => p.key === key).reduce((n, p) => n * p.value, 1) ?? 1
}

/** 지금 보여 줄 이야기 선택지. 각성 전야의 E는 히든 조건을 채웠을 때만. */
export function storyChoices(s: RunState, id: StoryId): EventChoice[] {
  return storyEvent(id).choices.filter((c) => !c.hidden || hiddenConditionMet(s))
}

/** 슬롯 정산 끝에 부른다: 단계에 맞는 이야기를 대기열에 올리고, 오래 답이 없던 물웅덩이 이야기는 기본 선택으로 넘긴다. */
export function queueStories(s: RunState, slotStart: number, slotEnd: number): LogEntry[] {
  const g = s.growth
  const logs: LogEntry[] = []
  if (g.pendingStory?.id === 'EV_SELF_01' && slotEnd - g.pendingStory.since >= SELF_EVENT_GRACE_MS) {
    const def = storyEvent('EV_SELF_01').autoDefaultChoiceId ?? 'A'
    logs.push(...applyStoryChoice(s, def, slotEnd, true))
  }
  if (g.pendingStory) return logs
  if (g.stage >= 1 && !g.seenStories.includes('EV_SELF_01')) {
    g.pendingStory = { id: 'EV_SELF_01', since: slotEnd }
  } else if (g.stage === 2 && !g.eveChoiceId && g.clarity >= EVE_MIN_CLARITY && slotAt(new Date(slotStart)) === 'evening') {
    // 저녁 시간대가 끝나는 밤에 찾아온다
    g.pendingStory = { id: 'EV_AWAKEN_EVE', since: slotEnd }
  }
  return logs
}

function applyStoryChoice(s: RunState, choiceId: string, now: number, auto = false): LogEntry[] {
  const g = s.growth
  const id = g.pendingStory!.id
  const choice = storyChoices(s, id).find((c) => c.id === choiceId)
  if (!choice) return []
  const e = choice.effects
  for (const [axis, v] of Object.entries(e.trait ?? {})) g.traits[axis as TraitAxis] += v ?? 0
  if (e.clarity) g.clarity = Math.min(g.eveChoiceId ? 100 : 99, g.clarity + e.clarity)
  g.seenStories = [...g.seenStories, id]
  g.pendingStory = null
  const d = new Date(now)
  const entry = (text: string): LogEntry => ({ at: now, dateKey: gameDateKey(d), slot: slotAt(d), kind: 'stage', text })
  const out: LogEntry[] = []
  if (id === 'EV_SELF_01') {
    out.push(entry(auto ? '물웅덩이를 지나쳤다. 가장자리가 조금 따뜻했던 것 같다.' : `물웅덩이를 들여다보았다. ${STORY_TEXT.EV_SELF_01.results[choiceId] ?? ''}`))
  } else {
    g.eveChoiceId = choiceId
    g.clarity = 100
    const a = judgeArchetype(s)
    g.archetypeId = a.id
    g.stage = 3
    g.awakenedAt = now
    g.cutsceneSeen = false
    out.push(entry('그림자가 걷혔다.'))
  }
  return out
}

export type StoryResult = { ok: true; state: RunState; text: string } | { ok: false }

/** 플레이어가 이야기 선택지를 골랐을 때. 원래 state는 바꾸지 않는다. */
export function chooseStory(prev: RunState, choiceId: string, now: number): StoryResult {
  if (!prev.growth.pendingStory) return { ok: false }
  const s = structuredClone(prev)
  const id = s.growth.pendingStory!.id
  const logs = applyStoryChoice(s, choiceId, now)
  if (!logs.length) return { ok: false }
  s.log = [...s.log, ...logs]
  return { ok: true, state: s, text: STORY_TEXT[id].results[choiceId] ?? '' }
}

export interface Appearance {
  ears: EarShape
  color: string
  earColor: string | null
  earInner?: string | null
  expression?: Archetype['visual']['expression']
  /** 직접 그린 그림의 id (components/sprites.ts) */
  spriteId?: string
  /** 단계 2: 그림자 안쪽에 비치는 색 */
  glow: string | null
  prop: string | null
}

const AXIS_EARS: Record<TraitAxis, EarShape> = { diligence: 'round', bravery: 'pointy', curiosity: 'round', sensitivity: 'droopy' }
export const SHADOW_COLOR = '#77767f'

/** 단계와 성향에 따른 겉모습 (기획서 04 §1 비주얼 변화). */
export function appearanceOf(s: RunState): Appearance {
  const g = s.growth
  const a = currentArchetype(s)
  if (a) return archetypeLook(a)
  if (g.stage === 0) return { ears: 'nub', color: SHADOW_COLOR, earColor: null, glow: null, prop: null }
  const axis = dominantAxis(g.traits)
  const ears = axis ? AXIS_EARS[axis] : 'asymmetric'
  const hint = archetypeById.get(axis ? DOMINANT_ARCHETYPE[axis] : BALANCED_ARCHETYPE)!
  return { ears, color: SHADOW_COLOR, earColor: null, glow: g.stage === 2 ? hint.visual.accentColor : null, prop: null }
}

/** 발현한 모습: 흰빛에 가까운 바탕에 귀·소품으로만 옅은 색을 둔다. */
export function archetypeLook(a: Archetype): Appearance {
  return { ears: a.visual.ears, color: a.visual.bodyColor, earColor: a.visual.earColor, earInner: a.visual.earInner, expression: a.visual.expression, spriteId: a.visual.assetId, glow: null, prop: a.visual.prop }
}

/** 기억의 책장에 남길 기록 */
export interface ArchiveEntry {
  runId: string
  archetypeId: string
  startedAt: number
  awakenedAt: number
  days: number
  likedFoodIds: string[]
  lastLines: string[]
}

export function archiveEntryOf(s: RunState): ArchiveEntry | null {
  const g = s.growth
  if (g.stage !== 3 || !g.archetypeId || !g.awakenedAt) return null
  return {
    runId: s.runId,
    archetypeId: g.archetypeId,
    startedAt: s.startedAt,
    awakenedAt: g.awakenedAt,
    days: s.dayCount,
    likedFoodIds: [...s.foods.discoveredLikedIds],
    lastLines: s.log.filter((l) => l.kind === 'activity').slice(-3).map((l) => l.text),
  }
}

/** 새 회차 보너스: 서로 다른 개성 1종당 +2% */
export function collectionBonusOf(archive: ArchiveEntry[]): number {
  return new Set(archive.map((a) => a.archetypeId)).size * COLLECTION_BONUS_PER_ARCHETYPE
}
