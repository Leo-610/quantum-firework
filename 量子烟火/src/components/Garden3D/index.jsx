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
  Megaphone,
  BookOpen,
  Download,
  Trash2,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudFog,
  ChevronDown,
  PenLine,
  Gift,
  Flame,
} from 'lucide-react'
import { useEmotionStore, getRoleBadge, buildGardenSlots, getTodayDateKey } from '../../store/emotionStore'
import { useWorldStore } from '../../store/worldStore'
import { useWeatherStore } from '../../store/weatherStore'
import { WEATHER_THEMES, WEATHER_THEME_KEYS } from '../../constants/weatherThemes'
import { campus, SCENE_ID } from '../../config/campus'
import { runEmotionWorkflow } from '../../api/coze'
import { resolvePlantVisual, getPlantStageImage } from '../../constants/plantVisuals'
import ShoutFireworkCard from '../InnerWorld/ShoutFireworkCard'
import PlantCodex from '../InnerWorld/PlantCodex'
import TimeCapsuleCard from '../InnerWorld/TimeCapsuleCard'
import YarnUntangleModal from './YarnUntangleModal'
import SelfGratitudeModal from './SelfGratitudeModal'
import FlowerGiftCardModal from './FlowerGiftCardModal'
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

const DIARY_MOODS = [
  { id: 'calm', label: '😌 平静' },
  { id: 'tired', label: '🌧️ 疲惫' },
  { id: 'anxious', label: '🤯 焦虑' },
  { id: 'happy', label: '✨ 开心' },
  { id: 'night', label: '🌙 深夜emo' },
  { id: 'recharge', label: '💪 充能' },
]

/**
 * 独立入口 · 全屏真实 Three.js WebGL「3D 秘密情绪花园」（王者农场风格治愈庭院）
 */
