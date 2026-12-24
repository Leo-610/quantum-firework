import {
  CONFIG,
  corsHeaders,
  handleOptions,
  proxyStream,
  buildBotBody,
} from '../_lib/coze-proxy.js'
import { shouldUseGemini, streamInnerWithGemini } from '../_lib/llm-engine.js'
import { guardApiRequest } from '../_lib/guard.js'

export default async function handler(req, res) {
  Object.entries(corsHeaders()).forEach(([k, v]) => res.setHeader(k, v))
  if (handleOptions(req, res)) return

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!guardApiRequest(req, res)) return

  try {
    if (shouldUseGemini()) {
      await streamInnerWithGemini(req.body || {}, res)
      return
    }
    await proxyStream(
      { ...CONFIG.inner, label: 'Inner' },
      req.body || {},
      buildBotBody,
      res,
    )
  } catch (error) {
    if (!res.headersSent) {
      return res.status(error.status || 500).json({ error: error.message })
    }
    res.end()
  }
}
