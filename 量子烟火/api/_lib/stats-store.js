/**
 * 全校/社区公益实效与片区烟火战力云端聚合存储
 * - 优先使用 Vercel KV / Upstash Redis REST API（零额外依赖）
 * - 未配置云端 KV 时自动回退至热实例内存 + 初始演示基线
 * - 仅存储匿名聚合计数，绝不记录任何个人身份、文本或 IP
 */

const VALID_SCENES = ['bjtu', 'pku', 'community']

const BASELINE_STATS = {
  bjtu: {
    totalReleases: 128,
    totalGlimmers: 46,
    stressCheckCount: 84,
    stressDropSum: 134, // 平均下降 ~1.6 分
    areaEnergy: {
      思源楼: 420,
      图书馆: 385,
      操场: 340,
      红果园: 265,
      实验室: 230,
    },
  },
  pku: {
    totalReleases: 96,
    totalGlimmers: 34,
    stressCheckCount: 62,
    stressDropSum: 99,
    areaEnergy: {
      未名湖: 360,
      博雅塔: 310,
      图书馆: 285,
      静园草坪: 215,
    },
  },
  community: {
    totalReleases: 112,
    totalGlimmers: 52,
    stressCheckCount: 73,
    stressDropSum: 117,
    areaEnergy: {
      元大都公园: 390,
      京张遗址公园: 325,
      明光村小区: 295,
      全时便利店: 210,
    },
  },
}

const memoryStats = new Map()

function getSafeScene(sceneId) {
  return VALID_SCENES.includes(sceneId) ? sceneId : 'bjtu'
}

function getKvConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '')
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim()
  if (!url || !token) return null
  return { url, token }
}

async function kvCommand(args) {
  const kv = getKvConfig()
  if (!kv) return null
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  })
  if (!res.ok) throw new Error(`KV HTTP ${res.status}`)
  const data = await res.json()
  return data?.result
}

function cloneBaseline(scene) {
  const b = BASELINE_STATS[scene] || BASELINE_STATS.bjtu
  return {
    totalReleases: b.totalReleases,
    totalGlimmers: b.totalGlimmers,
    stressCheckCount: b.stressCheckCount,
    stressDropSum: b.stressDropSum,
    areaEnergy: { ...b.areaEnergy },
  }
}

function formatStatsResponse(scene, raw, storage) {
  const avgStressDrop = raw.stressCheckCount > 0
    ? Number((raw.stressDropSum / raw.stressCheckCount).toFixed(1))
    : 0
  const rankedAreas = Object.entries(raw.areaEnergy || {})
    .map(([name, points]) => ({ name, points: Number(points) || 0 }))
    .sort((a, b) => b.points - a.points)
    .slice(0, 6)

  return {
    scene,
    storage,
    totalReleases: Number(raw.totalReleases) || 0,
    totalGlimmers: Number(raw.totalGlimmers) || 0,
    stressCheckCount: Number(raw.stressCheckCount) || 0,
    avgStressDrop,
    rankedAreas,
    updatedAt: new Date().toISOString(),
  }
}

export async function getSceneStats(sceneId = 'bjtu') {
  const scene = getSafeScene(sceneId)
  const kv = getKvConfig()

  if (kv) {
    try {
      const key = `qf:stats:${scene}`
      const rawStr = await kvCommand(['GET', key])
      if (rawStr) {
        const parsed = JSON.parse(rawStr)
        return formatStatsResponse(scene, parsed, 'kv')
      }
      const init = cloneBaseline(scene)
      await kvCommand(['SET', key, JSON.stringify(init)])
      return formatStatsResponse(scene, init, 'kv')
    } catch {
      // KV 偶发波动时回退内存
    }
  }

  if (!memoryStats.has(scene)) {
    memoryStats.set(scene, cloneBaseline(scene))
  }
  return formatStatsResponse(scene, memoryStats.get(scene), 'memory')
}

export async function recordSceneEvent({
  sceneId = 'bjtu',
  type = 'release',
  points = 0,
  areaName = '',
  stressDelta = null,
}) {
  const scene = getSafeScene(sceneId)
  const safePoints = Math.max(0, Math.min(30, Number(points) || 0))
  const safeArea = areaName && areaName !== '未关联地点'
    ? String(areaName).trim().slice(0, 16)
    : ''

  const applyMutation = (state) => {
    if (type === 'release' || type === 'shout' || type === 'kid' || type === 'gentle') {
      state.totalReleases = (Number(state.totalReleases) || 0) + 1
    }
    if (type === 'glimmer') {
      state.totalGlimmers = (Number(state.totalGlimmers) || 0) + 1
    }
    if (typeof stressDelta === 'number' && Number.isFinite(stressDelta)) {
      const clamped = Math.max(-4, Math.min(4, Math.round(stressDelta)))
      state.stressCheckCount = (Number(state.stressCheckCount) || 0) + 1
      state.stressDropSum = (Number(state.stressDropSum) || 0) + clamped
    }
    if (safeArea && safePoints > 0) {
      state.areaEnergy = state.areaEnergy || {}
      state.areaEnergy[safeArea] = (Number(state.areaEnergy[safeArea]) || 0) + safePoints
    }
    return state
  }

  const kv = getKvConfig()
  if (kv) {
    try {
      const key = `qf:stats:${scene}`
      const rawStr = await kvCommand(['GET', key])
      const curr = rawStr ? JSON.parse(rawStr) : cloneBaseline(scene)
      const next = applyMutation(curr)
      await kvCommand(['SET', key, JSON.stringify(next)])
      return formatStatsResponse(scene, next, 'kv')
    } catch {
      // fallback memory
    }
  }

  const curr = memoryStats.get(scene) || cloneBaseline(scene)
  const next = applyMutation(curr)
  memoryStats.set(scene, next)
  return formatStatsResponse(scene, next, 'memory')
}
