import { create } from 'zustand'

const STORAGE_KEY = 'qf_food_logs'

function safeLoadLogs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return []
  }
}

/** 表世界：食堂吐槽与文豪改写的本机记录 */
export const useFoodStore = create((set, get) => ({
  logs: safeLoadLogs(),

  addLog: (log) => {
    const logs = [
      ...get().logs,
      { ...log, id: Date.now(), timestamp: new Date().toISOString() },
    ]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs))
    set({ logs })
  },
}))
