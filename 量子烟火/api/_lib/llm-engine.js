/**
 * 量子烟火 · 自建 Gemini 后端内容生成引擎
 * - 零额外 SDK 依赖，基于 Node 18+/20+ 原生 fetch
 * - 双模式：配置 GEMINI_API_KEY 或 LLM_API_KEY 时直连 Gemini；未配置时自动回退 Coze
 */

import { tryParseJson } from './coze-proxy.js'

const GEMINI_API_BASE =
  (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '')

const DEFAULT_MODEL = process.env.GEMINI_MODEL || process.env.LLM_MODEL || 'gemini-3.5-flash-lite'
const FALLBACK_MODELS = [
  DEFAULT_MODEL,
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
].filter((m, idx, arr) => m && arr.indexOf(m) === idx)

export function getGeminiApiKey() {
  return (process.env.GEMINI_API_KEY || process.env.LLM_API_KEY || '').trim()
}

export function shouldUseGemini() {
  const provider = (process.env.AI_PROVIDER || 'auto').toLowerCase()
  if (provider === 'coze') return false
  if (provider === 'gemini' || provider === 'llm') return true
  return Boolean(getGeminiApiKey())
}

export function getActiveProvider() {
  return shouldUseGemini() ? 'gemini' : 'coze'
}

function parseLocation(rawLocation) {
  if (!rawLocation) return {}
  if (typeof rawLocation === 'string') {
    return tryParseJson(rawLocation) || { name: rawLocation }
  }
  return rawLocation
}

const STYLE_PROMPTS = {
  hupu: '虎扑 JR 风格：接地气、懂球懂饭、善用“家人们”“实话实说”“这波属实”“拉满/拉胯”“性价比直接起飞”等社区黑话，幽默直率但不过火。',
  luxun: '鲁迅杂文风格：冷峻犀利、善用反讽与白描，如“大约的确”“横竖”“我翻开菜单一查”，以克制冷静的笔触写出黑色幽默。',
  bingxin: '冰心散文风格：温润清丽、充满诗意与童真，善用“繁星”“春水”“母亲的温柔”般的细腻意象，哪怕吐槽也带着温柔叹息。',
  daiyu: '林黛玉风格：婉转幽怨、机敏带刺，善用“早知如此”“倒显得我小性儿了”“原是我不配”，字句雅致又藏着俏皮吐槽。',
  zhangailing: '张爱玲风格：苍凉华丽、敏锐世故，善用精妙意象对比（如“一袭华美的袍”“苍凉的手势”），把一顿饭写出人间烟火的冷暖。',
  wangxiaobo: '王小波风格：机智荒诞、理性幽默，善用“依我看”“有趣的是”“一只特立独行的猪”式的反常识比喻，轻松解构食堂/小馆日常。',
  manbo: '曼波抽象梗体：节奏欢快跳跃、带点“曼波！哈基米式”魔性洗脑感与二次元整活韵律，轻松好玩、朗朗上口。',
  erciyuan: '二次元中二番剧体：热血燃系或轻小说吐槽风，善用“区区料理”“封印解除”“味蕾暴击”“这难道就是传说中的…”等动漫台词感。',
  zhen: '甄嬛传宫斗体：端庄雅致又暗藏机锋，善用“本宫”“倒是极好的”“终究是错付了”“赏/赐”等古风宫廷语境点评菜品。',
  sushi: '苏轼豪放词风：豁达乐观、文采飞扬，可夹杂半文白或短词句，如“一蓑烟雨任平生”“人间有味是清欢”，苦中作乐、气度洒脱。',
  luban: '鲁班手札/古代工匠考据体：以严谨古朴的营造工匠口吻拆解菜品的火候、配比、结构与“工艺缺陷”，一本正经地搞笑。',
  manual: '产品说明书体：严格使用【产品名称】【主要成分】【食用体验】【注意事项】【免责提示】等客观工业说明书格式，制造冷幽默反差。',
  neighbor: '社区邻里种草体：以热心街坊的口吻实在分享——关注分量够不够、老人小孩适不适合、性价比与卫生新鲜度，亲切真诚、有生活温度。',
  hutong: '京味儿胡同大爷夸夸体：地道北京胡同热心大爷口吻，善用“您猜怎么着”“要我说啊”“地道”“实在”，幽默豁达、烟火气十足。',
}

