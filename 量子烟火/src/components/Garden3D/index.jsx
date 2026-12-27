import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Droplets,
  Sun,
  Moon,
  Sparkles,
  Plus,
  RotateCcw,
  Sprout,
  Heart,
  Send,
  X,
} from 'lucide-react'
import { useEmotionStore, getRoleBadge } from '../../store/emotionStore'
import { useWorldStore } from '../../store/worldStore'
import { campus, SCENE_ID } from '../../config/campus'
import { runEmotionWorkflow } from '../../api/coze'
import { resolvePlantVisual, getPlantStageImage } from '../../constants/plantVisuals'
import { createGarden3DEngine } from './gardenEngine'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

const STAGE_INFO = [
  { label: '萌芽期', badge: '🌱 萌芽', hint: '破土嫩芽，4 秒深呼吸浇水即可抽枝含苞' },
  { label: '抽枝含苞', badge: '🌿 含苞', hint: '枝叶已舒展，再浇水 1 次即可华丽盛放' },
  { label: '华丽盛放', badge: '✨ 盛放', hint: '头顶金色微光已熟，可采摘送给陌生人！' },
]

const STATUE_QUOTES = [
  '草帽小精灵眨了眨眼：“你种下的每一株花，都在替你记住温柔的瞬间。”',
  '草帽小精灵挥挥手：“今天哪怕只浇了一次水，也很了不起呀！”',
  '草帽小精灵笑着说：“累的时候就来花园里转一转，这里不催你赶路。”',
]

/**
 * 独立入口 · 全屏真实 Three.js WebGL「3D 秘密情绪花园」（王者农场风格治愈庭院）
 */
