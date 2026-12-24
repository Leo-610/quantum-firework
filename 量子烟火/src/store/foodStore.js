import { create } from 'zustand'
import { SCENE_ID } from '../config/campus'
import { isDemoMode, buildDemoFoodLogs } from '../utils/demoMode'

const LEGACY_KEY = 'qf_food_logs'
const STORAGE_KEY = `qf_food_logs_${SCENE_ID}`
const DEMO_ACTIVE = isDemoMode()

function safeLoadLogs() {
  if (DEMO_ACTIVE) {
    return buildDemoFoodLogs()
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
    if (SCENE_ID === 'bjtu') {
      const legacy = localStorage.getItem(LEGACY_KEY)
      if (legacy) {
        const parsed = JSON.parse(legacy)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
        return parsed
      }
    }
    return []
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

function persistLogs(logs) {
  if (DEMO_ACTIVE) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs))
}

/** 表世界：食堂/社区烟火吐槽与文豪改写的本机记录（按场景隔离） */
export const useFoodStore = create((set, get) => ({
  logs: safeLoadLogs(),

  addLog: (log) => {
    const record = {
      ...log,
      id: log.id ?? Date.now(),
      timestamp: log.timestamp ?? new Date().toISOString(),
    }
    const logs = [...get().logs, record]
    persistLogs(logs)
    set({ logs })
    return record
  },

  removeLog: (id) => {
    const logs = get().logs.filter(item => item.id !== id)
    persistLogs(logs)
    set({ logs })
  },

  clearLogs: () => {
    if (!DEMO_ACTIVE) {
      localStorage.removeItem(STORAGE_KEY)
    }
    set({ logs: [] })
  },
}))
