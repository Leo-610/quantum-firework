import { create } from 'zustand'
import { SCENE_ID } from '../config/campus'
import { isDemoMode, buildDemoPlants } from '../utils/demoMode'

const LEGACY_KEY = 'qf_plants'
const STORAGE_KEY = `qf_plants_${SCENE_ID}`
const META_KEY = `qf_energy_meta_${SCENE_ID}`
const DEMO_ACTIVE = isDemoMode()

const DEFAULT_META = {
  energyPoints: 0,
  areaEnergy: {},
  stressLogs: [],
  flowerBalance: 0,
  dailyFreeFlowerDate: '',
}

export function getTodayDateKey() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function buildDemoMeta() {
  return {
    energyPoints: 135,
    areaEnergy: SCENE_ID === 'community'
      ? { '元大都公园': 65, '京张遗址公园': 40, '明光村小区': 30 }
      : { '思源楼': 55, '操场': 45, '图书馆': 35 },
    stressLogs: [
      { id: 'demo-s1', before: 4, after: 2, delta: 2, mode: 'shout', areaName: SCENE_ID === 'community' ? '元大都公园' : '操场', timestamp: new Date(Date.now() - 7200_000).toISOString() },
      { id: 'demo-s2', before: 4, after: 3, delta: 1, mode: 'kid', areaName: SCENE_ID === 'community' ? '明光村小区' : '思源楼', timestamp: new Date(Date.now() - 3600_000).toISOString() },
    ],
    flowerBalance: 3,
    dailyFreeFlowerDate: '',
  }
}

function safeLoadMeta() {
  if (DEMO_ACTIVE) return buildDemoMeta()
  try {
    const raw = localStorage.getItem(META_KEY)
    if (!raw) return { ...DEFAULT_META }
    const parsed = JSON.parse(raw)
    return {
      energyPoints: Number(parsed.energyPoints) || 0,
      areaEnergy: parsed.areaEnergy && typeof parsed.areaEnergy === 'object' ? parsed.areaEnergy : {},
      stressLogs: Array.isArray(parsed.stressLogs) ? parsed.stressLogs : [],
      flowerBalance: Math.max(0, Number(parsed.flowerBalance) || 0),
      dailyFreeFlowerDate: typeof parsed.dailyFreeFlowerDate === 'string' ? parsed.dailyFreeFlowerDate : '',
    }
  } catch {
    return { ...DEFAULT_META }
  }
}

function persistMeta(meta) {
  if (DEMO_ACTIVE) return
  localStorage.setItem(META_KEY, JSON.stringify(meta))
}

export function getRoleBadge(points = 0) {
  if (points >= 120) return { title: '量子守夜人', emoji: '🌌', next: null }
  if (points >= 60) return { title: '片区点亮者', emoji: '✨', next: 120 }
  if (points >= 25) return { title: '烟火燃放官', emoji: '🎆', next: 60 }
  return { title: '微光初遇', emoji: '🌱', next: 25 }
}

/** 将植物列表映射到固定 9 格花圃槽位（每株绑定固定 gardenSlot，移除中间格绝不导致其他格左移错位） */
export function buildGardenSlots(plants = []) {
  const slots = Array(9).fill(null)
  const active = plants.filter(p => p && !p.archivedFromGarden)
  const unassigned = []

  // 1) 优先按已绑定的固定 gardenSlot 落位（同槽位保留较新记录）
  for (const p of active) {
    if (Number.isInteger(p.gardenSlot) && p.gardenSlot >= 0 && p.gardenSlot < 9) {
      slots[p.gardenSlot] = p
    } else {
      unassigned.push(p)
    }
  }

  // 2) 兼容历史无 gardenSlot 的旧植物，按顺序填入剩余空槽
  for (const p of unassigned) {
    const freeIdx = slots.findIndex(s => s === null)
    if (freeIdx === -1) break
    slots[freeIdx] = p
  }

  return slots
}

