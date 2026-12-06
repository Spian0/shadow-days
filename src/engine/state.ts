import { foods, weathers } from '../data'
import type { TimeSlot, TraitAxis } from '../data/types'
import { pickWeighted, rngFor, sample } from './rng'
import { gameDateKey } from './time'

export interface RoutineEntry {
  activityId: string
  foodSpotId?: string
}

export type Routine = Record<TimeSlot, RoutineEntry>

export interface Stats {
  money: number
  hunger: number
  stamina: number
  mood: number
}

export interface LogEntry {
  at: number // 슬롯 시작 시각 (epoch ms)
  dateKey: string
  slot: TimeSlot
  kind: 'activity' | 'weather' | 'status' | 'discovery' | 'stage'
  text: string
}

export interface RunState {
  runId: string
  startedAt: number
  dayCount: number
  lastSimulatedAt: number // 마지막으로 정산이 끝난 슬롯의 종료 시각
  intervenedSlotKey: string | null
  weather: { dateKey: string; weatherId: string }
  routine: Routine
  stats: Stats
  flags: {
    tiredDebuff: boolean // 탈진 다음 날 피곤함
    exhausted: boolean // 오늘 탈진해서 남은 일과 중단
    allNightPenalty: boolean // 철야 다음 날 최대 체력 -20
  }
  growth: {
    stage: 0 | 1 | 2 | 3
    clarity: number
    traits: Record<TraitAxis, number>
    ominousOrAllNightCount: number
    eveChoiceId: string | null
    archetypeId: string | null
    /** 답을 기다리는 성장 이야기 (물웅덩이, 각성 전야) */
    pendingStory: { id: StoryId; since: number } | null
    seenStories: StoryId[]
    awakenedAt: number | null
    cutsceneSeen: boolean
  }
  /** 기억의 책장에 기록된 개성 수에 따른 보너스 (럭키 드롭·소문 확률 가산) */
  collectionBonus: number
  foods: {
    hiddenLikedFoodIds: string[]
    discoveredLikedIds: string[]
    tastedFoodIds: string[]
    unlockedRumors: string[]
  }
  inventory: {
    consumables: Record<string, number>
    permanentTools: string[]
  }
  log: LogEntry[]
}

export type StoryId = 'EV_SELF_01' | 'EV_AWAKEN_EVE'

export const DEFAULT_ROUTINE: Routine = {
  morning: { activityId: 'ACT_EAT_FIELD' },
  day: { activityId: 'ACT_WEED' },
  evening: { activityId: 'ACT_EAT_FIELD' },
  night: { activityId: 'ACT_SLEEP' },
}

export const LOG_LIMIT = 400

/** 새 그림자 회차 시작. 슬롯 정산은 지금 진행 중인 슬롯이 끝날 때부터 시작한다. */
export function createRun(runId: string, now: number, currentSlotStart: number, collectionBonus = 0): RunState {
  const rng = rngFor(runId, 'taste')
  const eligible = foods.filter((f) => f.tasteEligible).map((f) => f.id)
  return {
    runId,
    startedAt: now,
    dayCount: 1,
    lastSimulatedAt: currentSlotStart,
    intervenedSlotKey: null,
    weather: todayWeather(runId, now),
    routine: structuredClone(DEFAULT_ROUTINE),
    stats: { money: 0, hunger: 70, stamina: 80, mood: 60 },
    flags: { tiredDebuff: false, exhausted: false, allNightPenalty: false },
    growth: {
      stage: 0,
      clarity: 0,
      traits: { diligence: 0, bravery: 0, curiosity: 0, sensitivity: 0 },
      ominousOrAllNightCount: 0,
      eveChoiceId: null,
      archetypeId: null,
      pendingStory: null,
      seenStories: [],
      awakenedAt: null,
      cutsceneSeen: false,
    },
    collectionBonus,
    foods: {
      hiddenLikedFoodIds: sample(eligible, 3, rng),
      discoveredLikedIds: [],
      tastedFoodIds: [],
      unlockedRumors: [],
    },
    inventory: { consumables: {}, permanentTools: [] },
    log: [],
  }
}

/** 예전 저장 데이터에 없는 필드를 채운다. */
export function upgradeRun(run: RunState): RunState {
  return {
    ...run,
    collectionBonus: run.collectionBonus ?? 0,
    growth: {
      ...run.growth,
      pendingStory: run.growth.pendingStory ?? null,
      seenStories: run.growth.seenStories ?? [],
      awakenedAt: run.growth.awakenedAt ?? null,
      cutsceneSeen: run.growth.cutsceneSeen ?? false,
    },
  }
}

/** 회차 시작일의 날씨. 슬롯 정산과 같은 시드를 써서 결과가 일치한다. */
function todayWeather(runId: string, now: number) {
  const dateKey = gameDateKey(new Date(now))
  return { dateKey, weatherId: pickWeighted(weathers, rngFor(runId, dateKey, 'weather')).id }
}
