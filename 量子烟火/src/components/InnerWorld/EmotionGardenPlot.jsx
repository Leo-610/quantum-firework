import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sprout, Droplets, Sparkles, MapPin, Heart } from 'lucide-react'
import { useEmotionStore } from '../../store/emotionStore'
import { useWorldStore } from '../../store/worldStore'
import { campus, getLiveCoords } from '../../config/campus'
import { flyTo } from '../../api/amap'
import { resolvePlantVisual, getPlantStageImage } from '../../constants/plantVisuals'

const STAGE_META = [
  { label: '萌芽', badge: '🌱 萌芽' },
  { label: '抽枝', badge: '🌿 含苞' },
  { label: '盛放', badge: '✨ 盛放' },
]

function getGardenMeta() {
  if (campus.sceneType === 'community') {
    return {
      title: '元大都秘密花圃',
      subtitle: '社区专属 3×3 情绪小花园 · 用深呼吸把烦恼养开花',
      locId: 'park',
    }
  }
  if (campus.id === 'pku') {
    return {
      title: '未名湖畔秘密花圃',
      subtitle: '校园专属 3×3 情绪小菜园 · 用深呼吸把压力养开花',
      locId: 'garden',
    }
  }
  return {
    title: '红果园秘密情绪花圃',
    subtitle: '校内开辟的 3×3 专属小菜园 · 用 4 秒深呼吸把紧绷养开花',
    locId: 'garden',
  }
}

/**
 * 校园/社区专属「3×3 量子情绪花圃（情绪小菜园）」
 * 玩法创新：
 * 1. 每一次温柔倾诉种下的植物自动长进 9 格花圃，肉眼可见养成一片发光花园；
 * 2. 点击任意植物可触发「4 秒正念深呼吸浇水」：萌芽 → 抽枝 → 盛放（+5 烟火值）；
 * 3. 盛放后可点击「采摘微光种子」：将消化好的情绪转化为一句善意微光送给同片区陌生人（+15 烟火值）。
 */
