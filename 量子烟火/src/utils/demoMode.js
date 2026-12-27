/**
 * ?demo=1 满血演示模式：
 * - 根据当前场景（bjtu / pku / community）生成脱敏演示情绪植物与烟火记录
 * - 绝不覆盖或污染用户真实的 localStorage
 */

import { campus, CAMPUS_ID, getLiveCoords } from '../config/campus'

export function isDemoMode() {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  return params.get('demo') === '1'
}

export function exitDemoMode() {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  url.searchParams.delete('demo')
  window.location.href = url.toString()
}

export function buildDemoPlants() {
  const now = Date.now()
  const locs = campus.innerLocations || []
  const pick = (idx) => {
    const item = locs[idx % Math.max(1, locs.length)]
    const coords = item ? getLiveCoords(item.id) : null
    return {
      locationId: item?.id || 'unlinked',
      locationName: item?.name || '未关联地点',
      lng: coords?.lng ?? null,
      lat: coords?.lat ?? null,
      locationMode: coords ? 'area' : 'unlinked',
    }
  }

  const samples = [
    {
      ...pick(0),
      plantType: 'crystal',
      color: '#7b2fff',
      glow: 'rgba(123, 47, 255, 0.65)',
      echoText: `在${pick(0).locationName}的夜色里，曾有无数人也同样为明天感到忐忑，慢慢走，答案就在路上。`,
    },
    {
      ...pick(1),
      plantType: 'flower',
      color: '#ff8fb1',
      glow: 'rgba(255, 143, 177, 0.65)',
      echoText: `穿过${pick(1).locationName}时风很轻，允许自己偶尔低落，这也是好好生活的一部分。`,
    },
    {
      ...pick(2),
      plantType: 'grass',
      color: '#4ade80',
      glow: 'rgba(74, 222, 128, 0.62)',
      echoText: `不必急着看清整个未来，在${pick(2).locationName}先照顾好此刻的呼吸就足够了。`,
    },
    {
      ...pick(3),
      plantType: 'mushroom',
      color: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.62)',
      echoText: `走过${pick(3).locationName}的时候卸下一点疲惫吧，今晚早些休息。`,
    },
    {
      ...pick(4),
      plantType: 'star',
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.68)',
      echoText: `那些微小的确幸在${pick(4).locationName}悄悄发亮，值得被时间记住。`,
    },
    {
      locationId: 'unlinked',
      locationName: '未关联地点',
      lng: null,
      lat: null,
      locationMode: 'unlinked',
      plantType: 'tree',
      color: '#34d399',
      glow: 'rgba(52, 211, 153, 0.62)',
      echoText: '即使不留下坐标，你的情绪也依然被温柔接住，不必独自扛过长夜。',
    },
  ]

  return samples.map((item, i) => ({
    ...item,
    id: `demo-${CAMPUS_ID}-${i + 1}`,
    demo: true,
    growthStage: i % 3,
    timestamp: new Date(now - (samples.length - i) * 3600 * 1000 * 6).toISOString(),
  }))
}

export function buildDemoFoodLogs() {
  const now = Date.now()
  const firstPlace = campus.canteens?.[0]
  return [
    {
      id: `demo-food-${CAMPUS_ID}-1`,
      demo: true,
      canteenId: firstPlace?.id || 'demo_place',
      canteenName: firstPlace?.name || '特色烟火点',
      dishName: campus.sceneType === 'community' ? '招牌热汤面' : '麻辣香锅',
      review: '排队久了点，但热腾腾端上来那一刻真的很治愈',
      styleId: campus.sceneType === 'community' ? 'neighbor' : 'luxun',
      styleLabel: campus.sceneType === 'community' ? '邻里种草' : '鲁迅',
      rewritten_text:
        campus.sceneType === 'community'
          ? '跟街坊们说一句实话，饭点确实要等十分钟，但这一碗热汤面端上来香气扑鼻，分量也实在，下班路过吃一碗整个人都暖和了！'
          : '我排了半小时队，本以为又要空欢喜一场，端上来一尝，热气扑面，竟大约的确是值回这一场等待的。',
      radar_data: { price: 8, fullness: 9, queue: 6, shake: 8, risk: 8 },
      timestamp: new Date(now - 3600 * 1000 * 4).toISOString(),
    },
  ]
}