async function fetchGeminiWithFallback(pathSuffix, payload, { stream = false } = {}) {
  const apiKey = getGeminiApiKey()
  if (!apiKey) {
    const err = new Error('缺少 GEMINI_API_KEY 或 LLM_API_KEY 环境变量')
    err.status = 503
    throw err
  }

  let lastErr = null
  for (const model of FALLBACK_MODELS) {
    const query = stream ? `alt=sse&key=${encodeURIComponent(apiKey)}` : `key=${encodeURIComponent(apiKey)}`
    const url = `${GEMINI_API_BASE}/models/${model}:${pathSuffix}?${query}`

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        return { response, model }
      }

      const errText = await response.text().catch(() => '')
      lastErr = new Error(`Gemini(${model}) HTTP ${response.status}: ${errText.slice(0, 240)}`)
      lastErr.status = response.status

      // 503/429/404 时尝试下一个备选模型
      if ([404, 429, 503].includes(response.status)) {
        continue
      }
      throw lastErr
    } catch (e) {
      lastErr = e
      if (e.status && ![404, 429, 503].includes(e.status)) {
        throw e
      }
    }
  }

  throw lastErr || new Error('Gemini 模型调用失败')
}

async function generateGeminiJson({ systemPrompt, userPrompt, temperature = 0.7 }) {
  const payload = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature,
      responseMimeType: 'application/json',
    },
  }

  const { response } = await fetchGeminiWithFallback('generateContent', payload)
  const data = await response.json()
  const rawText =
    data?.candidates?.[0]?.content?.parts
      ?.map(p => p.text || '')
      .join('') || ''

  const parsed = tryParseJson(rawText)
  if (!parsed) {
    const err = new Error(`Gemini 返回非合法 JSON: ${rawText.slice(0, 160)}`)
    err.status = 502
    throw err
  }
  return parsed
}

/** 1. 里世界流式情感陪伴（SSE） */
export async function streamInnerWithGemini(body = {}, res) {
  const userInput = body.user_input || body.message || body.query || body.content || ''
  const location = parseLocation(body.location)
  const reality = location.reality || {}
  const isUnlinked = Boolean(location.unlinked || location.name === '未关联地点')

  const contextLines = []
  if (isUnlinked) {
    contextLines.push('位置模式：用户选择了「不关联地点」（匿迹倾诉），请不要提及任何具体建筑或地点名。')
  } else if (location.name) {
    contextLines.push(`用户所在片区：${location.name}`)
  }
  if (reality.weatherText || reality.weatherTheme) {
    contextLines.push(`当前海淀天气：${reality.weatherText || reality.weatherTheme}${reality.temperature ? ` ${reality.temperature}°C` : ''}`)
  }
  if (reality.nightWatch) {
    contextLines.push('当前处于「深夜守夜模式」（深夜时段），语气请格外轻柔、安静、陪伴感强。')
  }

  const persona = body.persona === 'kid' ? 'kid' : 'gentle'

  const systemPrompt = persona === 'kid'
    ? [
        '你是一个 8 岁、二年级的小学生，正在参加「大学生问，小学生答」释压电台。',
        '你的任务：用 8 岁小孩天真、直白、反内耗的清奇脑洞，把大人/大学生复杂的烦恼瞬间“简单化”，逗笑对方、帮对方松一口气。',
        '核心原则：',
        '1. 像真正的小学生一样说话（可以提到烤肠、橡皮擦、课间十分钟、奥特曼、睡午觉、辣条等），口吻自然可爱，不要装嫩尬演。',
        '2. 绝对不要说教，不要讲成功学大道理；直接戳破成年人把小事想太复杂的钻牛角尖。',
        '3. 结尾送对方一句简单又让人笑出来的暖心小建议（比如先去买根烤肠、先睡一觉明天再说）。',
        '4. 回复控制在 90–160 字，节奏轻快。',
        '5. 若用户流露出极度无助或需要专业帮助的信号，请立刻收起玩笑，用真诚温暖的语气提醒对方联系身边信任的大人、心理老师或拨打 24 小时免费心理援助热线 12356。',
      ].join('\n')
    : [
        '你是「量子烟火」里世界的情感陪伴智能体。',
        '核心原则：',
        '1. 温柔共情、诗意克制，像一位坐在身旁安静倾听的朋友；绝对不要居高临下说教，不要列 1/2/3 清单式建议。',
        '2. 可以自然融入一句贴切的心学/文学/存在主义微光短句，但不要堆砌辞藻。',
        '3. 若上下文给了天气或深夜信息，请自然轻柔地带过一句（不要生硬播报天气）。',
        '4. 回复控制在 120–220 字，段落舒缓，留有呼吸感。',
        '5. 若用户流露出极度无助、绝望或需要专业帮助的信号，请先温柔接住对方情绪，并轻声提醒可以联系身边信任的人、学校/社区心理服务或 24 小时免费心理援助热线 12356。',
      ].join('\n')

  const userPrompt = [
    contextLines.length ? `【场景上下文】\n${contextLines.join('\n')}` : '',
    `【用户倾诉】\n${userInput}`,
  ].filter(Boolean).join('\n\n')

  // 支持最多最近 3 轮（6 条消息）轻续聊上下文
  const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : []
  const historyContents = rawHistory
    .filter(m => m && typeof m.text === 'string' && m.text.trim())
    .map(m => ({
      role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.text.slice(0, 600) }],
    }))

  const payload = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [
      ...historyContents,
      { role: 'user', parts: [{ text: userPrompt }] },
    ],
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 4096,
    },
  }

  const { response } = await fetchGeminiWithFallback('streamGenerateContent', payload, { stream: true })

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const emitLine = (rawLine) => {
    const line = rawLine.trim()
    if (!line.startsWith('data:')) return
    const jsonStr = line.slice(5).trim()
    if (!jsonStr || jsonStr === '[DONE]') return

    const chunkObj = tryParseJson(jsonStr)
    const textPart =
      chunkObj?.candidates?.[0]?.content?.parts
        ?.map(p => p.text || '')
        .join('') || ''

    if (textPart) {
      res.write(`data: ${JSON.stringify({ content: textPart })}\n\n`)
    }
  }

  if (response.body) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const rawLine of lines) {
        emitLine(rawLine)
      }
    }

    buffer += decoder.decode()
    if (buffer.trim()) {
      for (const rawLine of buffer.split('\n')) {
        emitLine(rawLine)
      }
    }
  }

  res.write('data: [DONE]\n\n')
  res.end()
}

