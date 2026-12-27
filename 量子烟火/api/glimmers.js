import { corsHeaders, handleOptions } from './_lib/coze-proxy.js'
import { guardApiRequest } from './_lib/guard.js'
import {
  validateGlimmerLocally,
  moderateGlimmerWithAI,
  addGlimmer,
  pickRandomGlimmer,
} from './_lib/glimmer-store.js'
import { recordSceneEvent } from './_lib/stats-store.js'

export default async function handler(req, res) {
  Object.entries(corsHeaders()).forEach(([k, v]) => res.setHeader(k, v))
  if (handleOptions(req, res)) return

  if (req.method === 'GET') {
    try {
      const sceneId = req.query?.scene || 'bjtu'
      const excludeId = req.query?.exclude || ''
      const topic = req.query?.topic || ''
      const data = await pickRandomGlimmer({ sceneId, excludeId, topic })
      return res.status(200).json(data)
    } catch (error) {
      return res.status(500).json({ error: error.message || '拾取微光失败' })
    }
  }

  if (req.method === 'POST') {
    const body = req.body || {}
    // 复用统一限流与来源校验
    req.body = { ...body, message: body.text || '' }
    if (!guardApiRequest(req, res, { maxChars: 60, rateLimit: 10 })) return

    const localCheck = validateGlimmerLocally(body.text)
    if (!localCheck.ok) {
      return res.status(400).json({ error: localCheck.reason })
    }

    const aiCheck = await moderateGlimmerWithAI(localCheck.text)
    if (!aiCheck.approved) {
      return res.status(400).json({ error: aiCheck.reason })
    }

    try {
      const saved = await addGlimmer({
        sceneId: body.sceneId || body.scene || 'bjtu',
        areaName: body.areaName || '',
        text: localCheck.text,
      })
      // 同步计入全校/社区公益实效统计
      recordSceneEvent({
        sceneId: body.sceneId || body.scene || 'bjtu',
        type: 'glimmer',
        points: 15,
        areaName: body.areaName || '',
      }).catch(() => {})
      return res.status(201).json({ ok: true, ...saved })
    } catch (error) {
      return res.status(500).json({ error: error.message || '投递微光失败' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
