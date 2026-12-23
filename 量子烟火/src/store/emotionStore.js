import { create } from 'zustand'

function safeLoadPlants() {
  try {
    return JSON.parse(localStorage.getItem('qf_plants') || '[]')
  } catch {
    localStorage.removeItem('qf_plants')
    return []
  }
}

function toHeatmapPoints(plants) {
  return plants
    .filter(p => typeof p.lng === 'number' && typeof p.lat === 'number' && Number.isFinite(p.lng) && Number.isFinite(p.lat))
    .map(p => ({ lng: p.lng, lat: p.lat, count: 1 }))
}

/** 情绪状态：植物、打卡记录、热力图数据 */
export const useEmotionStore = create((set, get) => ({
  // 已种下的情绪植物列表 [{id, lat, lng, locationId, locationName, locationMode, plantType, color, glow, echoText, timestamp}]
  plants: safeLoadPlants(),

  // 当前正在处理的情绪（加载状态）
  isProcessing: false,

  // 最新的 AI 回应文本（流式输出累积）
  aiResponse: '',

  // 最新的时空回响
  latestEcho: null,

  // 热力图原始数据
  heatmapData: [],

  // ── Actions ──
  setProcessing: (v) => set({ isProcessing: v }),

  appendResponse: (chunk) => set(s => ({
    aiResponse: s.aiResponse + (typeof chunk === 'string' ? chunk : ''),
  })),

  clearResponse: () => set({ aiResponse: '' }),

  setLatestEcho: (echo) => set({ latestEcho: echo }),

  addPlant: (plant) => {
    const record = {
      ...plant,
      id: plant.id ?? Date.now(),
      timestamp: plant.timestamp ?? new Date().toISOString(),
    }
    const plants = [...get().plants, record]
    localStorage.setItem('qf_plants', JSON.stringify(plants))
    set({ plants, heatmapData: toHeatmapPoints(plants) })
    return record
  },

  removePlant: (id) => {
    const plants = get().plants.filter(p => p.id !== id)
    localStorage.setItem('qf_plants', JSON.stringify(plants))
    set({ plants, heatmapData: toHeatmapPoints(plants) })
  },

  clearPlants: () => {
    localStorage.removeItem('qf_plants')
    set({ plants: [], heatmapData: [], latestEcho: null })
  },

  loadPlantsToHeatmap: () => {
    const { plants } = get()
    set({ heatmapData: toHeatmapPoints(plants) })
  },
}))