export default function Garden3DScene() {
  const isGardenOpen = useWorldStore(s => s.isGardenOpen)
  const setGardenOpen = useWorldStore(s => s.setGardenOpen)

  const plants = useEmotionStore(s => s.plants)
  const energyPoints = useEmotionStore(s => s.energyPoints)
  const addPlant = useEmotionStore(s => s.addPlant)
  const waterPlant = useEmotionStore(s => s.waterPlant)
  const harvestPlant = useEmotionStore(s => s.harvestPlant)
  const addEnergy = useEmotionStore(s => s.addEnergy)

  const mountRef = useRef(null)
  const engineRef = useRef(null)
  const timerRef = useRef(null)

  const [timeTheme, setTimeTheme] = useState('day') // 'day' 暖阳 | 'night' 星夜
  const [selectedSlot, setSelectedSlot] = useState(0)
  const [breathing, setBreathing] = useState(false)
  const [breathProgress, setBreathProgress] = useState(0)
  const [toast, setToast] = useState(null)

  const [seedModalOpen, setSeedModalOpen] = useState(false)
  const [seedText, setSeedText] = useState('')
  const [planting, setPlanting] = useState(false)

  const [harvestModalOpen, setHarvestModalOpen] = useState(false)
  const [glimmerDraft, setGlimmerDraft] = useState('')
  const [sendingGlimmer, setSendingGlimmer] = useState(false)

  const gardenPlants = [...plants].slice(-9)
  const slots = Array.from({ length: 9 }, (_, i) => gardenPlants[i] || null)
  const selectedPlant = slots[selectedSlot] || null
  const badge = getRoleBadge(energyPoints)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(prev => (prev === msg ? null : prev)), 3800)
  }

  // 初始化 Three.js 3D 庭院引擎
  useEffect(() => {
    if (!isGardenOpen || !mountRef.current) return
    const engine = createGarden3DEngine(mountRef.current, {
      onSelectSlot: (idx) => {
        setSelectedSlot(idx)
      },
      onClickStatue: () => {
        const q = STATUE_QUOTES[Math.floor(Math.random() * STATUE_QUOTES.length)]
        showToast(`🌻 ${q}`)
      },
    })
    engineRef.current = engine
    engine.setTimeTheme(timeTheme)
    engine.syncPlants(slots)
    engine.setSelectedSlot(selectedSlot)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      engine.dispose()
      engineRef.current = null
    }
  }, [isGardenOpen])

  // 同步 9 格植物到 3D 场景
  useEffect(() => {
    engineRef.current?.syncPlants(slots)
  }, [plants, isGardenOpen])

  // 同步选中耕地高亮
  useEffect(() => {
    engineRef.current?.setSelectedSlot(selectedSlot)
  }, [selectedSlot, isGardenOpen])

  // 同步日间暖阳 / 星夜萤火光照
  useEffect(() => {
    engineRef.current?.setTimeTheme(timeTheme)
  }, [timeTheme, isGardenOpen])

  if (!isGardenOpen) return null

  const handleBreathWater = () => {
    if (!selectedPlant || breathing) return
    const currStage = Number(selectedPlant.growthStage) || 0
    if (currStage >= 2) return

    setBreathing(true)
    setBreathProgress(0)
    engineRef.current?.setWatering(true, selectedSlot)

    let step = 0
    const total = 40
    timerRef.current = setInterval(() => {
      step += 1
      setBreathProgress(Math.round((step / total) * 100))
      if (step >= total) {
        clearInterval(timerRef.current)
        timerRef.current = null
        setBreathing(false)
        setBreathProgress(0)
        engineRef.current?.setWatering(false, selectedSlot)
        const nextStage = waterPlant(selectedPlant.id)
        addEnergy(5, '秘密花园')
        showToast(
          nextStage >= 2
            ? '✨ 浇水完成！3D 植物已长成「华丽盛放」形态，头顶亮起金色采摘微光（+5 烟火值）'
            : '🌿 浇水完成！3D 幼芽已长成「抽枝含苞」形态（+5 烟火值）'
        )
      }
    }, 100)
  }

  const handlePlantNewSeed = async () => {
    const text = seedText.trim()
    if (!text || planting) return
    setPlanting(true)
    try {
      const result = await runEmotionWorkflow({
        userText: text,
        location: { name: `${campus.shortName}秘密花园`, unlinked: true },
      })
      addPlant({
        lng: null,
        lat: null,
        locationId: 'garden_3d',
        locationName: `${campus.shortName}秘密花园`,
        locationMode: 'unlinked',
        plantType: result.plant_type,
        color: result.plant_color,
        glow: result.plant_glow,
        echoText: result.echo_text,
        growthStage: 0,
      })
      addEnergy(10, '秘密花园')
      setSeedText('')
      setSeedModalOpen(false)
      setSelectedSlot(Math.min(8, gardenPlants.length))
      showToast('🌱 新情绪种子已在 3D 耕地破土萌芽！点击「4秒呼吸浇水」看着它拔节盛放（+10 烟火值）')
    } catch {
      showToast('种下种子时遇到一点小波动，请再试一次')
    } finally {
      setPlanting(false)
    }
  }

  const handleSendHarvestGlimmer = async () => {
    const text = glimmerDraft.trim()
    if (!text || sendingGlimmer || !selectedPlant) return
    setSendingGlimmer(true)
    try {
      const res = await fetch(`${API_BASE}/glimmers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          sceneId: SCENE_ID,
          areaName: `${campus.shortName}秘密花园`,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        showToast(data.error || '微光未通过隐私审核，请换一句 6–60 字纯鼓励短句')
        return
      }
      harvestPlant(selectedPlant.id)
      addEnergy(15, '秘密花园')
      setGlimmerDraft('')
      setHarvestModalOpen(false)
      showToast('✨ 采摘成功！这朵盛放的 3D 植物已化作一缕微光送给陌生人（+15 烟火值）')
    } catch {
      showToast('网络波动，稍后再试吧')
    } finally {
      setSendingGlimmer(false)
    }
  }

  const gardenTitle =
    campus.sceneType === 'community'
      ? '元大都 · 3D 治愈花园'
      : campus.id === 'pku'
        ? '未名湖畔 · 3D 治愈花园'
        : '红果园 · 3D 治愈花园'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[60] overflow-hidden select-none"
    >
      {/* 全屏 Three.js WebGL 真实 3D 庭院 */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* 顶部 HUD */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-4 gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => setGardenOpen(false)}
            className="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-slate-900/75 text-white border border-white/25 backdrop-blur-md hover:bg-slate-900/90 transition-colors inline-flex items-center gap-1.5 shadow-lg"
          >
            <ArrowLeft size={14} /> 返回地图
          </button>

          <button
            type="button"
            onClick={() => setTimeTheme(t => (t === 'day' ? 'night' : 'day'))}
            className="px-3 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500/85 text-slate-950 border border-amber-200/70 backdrop-blur-md hover:bg-amber-400 transition-colors inline-flex items-center gap-1.5 shadow-lg"
            title="切换日间暖阳 / 星夜萤火"
          >
            {timeTheme === 'day' ? <Moon size={13} /> : <Sun size={13} />}
            {timeTheme === 'day' ? '切星夜' : '切暖阳'}
          </button>
        </div>

        <div className="hidden sm:flex flex-col items-center px-4 py-1.5 rounded-2xl bg-slate-950/60 border border-white/20 backdrop-blur-md shadow-lg">
          <p className="text-sm font-bold text-white tracking-wide">{gardenTitle}</p>
          <p className="text-[10px] font-mono text-amber-200">
            拖拽旋转 · 滚轮缩放 · 点击耕地或草帽小精灵互动 · {badge.emoji} {energyPoints} 烟火值
          </p>
        </div>

        <button
          type="button"
          onClick={() => engineRef.current?.resetCamera()}
          className="pointer-events-auto px-3 py-2 rounded-xl text-xs font-mono bg-slate-900/75 text-cyan-100 border border-white/25 backdrop-blur-md hover:bg-slate-900/90 transition-colors inline-flex items-center gap-1 shadow-lg"
        >
          <RotateCcw size={13} /> 重置视角
        </button>
      </div>

      {/* 底部沉浸式照料控制台 */}
      <div className="fixed inset-x-0 bottom-4 z-20 px-4 flex justify-center pointer-events-none">
        <div className="w-full max-w-lg rounded-2xl border border-white/25 bg-slate-950/82 backdrop-blur-xl p-4 shadow-2xl pointer-events-auto space-y-3">
          {toast && (
            <p className="text-xs font-mono text-amber-100 bg-amber-500/20 border border-amber-300/45 rounded-lg px-3 py-1.5 leading-relaxed">
              {toast}
            </p>
          )}

          {selectedPlant ? (() => {
            const visual = resolvePlantVisual(selectedPlant.plantType)
            const stageIdx = Math.min(2, Number(selectedPlant.growthStage) || 0)
            const st = STAGE_INFO[stageIdx]
            const isFull = stageIdx >= 2

            return (
              <>
                <div className="flex items-center gap-3">
                  <img
                    src={getPlantStageImage(selectedPlant.plantType, stageIdx)}
                    alt={visual.name}
                    className="w-14 h-14 rounded-xl object-cover border border-emerald-400/40 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white truncate">{visual.name}</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/45 text-emerald-200">
                        {st.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">{st.hint}</p>
                  </div>
                </div>

                {breathing ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono text-cyan-200 text-center animate-pulse">
                      {breathProgress < 50 ? '🫧 缓缓吸气（2 秒）… 露珠落下滋润土地' : '🍃 轻轻呼气（2 秒）… 看着 3D 植物长大'}
                    </p>
                    <div className="h-2.5 rounded-full bg-black/50 overflow-hidden border border-cyan-400/40">
                      <div
                        className="h-full rounded-full transition-all duration-100"
                        style={{
                          width: `${breathProgress}%`,
                          background: 'linear-gradient(90deg, #38bdf8, #34d399)',
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {!isFull ? (
                      <button
                        type="button"
                        onClick={handleBreathWater}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-cyan-400/60 bg-cyan-500/25 text-cyan-50 hover:bg-cyan-500/35 transition-colors"
                      >
                        <Droplets size={14} /> 4秒呼吸浇水（长大）
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setHarvestModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-amber-400/70 bg-amber-500/30 text-amber-50 hover:bg-amber-500/40 transition-colors"
                      >
                        <Heart size={14} /> 采摘金色微光（+15⚡）
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setSeedModalOpen(true)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-emerald-400/55 bg-emerald-500/25 text-emerald-50 hover:bg-emerald-500/35 transition-colors"
                    >
                      <Plus size={14} /> 种下新情绪种子
                    </button>
                  </div>
                )}
              </>
            )
          })() : (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-emerald-100 inline-flex items-center gap-1.5">
                  <Sprout size={15} className="text-emerald-300" /> 第 {selectedSlot + 1} 号肥沃耕地
                </p>
                <p className="text-xs text-emerald-200/75 mt-0.5">
                  点击右侧种下一粒情绪种子，用 4 秒深呼吸看着它在 3D 庭院里开花结果。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSeedModalOpen(true)}
                className="shrink-0 inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-mono font-bold border border-emerald-400/65 bg-emerald-500/30 text-white hover:bg-emerald-500/45 transition-colors"
              >
                <Plus size={14} /> 种植
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 种新种子弹窗 */}
      <AnimatePresence>
        {seedModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-2xl border border-emerald-400/45 bg-[#071820] p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-emerald-200 inline-flex items-center gap-1.5">
                  <Sprout size={15} /> 在 3D 耕地种下新情绪种子
                </p>
                <button type="button" onClick={() => setSeedModalOpen(false)} className="text-white/50 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <p className="text-[11px] text-emerald-100/70">
                仅保存在你的本机浏览器（不公开、不留坐标），AI 会为你匹配专属 3D 植物品种并在耕地里破土萌芽。
              </p>
              <textarea
                rows={3}
                value={seedText}
                onChange={e => setSeedText(e.target.value)}
                placeholder="写下此刻想安放的心情或小压力…"
                className="cyber-input w-full rounded-xl p-3 text-sm resize-none"
              />
              <button
                type="button"
                onClick={handlePlantNewSeed}
                disabled={planting || !seedText.trim()}
                className="w-full py-2.5 rounded-xl text-xs font-mono font-bold border border-emerald-400/60 bg-emerald-500/30 text-white hover:bg-emerald-500/40 disabled:opacity-45 transition-colors"
              >
                {planting ? '正在培育 3D 种子…' : '🌱 埋下种子，等待破土萌芽'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 盛放采摘 → 投递微光弹窗 */}
      <AnimatePresence>
        {harvestModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-2xl border border-amber-400/50 bg-[#12101a] p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-amber-200 inline-flex items-center gap-1.5">
                  <Sparkles size={15} /> 采摘金色微光 · 送给陌生人
                </p>
                <button type="button" onClick={() => setHarvestModalOpen(false)} className="text-white/50 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <p className="text-[11px] text-amber-100/75 leading-relaxed">
                你的 3D 植物已经开花结果 ✨ 写一句 6–60 字不含个人隐私的纯鼓励短句，经 AI 脱敏审核后漂流给同片区的下一个人。
              </p>
              <input
                type="text"
                maxLength={60}
                value={glimmerDraft}
                onChange={e => setGlimmerDraft(e.target.value)}
                placeholder="例：这棵树我也浇了好几次水才开花，别急，你也在慢慢变好！"
                className="cyber-input w-full rounded-xl p-3 text-xs"
              />
              <button
                type="button"
                onClick={handleSendHarvestGlimmer}
                disabled={sendingGlimmer || glimmerDraft.trim().length < 6}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-mono font-bold border border-amber-400/60 bg-amber-500/30 text-white hover:bg-amber-500/40 disabled:opacity-45 transition-colors"
              >
                <Send size={13} /> {sendingGlimmer ? 'AI 审核中…' : '匿名投递微光（+15 烟火值）'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
