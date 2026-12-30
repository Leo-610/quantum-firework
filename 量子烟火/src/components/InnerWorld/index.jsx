import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, MessageCircle, Send, Landmark, BookOpen, Laptop, Activity, Home, Leaf, Atom, EyeOff, ShieldCheck, CheckCircle2, Trees, Coffee, TrainFront, Store, Mic, MicOff, Moon, Sparkles, Sprout, ArrowRight } from 'lucide-react'
import { useEmotionStore } from '../../store/emotionStore'
import { useWorldStore } from '../../store/worldStore'
import { useWeatherStore } from '../../store/weatherStore'
import { useCozeChat } from '../../hooks/useCozeChat'
import { useVoiceInput } from '../../hooks/useVoiceInput'
import { runEmotionWorkflow } from '../../api/coze'
import { campus, CAMPUS_INNER_LOCATIONS, getLiveCoords } from '../../config/campus'
import { INNER_PRIVACY_NOTICE } from '../../constants/disclaimers'
import { buildRealityResonance } from '../../utils/realityResonance'
import Sigil from '../Sigil'
import EchoCard from './EchoCard'
import PlantEffect from './PlantEffect'
import PsychDisclaimer from './PsychDisclaimer'
import CrisisGuardrail, { detectCrisisSignal } from './CrisisGuardrail'
import GlimmerPoolCard from './GlimmerPoolCard'
import EngineTracePill from './EngineTracePill'
import { StressPreCheck, StressPostCheck } from './StressCheckBar'
import ShoutFireworkCard from './ShoutFireworkCard'

const UNLINKED_LOC_ID = 'unlinked'

const LOC_ICONS = {
  siyuan: Landmark,
  boya: Landmark,
  library: BookOpen,
  lab: Laptop,
  field: Activity,
  dorm: Home,
  garden: Leaf,
  park: Trees,
  railway_park: Trees,
  conv_store: Store,
  cafe: Coffee,
  station: TrainFront,
  metro: TrainFront,
  community_lib: BookOpen,
  corner_bench: Coffee,
  home: Home,
}

const LOCATIONS = [
  ...CAMPUS_INNER_LOCATIONS.map(loc => ({
    ...loc,
    Icon: LOC_ICONS[loc.id] || MapPin,
  })),
  {
    id: UNLINKED_LOC_ID,
    name: '不关联地点',
    unlinked: true,
    Icon: EyeOff,
  },
]

function buildMicroAction(text = '') {
  const s = String(text || '')
  if (/(论文|ddl|作业|考试|复习|实验|代码|报错|答辩)/i.test(s)) {
    return '把现在最大的任务拆成一个「只需 5 分钟」的极小开头，做完就奖励自己喝一口水。'
  }
  if (/(熬夜|失眠|睡不着|好累|疲惫|加班|晚归|困)/i.test(s)) {
    return '现在放下手机屏幕 30 秒，闭眼深吸气 4 秒、慢呼气 6 秒，让肩膀彻底垂下来。'
  }
  if (/(孤独|一个人|想家|社恐|吵架|委屈|难过)/i.test(s)) {
    return '站起来伸一个大大的懒腰，或者给信赖的朋友/家人发一个不用解释的表情包。'
  }
  return '离开座位走动 30 秒，喝一口温水，把刚才那句烦恼轻轻合上放进抽屉里。'
}

