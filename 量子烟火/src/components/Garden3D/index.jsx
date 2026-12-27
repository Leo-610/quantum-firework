import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Droplets,
  Sun,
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

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

const STAGE_INFO = [
  { label: '萌芽期', badge: '🌱 萌芽', hint: '刚破土的嫩芽，需要 1 次深呼吸浇水抽枝' },
  { label: '抽枝含苞', badge: '🌿 含苞', hint: '已经长出枝叶与花苞，再浇水 1 次即可华丽盛放' },
  { label: '华丽盛放', badge: '✨ 盛放', hint: '情绪已化作发光花朵，可采摘一缕微光送给陌生人' },
]

const SUNLIGHT_WHISPERS = [
  '植物轻轻晃了晃叶子，仿佛在说：“今天你已经做得很好啦。”',
  '一缕温柔星光洒在花瓣上，紧绷的心情也跟着松开了半寸。',
  '叶尖凝起一滴发光露珠：“慢慢来，成长本来就不需要赶路。”',
  '花圃里的萤火虫围着你转了一圈，陪你安静地待一会儿。',
]

/**
 * 独立入口 · 全屏交互式「3D 秘密情绪花园」
 * - 真实 3D 透视庭院地形：可鼠标/手指拖拽旋转视角 + 立体石阶花坛 + 萤火虫粒子背景
 * - 9 格立体花圃：不同时期（萌芽 / 抽枝含苞 / 华丽盛放）呈现截然不同的发光植物形态
 * - 沉浸式养成疗愈：4 秒正念深呼吸浇水（伴随落雨粒子）、晒星光互动、空花格直接种新种子、盛放采摘微光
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

  // 3D 镜头视角（支持拖拽旋转）
  const [rotZ, setRotZ] = useState(-36)
  const [rotX, setRotX] = useState(58)
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startZ: -36, startRX: 58 })

  const [selectedSlot, setSelectedSlot] = useState(0)
  const [breathing, setBreathing] = useState(false)
  const [breathProgress, setBreathProgress] = useState(0)
  const [rainDrops, setRainDrops] = useState(false)
  const [sunGlow, setSunGlow] = useState(false)
  const [toast, setToast] = useState(null)

  // 空花格种新种子弹窗
  const [seedModalOpen, setSeedModalOpen] = useState(false)
  const [seedText, setSeedText] = useState('')
  const [planting, setPlanting] = useState(false)

  // 盛放采摘微光弹窗
  const [harvestModalOpen, setHarvestModalOpen] = useState(false)
  const [glimmerDraft, setGlimmerDraft] = useState('')
  const [sendingGlimmer, setSendingGlimmer] = useState(false)

  const timerRef = useRef(null)
  const canvasRef = useRef(null)

  const gardenPlants = [...plants].slice(-9)
  const slots = Array.from({ length: 9 }, (_, i) => gardenPlants[i] || null)
  const selectedPlant = slots[selectedSlot] || null
  const badge = getRoleBadge(energyPoints)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // 背景星夜萤火虫 Canvas
  useEffect(() => {
    if (!isGardenOpen || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    const onResize = () => {
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    const fireflies = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.15 - Math.random() * 0.35,
      r: 1.4 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.35 ? '#6ee7b7' : '#0ff0fc',
    }))

    let rafId
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      for (const f of fireflies) {
        f.x += f.vx
        f.y += f.vy
        f.phase += 0.03
        if (f.y < -10) { f.y = h + 10; f.x = Math.random() * w }
        if (f.x < -10) f.x = w + 10
        if (f.x > w + 10) f.x = -10

        const a = 0.25 + 0.65 * Math.abs(Math.sin(f.phase))
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = f.color
        ctx.globalAlpha = a
        ctx.shadowColor = f.color
        ctx.shadowBlur = 12
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      rafId = requestAnimationFrame(tick)
    }
    tick()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [isGardenOpen])

  if (!isGardenOpen) return null

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(prev => (prev === msg ? null : prev)), 3800)
  }

  // 拖拽旋转 3D 花园视角
  const handlePointerDown = (e) => {
    if (e.target.closest('button, input, textarea')) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startZ: rotZ,
      startRX: rotX,
    }
  }
  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    setRotZ(dragRef.current.startZ + dx * 0.28)
    setRotX(Math.max(40, Math.min(72, dragRef.current.startRX - dy * 0.16)))
  }
  const handlePointerUp = () => {
    dragRef.current.active = false
  }

  // 4 秒正念呼吸浇水（伴随 3D 露珠雨滴）
  const handleBreathWater = () => {
    if (!selectedPlant || breathing) return
    const currStage = Number(selectedPlant.growthStage) || 0
    if (currStage >= 2) return

    setBreathing(true)
    setRainDrops(true)
    setBreathProgress(0)

    let step = 0
    const total = 40
    timerRef.current = setInterval(() => {
      step += 1
      setBreathProgress(Math.round((step / total) * 100))
      if (step >= total) {
        clearInterval(timerRef.current)
        timerRef.current = null
        setBreathing(false)
        setRainDrops(false)
        setBreathProgress(0)
        const nextStage = waterPlant(selectedPlant.id)
        addEnergy(5, '秘密花园')
        showToast(
          nextStage >= 2
            ? '✨ 浇水完成！植物已蜕变为「华丽盛放」形态（+5 烟火值）'
            : '🌿 浇水完成！幼芽已舒展为「抽枝含苞」形态（+5 烟火值）'
        )
      }
    }, 100)
  }

  // 晒一缕星光
  const handleSunlight = () => {
    if (!selectedPlant) return
    setSunGlow(true)
    addEnergy(3, '秘密花园')
    const whisper = SUNLIGHT_WHISPERS[Math.floor(Math.random() * SUNLIGHT_WHISPERS.length)]
    showToast(`☀️ ${whisper}（+3 烟火值）`)
    setTimeout(() => setSunGlow(false), 1800)
  }

  // 在空花格种下新情绪种子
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
      showToast('🌱 新情绪种子已在 3D 花圃破土萌芽！点击「4 秒呼吸浇水」伴它长大（+10 烟火值）')
    } catch {
      showToast('种下种子时遇到一点小波动，请再试一次')
    } finally {
      setPlanting(false)
    }
  }

  // 盛放采摘 → 投递微光到公共善意池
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
      showToast('✨ 采摘成功！你养大的这朵花已化作一缕善意微光漂流给陌生人（+15 烟火值）')
    } catch {
      showToast('网络波动，稍后再试吧')
    } finally {
      setSendingGlimmer(false)
    }
  }

  const gardenTitle =
    campus.sceneType === 'community'
      ? '元大都 · 3D 秘密情绪花园'
      : campus.id === 'pku'
        ? '未名湖畔 · 3D 秘密情绪花园'
        : '红果园 · 3D 秘密情绪花园'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="fixed inset-0 z-[60] overflow-hidden select-none cursor-grab active:cursor-grabbing"
      style={{
        background:
          'radial-gradient(ellipse at 50% 18%, #0f3d3e 0%, #071929 45%, #040814 100%)',
      }}
    >
      {/* 顶部柔和月光穹顶 */}
      <div
        className="absolute inset-x-0 top-0 h-72 pointer-events-none"
        style={{
          background: sunGlow
            ? 'radial-gradient(ellipse at 50% 0%, rgba(253,224,71,0.32) 0%, transparent 70%)'
            : 'radial-gradient(ellipse at 50% 0%, rgba(52,211,153,0.22) 0%, transparent 70%)',
          transition: 'background 0.6s ease',
        }}
      />

      {/* 萤火虫粒子画布 */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* 顶部栏 */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-4 gap-2">
        <button
          type="button"
          onClick={() => setGardenOpen(false)}
          className="hud-glass inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/20 transition-colors"
        >
          <ArrowLeft size={14} /> 返回 3D 地图
        </button>

        <div className="text-center hidden sm:block">
          <p className="text-sm font-bold text-emerald-100 tracking-wider">{gardenTitle}</p>
          <p className="text-[10px] font-mono text-emerald-300/65">
            拖拽旋转 3D 视角 · 点击花格照料或种下新种子 · {badge.emoji} {energyPoints} 烟火值
          </p>
        </div>

        <button
          type="button"
          onClick={() => { setRotZ(-36); setRotX(58) }}
          className="hud-glass inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-mono text-cyan-200 border border-cyan-400/30 hover:bg-cyan-500/20 transition-colors"
          title="重置 3D 视角"
        >
          <RotateCcw size={13} /> 重置视角
        </button>
      </div>

      {/* 中央 3D 立体悬浮庭院花圃 */}
      <div
        className="relative z-10 w-full h-[56vh] sm:h-[60vh] flex items-center justify-center"
        style={{ perspective: '1100px' }}
      >
        <div
          className="relative transition-transform duration-75"
          style={{
            width: 'min(82vw, 390px)',
            height: 'min(82vw, 390px)',
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rotX}deg) rotateZ(${rotZ}deg)`,
          }}
        >
          {/* 3D 石阶底座立体厚度 */}
          <div
            className="absolute inset-0 rounded-3xl"
            style={{
              background: 'linear-gradient(135deg, #0b2928 0%, #091b24 100%)',
              border: '2px solid rgba(52, 211, 153, 0.45)',
              boxShadow:
                '0 28px 60px rgba(0,0,0,0.75), 0 0 48px rgba(16,185,129,0.22), inset 0 0 28px rgba(15,240,252,0.12)',
              transform: 'translateZ(-18px)',
            }}
          />

          {/* 3D 花园表层木质/青石台面 */}
          <div
            className="absolute inset-0 rounded-3xl p-4 grid grid-cols-3 grid-rows-3 gap-3"
            style={{
              background: 'linear-gradient(145deg, rgba(12,48,42,0.94) 0%, rgba(7,24,34,0.96) 100%)',
              border: '1.5px solid rgba(110, 231, 183, 0.5)',
              transformStyle: 'preserve-3d',
            }}
          >
            {slots.map((plant, idx) => {
              const isSelected = selectedSlot === idx
              const stageIdx = plant ? Math.min(2, Number(plant.growthStage) || 0) : 0
              const visual = plant ? resolvePlantVisual(plant.plantType) : null
              const imgSrc = plant ? getPlantStageImage(plant.plantType, stageIdx) : null

              return (
                <button
                  key={plant ? plant.id : `slot-${idx}`}
                  type="button"
                  onClick={() => {
                    setSelectedSlot(idx)
                    if (!plant) setSeedModalOpen(true)
                  }}
                  className={`relative rounded-2xl border transition-all flex items-center justify-center ${
                    isSelected
                      ? 'border-emerald-300 bg-emerald-900/55 shadow-[0_0_24px_rgba(52,211,153,0.45)]'
                      : 'border-emerald-400/25 bg-black/35 hover:border-emerald-300/60'
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* 立体土壤发光纹理 */}
                  <div
                    className="absolute inset-1.5 rounded-xl pointer-events-none"
                    style={{
                      background: plant
                        ? `radial-gradient(circle, ${visual.color}38 0%, rgba(6,24,20,0.85) 75%)`
                        : 'radial-gradient(circle, rgba(52,211,153,0.12) 0%, rgba(4,12,18,0.85) 75%)',
                    }}
                  />

                  {plant ? (
                    /* 立体站立在 3D 花格上的电子植物（反向旋转面向镜头） */
                    <div
                      className="relative flex flex-col items-center pointer-events-none"
                      style={{
                        transform: `translateZ(34px) rotateZ(${-rotZ}deg) rotateX(${-rotX + 12}deg)`,
                      }}
                    >
                      <motion.img
                        src={imgSrc}
                        alt={visual.name}
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 3 + (idx % 3) * 0.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/20"
                        style={{
                          boxShadow: `0 10px 24px rgba(0,0,0,0.6), 0 0 20px ${visual.color}66`,
                        }}
                      />
                      <span className="mt-1 px-1.5 py-0.5 rounded-full text-[9px] font-mono bg-black/75 text-emerald-200 border border-emerald-400/35 whitespace-nowrap">
                        {STAGE_INFO[stageIdx].badge}
                      </span>

                      {/* 浇水时的晶莹露珠特效 */}
                      {rainDrops && isSelected && (
                        <div className="absolute -top-8 inset-x-0 flex justify-around text-cyan-300 text-xs animate-bounce">
                          <span>💧</span><span>✨</span><span>💧</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className="relative flex flex-col items-center text-emerald-300/45 pointer-events-none"
                      style={{
                        transform: `translateZ(10px) rotateZ(${-rotZ}deg) rotateX(${-rotX + 18}deg)`,
                      }}
                    >
                      <Plus size={18} />
                      <span className="text-[9px] font-mono mt-0.5">种种子</span>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* 底部沉浸式植物照料控制台 */}
      <div className="fixed inset-x-0 bottom-4 z-20 px-4 flex justify-center pointer-events-none">
        <div className="w-full max-w-lg rounded-2xl border border-emerald-400/35 bg-[#06151c]/92 backdrop-blur-xl p-4 shadow-2xl pointer-events-auto space-y-3">
          {toast && (
            <p className="text-xs font-mono text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 rounded-lg px-3 py-1.5 leading-relaxed">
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
                    className="w-14 h-14 rounded-xl object-cover border border-emerald-400/35 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-white truncate">{visual.name}</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                        {st.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-100/70 mt-0.5 leading-snug">{st.hint}</p>
                  </div>
                </div>

                {breathing ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono text-cyan-200 text-center animate-pulse">
                      {breathProgress < 50 ? '🫧 缓缓吸气（2 秒）… 感受肩膀放松' : '🍃 轻轻呼气（2 秒）… 露珠落下滋养幼芽'}
                    </p>
                    <div className="h-2.5 rounded-full bg-black/50 overflow-hidden border border-cyan-400/35">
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
                  <div className="grid grid-cols-2 gap-2">
                    {!isFull ? (
                      <button
                        type="button"
                        onClick={handleBreathWater}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono border border-cyan-400/50 bg-cyan-400/18 text-cyan-100 hover:bg-cyan-400/30 transition-colors"
                      >
                        <Droplets size={14} /> 4秒呼吸浇水（长大）
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setHarvestModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono border border-amber-400/55 bg-amber-500/22 text-amber-100 hover:bg-amber-500/35 transition-colors"
                      >
                        <Heart size={14} /> 采摘微光助人（+15⚡）
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleSunlight}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono border border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25 transition-colors"
                    >
                      <Sun size={14} /> 晒一缕星光（+3⚡）
                    </button>
                  </div>
                )}
              </>
            )
          })() : (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-emerald-100 inline-flex items-center gap-1.5">
                  <Sprout size={15} className="text-emerald-300" /> 这是一块空花格
                </p>
                <p className="text-xs text-emerald-200/65 mt-0.5">
                  种下一粒情绪种子，用 4 秒深呼吸看着它从萌芽长到华丽盛放。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSeedModalOpen(true)}
                className="shrink-0 inline-flex items-center gap-1.5 py-2.5 px-3.5 rounded-xl text-xs font-mono border border-emerald-400/55 bg-emerald-500/25 text-emerald-100 hover:bg-emerald-500/35 transition-colors"
              >
                <Plus size={14} /> 种下新种子
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 空花格种新种子弹窗 */}
      <AnimatePresence>
        {seedModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-2xl border border-emerald-400/40 bg-[#071820] p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-emerald-200 inline-flex items-center gap-1.5">
                  <Sprout size={15} /> 在 3D 花圃种下新情绪种子
                </p>
                <button type="button" onClick={() => setSeedModalOpen(false)} className="text-white/50 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <p className="text-[11px] text-emerald-100/65">
                仅保存在你的本机浏览器（不公开、不留坐标），AI 会为你匹配专属植物品种并在花格里破土萌芽。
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
                className="w-full py-2.5 rounded-xl text-xs font-mono font-bold border border-emerald-400/55 bg-emerald-500/25 text-emerald-100 hover:bg-emerald-500/35 disabled:opacity-45 transition-colors"
              >
                {planting ? '正在培育种子…' : '🌱 埋下种子，等待破土萌芽'}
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
            <div className="w-full max-w-md rounded-2xl border border-amber-400/45 bg-[#12101a] p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-amber-200 inline-flex items-center gap-1.5">
                  <Sparkles size={15} /> 采摘盛放微光 · 送给陌生人
                </p>
                <button type="button" onClick={() => setHarvestModalOpen(false)} className="text-white/50 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <p className="text-[11px] text-amber-100/75 leading-relaxed">
                你已经把这株情绪植物养到了盛放 ✨ 写一句 6–60 字不含个人隐私的纯鼓励短句，经 AI 脱敏审核后漂流给同片区的下一位有缘人。
              </p>
              <input
                type="text"
                maxLength={60}
                value={glimmerDraft}
                onChange={e => setGlimmerDraft(e.target.value)}
                placeholder="例：这朵花我也养了很久才开，别着急，你也在慢慢变好！"
                className="cyber-input w-full rounded-xl p-3 text-xs"
              />
              <button
                type="button"
                onClick={handleSendHarvestGlimmer}
                disabled={sendingGlimmer || glimmerDraft.trim().length < 6}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-mono font-bold border border-amber-400/55 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35 disabled:opacity-45 transition-colors"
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
