import { create } from 'zustand'
import { SCENE_ID } from '../config/campus'
import { isDemoMode, buildDemoPlants } from '../utils/demoMode'

const LEGACY_KEY = 'qf_plants'
const STORAGE_KEY = `qf_plants_${SCENE_ID}`
const DEMO_ACTIVE = isDemoMode()

function safeLoadPlants() {
  if (DEMO_ACTIVE) {
    return buildDemoPlants()
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
    // 平滑迁移旧版未分场景的数据到北交大默认场景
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

function persistPlants(plants) {
  if (DEMO_ACTIVE) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plants))
}

function toHeatmapPoints(plants) {
  return plants
    .filter(p => typeof p.lng === 'number' && typeof p.lat === 'number' && Number.isFinite(p.lng) && Number.isFinite(p.lat))
    .map(p => ({ lng: p.lng, lat: p.lat, count: 1 }))
}

/** 情绪状态：植物、打卡记录、热力图数据（按场景隔离存储） */
export const useEmotionStore = create((set, get) => ({
  // 已种下的情绪植物列表 [{id, lat, lng, locationId, locationName, locationMode, plantType, color, glow, echoText, timestamp}]
  plants: safeLoadPlants(),

  // 是否处于 ?demo=1 演示模式
  isDemo: DEMO_ACTIVE,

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
    persistPlants(plants)
    set({ plants, heatmapData: toHeatmapPoints(plants) })
    return record
  },

  removePlant: (id) => {
    const plants = get().plants.filter(p => p.id !== id)
    persistPlants(plants)
    set({ plants, heatmapData: toHeatmapPoints(plants) })
  },

  markCapsuleOpened: (id) => {
    const plants = get().plants.map(p =>
      p.id === id ? { ...p, capsuleOpened: true } : p
    )
    persistPlants(plants)
    set({ plants })
  },

  clearPlants: () => {
    if (!DEMO_ACTIVE) {
      localStorage.removeItem(STORAGE_KEY)
    }
    set({ plants: [], heatmapData: [], latestEcho: null })
  },

  loadPlantsToHeatmap: () => {
    const { plants } = get()
    set({ heatmapData: toHeatmapPoints(plants) })
  },
}))
