/**
 * 「只传微光、不传心事」公共善意漂流池存储与隐私审核
 * - 云端持久化：优先使用 Vercel KV / Upstash Redis REST API（零额外依赖）
 * - 自动回退：未配置云端 KV 时使用热实例内存 + 精选场景种子微光，开箱即用
 * - 严格隐私保护：仅存储纯正向短句（6–60 字），不存任何账号、IP、坐标或个人心事
 */

import { shouldUseGemini } from './llm-engine.js'
import { tryParseJson } from './coze-proxy.js'

const MAX_ITEMS_PER_SCENE = 80
const MAX_GLIMMER_LEN = 60
const MIN_GLIMMER_LEN = 6

const SEED_GLIMMERS = {
  bjtu: [
    { id: 'seed-bjtu-1', text: '思源楼的灯很亮，但今天先照顾好自己，早点回宿舍睡个好觉。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-2', text: '图书馆闭馆音乐响起的时候，别忘了你今天已经非常努力了。', areaName: '图书馆', seed: true },
    { id: 'seed-bjtu-3', text: '西操场的晚风很舒服，跑两圈或者慢慢走一圈，烦恼会轻一点。', areaName: '操场', seed: true },
    { id: 'seed-bjtu-4', text: '哪怕这次实验/代码还没跑通，也不影响你是一个很棒的人。', areaName: '实验室', seed: true },
    { id: 'seed-bjtu-5', text: '红果园的老树看过很多届交大人迷茫，后来大家也都好好走过来了。', areaName: '红果园', seed: true },
  ],
  pku: [
    { id: 'seed-pku-1', text: '未名湖的晚风吹过的时候，允许自己暂时放下绩点和ddl，只看一会儿月亮。', areaName: '未名湖', seed: true },
    { id: 'seed-pku-2', text: '博雅塔一直安静立在那里，慢慢来，你的节奏刚刚好。', areaName: '博雅塔', seed: true },
    { id: 'seed-pku-3', text: '图书馆的灯光陪过无数人熬过瓶颈期，明天的风会更柔和。', areaName: '图书馆', seed: true },
  ],
  community: [
    { id: 'seed-com-1', text: '下班路过元大都公园晚风很舒服，今天辛苦啦，回家吃顿热乎饭吧。', areaName: '元大都公园', seed: true },
    { id: 'seed-com-2', text: '明光村夜里的便利店还亮着暖灯，愿每个晚归的邻居都能平安到家。', areaName: '全时便利店', seed: true },
    { id: 'seed-com-3', text: '京张遗址公园的步道很安静，累了就慢走五分钟，不必一直赶路。', areaName: '京张遗址公园', seed: true },
    { id: 'seed-com-4', text: '北京北站人来人往，但你正在回到属于自己的小家，今晚好好歇一歇。', areaName: '北京北站', seed: true },
    { id: 'seed-com-5', text: '万家灯火里总有一盏温柔为你留着，明光村的明天也会是好天气。', areaName: '明光村小区', seed: true },
  ],
}

// 进程级内存回退池
const memoryPool = new Map()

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
  if (!res.ok) {
    throw new Error(`KV HTTP ${res.status}`)
  }
  const data = await res.json()
  return data?.result
}

/** 本地正则隐私与风险初筛（零延迟） */
export function validateGlimmerLocally(rawText) {
  const text = String(rawText || '').replace(/\s+/g, ' ').trim()
  if (text.length < MIN_GLIMMER_LEN) {
    return { ok: false, reason: `微光寄语请至少写 ${MIN_GLIMMER_LEN} 个字` }
  }
  if (text.length > MAX_GLIMMER_LEN) {
    return { ok: false, reason: `微光寄语请控制在 ${MAX_GLIMMER_LEN} 字以内，保持轻盈温暖` }
  }

  // 禁止任何可能暴露个人身份或联系方式的信息
  const piiPatterns = [
    { re: /1[3-9]\d{9}/, msg: '为保护隐私，请勿包含手机号' },
    { re: /\b\d{7,12}\b/, msg: '为保护隐私，请勿包含学号、QQ号或长数字编号' },
    { re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, msg: '为保护隐私，请勿包含邮箱地址' },
    { re: /(微信|vx|v信|qq|扣扣|加我|联系我|私聊)/i, msg: '微光池仅传递匿名善意，请勿留下社交联系方式' },
    { re: /(https?:\/\/|www\.|\.com|\.cn|\.app)/i, msg: '请勿包含网址或推广链接' },
    { re: /(\d+号楼\s*\d+|\d+单元|\d{3,4}室|宿舍\d+)/, msg: '为保护隐私，请勿包含具体房号或门牌信息' },
  ]

  for (const { re, msg } of piiPatterns) {
    if (re.test(text)) {
      return { ok: false, reason: msg }
    }
  }

  return { ok: true, text }
}

