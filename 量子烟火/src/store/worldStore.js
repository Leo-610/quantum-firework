import { create } from 'zustand'
import { isLateNightNow } from '../utils/realityResonance'

/** 全局世界状态：里世界 / 表世界 + 选中地标 + 地图实例 + 深夜守夜模式 */
export const useWorldStore = create((set, get) => ({
  // 当前世界：'inner' | 'outer'
  world: 'inner',

  // 是否正在切换（动画锁）
  isSwitching: false,

  // 深夜守夜模式（23:00-03:00 自动开启，也支持手动切换体验）
  nightWatch: isLateNightNow(),

  // 选中的地标
  selectedLandmark: null,

  // 从地图地标或首屏启动器快捷跳转时预选的地点/烟火点/释压模式/花园槽位
  preferredInnerLocationId: null,
  preferredOuterPlaceId: null,
  preferredReleaseMode: null,
  preferredGardenSlot: null,

  // 地图实例（非响应式，直接存引用）
  mapInstance: null,

  // 侧边面板是否展开
  isPanelOpen: false,

  // 独立全屏「3D 秘密花园」是否开启
  isGardenOpen: false,

  // 当前用户 ID（本地 UUID）
  userId: localStorage.getItem('qf_user_id') || null,

  // ── Actions ──
  setWorld: (world) => set({ world }),

  toggleWorld: () => {
    const { world, isSwitching } = get()
    if (isSwitching) return
    set({ isSwitching: true })
    setTimeout(() => {
      set({ world: world === 'inner' ? 'outer' : 'inner', isSwitching: false })
    }, 800)
  },

  // 地图信息卡展示时收起面板，避免遮挡卡片内容
  setSelectedLandmark: (landmark) => set({
    selectedLandmark: landmark,
    ...(landmark ? { isPanelOpen: false } : {}),
  }),

  setMapInstance: (map) => set({ mapInstance: map }),

  setPanelOpen: (open) => set({ isPanelOpen: open }),

  setGardenOpen: (open) => set({
    isGardenOpen: Boolean(open),
    ...(open ? { isPanelOpen: false, selectedLandmark: null } : { preferredGardenSlot: null }),
  }),

  openGardenAtSlot: (slotIdx = null) => set({
    isGardenOpen: true,
    isPanelOpen: false,
    selectedLandmark: null,
    preferredGardenSlot: Number.isInteger(slotIdx) ? slotIdx : null,
  }),

  openOuterRedBlack: () => set({
    world: 'outer',
    isPanelOpen: true,
    selectedLandmark: null,
  }),

  openInnerAtLocation: (locId) => set({
    world: 'inner',
    isPanelOpen: true,
    selectedLandmark: null,
    preferredInnerLocationId: locId,
  }),

  openOuterAtPlace: (placeId) => set({
    world: 'outer',
    isPanelOpen: true,
    selectedLandmark: null,
    preferredOuterPlaceId: placeId,
  }),

  openInnerWithMode: (mode = 'kid') => set({
    world: 'inner',
    isPanelOpen: true,
    selectedLandmark: null,
    preferredReleaseMode: mode,
  }),

  clearPreferredTargets: () => set({
    preferredInnerLocationId: null,
    preferredOuterPlaceId: null,
    preferredReleaseMode: null,
  }),

  setNightWatch: (v) => set({ nightWatch: Boolean(v) }),
  toggleNightWatch: () => set(s => ({ nightWatch: !s.nightWatch })),

  setUserId: (id) => {
    localStorage.setItem('qf_user_id', id)
    set({ userId: id })
  },
}))
