import {
  CONFIG,
  corsHeaders,
  handleOptions,
  proxyJson,
} from './_lib/coze-proxy.js'
import { shouldUseGemini, runEmotionWithGemini } from './_lib/llm-engine.js'
import { guardApiRequest } from './_lib/guard.js'

export default async function handler(req, res) {
  Object.entries(corsHeaders()).forEach(([k, v]) => res.setHeader(k, v))
  if (handleOptions(req, res)) return

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!guardApiRequest(req, res)) return

  try {
    if (shouldUseGemini()) {
      const data = await runEmotionWithGemini(req.body || {})
      return res.status(200).json(data)
    }
    const data = await proxyJson(
      { ...CONFIG.emotion, label: 'EmotionWF' },
      req.body || {},
      (body) => ({
        user_text: body.user_text || body.userText || '',
        location: body.location || {},
      }),
    )
    return res.status(200).json(data)
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.message })
  }
}
