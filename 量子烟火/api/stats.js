import { corsHeaders, handleOptions } from './_lib/coze-proxy.js'
import { guardApiRequest } from './_lib/guard.js'
import { getSceneStats, recordSceneEvent } from './_lib/stats-store.js'

export default async function handler(req, res) {
  Object.entries(corsHeaders()).forEach(([k, v]) => res.setHeader(k, v))
  if (handleOptions(req, res)) return

  if (req.method === 'GET') {
    try {
      const sceneId = req.query?.scene || 'bjtu'
      const stats = await getSceneStats(sceneId)
      return res.status(200).json(stats)
    } catch (error) {
      return res.status(500).json({ error: error.message || '获取公益实效统计失败' })
    }
  }

  if (req.method === 'POST') {
    const body = req.body || {}
    // 复用统一来源与限流校验（不需要文本内容）
    if (!guardApiRequest(req, res, { requireMessage: false, rateLimit: 30 })) return

    try {
      const stats = await recordSceneEvent({
        sceneId: body.sceneId || body.scene || 'bjtu',
        type: body.type || 'release',
        points: body.points,
        areaName: body.areaName || '',
        stressDelta: typeof body.stressDelta === 'number' ? body.stressDelta : null,
      })
      return res.status(200).json({ ok: true, stats })
    } catch (error) {
      return res.status(500).json({ error: error.message || '记录片区能量失败' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
