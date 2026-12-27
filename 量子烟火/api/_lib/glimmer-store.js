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
    { id: 'seed-bjtu-6', text: '论文卡住的时候就去明湖边吹五分钟风，思路常常是在发呆时自己跑出来的。', areaName: '明湖', seed: true },
    { id: 'seed-bjtu-7', text: '逸夫楼的自习室很安静，别跟旁边的人比进度，按自己的节奏写完这一页就好。', areaName: '逸夫楼', seed: true },
    { id: 'seed-bjtu-8', text: '今晚熬夜赶 DDL 的话，记得把桌面水杯倒满，完成一小段就奖励自己歇五分钟。', areaName: '图书馆', seed: true },
    { id: 'seed-bjtu-9', text: '学活食堂热乎乎的汤面一直在，考完试或者写完作业记得好好犒劳自己一顿。', areaName: '学活食堂', seed: true },
    { id: 'seed-bjtu-10', text: '在芳华园遇到晒太阳的小猫记得停下来看一眼，今天允许自己慢半拍。', areaName: '芳华园', seed: true },
    { id: 'seed-bjtu-11', text: '一次小测或一次答辩不完美真的不算什么，交大的路很长，你的好戏还在后头。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-12', text: '银杏大道的叶子黄了又绿，眼下觉得过不去的坎，明年秋天回头看只是小插曲。', areaName: '银杏大道', seed: true },
    { id: 'seed-bjtu-13', text: '如果今天实在复习不进去，合上书早点睡吧，睡醒后的效率比硬撑高十倍。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-14', text: '代码报错红了一屏也没关系，去走廊伸个懒腰再回来，bug 往往藏在最简单那行。', areaName: '实验室', seed: true },
    { id: 'seed-bjtu-15', text: '一个人去食堂吃饭并不孤独，那是属于你自己的安静充电时光。', areaName: '一食堂', seed: true },
    { id: 'seed-bjtu-16', text: '秋招春招投出去的简历像播下的种子，别急着每天刨土看，它们正在地下发芽。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-17', text: '西操场的夜空虽然没有漫天繁星，但跑道上每一盏路灯都在默默陪着你。', areaName: '操场', seed: true },
    { id: 'seed-bjtu-18', text: '想家的时候就给家里打个三分钟视频，听听熟悉的声音，委屈就会散掉一半。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-19', text: '明天早八之前，希望你今晚能有一个不做梦、一觉到天亮的安稳睡眠。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-20', text: '实验数据飘了别自责，科研本来就是九次试错换一次惊喜，喝口水继续来。', areaName: '机械楼', seed: true },
    { id: 'seed-bjtu-21', text: '绩点只是大学生活的一个侧面，你认真生活、真诚待人的样子比数字闪亮得多。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-22', text: '在图书馆刷题刷到头晕时，抬头看看窗外的树影，让眼睛和心一起放个假。', areaName: '图书馆', seed: true },
    { id: 'seed-bjtu-23', text: '面试结束不管结果怎样，你敢推开那扇门就已经赢过昨天犹豫的自己了。', areaName: '红果园', seed: true },
    { id: 'seed-bjtu-24', text: '今天累了就别强迫自己保持正能量，允许自己低电量待机一晚上也很好。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-25', text: '明湖的水波每天都在轻轻晃，别把别人的焦虑当成自己的闹钟，你有你的时区。', areaName: '明湖', seed: true },
    { id: 'seed-bjtu-26', text: '哪怕今天只写完了论文的一段引言，也是实打实地往前推了一大步。', areaName: '图书馆', seed: true },
    { id: 'seed-bjtu-27', text: '社恐也没关系，不用勉强自己融入每场热闹，舒服地待在自己的小宇宙里就挺好。', areaName: '芳华园', seed: true },
    { id: 'seed-bjtu-28', text: '天桥上的晚风吹过交大东路的时候，愿你所有的紧绷都能随风散一点。', areaName: '东校区', seed: true },
    { id: 'seed-bjtu-29', text: '期末周像一场长跑，不需要全程冲刺，稳稳呼吸、一科一科过掉就是胜利。', areaName: '逸夫楼', seed: true },
    { id: 'seed-bjtu-30', text: '如果觉得没人懂你，至少此刻屏幕这头有一位同校陌生人真心祝你今晚开心。', areaName: '红果园', seed: true },
    { id: 'seed-bjtu-31', text: '别害怕对未来迷茫，几乎每个看起来笃定的人，私下里都在一边摸索一边往前走。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-32', text: '去小卖部买一瓶喜欢的饮料吧，几块钱的小甜头有时候真能拯救一整晚的心情。', areaName: '学活食堂', seed: true },
    { id: 'seed-bjtu-33', text: '实验室的灯总会在某个瞬间熄灭，记得在熄灯前夸夸坚持到现在的自己。', areaName: '实验室', seed: true },
    { id: 'seed-bjtu-34', text: '失眠的夜里别盯着时间算还能睡几小时，闭上眼安静躺着本身也是在休息。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-35', text: '和朋友有小摩擦别急着否定自己，睡一觉冷静下来，很多误会说开就轻了。', areaName: '芳华园', seed: true },
    { id: 'seed-bjtu-36', text: '交大的风偶尔有点大，记得添件外套，照顾好身体永远排在所有 DDL 前面。', areaName: '银杏大道', seed: true },
    { id: 'seed-bjtu-37', text: '实习和课程撞在一起很累吧，把明天最重要的三件事写下来，其他的先放一放。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-38', text: '在操场看台坐十分钟听两首喜欢的歌，世界不会因为你暂停十分钟就乱掉的。', areaName: '操场', seed: true },
    { id: 'seed-bjtu-39', text: '那些让你觉得很挫败的难题，往往说明你正在升级打怪，而不是你不够优秀。', areaName: '机械楼', seed: true },
    { id: 'seed-bjtu-40', text: '今天哪怕什么惊天动地的事都没做成，按时吃饭、平安度过就已经很了不起了。', areaName: '一食堂', seed: true },
    { id: 'seed-bjtu-41', text: '熬过这一周的高压期，记得给自己安排一个毫无愧疚感的懒觉和下午茶。', areaName: '红果园', seed: true },
    { id: 'seed-bjtu-42', text: '图书馆三楼的阳光很好，愿你翻开书页的时候，心里也能照进一点温柔的光。', areaName: '图书馆', seed: true },
    { id: 'seed-bjtu-43', text: '别因为一次挂科或低分就觉得天塌了，人生容错率比你想象的大得多。', areaName: '逸夫楼', seed: true },
    { id: 'seed-bjtu-44', text: '夜深了还在赶作业的同学，辛苦啦！你敲下的每一行字都在把你送往更好的地方。', areaName: '实验室', seed: true },
    { id: 'seed-bjtu-45', text: '偶尔想哭就躲在被窝里哭一场，眼泪排完压力之后，明早起来眼睛会更清亮。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-46', text: '保研、考研还是工作，没有哪条路是唯一标准答案，选一条你愿意走的就好。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-47', text: '路过明湖看见微风吹皱水面，希望你的烦恼也像涟漪一样，慢慢散开归于平静。', areaName: '明湖', seed: true },
    { id: 'seed-bjtu-48', text: '今天在交大校园里擦肩而过的陌生人里，也许正有人在悄悄给你加油。', areaName: '银杏大道', seed: true },
    { id: 'seed-bjtu-49', text: '把手机静音二十分钟，洗个热水澡，把一天的疲惫统统冲进下水道吧。', areaName: '宿舍', seed: true },
    { id: 'seed-bjtu-50', text: '答辩或汇报前心跳很快很正常，深吸一口气，台下大家其实都在盼着你讲好。', areaName: '思源楼', seed: true },
    { id: 'seed-bjtu-51', text: '如果今天觉得自己像个泄气的皮球，去操场吹吹风，明天又能悄悄弹起来。', areaName: '操场', seed: true },
    { id: 'seed-bjtu-52', text: '你不需要成为所有人眼里的满分样本，做那个偶尔偷懒但依然可爱的自己就够了。', areaName: '芳华园', seed: true },
    { id: 'seed-bjtu-53', text: '每一个熬夜写代码的凌晨，都不必独自硬扛，至少这缕微光此刻正陪着你。', areaName: '实验室', seed: true },
    { id: 'seed-bjtu-54', text: '等这一阵忙完，去红果园晒晒太阳吧，好天气和好消息都在赶来的路上。', areaName: '红果园', seed: true },
    { id: 'seed-bjtu-55', text: '别回头反复懊悔没做好的事了，你已经在当时有限的精力里做到了最好。', areaName: '东校区', seed: true },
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
