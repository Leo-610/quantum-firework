import test from 'node:test'
import assert from 'node:assert/strict'
import { guardApiRequest } from '../api/_lib/guard.js'
import {
  validateGlimmerLocally,
  addGlimmer,
  pickRandomGlimmer,
} from '../api/_lib/glimmer-store.js'
import { buildRealityResonance } from '../src/utils/realityResonance.js'
import { getSceneStats, recordSceneEvent } from '../api/_lib/stats-store.js'

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v },
    status(code) { this.statusCode = code; return this },
    json(data) { this.body = data; return this },
  }
}

test('guardApiRequest: 拦截空输入与超长输入', () => {
  const resEmpty = createMockRes()
  const okEmpty = guardApiRequest(
    { headers: { 'x-forwarded-for': '10.0.0.1' }, body: { message: '   ' } },
    resEmpty,
  )
  assert.equal(okEmpty, false)
  assert.equal(resEmpty.statusCode, 400)

  const resLong = createMockRes()
  const okLong = guardApiRequest(
    { headers: { 'x-forwarded-for': '10.0.0.2' }, body: { message: 'a'.repeat(1005) } },
    resLong,
    { maxChars: 1000 },
  )
  assert.equal(okLong, false)
  assert.equal(resLong.statusCode, 400)
})

test('guardApiRequest: 拦截未授权 Origin，放行 bjtu.app', () => {
  const resBad = createMockRes()
  const okBad = guardApiRequest(
    { headers: { origin: 'https://evil-site.example', 'x-forwarded-for': '10.0.0.3' }, body: { message: '你好' } },
    resBad,
  )
  assert.equal(okBad, false)
  assert.equal(resBad.statusCode, 403)

  const resGood = createMockRes()
  const okGood = guardApiRequest(
    { headers: { origin: 'https://bjtu.app', 'x-forwarded-for': '10.0.0.4' }, body: { message: '你好' } },
    resGood,
  )
  assert.equal(okGood, true)
})

test('guardApiRequest: 单 IP 超出限流返回 429 与 Retry-After', () => {
  const ip = '10.0.0.99'
  for (let i = 0; i < 3; i++) {
    const r = createMockRes()
    assert.equal(
      guardApiRequest({ headers: { 'x-forwarded-for': ip }, body: { message: 'ok' } }, r, { rateLimit: 3 }),
      true,
    )
  }
  const blocked = createMockRes()
  assert.equal(
    guardApiRequest({ headers: { 'x-forwarded-for': ip }, body: { message: 'ok' } }, blocked, { rateLimit: 3 }),
    false,
  )
  assert.equal(blocked.statusCode, 429)
  assert.ok(Number(blocked.headers['Retry-After']) >= 1)
})

test('validateGlimmerLocally: 拒绝手机号/微信/网址/房号，放行纯鼓励短句', () => {
  assert.equal(validateGlimmerLocally('加油').ok, false)
  assert.equal(validateGlimmerLocally('联系我13812345678一起聊').ok, false)
  assert.equal(validateGlimmerLocally('加我vx聊一聊吧朋友').ok, false)
  assert.equal(validateGlimmerLocally('我在3号楼502室等你').ok, false)
  assert.equal(validateGlimmerLocally('去看看 https://spam.com 吧').ok, false)

  const valid = validateGlimmerLocally('今晚元大都公园晚风很舒服，辛苦了，早点休息！')
  assert.equal(valid.ok, true)
  assert.equal(valid.text, '今晚元大都公园晚风很舒服，辛苦了，早点休息！')
})

test('glimmer-store: 内存池写入与随机拾取（按场景隔离）', async () => {
  const saved = await addGlimmer({
    sceneId: 'community',
    areaName: '元大都公园',
    text: '愿每个路过北下关的晚归人都能吃上一顿热乎饭。',
  })
  assert.equal(saved.storage, 'memory')
  assert.ok(saved.glimmer.id.startsWith('gl-'))

  const picked = await pickRandomGlimmer({ sceneId: 'community' })
  assert.ok(picked.glimmer.text.length >= 6)
  assert.ok(picked.totalCount >= 6)
})

test('buildRealityResonance: 天气与深夜守夜模式正确生成上下文', () => {
  const res = buildRealityResonance({
    weatherTheme: 'rain',
    live: { weather: '小雨', temperature: '8' },
    nightWatch: true,
  })
  assert.equal(res.badge, '雨落共振')
  assert.match(res.whisper, /夜深了/)
  assert.match(res.aiPrefix, /深夜守夜模式/)
  assert.equal(res.meta.nightWatch, true)
  assert.equal(res.meta.temperature, '8')
})

test('glimmer-store: AI 语义同频微光匹配正确命中主题', async () => {
  const picked = await pickRandomGlimmer({
    sceneId: 'bjtu',
    topic: '今晚在图书馆赶论文和实验代码报错好崩溃',
  })
  assert.equal(picked.matchedBy, 'resonance')
  assert.equal(picked.matchedTopicLabel, '赶作业/论文/DDL')
  assert.ok(picked.glimmer.text.length >= 6)
})

test('stats-store: 全校片区战力与公益实效聚合统计', async () => {
  const before = await getSceneStats('bjtu')
  const after = await recordSceneEvent({
    sceneId: 'bjtu',
    type: 'shout',
    points: 15,
    areaName: '思源楼',
    stressDelta: 2,
  })
  assert.equal(after.totalReleases, before.totalReleases + 1)
  assert.equal(after.stressCheckCount, before.stressCheckCount + 1)
  assert.ok(after.rankedAreas.some(a => a.name === '思源楼' && a.points >= 435))
})
