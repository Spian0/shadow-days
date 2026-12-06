import { activities, weathers } from '../data'

export const WEATHER_ICON: Record<string, string> = {
  WTH_SUNNY: '☀️',
  WTH_CLOUDY: '☁️',
  WTH_RAINY: '🌧️',
  WTH_OMINOUS: '🌫️',
}

export const LOCATION: Record<string, { name: string; bg: string }> = {
  LOC_MEADOW: { name: '초원', bg: '#e5f4e4' },
  LOC_WORKSHOP: { name: '노동소', bg: '#f9eeda' },
  LOC_FOREST_EDGE: { name: '숲 외곽', bg: '#dfe9d8' },
  LOC_RAMEN_SHOP: { name: '라면집', bg: '#f9ece7' },
  LOC_HIDEOUT: { name: '아지트', bg: '#efedff' },
}

export const activityById = new Map(activities.map((a) => [a.id, a]))
export const weatherById = new Map(weathers.map((w) => [w.id, w]))

export const SLOT_RANGE = {
  morning: '06–12',
  day: '12–18',
  evening: '18–23',
  night: '23–06',
} as const

// 그림자 단계의 건조한 혼잣말 (기획서 07 Stage 0 톤)
export const SHADOW_MURMURS = ['…', '배가 고프다.', '바람이 분다.', '풀 냄새가 난다.', '오늘도 하루가 간다.']
