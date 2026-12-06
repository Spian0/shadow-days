import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TimeSlot } from '../data/types'
import { simulateElapsed, slotStartOf } from '../engine/simulate'
import { createRun, type RoutineEntry, type RunState } from '../engine/state'

export interface Toast {
  id: number
  text: string
}

interface GameStore {
  run: RunState | null
  clockOffset: number // 디버그 빨리 감기용 (ms)
  settings: { reducedMotion: boolean }
  toasts: Toast[]
  now: () => number
  init: () => void
  tick: () => void
  setRoutine: (slot: TimeSlot, entry: RoutineEntry) => void
  advance: (ms: number) => void
  resetRun: () => void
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
        if (r.slots >= 2) get().toast(`자리를 비운 동안 ${r.slots}개 시간대가 지나갔어요.`)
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
