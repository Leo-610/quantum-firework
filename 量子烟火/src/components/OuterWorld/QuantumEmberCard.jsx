import React, { useMemo } from 'react'
import { Sparkles, Flame, Navigation } from 'lucide-react'
import { useEmotionStore } from '../../store/emotionStore'
import { CAMPUS_LANDMARKS, CAMPUS_CANTEENS } from '../../config/campus'

function distSq(a, b) {
  return (a.lng - b.lng) ** 2 + (a.lat - b.lat) ** 2
}

const PLANT_LABELS = {
  crystal: '水晶草',
  flower: '情绪花',
  star: '星光草',
  grass: '迷雾藤',
  tree: '微光树',
  mushroom: '云朵菇',
}

/**
 * 量子纠缠 · 烟火余烬
 * 在表世界中感知里世界最近一次情绪着陆，推荐就近烟火点位，形成双世界情感闭环
 */
export default function QuantumEmberCard({ onPickPlace }) {
  const plants = useEmotionStore(s => s.plants)

  const entanglement = useMemo(() => {
    if (!plants || plants.length === 0) return null
    const latest = plants[plants.length - 1]
    const hasCoords = typeof latest.lng === 'number' && typeof latest.lat === 'number'

    // 找到离该情绪着陆点最近的食堂/社区烟火点
    let nearest = CAMPUS_CANTEENS[0] || null
    if (hasCoords && CAMPUS_CANTEENS.length > 0) {
      let bestDist = Infinity
      for (const c of CAMPUS_CANTEENS) {
        const lm = CAMPUS_LANDMARKS.find(item => item.id === c.id)
        if (!lm) continue
        const d = distSq(latest, lm)
        if (d < bestDist) {
          bestDist = d
          nearest = c
        }
      }
    }

    return {
      latest,
      hasCoords,
      nearest,
      plantLabel: PLANT_LABELS[latest.plantType] || latest.plantType || '情绪植物',
      locLabel: latest.locationName || (latest.locationMode === 'unlinked' ? '私密星海' : '校园'),
    }
  }, [plants])

  if (!entanglement) return null

  return (
    <div className="rounded-xl border border-amber-400/30 bg-gradient-to-br from-orange-950/65 via-amber-950/45 to-cyan-950/35 p-3 shadow-[0_0_20px_rgba(245,166,35,0.12)]">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-300 font-semibold">
          <Sparkles size={12} className="text-cyan-300" />
          量子纠缠 · 烟火余烬
        </span>
        <span className="text-[10px] font-mono text-amber-200/55">
          {entanglement.hasCoords ? '已在地图点亮余烬' : '来自里世界回响'}
        </span>
      </div>

      <p className="text-xs text-amber-100/85 leading-relaxed">
        你在里世界「<span className="text-cyan-300">{entanglement.locLabel}</span>」安放过一株
        「<span className="text-amber-300">{entanglement.plantLabel}</span>」。
        {entanglement.nearest
          ? `此刻切入表世界，不妨去附近的「${entanglement.nearest.name}」吃顿热乎的，让日常烟火接住那份情绪。`
          : '此刻切入表世界，用一顿热乎饭菜接住那份情绪吧。'}
      </p>

      {entanglement.nearest && onPickPlace && (
        <button
          type="button"
          onClick={() => onPickPlace(entanglement.nearest.id)}
          className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md border border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 transition-colors"
        >
          <Flame size={12} />
          <Navigation size={11} />
          飞往「{entanglement.nearest.name}」沾点烟火气
        </button>
      )}
    </div>
  )
}