/** 为历史未分配 gardenSlot 的植物一次性固化槽位，避免移除某一格时其余植物整体左移 */
function normalizePlantSlots(plants = []) {
  const used = new Set()
  for (const p of plants) {
    if (!p?.archivedFromGarden && Number.isInteger(p.gardenSlot) && p.gardenSlot >= 0 && p.gardenSlot < 9) {
      used.add(p.gardenSlot)
    }
  }
  return plants.map(p => {
    if (!p || p.archivedFromGarden) return p
    if (Number.isInteger(p.gardenSlot) && p.gardenSlot >= 0 && p.gardenSlot < 9) return p
    let free = -1
    for (let i = 0; i < 9; i++) {
      if (!used.has(i)) { free = i; break }
    }
    if (free !== -1) {
      used.add(free)
      return { ...p, gardenSlot: free }
    }
    return { ...p, archivedFromGarden: true }
  })
}

function safeLoadPlants() {
  if (DEMO_ACTIVE) {
    return normalizePlantSlots(buildDemoPlants())
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizePlantSlots(JSON.parse(raw))
    // 平滑迁移旧版未分场景的数据到北交大默认场景
    if (SCENE_ID === 'bjtu') {
      const legacy = localStorage.getItem(LEGACY_KEY)
      if (legacy) {
        const parsed = normalizePlantSlots(JSON.parse(legacy))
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

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function reportPublicStats(payload) {
  if (DEMO_ACTIVE) return
  try {
    fetch(`${API_BASE}/stats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sceneId: SCENE_ID, ...payload }),
    }).catch(() => {})
  } catch {
    // 静默忽略网络波动，不影响本地体验
  }
}

/** 情绪状态：植物、打卡记录、热力图、烟火能量值与压力前后测（按场景隔离存储） */
const initialMeta = safeLoadMeta()

export const useEmotionStore = create((set, get) => ({
  // 已种下的情绪植物列表 [{id, lat, lng, locationId, locationName, locationMode, plantType, color, glow, echoText, timestamp}]
  plants: safeLoadPlants(),

  // 烟火能量值 & 片区能量分布 & 压力前后测记录 & 花花背包（表里世界联动货币）
  energyPoints: initialMeta.energyPoints,
  areaEnergy: initialMeta.areaEnergy,
  stressLogs: initialMeta.stressLogs,
  flowerBalance: initialMeta.flowerBalance,
  dailyFreeFlowerDate: initialMeta.dailyFreeFlowerDate,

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
    const currPlants = get().plants
    let updatedPlants = currPlants
    let targetSlot = null

    if (!plant.archivedFromGarden) {
      const slots = buildGardenSlots(currPlants)
      targetSlot =
        Number.isInteger(plant.gardenSlot) && plant.gardenSlot >= 0 && plant.gardenSlot < 9 && !slots[plant.gardenSlot]
          ? plant.gardenSlot
          : slots.findIndex(s => s === null)

      // 若 9 格全满，自动将最早入园的一株归档到图鉴，腾出它的固定槽位
      if (targetSlot === -1) {
        const oldestInGarden = currPlants.find(p => !p.archivedFromGarden && Number.isInteger(p.gardenSlot))
        if (oldestInGarden) {
          targetSlot = oldestInGarden.gardenSlot
          updatedPlants = currPlants.map(p =>
            p.id === oldestInGarden.id ? { ...p, archivedFromGarden: true } : p
          )
        } else {
          targetSlot = 0
        }
      }
    }

    const record = {
      ...plant,
      id: plant.id ?? Date.now(),
      gardenSlot: targetSlot,
      timestamp: plant.timestamp ?? new Date().toISOString(),
    }
    const plants = [...updatedPlants, record]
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

  /** 给情绪花圃中的植物浇水（0 萌芽 → 1 抽枝 → 2 盛放） */
  waterPlant: (id) => {
    let nextStage = 0
    const plants = get().plants.map(p => {
      if (p.id !== id) return p
      const curr = Number(p.growthStage) || 0
      nextStage = Math.min(2, curr + 1)
      return { ...p, growthStage: nextStage, lastWateredAt: new Date().toISOString() }
    })
    persistPlants(plants)
    set({ plants })
    return nextStage
  },

  /** 采摘盛放植物（防重复采摘同一茬，收获 +1 朵花花可用于表世界送花或赠送好友） */
  harvestPlant: (id) => {
    let didHarvest = false
    const plants = get().plants.map(p => {
      if (p.id !== id) return p
      if (p.harvested) return p
      didHarvest = true
      return {
        ...p,
        harvested: true,
        harvestedAt: new Date().toISOString(),
        harvestCount: (Number(p.harvestCount) || 0) + 1,
      }
    })
    if (didHarvest) {
      const flowerBalance = (Number(get().flowerBalance) || 0) + 1
      const { energyPoints, areaEnergy, stressLogs, dailyFreeFlowerDate } = get()
      persistPlants(plants)
      persistMeta({ energyPoints, areaEnergy, stressLogs, flowerBalance, dailyFreeFlowerDate })
      set({ plants, flowerBalance })
    }
    return didHarvest
  },

  /** 消耗 1 朵花花（优先使用今日免费 1 朵，用完后消耗里世界花园收获的花花） */
  spendFlower: () => {
    const today = getTodayDateKey()
    const { energyPoints, areaEnergy, stressLogs, flowerBalance, dailyFreeFlowerDate } = get()
    if (dailyFreeFlowerDate !== today) {
      persistMeta({ energyPoints, areaEnergy, stressLogs, flowerBalance, dailyFreeFlowerDate: today })
      set({ dailyFreeFlowerDate: today })
      return { ok: true, usedFree: true }
    }
    if ((Number(flowerBalance) || 0) > 0) {
      const nextBalance = flowerBalance - 1
      persistMeta({ energyPoints, areaEnergy, stressLogs, flowerBalance: nextBalance, dailyFreeFlowerDate })
      set({ flowerBalance: nextBalance })
      return { ok: true, usedFree: false }
    }
    return { ok: false, usedFree: false }
  },

  /** 修剪已采摘植物，重新蓄力孕育下一茬（回到含苞期，浇水 1 次即可再盛放） */
  regrowPlant: (id) => {
    const plants = get().plants.map(p =>
      p.id === id ? { ...p, growthStage: 1, harvested: false } : p
    )
    persistPlants(plants)
    set({ plants })
  },

  /** 腾出花圃格子（仅从 3×3 花圃移出，保留在图鉴与记忆中） */
  archiveFromGarden: (id) => {
    const plants = get().plants.map(p =>
      p.id === id ? { ...p, archivedFromGarden: true } : p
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

  addEnergy: (points = 10, areaName = '', eventType = 'release') => {
    const delta = Math.max(0, Number(points) || 0)
    const energyPoints = get().energyPoints + delta
    const areaEnergy = { ...get().areaEnergy }
    if (areaName && areaName !== '未关联地点') {
      areaEnergy[areaName] = (areaEnergy[areaName] || 0) + delta
    }
    const { stressLogs, flowerBalance, dailyFreeFlowerDate } = get()
    persistMeta({ energyPoints, areaEnergy, stressLogs, flowerBalance, dailyFreeFlowerDate })
    set({ energyPoints, areaEnergy })
    reportPublicStats({ type: eventType, points: delta, areaName })
  },

  recordStressCheck: ({ before, after, mode = 'inner', areaName = '' }) => {
    const b = Math.max(1, Math.min(5, Number(before) || 3))
    const a = Math.max(1, Math.min(5, Number(after) || 2))
    const entry = {
      id: Date.now(),
      before: b,
      after: a,
      delta: b - a,
      mode,
      areaName: areaName || '未关联地点',
      timestamp: new Date().toISOString(),
    }
    const stressLogs = [...get().stressLogs.slice(-29), entry]
    const { energyPoints, areaEnergy, flowerBalance, dailyFreeFlowerDate } = get()
    persistMeta({ energyPoints, areaEnergy, stressLogs, flowerBalance, dailyFreeFlowerDate })
    set({ stressLogs })
    reportPublicStats({ type: 'stress_check', areaName: entry.areaName, stressDelta: entry.delta })
    return entry
  },
}))
