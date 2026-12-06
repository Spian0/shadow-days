import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TimeSlot } from '../data/types'
import { simulateElapsed, slotStartOf } from '../engine/simulate'
import { buyItem, shareRumorSnack } from '../engine/shop'
import { createRun, type LogEntry, type RoutineEntry, type RunState, type Stats } from '../engine/state'
import { foods, items } from '../data'

export interface AwaySummary {
  slots: number
  skippedSlots: number
  before: Stats
  after: Stats
  logs: LogEntry[]
}

export interface Toast {
  id: number
  text: string
}

interface GameStore {
  run: RunState | null
  clockOffset: number // 디버그 빨리 감기용 (ms)
  settings: { reducedMotion: boolean }
  toasts: Toast[]
  away: AwaySummary | null
  now: () => number
  init: () => void
  tick: () => void
  setRoutine: (slot: TimeSlot, entry: RoutineEntry) => void
  advance: (ms: number) => void
  resetRun: () => void
  buy: (itemId: string) => boolean
  shareSnack: () => void
  dismissAway: () => void
  toast: (text: string) => void
  dismissToast: (id: number) => void
}

let toastSeq = 0

export const SAVE_KEY = 'shadow_days_save_v1'

export const useGame = create<GameStore>()(
  persist(
    (set, get) => ({
      run: null,
      clockOffset: 0,
      settings: { reducedMotion: false },
      toasts: [],
      away: null,
      now: () => Date.now() + get().clockOffset,
      init: () => {
        if (!get().run) {
          const now = get().now()
          set({ run: createRun(crypto.randomUUID(), now, slotStartOf(now)) })
        }
        get().tick()
      },
      tick: () => {
        const run = get().run
        if (!run) return
        const r = simulateElapsed(run, get().now())
        if (r.slots === 0) return
        set({ run: r.state })
        if (r.slots >= 2) {
          // 여러 시간대가 한꺼번에 지나갔으면 정산 요약을 보여준다 (기존 요약이 있으면 합친다)
          const prevAway = get().away
          set({
            away: {
              slots: (prevAway?.slots ?? 0) + r.slots,
              skippedSlots: (prevAway?.skippedSlots ?? 0) + r.skippedSlots,
              before: prevAway?.before ?? run.stats,
              after: r.state.stats,
              logs: [...(prevAway?.logs ?? []), ...r.logs],
            },
          })
        }
      },
      setRoutine: (slot, entry) => {
        const run = get().run
        if (!run) return
        set({ run: { ...run, routine: { ...run.routine, [slot]: entry } } })
        get().toast('일과가 저장되었습니다')
      },
      advance: (ms) => {
        set({ clockOffset: get().clockOffset + ms })
        get().tick()
      },
      resetRun: () => {
        set({ run: null, clockOffset: 0 })
        get().init()
      },
      buy: (itemId) => {
        const run = get().run
        if (!run) return false
        const r = buyItem(run, itemId)
        if (!r.ok) return false
        set({ run: r.state })
        get().toast(`${items.find((i) => i.id === itemId)?.name}을(를) 샀어요`)
        return true
      },
      shareSnack: () => {
        const run = get().run
        if (!run) return
        const r = shareRumorSnack(run, get().now())
        if (!r.ok) {
          get().toast(r.reason === 'all_known' ? '더 들을 소문이 없어요' : '간식이 없어요')
          return
        }
        set({ run: r.state })
        get().toast(`새로운 음식 소문을 들었어요: ${foods.find((f) => f.id === r.foodId)?.spotName}`)
      },
      dismissAway: () => set({ away: null }),
      toast: (text) => {
        const id = ++toastSeq
        set({ toasts: [...get().toasts, { id, text }] })
        setTimeout(() => get().dismissToast(id), 3000)
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    }),
    {
      name: SAVE_KEY,
      version: 1,
      partialize: (s) => ({ run: s.run, clockOffset: s.clockOffset, settings: s.settings }),
    },
  ),
)