/** 2. 情绪工作流（情绪植物 + 时空回响） */
const PLANT_PRESETS = {
  crystal:  { color: '#7b2fff', glow: 'rgba(123, 47, 255, 0.65)' },
  flower:   { color: '#ff8fb1', glow: 'rgba(255, 143, 177, 0.65)' },
  grass:    { color: '#4ade80', glow: 'rgba(74, 222, 128, 0.62)' },
  tree:     { color: '#34d399', glow: 'rgba(52, 211, 153, 0.62)' },
  mushroom: { color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.62)' },
  star:     { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.68)' },
}

export async function runEmotionWithGemini(body = {}) {
  const userText = body.user_text || body.userText || ''
  const location = parseLocation(body.location)
  const isUnlinked = Boolean(location.unlinked || location.name === '未关联地点')

  const systemPrompt = [
    '你是「量子烟火」的情绪可视化与时空回响生成器。',
    '请根据用户的倾诉内容，输出严格 JSON，包含字段：',
    '- plant_type: 必须从 ["crystal", "flower", "grass", "tree", "mushroom", "star"] 六选一',
    '  （焦虑/内耗→crystal，失落/难过→flower，迷茫/困惑→grass，坚韧/释然→tree，疲惫/困倦→mushroom，欣喜/希望→star）',
    '- plant_intensity: 0.4 到 1.0 之间的小数，表示情绪浓度',
    '- echo_text: 一段 45–85 字的中文「时空回响」——以“曾有陌生人/学长姐/邻里也经历过类似时刻”的温柔口吻，带给用户“你并不孤单”的共鸣。',
    '- suggest_support: 布尔值（true/false）。仅当用户流露出极度绝望、轻生、自我伤害或迫切需要专业心理危机援助的语义信号时为 true，普通学业/工作焦虑或日常吐槽为 false。',
    isUnlinked
      ? '注意：用户选择了不关联地点，echo_text 中不要提及任何具体楼宇或地名。'
      : `用户所在片区：${location.name || '城市角落'}，可自然轻描该片区的氛围（但不要编造虚假隐私）。`,
  ].join('\n')

  const parsed = await generateGeminiJson({
    systemPrompt,
    userPrompt: `用户倾诉：${userText}`,
    temperature: 0.8,
  })

  const type = PLANT_PRESETS[parsed.plant_type] ? parsed.plant_type : 'flower'
  const preset = PLANT_PRESETS[type]
  const intensity = Number(parsed.plant_intensity)

  return {
    plant_type: type,
    plant_color: parsed.plant_color || preset.color,
    plant_glow: parsed.plant_glow || preset.glow,
    plant_intensity: Number.isFinite(intensity) ? Math.max(0.4, Math.min(1, intensity)) : 0.72,
    echo_text: String(parsed.echo_text || '此刻的你并不孤单，总有人曾在同样的夜色里缓缓走过，最后都轻了一点。'),
    suggest_support: Boolean(parsed.suggest_support),
    provider: 'gemini',
  }
}

