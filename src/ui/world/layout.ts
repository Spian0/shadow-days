// 마을 장면 좌표 (SVG 단위). 왼쪽부터 아지트 → 초원 → 노동소 → 라면집 → 숲 외곽.
export const WORLD_W = 1800
export const WORLD_H = 320
export const GROUND = 252

export interface Spot {
  x: number // 기본 위치
  wander: number // 주변을 돌아다니는 반경 (0이면 제자리)
  label: string
}

export const SPOTS: Record<string, Spot> = {
  LOC_HIDEOUT: { x: 190, wander: 0, label: '아지트' },
  LOC_MEADOW: { x: 560, wander: 150, label: '초원' },
  LOC_WORKSHOP: { x: 990, wander: 0, label: '노동소' },
  LOC_RAMEN_SHOP: { x: 1300, wander: 0, label: '라면집' },
  LOC_FOREST_EDGE: { x: 1610, wander: 90, label: '숲 외곽' },
}

export type Pose = 'walk' | 'idle' | 'weed' | 'sticker' | 'hunt' | 'eat' | 'sleep' | 'stroll'

export const POSE_BY_ACTIVITY: Record<string, Pose> = {
  ACT_WEED: 'weed',
  ACT_STICKER: 'sticker',
  ACT_HUNT: 'hunt',
  ACT_EAT_FIELD: 'eat',
  ACT_EAT_RAMEN: 'eat',
  ACT_SLEEP: 'sleep',
  ACT_NAP: 'sleep',
  ACT_WALK: 'stroll',
}

export const SKY: Record<string, { top: string; bottom: string; dark: number }> = {
  morning: { top: '#fbe9c6', bottom: '#fffdf7', dark: 0 },
  day: { top: '#cfe4f7', bottom: '#fffdf7', dark: 0 },
  evening: { top: '#f4b99a', bottom: '#fbe3cf', dark: 0.08 },
  night: { top: '#2f3555', bottom: '#59607f', dark: 0.32 },
}