export default function Garden3DScene() {
  const isGardenOpen = useWorldStore(s => s.isGardenOpen)
  const setGardenOpen = useWorldStore(s => s.setGardenOpen)
  const preferredGardenSlot = useWorldStore(s => s.preferredGardenSlot)
  const openOuterRedBlack = useWorldStore(s => s.openOuterRedBlack)
  const openInnerWithMode = useWorldStore(s => s.openInnerWithMode)

  const plants = useEmotionStore(s => s.plants)
  const energyPoints = useEmotionStore(s => s.energyPoints)
  const flowerBalance = useEmotionStore(s => s.flowerBalance)
  const dailyFreeFlowerDate = useEmotionStore(s => s.dailyFreeFlowerDate)
  const freeFlowers = dailyFreeFlowerDate === getTodayDateKey() ? 0 : 1
  const totalFlowers = freeFlowers + (Number(flowerBalance) || 0)
  const addPlant = useEmotionStore(s => s.addPlant)
  const removePlant = useEmotionStore(s => s.removePlant)
  const clearPlants = useEmotionStore(s => s.clearPlants)
  const waterPlant = useEmotionStore(s => s.waterPlant)
  const harvestPlant = useEmotionStore(s => s.harvestPlant)
  const regrowPlant = useEmotionStore(s => s.regrowPlant)
  const archiveFromGarden = useEmotionStore(s => s.archiveFromGarden)
  const addEnergy = useEmotionStore(s => s.addEnergy)

  const weatherTheme = useWeatherStore(s => s.theme)
  const weatherLive = useWeatherStore(s => s.live)
  const weatherSource = useWeatherStore(s => s.source)
  const weatherStatus = useWeatherStore(s => s.status)
  const weatherEffectsEnabled = useWeatherStore(s => s.effectsEnabled)
  const loadWeather = useWeatherStore(s => s.loadWeather)
  const setManualTheme = useWeatherStore(s => s.setManualTheme)
  const resetToLiveWeather = useWeatherStore(s => s.resetToLiveWeather)

  const mountRef = useRef(null)
  const engineRef = useRef(null)
  const timerRef = useRef(null)

  const [timeTheme, setTimeTheme] = useState('day') // 'day' 暖阳 | 'night' 星夜
  const [weatherMenuOpen, setWeatherMenuOpen] = useState(false)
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
  const [shoutModalOpen, setShoutModalOpen] = useState(false)
  const [yarnModalOpen, setYarnModalOpen] = useState(false)
  const [gratitudeModalOpen, setGratitudeModalOpen] = useState(false)
  const [giftModalPlant, setGiftModalPlant] = useState(null)
  const [diaryOpen, setDiaryOpen] = useState(false)
  const [diaryText, setDiaryText] = useState('')
  const [diaryMood, setDiaryMood] = useState('calm')
  const [diaryWithSeed, setDiaryWithSeed] = useState(true)
  const [savingDiary, setSavingDiary] = useState(false)

  useEffect(() => {
    if (isGardenOpen && Number.isInteger(preferredGardenSlot)) {
      setSelectedSlot(preferredGardenSlot)
      showToast(`🌱 刚获得的新种子已落在第 ${preferredGardenSlot + 1} 号花格！点「4秒呼吸浇水」看着它拔节盛放`)
    }
  }, [isGardenOpen, preferredGardenSlot])

  const slots = buildGardenSlots(plants)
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
    engine.setWeatherTheme(weatherEffectsEnabled ? weatherTheme : 'clear')
    engine.syncPlants(slots)
    engine.setSelectedSlot(selectedSlot)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      engine.dispose()
      engineRef.current = null
    }
  }, [isGardenOpen])

  // 打开花园时若尚未拉取天气（如移动端首次进入），自动同步一次实况天气
  useEffect(() => {
    if (isGardenOpen && weatherStatus === 'idle') {
      loadWeather()
    }
  }, [isGardenOpen, weatherStatus, loadWeather])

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

  // 同步实况 / 自选天气特效（晴 / 多云 / 阴 / 雨 / 大雪 / 雾）
  useEffect(() => {
    engineRef.current?.setWeatherTheme(weatherEffectsEnabled ? weatherTheme : 'clear')
  }, [weatherTheme, weatherEffectsEnabled, isGardenOpen])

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
      const created = addPlant({
        lng: null,
        lat: null,
        locationId: 'garden_3d',
        locationName: `${campus.shortName}秘密花园`,
        locationMode: 'unlinked',
        plantType: result.plant_type,
        color: result.plant_color,
        glow: result.plant_glow,
        userNote: text,
        echoText: result.echo_text,
        growthStage: 0,
        gardenSlot: slots[selectedSlot] ? undefined : selectedSlot,
      })
      addEnergy(10, '秘密花园')
      setSeedText('')
      setSeedModalOpen(false)
      if (Number.isInteger(created?.gardenSlot)) {
        setSelectedSlot(created.gardenSlot)
      }
      showToast('🌱 新情绪种子已在 3D 耕地破土萌芽！点击「4秒呼吸浇水」看着它拔节盛放（+10 烟火值）')
    } catch {
      showToast('种下种子时遇到一点小波动，请再试一次')
    } finally {
      setPlanting(false)
    }
  }

  /** 在花园情绪日记本中写一条私密倾诉日记（可选同时在 3D 花园种下情绪种子并获得 AI 温柔回响） */
  const handleSaveDiary = async () => {
    const text = diaryText.trim()
    if (!text || savingDiary) return
    const moodObj = DIARY_MOODS.find(m => m.id === diaryMood) || DIARY_MOODS[0]
    setSavingDiary(true)
    try {
      if (diaryWithSeed) {
        const result = await runEmotionWorkflow({
          userText: text,
          location: { name: `${campus.shortName}秘密花园`, unlinked: true },
        })
        const created = addPlant({
          lng: null,
          lat: null,
          locationId: 'garden_3d',
          locationName: `${campus.shortName}秘密花园`,
          locationMode: 'unlinked',
          plantType: result.plant_type,
          color: result.plant_color,
          glow: result.plant_glow,
          userNote: text,
          moodTag: moodObj.label,
          echoText: result.echo_text,
          growthStage: 0,
        })
        addEnergy(10, '秘密花园')
        if (Number.isInteger(created?.gardenSlot)) {
          setSelectedSlot(created.gardenSlot)
        }
        setDiaryText('')
        showToast('📝 日记已安放！AI 已为你生成温柔回响并在 3D 花园种下新种子（+10 烟火值）')
      } else {
        addPlant({
          lng: null,
          lat: null,
          locationId: 'garden_diary',
          locationName: `${campus.shortName}花园日记`,
          locationMode: 'unlinked',
          plantType: 'flower',
          color: '#34d399',
          glow: '#6ee7b7',
          userNote: text,
          moodTag: moodObj.label,
          echoText: '',
          archivedFromGarden: true,
        })
        addEnergy(5, '秘密花园')
        setDiaryText('')
        showToast('📝 私密日记已保存在你的本机花园日记本（+5 烟火值）')
      }
    } catch {
      // 网络波动时降级为纯本地日记保存，绝不丢失用户倾诉内容
      addPlant({
        lng: null,
        lat: null,
        locationId: 'garden_diary',
        locationName: `${campus.shortName}花园日记`,
        locationMode: 'unlinked',
        plantType: 'flower',
        color: '#34d399',
        glow: '#6ee7b7',
        userNote: text,
        moodTag: moodObj.label,
        echoText: '',
        archivedFromGarden: true,
      })
      setDiaryText('')
      showToast('📝 网络略有波动，已先帮你安全保存为本机私密日记')
    } finally {
      setSavingDiary(false)
    }
  }

  /** 通用养花成长函数（呐喊 / 理毛线 / 感谢自己 均可让当前植物长大 +1 级） */
  const growSelectedPlant = (prefixMsg) => {
    if (!selectedPlant) return
    const currStage = Number(selectedPlant.growthStage) || 0
    if (currStage >= 2) {
      addEnergy(5, '秘密花园')
      showToast(`${prefixMsg}（+5 烟火值）`)
      return
    }
    const nextStage = waterPlant(selectedPlant.id)
    addEnergy(5, '秘密花园')
    showToast(
      nextStage >= 2
        ? `${prefixMsg}！3D 植物已华丽盛放，快点击「收获花花」吧（+5 烟火值）`
        : `${prefixMsg}！3D 幼芽已长成「抽枝含苞」形态（+5 烟火值）`
    )
  }

  /** 爽快一键采摘（无需写字，直接收获 +1 朵花花与烟火能量，3D 头顶金色小花篮立刻收起） */
  const handleQuickHarvest = () => {
    if (!selectedPlant || selectedPlant.harvested) return
    const ok = harvestPlant(selectedPlant.id)
    if (!ok) return
    addEnergy(15, '秘密花园')
    const visual = resolvePlantVisual(selectedPlant.plantType)
    showToast(`🌸 收获花花成功！「${visual.name}」+1 朵花花已入袋（+15⚡），可赠送好友或去表世界送花！`)
  }

  /** 修剪已采摘植物，重新蓄力孕育下一茬 */
  const handleRegrowPlant = () => {
    if (!selectedPlant) return
    regrowPlant(selectedPlant.id)
    showToast('🌿 已修剪枝叶！植物回到「抽枝含苞」期，再呼吸浇水 1 次即可二茬盛放')
  }

  /** 腾出当前花格（保留图鉴记录） */
  const handleArchiveSlot = () => {
    if (!selectedPlant) return
    archiveFromGarden(selectedPlant.id)
    showToast('🧹 已腾出当前花格，原植物已珍藏进你的情绪图鉴中，可种下新种子啦')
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
      const didHarvest = harvestPlant(selectedPlant.id)
      const bonus = didHarvest ? 20 : 5
      addEnergy(bonus, '秘密花园')
      setGlimmerDraft('')
      setHarvestModalOpen(false)
      showToast(
        didHarvest
          ? '✨ 采摘并投递微光成功！收获能量并送出一份温暖（+20 烟火值）'
          : '✨ 善意微光已漂流给同片区的陌生人（额外 +5 烟火值）'
      )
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

          {/* 实况天气同步徽章与快捷切换 */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setWeatherMenuOpen(v => !v)}
              className="px-2.5 py-2 rounded-xl text-xs font-mono font-bold bg-slate-900/75 text-sky-100 border border-sky-300/30 backdrop-blur-md hover:bg-slate-900/90 transition-colors inline-flex items-center gap-1.5 shadow-lg"
              title="3D 花园已与实况天气同步，点击可预览不同天气氛围"
            >
              {weatherTheme === 'clear' && <Sun size={13} className="text-amber-300" />}
              {weatherTheme === 'rain' && <CloudRain size={13} className="text-sky-300" />}
              {weatherTheme === 'snow' && <CloudSnow size={13} className="text-cyan-200" />}
              {weatherTheme === 'fog' && <CloudFog size={13} className="text-slate-300" />}
              {(weatherTheme === 'cloudy' || weatherTheme === 'overcast') && <Cloud size={13} className="text-slate-200" />}
              <span>
                {weatherLive?.weather || WEATHER_THEMES[weatherTheme]?.label || '晴'}
                {weatherLive?.temperature && weatherLive.temperature !== '--' ? ` ${weatherLive.temperature}°C` : ''}
              </span>
              <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-sky-400/20 text-[10px] text-sky-200">
                {weatherSource === 'live' ? '实况' : weatherSource === 'url' ? '演示' : '自选'}
              </span>
              <ChevronDown size={12} className="opacity-70" />
            </button>

            <AnimatePresence>
              {weatherMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  className="absolute left-0 mt-2 w-52 rounded-2xl border border-white/20 bg-slate-950/90 backdrop-blur-xl p-2.5 shadow-2xl z-30 space-y-2"
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-mono text-white/75">花园天气同步</span>
                    <button
                      type="button"
                      onClick={() => {
                        resetToLiveWeather()
                        setWeatherMenuOpen(false)
                        showToast('🌦️ 已恢复同步实时天气氛围')
                      }}
                      className="text-[10px] font-mono text-sky-300 hover:text-sky-200 underline underline-offset-2"
                    >
                      恢复实况
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {WEATHER_THEME_KEYS.map((key) => {
                      const active = weatherTheme === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setManualTheme(key)
                            setWeatherMenuOpen(false)
                            showToast(`🌤️ 花园与地图天气已同步切换为「${WEATHER_THEMES[key].label}」`)
                          }}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
                            active
                              ? 'bg-sky-500/25 border-sky-300/60 text-sky-100 font-bold'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {WEATHER_THEMES[key].label}
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="hidden sm:flex flex-col items-center px-4 py-1.5 rounded-2xl bg-slate-950/60 border border-white/20 backdrop-blur-md shadow-lg">
          <p className="text-sm font-bold text-white tracking-wide">{gardenTitle}</p>
          <p className="text-[10px] font-mono text-amber-200">
            拖拽旋转 · 点击耕地养花 · 🌸 {totalFlowers} 朵花花 · {badge.emoji} {energyPoints} 烟火值
          </p>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setShoutModalOpen(true)}
            className="px-2.5 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500/85 text-slate-950 border border-amber-200/75 backdrop-blur-md hover:bg-amber-400 transition-colors inline-flex items-center gap-1 shadow-lg"
            title="在花园里对着电子喇叭喊出压力，炸开烟火"
          >
            <Megaphone size={13} /> <span className="hidden sm:inline">喊出压力</span>
          </button>

          <button
            type="button"
            onClick={() => setDiaryOpen(true)}
            className="px-2.5 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-500/80 text-slate-950 border border-emerald-200/75 backdrop-blur-md hover:bg-emerald-400 transition-colors inline-flex items-center gap-1 shadow-lg"
            title="查看我的花园情绪日记、植物图鉴与 7 天时光胶囊"
          >
            <BookOpen size={13} /> <span className="hidden sm:inline">情绪日记</span>
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.resetCamera()}
            className="px-2.5 py-2 rounded-xl text-xs font-mono bg-slate-900/75 text-cyan-100 border border-white/25 backdrop-blur-md hover:bg-slate-900/90 transition-colors inline-flex items-center gap-1 shadow-lg"
            title="重置 3D 视角"
          >
            <RotateCcw size={13} /> <span className="hidden md:inline">重置视角</span>
          </button>
        </div>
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
            const isHarvested = Boolean(selectedPlant.harvested)
            const harvestCount = Number(selectedPlant.harvestCount) || (isHarvested ? 1 : 0)

            const statusBadge = isFull && isHarvested ? '🧺 已采摘' : st.badge
            const statusHint = isFull && isHarvested
              ? `本茬能量已收入囊中（累计收获 ${harvestCount} 次）· 可修剪再育一茬，或腾出花格保留图鉴`
              : st.hint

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
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          isFull && isHarvested
                            ? 'bg-amber-500/20 border-amber-300/45 text-amber-200'
                            : 'bg-emerald-500/25 border-emerald-400/45 text-emerald-200'
                        }`}
                      >
                        {statusBadge}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">{statusHint}</p>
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
                      <>
                        <button
                          type="button"
                          onClick={handleBreathWater}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-mono font-bold border border-cyan-400/60 bg-cyan-500/25 text-cyan-50 hover:bg-cyan-500/35 transition-colors"
                        >
                          <Droplets size={13} /> 深呼吸 4 秒
                        </button>
                        <button
                          type="button"
                          onClick={() => setShoutModalOpen(true)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-mono font-bold border border-amber-400/60 bg-amber-500/25 text-amber-50 hover:bg-amber-500/35 transition-colors"
                        >
                          <Megaphone size={13} /> 呐喊放烟火
                        </button>
                        <button
                          type="button"
                          onClick={() => setYarnModalOpen(true)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-mono font-bold border border-pink-400/55 bg-pink-500/20 text-pink-50 hover:bg-pink-500/35 transition-colors"
                        >
                          🧶 理毛线小游戏
                        </button>
                        <button
                          type="button"
                          onClick={() => setGratitudeModalOpen(true)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-mono font-bold border border-emerald-400/55 bg-emerald-500/20 text-emerald-50 hover:bg-emerald-500/35 transition-colors"
                        >
                          💛 感谢一次自己
                        </button>
                      </>
                    ) : !isHarvested ? (
                      <>
                        <button
                          type="button"
                          onClick={handleQuickHarvest}
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-amber-400/75 bg-amber-500/35 text-amber-50 hover:bg-amber-500/45 transition-colors shadow-[0_0_16px_rgba(251,191,36,0.25)]"
                        >
                          <Sparkles size={14} /> 🌸 收获花花（+1朵）
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleQuickHarvest()
                            setGiftModalPlant(selectedPlant)
                          }}
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-pink-400/60 bg-pink-500/25 text-pink-50 hover:bg-pink-500/40 transition-colors"
                          title="收获花花并生成 AI 寄语贺卡赠送好友"
                        >
                          <Gift size={14} /> 赠送好友（AI寄语）
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setGiftModalPlant(selectedPlant)}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-mono font-bold border border-pink-400/60 bg-pink-500/25 text-pink-50 hover:bg-pink-500/40 transition-colors"
                        >
                          <Gift size={13} /> 赠送好友（AI寄语）
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGardenOpen(false)
                            openOuterRedBlack()
                          }}
                          className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-mono font-bold border border-orange-400/65 bg-orange-500/25 text-orange-50 hover:bg-orange-500/40 transition-colors"
                        >
                          <Flame size={13} /> 去表世界送花打榜
                        </button>
                        <button
                          type="button"
                          onClick={handleRegrowPlant}
                          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-[11px] font-mono border border-emerald-400/50 bg-emerald-500/18 text-emerald-100 hover:bg-emerald-500/30 transition-colors"
                        >
                          <Sprout size={12} /> 修剪再育一茬
                        </button>
                        <button
                          type="button"
                          onClick={handleArchiveSlot}
                          className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-[11px] font-mono border border-slate-400/40 bg-slate-700/40 text-slate-200 hover:bg-slate-600/50 transition-colors"
                        >
                          <RotateCcw size={12} /> 腾出花格（保留图鉴）
                        </button>
                      </>
                    )}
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
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setGardenOpen(false)
                    openInnerWithMode('kid')
                  }}
                  className="inline-flex items-center gap-1 py-2 px-3 rounded-xl text-xs font-mono font-bold border border-cyan-400/55 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/35 transition-colors"
                  title="回到里世界选择【说后即焚】或【时光胶囊】领新种子"
                >
                  🔥 倾诉领种子
                </button>
                <button
                  type="button"
                  onClick={() => setSeedModalOpen(true)}
                  className="inline-flex items-center gap-1 py-2 px-3 rounded-xl text-xs font-mono font-bold border border-emerald-400/65 bg-emerald-500/30 text-white hover:bg-emerald-500/45 transition-colors"
                >
                  <Plus size={14} /> 种新花
                </button>
              </div>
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
                写一句 6–60 字不含个人隐私的纯鼓励短句送给同片区的陌生人，可额外多获得 +5 烟火值；如果不想写，也可以直接跳过收割！
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '这棵树我也浇了好几次水才开花，别急，你也在慢慢变好！',
                  '今天能撑到现在已经很棒啦，送你一朵刚采摘的小花。',
                  '风会吹散疲惫，愿你今晚睡个安稳的好觉。',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGlimmerDraft(preset)}
                    className="text-[10px] text-left px-2 py-1 rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-100/85 hover:bg-amber-500/25 transition-colors"
                  >
                    ✨ {preset.slice(0, 18)}…
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={60}
                value={glimmerDraft}
                onChange={e => setGlimmerDraft(e.target.value)}
                placeholder="或者自己写一句 6–60 字鼓励短句…"
                className="cyber-input w-full rounded-xl p-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHarvestModalOpen(false)
                    handleQuickHarvest()
                  }}
                  className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-white/25 bg-white/10 text-white/90 hover:bg-white/20 transition-colors"
                >
                  不写了，直接采摘 (+15⚡)
                </button>
                <button
                  type="button"
                  onClick={handleSendHarvestGlimmer}
                  disabled={sendingGlimmer || glimmerDraft.trim().length < 6}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-amber-400/60 bg-amber-500/30 text-white hover:bg-amber-500/40 disabled:opacity-45 transition-colors"
                >
                  <Send size={13} /> {sendingGlimmer ? '审核中…' : '投递并采摘 (+20⚡)'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* 花园内 · 喊出压力放烟火弹窗 */}
      <AnimatePresence>
        {shoutModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-2xl border border-amber-400/45 bg-[#09131d] p-4 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-amber-200 inline-flex items-center gap-1.5">
                  <Megaphone size={15} /> 在 3D 花园里喊出压力 · 炸开烟火
                </p>
                <button type="button" onClick={() => setShoutModalOpen(false)} className="text-white/55 hover:text-white">
                  <X size={16} />
                </button>
              </div>
              <ShoutFireworkCard
                locationName={gardenTitle}
                centeredShow
                onBurst={({ msg }) => {
                  setShoutModalOpen(false)
                  if (selectedPlant && (Number(selectedPlant.growthStage) || 0) < 2) {
                    growSelectedPlant(`🎆 ${msg}`)
                  } else {
                    addEnergy(10, '秘密花园')
                    showToast(`${msg}（+10 烟火值）`)
                  }
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 花园内 · 理毛线小游戏弹窗 */}
      <AnimatePresence>
        {yarnModalOpen && selectedPlant && (
          <YarnUntangleModal
            plantName={resolvePlantVisual(selectedPlant.plantType).name}
            onClose={() => setYarnModalOpen(false)}
            onComplete={() => {
              setYarnModalOpen(false)
              growSelectedPlant('🧶 理毛线完成，思绪和毛线都理顺啦')
            }}
          />
        )}
      </AnimatePresence>

      {/* 花园内 · 感谢一次自己弹窗 */}
      <AnimatePresence>
        {gratitudeModalOpen && selectedPlant && (
          <SelfGratitudeModal
            plantName={resolvePlantVisual(selectedPlant.plantType).name}
            onClose={() => setGratitudeModalOpen(false)}
            onComplete={() => {
              setGratitudeModalOpen(false)
              growSelectedPlant('💛 感谢了自己一次，内心暖暖的')
            }}
          />
        )}
      </AnimatePresence>

      {/* 花园内 · 赠送好友（AI 寄语贺卡）弹窗 */}
      <AnimatePresence>
        {giftModalPlant && (
          <FlowerGiftCardModal
            plant={giftModalPlant}
            onClose={() => setGiftModalPlant(null)}
          />
        )}
      </AnimatePresence>

      {/* 花园内 · 整合版「情绪日记本 + 植物图鉴 + 时光胶囊」抽屉 */}
      <AnimatePresence>
        {diaryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm flex justify-end"
            onClick={() => setDiaryOpen(false)}
          >
            <motion.div
              initial={{ x: 340 }}
              animate={{ x: 0 }}
              exit={{ x: 340 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md h-full bg-[#06131c]/95 border-l border-emerald-400/30 p-4 overflow-y-auto space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-2 border-b border-emerald-400/20">
                <div>
                  <p className="text-sm font-bold text-emerald-200 inline-flex items-center gap-1.5">
                    <BookOpen size={15} /> 花园情绪日记本 · {plants.length} 株记录
                  </p>
                  <p className="text-[10px] font-mono text-emerald-200/60 mt-0.5">
                    所有情绪打卡、植物图鉴与时光胶囊均仅保存在你的本机浏览器
                  </p>
                </div>
                <button type="button" onClick={() => setDiaryOpen(false)} className="p-1 text-white/60 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              {/* 写一条花园倾诉日记 */}
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/25 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-200 inline-flex items-center gap-1.5">
                    <PenLine size={13} /> 写一条倾诉日记
                  </span>
                  <span className="text-[10px] font-mono text-emerald-200/55">
                    仅本机保存 · 随时倾诉
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {DIARY_MOODS.map((m) => {
                    const active = diaryMood === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setDiaryMood(m.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono border transition-colors ${
                          active
                            ? 'bg-emerald-400/25 border-emerald-300/65 text-emerald-100 font-bold'
                            : 'bg-white/5 border-white/10 text-white/65 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    )
                  })}
                </div>

                <textarea
                  rows={3}
                  value={diaryText}
                  onChange={e => setDiaryText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault()
                      handleSaveDiary()
                    }
                  }}
                  placeholder="在花园里安放此刻的心事、碎碎念或想对自己说的话…（Ctrl/⌘+Enter 保存）"
                  className="cyber-input w-full rounded-xl p-2.5 text-xs resize-none leading-relaxed"
                />

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-emerald-100/80 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={diaryWithSeed}
                      onChange={e => setDiaryWithSeed(e.target.checked)}
                      className="rounded border-emerald-400/50 bg-black/40 text-emerald-400 focus:ring-0"
                    />
                    <span>同时种下 3D 种子并获 AI 回响</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveDiary}
                    disabled={savingDiary || !diaryText.trim()}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border border-emerald-400/60 bg-emerald-500/30 text-white hover:bg-emerald-500/45 disabled:opacity-45 transition-colors"
                  >
                    <Send size={12} /> {savingDiary ? '安放中…' : '记入日记'}
                  </button>
                </div>
              </div>

              <TimeCapsuleCard />
              <PlantCodex />

              <div className="rounded-xl border border-cyan-400/20 bg-black/30 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-cyan-200">
                    📝 情绪打卡时间轴（最近 12 条）
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    {plants.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), plants }, null, 2)], { type: 'application/json' })
                            const url = URL.createObjectURL(blob)
                            const a = document.createElement('a')
                            a.href = url
                            a.download = `garden-diary-${Date.now()}.json`
                            a.click()
                            URL.revokeObjectURL(url)
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded border border-cyan-400/30 text-cyan-200 hover:bg-cyan-500/15"
                        >
                          <Download size={11} /> 导出
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            clearPlants()
                            showToast('已清空本机全部情绪日记记录')
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded border border-red-400/35 text-red-200 hover:bg-red-500/20"
                        >
                          <Trash2 size={11} /> 清空
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {plants.length === 0 ? (
                  <p className="text-xs text-cyan-200/55 text-center py-4">
                    还没有日记记录，去种下你的第一颗情绪种子吧 🌱
                  </p>
                ) : (
                  <div className="space-y-2">
                    {[...plants].reverse().slice(0, 12).map((p) => {
                      const v = resolvePlantVisual(p.plantType)
                      return (
                        <div key={p.id} className="rounded-lg border border-white/10 bg-slate-950/60 p-2.5 flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-mono text-emerald-200 font-semibold flex items-center flex-wrap gap-1.5">
                              {p.moodTag && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-[10px] text-emerald-100">
                                  {p.moodTag}
                                </span>
                              )}
                              <span>{v.name} · {p.locationName || '秘密花园'}</span>
                            </p>
                            {p.userNote && (
                              <p className="text-xs text-white/90 mt-1.5 leading-relaxed whitespace-pre-wrap break-words">
                                {p.userNote}
                              </p>
                            )}
                            {p.echoText && (
                              <p className={`text-xs leading-relaxed ${
                                p.userNote
                                  ? 'mt-1.5 pl-2 border-l-2 border-cyan-400/45 text-cyan-200/75 italic'
                                  : 'mt-1 text-cyan-100/75'
                              }`}>
                                {p.userNote ? `✨ 花园回响：${p.echoText}` : p.echoText}
                              </p>
                            )}
                            <p className="text-[9px] font-mono text-white/40 mt-1">
                              {p.timestamp ? new Date(p.timestamp).toLocaleString('zh-CN') : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removePlant(p.id)}
                            className="shrink-0 p-1 text-white/35 hover:text-red-300"
                            title="删除该条记录"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
