// 마스터 데이터 타입 (기획서 06 기준)
export type TraitAxis = 'diligence' | 'bravery' | 'curiosity' | 'sensitivity'
export type TimeSlot = 'morning' | 'day' | 'evening' | 'night'

export interface Activity {
  id: string
  category: 'labor' | 'meal' | 'rest' | 'leisure'
  name: string
  location: string
  outdoor: boolean
  cost: number
  rewardMoney: number
  stamina: number
  hunger: number
  mood: number
  failRate: number
  failRewardMul?: number
  failStamina?: number
  failMood?: number
  traitAxis: TraitAxis
  traitGain: number
  clarity: number
  minigameId: string | null
  rumorChance?: number
}

export interface Food {
  id: string
  name: string
  sourceType: 'default' | 'rumor' | 'paid'
  spotName: string
  cost: number
  hunger: number
  likedMood: number
  fixedMood?: number
  callSuccessMood?: number
  tasteEligible: boolean
  rare: boolean
  warm?: boolean
  rumorText: string | null
}

export interface LuckyDrop {
  id: string
  tier: 'common' | 'rare' | 'special'
  name: string
  weight: number
  money: number
  mood: number
  grantsRumor: boolean
}

export interface ItemEffect {
  key: string
  value: number
}

export interface Item {
  id: string
  name: string
  type: 'consumable' | 'run_permanent'
  price: number
  charges: number
  effects: ItemEffect[]
  description: string
}

export interface Weather {
  id: string
  name: string
  weight: number
  weedDropAdd: number
  outdoorStaminaMul: number
  outdoorMoodAdd: number
  stickerBonusMul: number
  huntRewardMul: number
  huntFailAdd: number
  warmMealMoodMul: number
  moodRecoveryMul: number
  walkRumorAdd: number
  ominous?: boolean
}

export interface EventEffects {
  money?: number
  hunger?: number
  stamina?: number
  mood?: number
  clarity?: number
  trait?: Partial<Record<TraitAxis, number>>
  rumorChance?: number
  grantRumor?: boolean
  rareRumor?: boolean
  grantRumorFoodId?: string
  hiddenBranch?: boolean
}

export interface EventChoice {
  id: string
  label: string
  effects: EventEffects
  failRate: number
  failEffects?: EventEffects
  hidden?: boolean
}

export interface GameEvent {
  id: string
  category: 'cozy' | 'pressure' | 'fear' | 'self' | 'awaken_eve'
  title: string
  notificationText: string
  graceWindowMinutes: number | null
  trigger: {
    activities?: string[]
    timeSlots?: TimeSlot[]
    weathers?: string[]
    outdoorOnly?: boolean
    requires?: 'allnight_or_ominous' | 'overwork_or_cloudy'
    onStageEnter?: number
    beforeStage?: number
    minStage?: number
    minClarity?: number
  }
  once?: boolean
  autoDefaultChoiceId: string | null
  choices: EventChoice[]
}

export type ArchetypeCondition =
  | { type: 'hidden'; minOminousOrAllNight: number; minSensitivityPlusBravery: number; eveChoiceId: string }
  | { type: 'dominant_axis'; axis: TraitAxis; minLeadRatio: number }
  | { type: 'balanced'; maxLeadRatio: number }

export interface Archetype {
  id: string
  name: string
  priority: number
  hidden: boolean
  condition: ArchetypeCondition
  visual: { assetId: string; bodyColor: string; earColor: string; earInner: string | null; expression: 'calm' | 'fierce' | 'happy' | 'teary' | 'wink' | 'sleepy'; ears: 'nub' | 'round' | 'pointy' | 'droopy' | 'asymmetric' | 'long' | 'none'; accentColor: string; prop: string }
  toneId: string
  passives: ItemEffect[]
}