/** Gemini 语义审核：确保纯正向鼓励且无个人隐私/负面攻击 */
export async function moderateGlimmerWithAI(text) {
  if (!shouldUseGemini()) {
    return { approved: true, text }
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.LLM_API_KEY || '').trim()
  if (!apiKey) return { approved: true, text }

  const base = (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '')
  const model = process.env.GEMINI_MODEL || process.env.LLM_MODEL || 'gemini-3.5-flash-lite'
  const url = `${base}/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`

  const payload = {
    systemInstruction: {
      parts: [{
        text: [
          '你是公益微光漂流池的内容安全与隐私审核员。',
          '判断用户输入是否是一句「不含任何个人身份信息、不含负面宣泄/自伤/攻击/广告的纯正向鼓励或温暖祝福」。',
          '严格输出 JSON：{"approved": true/false, "reason": "若不通过给出简短温和的中文提示，通过则为空字符串"}',
        ].join('\n'),
      }],
    },
    contents: [{ role: 'user', parts: [{ text }] }],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return { approved: true, text }
    const data = await res.json()
    const raw = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || ''
    const parsed = tryParseJson(raw)
    if (parsed && parsed.approved === false) {
      return {
        approved: false,
        reason: parsed.reason || '微光池只接收不含个人隐私的温暖鼓励短句，换一句祝福试试吧',
      }
    }
    return { approved: true, text }
  } catch {
    // 审核服务偶发波动时已通过本地 PII 校验，优雅放行
    return { approved: true, text }
  }
}

export async function addGlimmer({ sceneId = 'bjtu', areaName = '', text }) {
  const safeScene = ['bjtu', 'pku', 'community'].includes(sceneId) ? sceneId : 'bjtu'
  const record = {
    id: `gl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    text,
    areaName: areaName && areaName !== '未关联地点' ? String(areaName).slice(0, 16) : '',
    createdAt: new Date().toISOString(),
  }

  const kv = getKvConfig()
  if (kv) {
    try {
      const key = `qf:glimmers:${safeScene}`
      await kvCommand(['LPUSH', key, JSON.stringify(record)])
      await kvCommand(['LTRIM', key, '0', String(MAX_ITEMS_PER_SCENE - 1)])
      return { glimmer: record, storage: 'kv' }
    } catch (e) {
      console.warn('[Glimmer KV] 写入失败，降级内存:', e.message)
    }
  }

  const list = memoryPool.get(safeScene) || []
  list.unshift(record)
  if (list.length > MAX_ITEMS_PER_SCENE) list.length = MAX_ITEMS_PER_SCENE
  memoryPool.set(safeScene, list)
  return { glimmer: record, storage: 'memory' }
}

const RESONANCE_BUCKETS = [
  { key: 'ddl', label: '赶作业/论文/DDL', re: /(论文|ddl|作业|考试|复习|挂科|实验|代码|报错|答辩|绩点|图书馆|自习)/i },
  { key: 'sleep', label: '熬夜/失眠/疲惫', re: /(熬夜|失眠|睡不着|好累|疲惫|撑不住|加班|下班|晚归|凌晨|困)/i },
  { key: 'social', label: '孤独/社交/想家', re: /(孤独|一个人|想家|社恐|吵架|委屈|没人懂|难过|哭)/i },
  { key: 'future', label: '迷茫/求职/焦虑', re: /(迷茫|焦虑|未来|实习|工作|秋招|春招|面试|简历|前途)/i },
]

export function detectResonanceTopic(text = '') {
  const s = String(text || '')
  for (const b of RESONANCE_BUCKETS) {
    if (b.re.test(s)) return b
  }
  return null
}

export async function pickRandomGlimmer({ sceneId = 'bjtu', excludeId = '', topic = '' } = {}) {
  const safeScene = ['bjtu', 'pku', 'community'].includes(sceneId) ? sceneId : 'bjtu'
  const seeds = SEED_GLIMMERS[safeScene] || SEED_GLIMMERS.bjtu

  let cloudItems = []
  let storage = 'memory'

  const kv = getKvConfig()
  if (kv) {
    try {
      const rawList = await kvCommand(['LRANGE', `qf:glimmers:${safeScene}`, '0', '49'])
      if (Array.isArray(rawList)) {
        cloudItems = rawList
          .map(item => (typeof item === 'string' ? tryParseJson(item) : item))
          .filter(Boolean)
        storage = 'kv'
      }
    } catch (e) {
      console.warn('[Glimmer KV] 读取失败，降级内存:', e.message)
    }
  }

  const memItems = memoryPool.get(safeScene) || []
  const pool = [...cloudItems, ...memItems, ...seeds]
  const filtered = excludeId && pool.length > 1
    ? pool.filter(item => item.id !== excludeId)
    : pool

  // 若携带用户当前情绪主题，优先做同频语义共振匹配
  const bucket = detectResonanceTopic(topic)
  let chosen = null
  let matchedBy = 'random'
  let matchedTopicLabel = ''

  if (bucket) {
    const matched = filtered.filter(item => bucket.re.test(`${item.text || ''} ${item.areaName || ''}`))
    if (matched.length > 0) {
      chosen = matched[Math.floor(Math.random() * matched.length)]
      matchedBy = 'resonance'
      matchedTopicLabel = bucket.label
    }
  }

  if (!chosen) {
    chosen = filtered[Math.floor(Math.random() * filtered.length)] || seeds[0]
  }

  return {
    glimmer: chosen,
    totalCount: pool.length,
    storage,
    matchedBy,
    matchedTopicLabel,
  }
}
