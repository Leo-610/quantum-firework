/** 天气 × AI 现实共振 & 深夜守夜模式工具 */

const WEATHER_RESONANCE = {
  rain: {
    badge: '雨落共振',
    emoji: '🌧️',
    whisper: '外面在下雨，别忘了带伞，也别让心里淋湿。',
    aiHint: '此刻窗外正下着雨',
    plantAura: '雨露微光',
  },
  snow: {
    badge: '雪夜共振',
    emoji: '❄️',
    whisper: '下雪天很适合慢一点，把心事轻轻安放在这里。',
    aiHint: '此刻外面飘着雪',
    plantAura: '霜雪晶光',
  },
  fog: {
    badge: '雾色共振',
    emoji: '🌫️',
    whisper: '看不清远方的时候，先顾好脚下这一步就好。',
    aiHint: '此刻窗外雾气微茫',
    plantAura: '薄雾轻晕',
  },
  overcast: {
    badge: '阴云共振',
    emoji: '☁️',
    whisper: '厚厚的云层替你挡住了刺眼的光，可以安心歇一会儿。',
    aiHint: '此刻天空阴云沉静',
    plantAura: '云影柔光',
  },
  cloudy: {
    badge: '微云共振',
    emoji: '⛅',
    whisper: '云在慢慢走，情绪也会慢慢散开。',
    aiHint: '此刻多云微风',
    plantAura: '微风清韵',
  },
  clear: {
    badge: '晴空共振',
    emoji: '✨',
    whisper: '今天天色不错，抬头看看窗外，风会带走一些沉重。',
    aiHint: '此刻天气晴朗',
    plantAura: '星辉清光',
  },
}

/** 是否处于深夜守夜时段（23:00–02:59），支持 ?night=1 演示预览 */
export function isLateNightNow() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    if (params.get('night') === '1') return true
    if (params.get('night') === '0') return false
  }
  const hour = new Date().getHours()
  return hour >= 23 || hour < 3
}

/** 生成天气 + 深夜守夜共振上下文 */
export function buildRealityResonance({ weatherTheme = 'clear', live = null, nightWatch = false } = {}) {
  const base = WEATHER_RESONANCE[weatherTheme] || WEATHER_RESONANCE.clear
  const tempText = live?.temperature && live.temperature !== '--' ? `${live.temperature}°C` : ''
  const weatherLabel = [live?.weather, tempText].filter(Boolean).join(' ')

  const whisper = nightWatch
    ? `夜深了，世界安静下来，这里的灯还为你亮着。${base.whisper}`
    : base.whisper

  const aiPrefix = nightWatch
    ? `（深夜守夜模式 · ${base.aiHint}${tempText ? `，${tempText}` : ''}）`
    : `（现实共振 · ${base.aiHint}${tempText ? `，${tempText}` : ''}）`

  return {
    ...base,
    weatherLabel,
    nightWatch,
    whisper,
    aiPrefix,
    /** 透传给 Coze location / meta_data 的结构化现实上下文 */
    meta: {
      weatherTheme,
      weatherText: live?.weather || '',
      temperature: live?.temperature || '',
      nightWatch,
    },
  }
}