export default function EmotionGardenPlot({ onHarvestToHelper }) {
  const plants = useEmotionStore(s => s.plants)
  const waterPlant = useEmotionStore(s => s.waterPlant)
  const harvestPlant = useEmotionStore(s => s.harvestPlant)
  const regrowPlant = useEmotionStore(s => s.regrowPlant)
  const archiveFromGarden = useEmotionStore(s => s.archiveFromGarden)
  const addEnergy = useEmotionStore(s => s.addEnergy)
  const mapInstance = useWorldStore(s => s.mapInstance)
  const setPanelOpen = useWorldStore(s => s.setPanelOpen)
  const setGardenOpen = useWorldStore(s => s.setGardenOpen)

  const [selectedId, setSelectedId] = useState(null)
  const [breathing, setBreathing] = useState(false)
  const [breathProgress, setBreathProgress] = useState(0)
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const gardenMeta = getGardenMeta()
  // 展示最近的 9 株未移出花圃的植物填满 3×3 花圃
  const gardenPlants = plants.filter(p => !p.archivedFromGarden).slice(-9)
  const slots = Array.from({ length: 9 }, (_, i) => gardenPlants[i] || null)
  const activePlant = gardenPlants.find(p => p.id === selectedId) || gardenPlants[gardenPlants.length - 1] || null

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const handleFlyToGarden = () => {
    const coords = getLiveCoords(gardenMeta.locId)
    if (!coords) {
      setToast('当前场景暂未配置花圃坐标')
      setTimeout(() => setToast(null), 3000)
      return
    }
    const ok = window.__qf_highlightGarden?.({
      lng: coords.lng,
      lat: coords.lat,
      title: gardenMeta.title,
      count: gardenPlants.length,
    })
    if (ok) {
      setPanelOpen(false)
    } else if (mapInstance) {
      setPanelOpen(false)
      flyTo(mapInstance, { lng: coords.lng, lat: coords.lat, zoom: 18.4, pitch: 58 })
    } else {
      setToast('3D 地图仍在加载中，请稍候再点一次')
      setTimeout(() => setToast(null), 3000)
    }
  }

  const handleStartBreathWater = (plant) => {
    if (!plant || breathing) return
    const currStage = Number(plant.growthStage) || 0
    if (currStage >= 2) return

    setBreathing(true)
    setBreathProgress(0)
    setToast(null)

    let step = 0
    const totalSteps = 40 // 4 秒（100ms × 40）
    timerRef.current = setInterval(() => {
      step += 1
      setBreathProgress(Math.round((step / totalSteps) * 100))
      if (step >= totalSteps) {
        clearInterval(timerRef.current)
        timerRef.current = null
        setBreathing(false)
        setBreathProgress(0)
        const nextStage = waterPlant(plant.id)
        addEnergy(5, gardenMeta.title)
        setToast(
          nextStage >= 2
            ? '✨ 4 秒呼吸浇水完成！这株情绪植物已盛放，可以采摘成一缕微光送给陌生人啦（+5 烟火值）'
            : '💧 4 秒呼吸浇水完成！植物已抽枝长大了一点，你也更放松了一点（+5 烟火值）'
        )
        setTimeout(() => setToast(null), 4000)
      }
    }, 100)
  }

  const handleQuickHarvest = (plant) => {
    if (!plant || plant.harvested) return
    const ok = harvestPlant(plant.id)
    if (!ok) return
    addEnergy(15, gardenMeta.title)
    const visual = resolvePlantVisual(plant.plantType)
    setToast(`🧺 采摘成功！「${visual.name}」的盛放能量已收入囊中（+15 烟火值）`)
    setTimeout(() => setToast(null), 3800)
  }

  const handleHarvestWithGlimmer = (plant) => {
    if (!plant) return
    const ok = harvestPlant(plant.id)
    if (ok) addEnergy(15, gardenMeta.title)
    const visual = resolvePlantVisual(plant.plantType)
    onHarvestToHelper?.(`你在「${gardenMeta.title}」把一株「${visual.name}」养到了盛放，顺手留一句温暖微光送给下一位路过这里的人吧！`)
  }

  const handleRegrow = (plant) => {
    if (!plant) return
    regrowPlant(plant.id)
    setToast('🌿 已修剪枝叶，植物回到「含苞」期，再浇水 1 次即可二茬盛放')
    setTimeout(() => setToast(null), 3500)
  }

  const handleArchive = (plant) => {
    if (!plant) return
    archiveFromGarden(plant.id)
    setToast('🧹 已腾出该花格，原植物仍保存在你的情绪图鉴中')
    setTimeout(() => setToast(null), 3500)
  }

  const bloomCount = gardenPlants.filter(p => (Number(p.growthStage) || 0) >= 2).length

  return (
    <div className="rounded-xl border border-emerald-400/25 bg-gradient-to-br from-emerald-950/40 via-slate-950/70 to-cyan-950/35 p-3.5 space-y-3">
      {/* 顶部标题与地图联动 */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-mono font-bold text-emerald-200 inline-flex items-center gap-1.5">
            <Sprout size={13} className="text-emerald-300" />
            {gardenMeta.title}（{gardenPlants.length}/9 格）
          </p>
          <p className="text-[10px] text-emerald-100/60 mt-0.5 leading-relaxed">
            {gardenMeta.subtitle}
          </p>
        </div>
        <div className="shrink-0 flex flex-col gap-1 items-end">
          <button
            type="button"
            onClick={() => setGardenOpen(true)}
            className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded-lg border border-emerald-300/55 bg-emerald-400/20 text-emerald-100 hover:bg-emerald-400/35 transition-colors"
          >
            <Sparkles size={10} /> 进入3D花园
          </button>
          <button
            type="button"
            onClick={handleFlyToGarden}
            className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-lg border border-emerald-400/25 bg-emerald-500/10 text-emerald-200/80 hover:bg-emerald-500/25 transition-colors"
            title="在 3D 地图上点亮并飞往这片秘密花圃"
          >
            <MapPin size={10} /> 地图点亮花圃
          </button>
        </div>
      </div>

      {/* 3×3 发光花圃土壤网格 */}
      <div className="grid grid-cols-3 gap-2">
        {slots.map((plant, idx) => {
          if (!plant) {
            return (
              <div
                key={`empty-${idx}`}
                className="aspect-square rounded-xl border border-dashed border-emerald-400/20 bg-black/25 flex flex-col items-center justify-center text-emerald-300/30 text-[10px] font-mono"
              >
                <span>＋</span>
                <span className="mt-0.5">空花格</span>
              </div>
            )
          }

          const visual = resolvePlantVisual(plant.plantType)
          const stageIdx = Math.min(2, Number(plant.growthStage) || 0)
          const stage = STAGE_META[stageIdx]
          const isSelected = activePlant?.id === plant.id

          return (
            <button
              key={plant.id}
              type="button"
              onClick={() => setSelectedId(plant.id)}
              className={`relative aspect-square rounded-xl p-1.5 border transition-all flex flex-col items-center justify-between overflow-hidden ${
                isSelected
                  ? 'border-emerald-300/80 bg-emerald-950/60 shadow-[0_0_16px_rgba(52,211,153,0.28)]'
                  : 'border-emerald-400/20 bg-black/35 hover:border-emerald-400/45'
              }`}
            >
              <div className="w-full flex items-center justify-between text-[9px] font-mono px-0.5">
                <span className={stageIdx >= 2 && plant.harvested ? 'text-amber-200' : 'text-emerald-200/80'}>
                  {stageIdx >= 2 && plant.harvested ? '🧺 已采摘' : stage.badge}
                </span>
              </div>
              <img
                src={getPlantStageImage(plant.plantType, stageIdx)}
                alt={visual.name}
                className="w-12 h-12 rounded-lg object-cover transition-all duration-300"
              />
              <span className="text-[9px] font-mono text-cyan-100/75 truncate w-full text-center">
                {visual.name.split('·')[0].trim()}
              </span>
            </button>
          )
        })}
      </div>

      {/* 选中植物照料操作台（4 秒正念呼吸浇水 + 盛放采摘微光） */}
      {activePlant ? (
        <div className="rounded-xl border border-emerald-400/20 bg-black/35 p-2.5 space-y-2">
          {(() => {
            const visual = resolvePlantVisual(activePlant.plantType)
            const stageIdx = Math.min(2, Number(activePlant.growthStage) || 0)
            const isFull = stageIdx >= 2
            return (
              <>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-emerald-200 font-semibold truncate">
                    当前照料：{visual.name} · {STAGE_META[stageIdx].label}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300/65 shrink-0">
                    已盛放 {bloomCount}/{gardenPlants.length}
                  </span>
                </div>

                {breathing ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono text-cyan-200 text-center animate-pulse">
                      {breathProgress < 50 ? '🫧 缓缓吸气（2 秒）…' : '🍃 轻轻呼气（2 秒）…'}
                    </p>
                    <div className="h-2 rounded-full bg-black/50 overflow-hidden border border-cyan-400/30">
                      <div
                        className="h-full rounded-full transition-all duration-100"
                        style={{
                          width: `${breathProgress}%`,
                          background: 'linear-gradient(90deg, #0ff0fc, #34d399)',
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {!isFull ? (
                      <button
                        type="button"
                        onClick={() => handleStartBreathWater(activePlant)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono border border-cyan-400/40 bg-cyan-400/15 text-cyan-100 hover:bg-cyan-400/25 transition-colors touch-target"
                      >
                        <Droplets size={13} /> 4 秒深呼吸浇水（长大一级 +5⚡）
                      </button>
                    ) : !activePlant.harvested ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickHarvest(activePlant)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono font-semibold border border-amber-400/60 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35 transition-colors touch-target"
                        >
                          <Sparkles size={12} /> 一键采摘（+15⚡）
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHarvestWithGlimmer(activePlant)}
                          className="shrink-0 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg text-[11px] font-mono border border-pink-400/40 bg-pink-500/15 text-pink-100 hover:bg-pink-500/25 transition-colors touch-target"
                          title="可选：顺手写一句鼓励短句送给陌生人"
                        >
                          <Heart size={12} /> 送微光
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRegrow(activePlant)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono border border-emerald-400/45 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 transition-colors touch-target"
                        >
                          <Sprout size={12} /> 修剪再育一茬
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchive(activePlant)}
                          className="shrink-0 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg text-[11px] font-mono border border-slate-400/35 bg-slate-700/40 text-slate-200 hover:bg-slate-600/50 transition-colors touch-target"
                          title="从 3×3 花圃移出腾出空位，原植物仍保存在情绪图鉴中"
                        >
                          腾出花格
                        </button>
                      </>
                    )}
                  </div>
                )}
              </>
            )
          })()}
        </div>
      ) : (
        <p className="text-[11px] text-emerald-100/60 text-center py-1">
          在下方温柔说出一句话，就会在你的秘密花圃种下第一株情绪植物 🌱
        </p>
      )}

      <AnimatePresence>
        {toast && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[11px] font-mono text-emerald-300 leading-relaxed"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