/** 里世界主面板 */
export default function InnerWorldPanel({ isMobile = false }) {
  const [input, setInput] = useState('')
  const [selectedLoc, setSelectedLoc] = useState(CAMPUS_INNER_LOCATIONS[0]?.id || UNLINKED_LOC_ID)
  const [releaseMode, setReleaseMode] = useState('kid') // 'shout' | 'kid' | 'gentle'
  const [stressBefore, setStressBefore] = useState(3)
  const [stressAfter, setStressAfter] = useState(null)
  const [showPostCheck, setShowPostCheck] = useState(false)
  const [helperInviteOpen, setHelperInviteOpen] = useState(false)
  const [helperCustomHint, setHelperCustomHint] = useState('')
  const [ephemeralMode, setEphemeralMode] = useState(true) // true: 说后即焚（烟火+小朋友安慰+无情绪种子） | false: 时光胶囊（7天胶囊+情绪种子）
  const [capsuleMode, setCapsuleMode] = useState(false)
  const [privacyExpanded, setPrivacyExpanded] = useState(false)
  const [lastProvider, setLastProvider] = useState(null)
  const [showPlant, setShowPlant] = useState(false)
  const [plantData, setPlantData] = useState(null)
  const [error, setError] = useState(null)
  const [withdrawToast, setWithdrawToast] = useState(null)
  const [crisisVisible, setCrisisVisible] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [followUpInput, setFollowUpInput] = useState('')
  const [lastSubmittedTopic, setLastSubmittedTopic] = useState('')
  const [microActionDone, setMicroActionDone] = useState(false)

  const { aiResponse, isProcessing, latestEcho } = useEmotionStore()
  const {
    userId,
    nightWatch,
    toggleNightWatch,
    preferredInnerLocationId,
    preferredReleaseMode,
    clearPreferredTargets,
    openGardenAtSlot,
  } = useWorldStore()
  const weatherTheme = useWeatherStore(s => s.theme)

  useEffect(() => {
    let changed = false
    if (preferredInnerLocationId && LOCATIONS.some(l => l.id === preferredInnerLocationId)) {
      setSelectedLoc(preferredInnerLocationId)
      changed = true
    }
    if (preferredReleaseMode && ['shout', 'kid', 'gentle'].includes(preferredReleaseMode)) {
      setReleaseMode(preferredReleaseMode)
      changed = true
    }
    if (changed) {
      clearPreferredTargets()
    }
  }, [preferredInnerLocationId, preferredReleaseMode, clearPreferredTargets])
  const weatherLive = useWeatherStore(s => s.live)
  const { sendMessage } = useCozeChat()
  const addPlant = useEmotionStore(s => s.addPlant)
  const removePlant = useEmotionStore(s => s.removePlant)
  const setLatestEcho = useEmotionStore(s => s.setLatestEcho)
  const addEnergy = useEmotionStore(s => s.addEnergy)
  const recordStressCheck = useEmotionStore(s => s.recordStressCheck)

  const resonance = useMemo(
    () => buildRealityResonance({ weatherTheme, live: weatherLive, nightWatch }),
    [weatherTheme, weatherLive, nightWatch]
  )

  const { supported: voiceSupported, listening, voiceError, toggle: toggleVoice } = useVoiceInput({
    onTranscript: (text) => {
      setInput(prev => {
        const next = prev ? `${prev}${text}` : text
        if (detectCrisisSignal(next)) setCrisisVisible(true)
        return next
      })
      setError(null)
    },
  })

  const isUnlinked = selectedLoc === UNLINKED_LOC_ID
  const currentLocName = LOCATIONS.find(l => l.id === selectedLoc)?.name || campus.shortName

  const handleWithdrawPlant = (target) => {
    if (!target?.id) return
    removePlant(target.id)
    window.__qf_removeEmotionPillar?.(target.id)
    if (plantData?.id === target.id) {
      setShowPlant(false)
      setPlantData(null)
      setLatestEcho(null)
    }
    setWithdrawToast('已撤回该条记录，并同步清除本机存储与地图标记')
    setTimeout(() => setWithdrawToast(null), 3500)
  }

  const handleSubmit = async () => {
    if (!input.trim() || isProcessing) return
    const currentText = input.trim()
    setError(null)
    setWithdrawToast(null)

    if (detectCrisisSignal(currentText)) {
      setCrisisVisible(true)
    }

    const loc = isUnlinked ? null : getLiveCoords(selectedLoc)
    if (!isUnlinked && !loc) return

    const locationPayload = isUnlinked
      ? { name: '未关联地点', unlinked: true }
      : { ...loc, name: currentLocName }

    setInput('')
    setFollowUpInput('')
    setLastSubmittedTopic(currentText)
    setMicroActionDone(false)

    // 宣泄话语即时转化为烟火正反馈（说后即焚释放更盛大的消散烟火）
    window.__qf_playFireworkShow?.({
      power: ephemeralMode ? 84 : 66,
      label: ephemeralMode
        ? '🎆 负能量已随烟火消散 · 送你 1 颗纯净无情绪种子'
        : (isUnlinked ? '私密星海' : currentLocName),
      centered: ephemeralMode,
    })

    // 1. 流式 AI 回应（说后即焚强制走「小朋友体」温柔安慰）
    const activePersona = ephemeralMode ? 'kid' : (releaseMode === 'kid' ? 'kid' : 'gentle')
    setStressAfter(null)
    setHelperInviteOpen(false)
    const replyPromise = sendMessage({
      userInput: currentText,
      location: locationPayload,
      userId: userId || 'anonymous',
      resonance,
      history: [],
      persona: activePersona,
    }).then((replyText) => {
      if (replyText) {
        setChatHistory([
          { role: 'user', text: currentText },
          { role: 'assistant', text: replyText },
        ])
        addEnergy(10, isUnlinked ? '' : currentLocName)
        setShowPostCheck(true)
      }
    })

    // 2. 种子与情绪工作流
    if (ephemeralMode) {
      // 说后即焚：不保存负面原文，直接赠送 1 颗“无情绪”纯净种子落入 3D 花园
      const pureSeed = addPlant({
        lng: isUnlinked ? null : loc?.lng ?? null,
        lat: isUnlinked ? null : loc?.lat ?? null,
        locationId: selectedLoc,
        locationName: isUnlinked ? '秘密花园' : currentLocName,
        locationMode: isUnlinked ? 'unlinked' : 'area',
        plantType: 'star',
        color: '#38bdf8',
        glow: '#7dd3fc',
        emotionFree: true,
        echoText: '这是一颗由烟火化成的“无情绪”纯净种子：刚才的压力已彻底焚散，它只陪你在 3D 花园里安心长大。',
      })
      setPlantData(pureSeed)
      setLatestEcho(pureSeed.echoText)
      setShowPlant(true)
    } else {
      // 时光胶囊（7 天后打开）+ 1 颗专属情绪种子
      try {
        const result = await runEmotionWorkflow({
          userText: currentText,
          location: locationPayload,
        })

        if (result.suggest_support) {
          setCrisisVisible(true)
        }
        if (result.provider) {
          setLastProvider(result.provider)
        }

        const savedPlant = addPlant({
          lng: isUnlinked ? null : loc.lng,
          lat: isUnlinked ? null : loc.lat,
          locationId: selectedLoc,
          locationName: isUnlinked ? '未关联地点' : currentLocName,
          locationMode: isUnlinked ? 'unlinked' : 'area',
          plantType: result.plant_type,
          color: result.plant_color,
          glow: result.plant_glow,
          userNote: currentText,
          echoText: result.echo_text,
          capsuleUnlockAt: Date.now() + 7 * 24 * 3600 * 1000,
          capsuleOpened: false,
        })

        setPlantData(savedPlant)
        setLatestEcho(result.echo_text)
        setShowPlant(true)

        // 仅在关联地点时在地图升起光柱
        if (!isUnlinked && loc) {
          window.__qf_plantEmotion?.({
            id: savedPlant.id,
            lng: loc.lng,
            lat: loc.lat,
            color: result.plant_color,
            glow: result.plant_glow,
          })
        }
      } catch (e) {
        console.error('情绪工作流错误:', e)
        setError('感通失败，出了一点小问题 — 稍候再试试？')
      }
    }

    await replyPromise
  }

  /** 轻量 3 轮续聊：在当前对话基础上继续说一句，不重复种植物 */
  const handleFollowUp = async () => {
    const text = followUpInput.trim()
    if (!text || isProcessing) return
    if (detectCrisisSignal(text)) {
      setCrisisVisible(true)
    }
    setFollowUpInput('')
    setError(null)

    const loc = isUnlinked ? null : getLiveCoords(selectedLoc)
    const locationPayload = isUnlinked || !loc
      ? { name: '未关联地点', unlinked: true }
      : { ...loc, name: currentLocName }

    const prevHistory = chatHistory.slice(-6)
    const replyText = await sendMessage({
      userInput: text,
      location: locationPayload,
      userId: userId || 'anonymous',
      resonance,
      history: prevHistory,
      persona: releaseMode === 'kid' ? 'kid' : 'gentle',
    })

    if (replyText) {
      setChatHistory(prev => [
        ...prev.slice(-4),
        { role: 'user', text },
        { role: 'assistant', text: replyText },
      ])
    }
  }

  return (
    <div className={`flex flex-col gap-3 sm:gap-4 ${isMobile ? 'p-3' : 'p-4'}`}>
      {/* 标题区 + 3 步线性主线进度条 */}
      <div className="flex flex-col items-center gap-2 pt-1 sm:pt-2">
        <Sigil variant="inner" icon={Atom} size={isMobile ? 42 : 48} />
        <div className="text-center">
          <h2 className="font-display text-lg font-bold neon-text-cyan tracking-widest">
            里 世 界 · 情 绪 舒 缓 闭 环
          </h2>
          <p className="text-[11px] text-cyan-300/75 mt-1 font-mono">
            自由说说今天 → 化作烟火与种子 → 去 3D 花园种下照料
          </p>
          <div className="mt-2">
            <EngineTracePill isProcessing={isProcessing} lastProvider={lastProvider} />
          </div>
        </div>
      </div>

      {/* 线性 3 步引导进度条（让用户一眼看清主线在哪里） */}
      {(() => {
        const step = showPlant && plantData ? 2 : 1
        const items = [
          { id: 1, label: '① 自由倾诉' },
          { id: 2, label: '② 烟火 & 种子' },
          { id: 3, label: '③ 3D花园舒缓' },
        ]
        return (
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-cyan-400/20 bg-slate-950/60 p-1.5">
            {items.map((it) => {
              const active = it.id === step
              const done = it.id < step
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => {
                    if (it.id === 3) openGardenAtSlot(plantData?.gardenSlot ?? null)
                  }}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-mono text-center transition-all ${
                    active
                      ? 'bg-cyan-400/25 border border-cyan-300/70 text-white font-bold shadow-[0_0_10px_rgba(15,240,252,0.2)]'
                      : done
                        ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-200'
                        : it.id === 3
                          ? 'bg-emerald-500/10 border border-emerald-400/25 text-emerald-200/85 hover:bg-emerald-500/25 cursor-pointer'
                          : 'text-cyan-200/45 border border-transparent'
                  }`}
                >
                  {it.label}
                </button>
              )
            })}
          </div>
        )
      })()}

      {/* 3 个高辨识度互动方式（附明确预期收益） */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: 'kid', label: '🧒 小学生答', desc: '脑洞解压·领种子', activeCls: 'border-cyan-300 bg-cyan-500/28 text-white shadow-[0_0_14px_rgba(15,240,252,0.3)]' },
          { id: 'gentle', label: '🫧 温柔树洞', desc: '轻声陪伴·领种子', activeCls: 'border-emerald-300 bg-emerald-500/25 text-white shadow-[0_0_14px_rgba(52,211,153,0.28)]' },
          { id: 'shout', label: '📣 喊出烟火', desc: '声控放烟火 +10⚡', activeCls: 'border-amber-300 bg-amber-500/25 text-white shadow-[0_0_14px_rgba(251,191,36,0.28)]' },
        ].map(tab => {
          const active = releaseMode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReleaseMode(tab.id)}
              className={`rounded-xl px-2 py-2.5 text-center border transition-all touch-target ${
                active
                  ? tab.activeCls
                  : 'border-cyan-400/20 bg-slate-950/55 text-cyan-100/75 hover:border-cyan-300/45 hover:bg-cyan-500/10'
              }`}
            >
              <div className="text-xs font-bold leading-tight">{tab.label}</div>
              <div className="text-[9px] font-mono opacity-85 mt-1">{tab.desc}</div>
            </button>
          )
        })}
      </div>

      {/* 1 秒压力初测（可量化前后变化） */}
      <StressPreCheck value={stressBefore} onChange={setStressBefore} />

      {/* 天气 × AI 现实共振 & 深夜守夜模式条 */}
      <div className={`rounded-xl px-3 py-2.5 border transition-colors ${
        nightWatch
          ? 'border-indigo-400/35 bg-indigo-950/45'
          : 'border-cyan-400/20 bg-cyan-950/25'
      }`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-200/90">
            <Sparkles size={12} className={nightWatch ? 'text-indigo-300' : 'text-cyan-300'} />
            <span>{resonance.emoji} {resonance.badge}</span>
            {resonance.weatherLabel && (
              <span className="text-cyan-300/60">· {campus.weatherLabel} {resonance.weatherLabel}</span>
            )}
          </span>
          <button
            type="button"
            onClick={toggleNightWatch}
            className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border transition-colors ${
              nightWatch
                ? 'border-indigo-300/60 bg-indigo-400/20 text-indigo-100'
                : 'border-cyan-400/25 text-cyan-300/65 hover:text-cyan-100 hover:border-cyan-400/45'
            }`}
            title="深夜守夜模式（23:00–03:00 自动开启，也可手动体验）"
          >
            <Moon size={10} />
            {nightWatch ? '守夜模式中' : '深夜守夜'}
          </button>
        </div>
        <p className="text-[11px] text-cyan-100/70 leading-relaxed mt-1">
          {resonance.whisper}
        </p>
      </div>

      <PsychDisclaimer />

      {/* 位置选择（支持不关联地点） */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-cyan-400/60 font-mono inline-flex items-center gap-1">
            <MapPin size={12} /> 安放位置（可选）
          </p>
          <span className="text-[10px] font-mono text-cyan-300/45">
            {isUnlinked ? '不关联地图坐标' : '仅建筑/片区级坐标'}
          </span>
        </div>
        <div className={`grid gap-1.5 ${isMobile ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {LOCATIONS.map(loc => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelectedLoc(loc.id)}
              className={`
                transition-all duration-300 font-mono touch-target
                ${loc.unlinked ? 'col-span-2 sm:col-span-3' : ''}
                ${isMobile
                  ? `mobile-loc-chip ${selectedLoc === loc.id ? 'is-active' : ''}`
                  : `text-xs py-1.5 px-2 rounded ${
                      selectedLoc === loc.id
                        ? 'bg-cyan-400/15 border border-cyan-400/60 text-cyan-300 shadow-[0_0_8px_rgba(15,240,252,0.3)]'
                        : 'bg-cyan-400/04 border border-cyan-400/15 text-cyan-400/50 hover:border-cyan-400/30'
                    }`
                }
              `}
            >
              <span className="inline-flex items-center justify-center gap-1">
                <loc.Icon size={12} /> {loc.name}
                {loc.unlinked && <span className="text-[10px] opacity-65">（仅倾诉，不在地图留痕）</span>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 模式 A：电子喇叭喊出量子烟火 | 模式 B/C：小学生神回复 / 温柔树洞陪伴 */}
      {releaseMode === 'shout' ? (
        <ShoutFireworkCard
          locationName={isUnlinked ? '私密星海' : currentLocName}
          coords={isUnlinked ? null : getLiveCoords(selectedLoc)}
          onBurst={() => {
            addEnergy(10, isUnlinked ? '' : currentLocName)
            setStressAfter(null)
            setShowPostCheck(true)
          }}
        />
      ) : (
        <>
          {/* 输入区 */}
          <div>
            <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
              <p className="text-xs text-cyan-300/90 font-mono inline-flex items-center gap-1">
                <MessageCircle size={12} />
                {releaseMode === 'kid' ? '随便说说今天的事，听 8 岁小学生脑洞答' : '自由说说此刻的想法或今日小事'}
              </p>
              <div className="inline-flex items-center gap-2">
                {voiceSupported && (
                  <button
                    type="button"
                    onClick={toggleVoice}
                    className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md border transition-colors ${
                      listening
                        ? 'border-rose-400/70 bg-rose-500/20 text-rose-200 animate-pulse'
                        : 'border-cyan-400/25 bg-cyan-400/08 text-cyan-200/80 hover:border-cyan-400/50'
                    }`}
                    title="点击语音转文字倾诉"
                  >
                    {listening ? <MicOff size={11} /> : <Mic size={11} />}
                    {listening ? '聆听中…' : '语音输入'}
                  </button>
                )}
              </div>
            </div>

            {/* 导师流程图核心二选一：【说后即焚】 vs 【时光胶囊】 */}
            <div className="grid grid-cols-2 gap-2 mb-2.5">
              <button
                type="button"
                onClick={() => {
                  setEphemeralMode(true)
                  setCapsuleMode(false)
                }}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  ephemeralMode
                    ? 'border-amber-300/75 bg-amber-500/18 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
                    : 'border-white/10 bg-black/25 hover:border-amber-400/35'
                }`}
              >
                <p className="text-xs font-mono font-bold text-amber-100">🔥 说后即焚</p>
                <p className="text-[10px] text-amber-100/70 mt-0.5 leading-snug">
                  化成烟火消失 · 小朋友体安慰 + 1 颗无情绪种子
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEphemeralMode(false)
                  setCapsuleMode(true)
                }}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  !ephemeralMode
                    ? 'border-violet-300/75 bg-violet-500/20 shadow-[0_0_12px_rgba(167,139,250,0.22)]'
                    : 'border-white/10 bg-black/25 hover:border-violet-400/35'
                }`}
              >
                <p className="text-xs font-mono font-bold text-violet-100">⏳ 时光胶囊</p>
                <p className="text-[10px] text-violet-100/75 mt-0.5 leading-snug">
                  封存 7 天后打开 + 1 颗专属情绪种子
                </p>
              </button>
            </div>
            {voiceError && (
              <p className="text-[11px] text-amber-300/85 font-mono mb-1.5">{voiceError}</p>
            )}
            <textarea
              value={input}
              onChange={e => {
                const val = e.target.value
                setInput(val)
                setError(null)
                if (detectCrisisSignal(val)) setCrisisVisible(true)
              }}
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleSubmit() }}
              placeholder={releaseMode === 'kid'
                ? '随便说说今天遇到的一件小事、一个脑洞念头，或者此刻窗外的风景… 让 8 岁小学生用清奇脑洞陪你聊！（Ctrl+Enter 发送）'
                : (isMobile
                  ? '随便写下今天的一个瞬间、一点想法，或者想留给这片空间的一句话…'
                  : '随便写下今天的一个瞬间、一点想法，或者想留给这片空间的一句话…（Ctrl+Enter 发送）')}
              rows={isMobile ? 3 : 4}
              className="cyber-input rarity-field w-full rounded-lg p-3 text-sm resize-none leading-relaxed"
            />

            {/* 提交前隐私与撤回说明（默认折叠，点击展开） */}
            <div className="mt-2 rounded-lg border border-cyan-400/15 bg-cyan-950/35 px-3 py-2 text-[11px] leading-relaxed text-cyan-100/75">
              <button
                type="button"
                onClick={() => setPrivacyExpanded(v => !v)}
                aria-expanded={privacyExpanded}
                className="w-full flex items-center justify-between gap-2 text-left"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300/90 font-medium">
                  <ShieldCheck size={13} className="text-emerald-300 shrink-0" />
                  可见范围 · 位置精度 · 撤回说明
                </span>
                <span className="text-[10px] font-mono text-cyan-400/70 hover:text-cyan-200 transition-colors shrink-0">
                  {privacyExpanded ? '收起 ▲' : '展开 ▼'}
                </span>
              </button>
              {privacyExpanded && (
                <>
                  <ul className="mt-1.5 space-y-0.5 text-[11px] text-cyan-100/70">
                    <li>• <span className="text-cyan-300/90">谁能看见</span>：{INNER_PRIVACY_NOTICE.visibility}</li>
                    <li>• <span className="text-cyan-300/90">位置精度</span>：{ephemeralMode
                      ? INNER_PRIVACY_NOTICE.ephemeral
                      : (isUnlinked ? INNER_PRIVACY_NOTICE.locationUnlinked : INNER_PRIVACY_NOTICE.locationLinked(currentLocName))}
                    </li>
                    <li>• <span className="text-cyan-300/90">如何撤回</span>：{INNER_PRIVACY_NOTICE.withdraw}</li>
                  </ul>
                  <p className="mt-1.5 pt-1.5 border-t border-cyan-400/15 text-[10px] text-cyan-200/60">
                    {INNER_PRIVACY_NOTICE.details}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* 发送按钮 */}
          <button
            onClick={handleSubmit}
            disabled={isProcessing || !input.trim()}
            className={`
              btn-cyber w-full py-3 text-sm tracking-wider transition-all touch-target
              ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="quantum-loader inline-block scale-50" />
                {releaseMode === 'kid' ? '小学生正在托腮思考...' : '感通中...'}
              </span>
            ) : (
              <span className="inline-flex items-center justify-center gap-2">
                <Send size={14} />
                {ephemeralMode
                  ? '🎆 说后即焚 · 炸成烟火领纯净种子（+10 烟火值）'
                  : '⏳ 封存 7 天时光胶囊 · 领专属情绪种子（+10 烟火值）'}
              </span>
            )}
          </button>
        </>
      )}

      {/* 危机关键词温和引导（本地检测，不上报原文） */}
      <CrisisGuardrail
        visible={crisisVisible}
        onDismiss={() => setCrisisVisible(false)}
      />

      {/* 撤回成功提示 */}
      {withdrawToast && (
        <p className="text-xs text-emerald-300/90 text-center font-mono px-2 inline-flex items-center justify-center gap-1.5">
          <CheckCircle2 size={13} /> {withdrawToast}
        </p>
      )}

      {/* 错误提示 */}
      {error && (
        <p className="text-xs text-red-400/80 text-center font-mono px-2">⚠️ {error}</p>
      )}

      {/* AI 回应区（流式） */}
      <AnimatePresence>
        {aiResponse && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-inner p-4 rounded-xl"
          >
            <p className="text-xs neon-text-cyan mb-2 font-mono">◈ 量子回应</p>
            <p className="text-sm text-cyan-100/80 leading-relaxed whitespace-pre-wrap">
              {aiResponse}
              {isProcessing && <span className="inline-block w-1.5 h-4 bg-cyan-400 ml-0.5 animate-pulse align-middle" />}
            </p>

            {/* AI 30 秒微行动处方（强化 AI 不可替代的实用减压闭环） */}
            {!isProcessing && lastSubmittedTopic && (
              <div className="mt-3 pt-2.5 border-t border-cyan-400/15 flex items-start justify-between gap-2">
                <div className="text-[11px] text-emerald-100/85 leading-relaxed">
                  <span className="font-mono text-[10px] text-emerald-300 font-semibold block mb-0.5">
                    ⚡ AI 30秒微行动处方
                  </span>
                  {buildMicroAction(lastSubmittedTopic)}
                </div>
                <button
                  type="button"
                  disabled={microActionDone}
                  onClick={() => {
                    setMicroActionDone(true)
                    addEnergy(5, isUnlinked ? '' : currentLocName, 'release')
                  }}
                  className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-mono border transition-colors ${
                    microActionDone
                      ? 'border-emerald-400/50 bg-emerald-500/25 text-emerald-200'
                      : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/25'
                  }`}
                >
                  {microActionDone ? '✓ 已完成 +5⚡' : '我做完了'}
                </button>
              </div>
            )}

            {/* 最多 3 轮轻量续聊（不重复种植物） */}
            {!isProcessing && chatHistory.length > 0 && chatHistory.length < 6 && (
              <div className="mt-3 pt-2.5 border-t border-cyan-400/15 flex items-center gap-1.5">
                <input
                  type="text"
                  value={followUpInput}
                  onChange={e => setFollowUpInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleFollowUp() }}
                  placeholder={`想再多说一句吗？（轻续聊 · 剩余 ${Math.max(1, 3 - Math.floor(chatHistory.length / 2))} 轮）`}
                  className="cyber-input flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={handleFollowUp}
                  disabled={!followUpInput.trim()}
                  className="shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-mono border border-cyan-400/35 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/25 disabled:opacity-40 transition-colors"
                >
                  续聊
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 情绪种子正反馈卡片 + 线性第 3 步直达 3D 花园主按钮 */}
      <AnimatePresence>
        {showPlant && plantData && (
          <div className="space-y-2.5">
            <PlantEffect
              plantData={plantData}
              onClose={() => setShowPlant(false)}
              onWithdraw={handleWithdrawPlant}
            />
            <button
              type="button"
              onClick={() => openGardenAtSlot(plantData.gardenSlot)}
              className="w-full py-3 px-4 rounded-xl border border-emerald-300/75 bg-gradient-to-r from-emerald-500/35 via-teal-500/30 to-cyan-500/30 hover:from-emerald-500/45 hover:to-cyan-500/40 text-white text-xs sm:text-sm font-mono font-bold inline-flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(52,211,153,0.28)] transition-all"
            >
              <Sprout size={16} className="text-emerald-200" />
              Step 3 · 带着这颗种子，去 3D 花园浇水舒缓
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </AnimatePresence>

      {/* 时空回响 */}
      <AnimatePresence>
        {latestEcho && (
          <EchoCard
            text={latestEcho}
            onClose={() => setLatestEcho(null)}
          />
        )}
      </AnimatePresence>

      {/* 1 秒压力复测 + 被帮助者 → 帮助者自然转化 */}
      {showPostCheck && !isProcessing && (
        <StressPostCheck
          before={stressBefore}
          after={stressAfter}
          onSelectAfter={(val) => {
            setStressAfter(val)
            recordStressCheck({
              before: stressBefore,
              after: val,
              mode: releaseMode,
              areaName: isUnlinked ? '未关联地点' : currentLocName,
            })
          }}
          onBecomeHelper={() => setHelperInviteOpen(true)}
        />
      )}

      {/* 「只传微光、不传心事」公共善意漂流池（帮助者情绪防火墙 + AI 同频匹配） */}
      <GlimmerPoolCard
        currentAreaName={isUnlinked ? '' : currentLocName}
        resonanceTopic={lastSubmittedTopic}
        forceCompose={helperInviteOpen}
        helperPromptHint={
          helperInviteOpen
            ? (helperCustomHint || `有人刚在「${isUnlinked ? campus.shortName : currentLocName}」卸下了一点日常紧绷，写一句轻松的鼓励送给下一位路过这里的人吧（你无需承受任何负面原文）。`)
            : ''
        }
        onGlimmerSent={() => {
          addEnergy(15, isUnlinked ? '' : currentLocName)
          setHelperInviteOpen(false)
          setHelperCustomHint('')
        }}
      />

      {/* 收口入口：情绪日记、图鉴、呼吸浇水与采花送同学统一整合在 3D 花园中 */}
      <button
        type="button"
        onClick={() => openGardenAtSlot(null)}
        className="w-full rounded-xl border border-emerald-400/40 bg-gradient-to-r from-emerald-950/60 via-teal-950/50 to-cyan-950/50 hover:border-emerald-300/70 p-3.5 text-left flex items-center justify-between gap-3 transition-all"
      >
        <div className="min-w-0">
          <p className="text-xs font-mono font-bold text-emerald-200 inline-flex items-center gap-1.5">
            <Sprout size={14} className="text-emerald-300" />
            进入 3D 治愈花园 · 查看我的情绪日记与图鉴
          </p>
          <p className="text-[10px] text-emerald-100/70 mt-1">
            所有种子、情绪日记、时光胶囊、呼吸浇水与喊出压力均已整合在 3D 花园中
          </p>
        </div>
        <ArrowRight size={16} className="text-emerald-300 shrink-0" />
      </button>
    </div>
  )
}

function HistoryStats() {
  const plants = useEmotionStore(s => s.plants)
  if (plants.length === 0) {
    return (
      <div className="glass-inner p-4 rounded-xl text-center border border-cyan-400/10">
        <p className="text-xs text-cyan-400/40 font-mono leading-relaxed">
          还没有情绪落地<br />
          <span className="text-cyan-400/60">选一个地点，说说今天</span>
        </p>
      </div>
    )
  }

  return (
    <div className="glass-inner p-3 rounded-xl text-center">
      <p className="text-xs text-cyan-400/50 font-mono">
        你在{campus.shortName}共安放了
        <span className="neon-text-cyan text-base mx-2 font-bold">{plants.length}</span>
        株情绪植物（仅本机可见）
      </p>
    </div>
  )
}

/** 情绪历史时间轴 — 折叠展开，最多显示最近 10 条，支持单条删除与一键清空 */
function EmotionHistory({ onWithdrawPlant }) {
  const plants = useEmotionStore(s => s.plants)
  const clearPlants = useEmotionStore(s => s.clearPlants)
  const [open, setOpen] = useState(false)
  const [exportInfo, setExportInfo] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  if (plants.length === 0) return null

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 4000)
      return
    }
    clearPlants()
    window.__qf_clearEmotionPillars?.()
    setConfirmClear(false)
    setExportInfo(null)
  }

  const recent = [...plants].reverse().slice(0, 10)

  const plantEmoji = (type) => {
    const map = { flower: '🌸', tree: '🌲', grass: '🌿', star: '⭐', crystal: '💎' }
    return map[type] ?? '🌱'
  }

  const formatTime = (iso) => {
    const d = new Date(iso)
    const mo = d.getMonth() + 1
    const da = d.getDate()
    const hh = String(d.getHours()).padStart(2, '0')
    const mm = String(d.getMinutes()).padStart(2, '0')
    return `${mo}/${da} ${hh}:${mm}`
  }

  const labelType = (type) => {
    const map = {
      crystal: '水晶草',
      flower: '蓝色花',
      star: '星光草',
      grass: '迷雾藤',
      tree: '赤焰树',
    }
    return map[type] || type || '未知'
  }

  const buildTopTypes = (list) => {
    const counts = list.reduce((acc, p) => {
      const key = p.plantType || '未知'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([type, count]) => `${labelType(type)}×${count}`)
  }

  const handleExport = () => {
    if (plants.length === 0) return
    const payload = {
      exportedAt: new Date().toISOString(),
      count: plants.length,
      plants,
    }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const fileName = `quantum-fireworks-emotions-${Date.now()}.json`
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)

    const last = plants[plants.length - 1]
    setExportInfo({
      fileName,
      sizeKb: (blob.size / 1024).toFixed(1),
      count: plants.length,
      latestTime: last?.timestamp ? formatTime(last.timestamp) : '未知',
      topTypes: buildTopTypes(plants),
    })
  }

  return (
    <div className="glass-inner rounded-xl overflow-hidden">
      <div className="w-full flex items-center justify-between px-4 py-3 text-xs font-mono text-cyan-400/60">
        <button
          onClick={() => setOpen(v => !v)}
          className="inline-flex items-center gap-1.5 hover:text-cyan-400/90 transition-colors"
        >
          <Clock size={12} /> 情绪历史 · {plants.length} 条
          <ChevronDown
            size={14}
            className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          />
        </button>
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExport}
            disabled={plants.length === 0}
            className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border transition-colors
              ${plants.length === 0
                ? 'border-cyan-400/10 text-cyan-400/20 cursor-not-allowed'
                : 'border-cyan-400/20 text-cyan-300/70 hover:text-cyan-200'
              }
            `}
            title="导出情绪记录 JSON"
          >
            <Download size={12} /> 导出
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border transition-colors
              ${confirmClear
                ? 'border-red-400/60 bg-red-500/20 text-red-200'
                : 'border-cyan-400/20 text-cyan-300/60 hover:text-red-300 hover:border-red-400/40'
              }
            `}
            title="清空全部本机情绪记录"
          >
            <Trash2 size={12} /> {confirmClear ? '确认清空？' : '清空'}
          </button>
        </div>
      </div>

      {exportInfo && (
        <div className="px-4 pb-3">
          <div className="rounded-lg border border-cyan-400/15 bg-cyan-400/04 p-3">
            <div className="text-[10px] font-mono text-cyan-400/70">已导出 JSON · {exportInfo.sizeKb} KB</div>
            <div className="text-xs text-cyan-100/80 mt-1 truncate">{exportInfo.fileName}</div>
            <div className="text-[10px] text-cyan-400/50 mt-1">
              最新记录：{exportInfo.latestTime} · Top：{exportInfo.topTypes.join(' / ')}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 flex flex-col gap-2">
              {recent.map((plant, i) => (
                <div key={plant.id ?? i} className="flex items-start gap-2 border-l-2 border-cyan-400/20 pl-3 group">
                  <span className="text-base leading-none mt-0.5">{plantEmoji(plant.plantType)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-cyan-400/45 font-mono">
                      {formatTime(plant.timestamp)} · {plant.locationName || (plant.locationMode === 'unlinked' ? '未关联地点' : '已锚定地点')}
                    </p>
                    {plant.echoText && (
                      <p className="text-xs text-cyan-100/60 leading-relaxed truncate">
                        {plant.echoText.slice(0, 40)}{plant.echoText.length > 40 ? '…' : ''}
                      </p>
                    )}
                  </div>
                  {plant.id != null && onWithdrawPlant && (
                    <button
                      type="button"
                      onClick={() => onWithdrawPlant(plant)}
                      className="shrink-0 p-1 rounded text-cyan-400/35 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      title="删除这条记录"
                      aria-label="删除这条记录"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
