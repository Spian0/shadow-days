import type { TimeSlot } from '../data/types'

// 하루 4슬롯 경계 (로컬 시각 기준, 기획서 09)
// 아침 06:00~11:59 / 낮 12:00~17:59 / 저녁 18:00~22:59 / 밤 23:00~05:59
export const SLOT_ORDER: TimeSlot[] = ['morning', 'day', 'evening', 'night']

export const SLOT_START_HOUR: Record<TimeSlot, number> = {
  morning: 6,
  day: 12,
  evening: 18,
  night: 23,
}

export const SLOT_LABEL: Record<TimeSlot, string> = {
  morning: '아침',
  day: '낮',
  evening: '저녁',
  night: '밤',
}

export function slotAt(date: Date): TimeSlot {
  const h = date.getHours()
  if (h >= 6 && h < 12) return 'morning'
  if (h >= 12 && h < 18) return 'day'
  if (h >= 18 && h < 23) return 'evening'
  return 'night'
}

/** 게임 날짜 키. 하루는 06:00에 시작하므로 00:00~05:59는 전날로 친다. */
export function gameDateKey(date: Date): string {
  const d = new Date(date)
  if (d.getHours() < 6) d.setDate(d.getDate() - 1)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 예: "2026-12-03_day" — 중복 개입 방지 키 */
export function slotKey(date: Date): string {
  return `${gameDateKey(date)}_${slotAt(date)}`
}