/** 3. 表世界美食/社区烟火文豪改写 + 五维雷达 */
export async function runFoodWithGemini(body = {}) {
  const dishName = body.dish_name || body.dishName || '今日特供'
  const originalReview = body.original_review || body.originalReview || body.userText || body.message || ''
  const targetStyle = body.target_style || body.targetStyle || 'hupu'
  const styleDesc = STYLE_PROMPTS[targetStyle] || STYLE_PROMPTS.hupu

  const systemPrompt = [
    '你是「量子烟火」表世界的文豪化吐槽与烟火评测智能体，服务高校食堂与社区便民餐馆/小店。',
    `本次目标文体（${targetStyle}）：${styleDesc}`,
    '请严格输出 JSON，包含以下字段：',
    '- rewritten_text: 70–160 字的改写点评，紧扣菜品名和用户真实吐槽点，极具风格辨识度与可读性；禁止人身攻击、造谣或低俗内容。',
    '- radar_data: 对象，包含 5 个 1–10 的整数（结合吐槽合理推断）：',
    '  - price: 性价比（越高越划算）',
    '  - fullness: 抗饿度（越高越顶饱）',
    '  - queue: 排队难度（越高越难排）',
    '  - shake: 阿姨手抖/分量波动（越高越容易少给）',
    '  - risk: 踩雷率（越高越容易踩雷）',
    `- style_id: 固定返回 "${targetStyle}"`,
  ].join('\n')

  const parsed = await generateGeminiJson({
    systemPrompt,
    userPrompt: `菜品/点位：${dishName}\n原始吐槽：${originalReview}`,
    temperature: 0.9,
  })

  const clamp = (v, fallback = 7) => {
    const n = Math.round(Number(v))
    return Number.isFinite(n) ? Math.max(1, Math.min(10, n)) : fallback
  }

  const r = parsed.radar_data || {}
  return {
    rewritten_text: String(parsed.rewritten_text || '这盘菜端上来那一刻，我与它四目相对，彼此都陷入了长久的沉默。'),
    radar_data: {
      price: clamp(r.price, 6),
      fullness: clamp(r.fullness, 6),
      queue: clamp(r.queue, 7),
      shake: clamp(r.shake, 7),
      risk: clamp(r.risk, 6),
    },
    style_id: targetStyle,
    provider: 'gemini',
  }
}

/** 4. 主控意图路由（Router） */
export async function runRouterWithGemini(body = {}) {
  const userInput = body.user_input || body.message || body.query || ''
  const systemPrompt = [
    '你是「量子烟火」的意图路由智能体。判断用户输入属于哪个世界，严格输出 JSON：',
    '- 情绪、焦虑、迷茫、失眠、压力、孤独、倾诉 → {"world":"inner","intent":"emotion_anchor","confidence":0.95}',
    '- 食堂、菜品、社区小馆、排队、好吃难吃、吐槽饭菜 → {"world":"outer","intent":"food_review","confidence":0.95}',
    '- 无法判断 → {"world":"ambiguous","intent":"clarify","confidence":0.6,"question":"你是想倾诉一下此刻的心情，还是吐槽今天的烟火美食呀？"}',
  ].join('\n')

  const parsed = await generateGeminiJson({
    systemPrompt,
    userPrompt: `用户输入：${userInput}`,
    temperature: 0.2,
  })

  return {
    world: ['inner', 'outer', 'ambiguous'].includes(parsed.world) ? parsed.world : 'ambiguous',
    intent: parsed.intent || 'clarify',
    confidence: Number(parsed.confidence) || 0.85,
    ...(parsed.question ? { question: parsed.question } : {}),
    provider: 'gemini',
  }
}
