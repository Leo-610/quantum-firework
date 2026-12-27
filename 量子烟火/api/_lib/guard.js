/**
 * Serverless API 基础安全护栏：
 * 1. 输入长度上限校验（防止超长恶意文本消耗 Token）
 * 2. IP 滑动窗口内存限流（防单实例高频刷接口）
 * 3. Origin 白名单校验（支持 bjtu.app / pku.cards / *.vercel.app / localhost）
 */

const WINDOW_MS = 60 * 1000
const DEFAULT_LIMIT = Number(process.env.API_RATE_LIMIT_PER_MIN) || 18
const DEFAULT_MAX_CHARS = 1000

const ipHits = new Map()

function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim()
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
}

function isOriginAllowed(origin) {
  if (!origin) return true
  try {
    const { hostname } = new URL(origin)
    if (
      hostname === 'bjtu.app' ||
      hostname === 'www.bjtu.app' ||
      hostname === 'pku.cards' ||
      hostname === 'www.pku.cards' ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.endsWith('.vercel.app')
    ) {
      return true
    }
    const extra = (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
    return extra.some(item => origin === item || hostname === item)
  } catch {
    return false
  }
}

function checkRateLimit(ip, limit) {
  const now = Date.now()
  const cutoff = now - WINDOW_MS
  const list = (ipHits.get(ip) || []).filter(ts => ts > cutoff)

  if (list.length >= limit) {
    const oldest = list[0]
    const retryAfterSec = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000))
    ipHits.set(ip, list)
    return { allowed: false, retryAfterSec }
  }

  list.push(now)
  ipHits.set(ip, list)

  // 防止 Map 无限增长
  if (ipHits.size > 500) {
    for (const [k, v] of ipHits.entries()) {
      const fresh = v.filter(ts => ts > cutoff)
      if (fresh.length === 0) ipHits.delete(k)
      else ipHits.set(k, fresh)
    }
  }

  return { allowed: true, retryAfterSec: 0 }
}

export function extractPrimaryText(body = {}) {
  return String(
    body.user_input ??
    body.user_text ??
    body.userText ??
    body.original_review ??
    body.originalReview ??
    body.message ??
    body.query ??
    body.content ??
    ''
  )
}

/**
 * 统一入口校验：通过返回 true；拦截时直接写回 HTTP 响应并返回 false
 */
export function guardApiRequest(req, res, { maxChars = DEFAULT_MAX_CHARS, rateLimit = DEFAULT_LIMIT, requireMessage = true } = {}) {
  const origin = req.headers?.origin
  if (origin && !isOriginAllowed(origin)) {
    res.status(403).json({ error: '请求来源未授权' })
    return false
  }

  const ip = getClientIp(req)
  const rl = checkRateLimit(ip, rateLimit)
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec))
    res.status(429).json({
      error: `请求过于频繁，请 ${rl.retryAfterSec} 秒后再试`,
    })
    return false
  }

  if (requireMessage) {
    const text = extractPrimaryText(req.body || {})
    if (!text.trim()) {
      res.status(400).json({ error: '输入内容不能为空' })
      return false
    }
    if (text.length > maxChars) {
      res.status(400).json({ error: `单次输入请控制在 ${maxChars} 字以内` })
      return false
    }
  }

  return true
}
