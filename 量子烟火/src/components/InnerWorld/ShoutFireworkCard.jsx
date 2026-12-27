import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Megaphone, VolumeX, Sparkles, ShieldCheck } from 'lucide-react'

/**
 * 📣 电子喇叭 · 喊出量子烟火
 * - 麦克风大喊模式：纯本地 Web Audio API 实时检测音量分贝（不录音、不上传音频）
 * - 静音蓄力模式：适配图书馆/宿舍/答辩现场，长按蓄力同样绽放 3D 地图烟火
 */
export default function ShoutFireworkCard({ locationName = '片区上空', coords = null, onBurst }) {
  const [silentMode, setSilentMode] = useState(false)
  const [active, setActive] = useState(false)
  const [power, setPower] = useState(0)
  const [peak, setPeak] = useState(0)
  const [lastBurst, setLastBurst] = useState(null)
  const [micError, setMicError] = useState(null)

  const streamRef = useRef(null)
  const ctxRef = useRef(null)
  const rafRef = useRef(null)
  const holdTimerRef = useRef(null)
  const peakRef = useRef(0)

  const cleanupAudio = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (holdTimerRef.current) clearInterval(holdTimerRef.current)
    rafRef.current = null
    holdTimerRef.current = null
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {})
      ctxRef.current = null
    }
  }, [])

  useEffect(() => cleanupAudio, [cleanupAudio])

  const finishBurst = useCallback((finalPower) => {
    cleanupAudio()
    setActive(false)
    const clamped = Math.max(25, Math.min(100, Math.round(finalPower)))
    setPower(0)

    if (coords && typeof coords.lng === 'number' && typeof coords.lat === 'number') {
      window.__qf_launchFirework?.({ lng: coords.lng, lat: coords.lat, power: clamped })
    }

    const msg = clamped >= 80
      ? `🎆 轰！${clamped} 分贝级超级量子烟火已在「${locationName}」上空炸开，压力全交给晚风吧！`
      : clamped >= 55
        ? `✨ 咻——啪！${clamped} 能量量子烟火点亮了「${locationName}」，胸口是不是松快了一点？`
        : `💫 一朵轻柔的 ${clamped} 能量星光烟火在「${locationName}」缓缓散开，轻轻叹口气也很好。`

    setLastBurst({ power: clamped, msg })
    onBurst?.({ power: clamped, msg })
  }, [cleanupAudio, coords, locationName, onBurst])

  const startMicShout = async () => {
    setMicError(null)
    setLastBurst(null)
    peakRef.current = 20
    setPeak(20)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      const ctx = new AudioCtx()
      ctxRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)

      const data = new Uint8Array(analyser.frequencyBinCount)
      setActive(true)

      const tick = () => {
        analyser.getByteTimeDomainData(data)
        let sum = 0
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128
          sum += v * v
        }
        const rms = Math.sqrt(sum / data.length)
        const level = Math.min(100, Math.round(rms * 320))
        setPower(level)
        if (level > peakRef.current) {
          peakRef.current = level
          setPeak(level)
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      tick()
    } catch {
      setMicError('未获取到麦克风权限，已自动为你切换为「静音蓄力模式」')
      setSilentMode(true)
    }
  }

  const startSilentHold = () => {
    setMicError(null)
    setLastBurst(null)
    peakRef.current = 20
    setPower(20)
    setPeak(20)
    setActive(true)

    holdTimerRef.current = setInterval(() => {
      peakRef.current = Math.min(100, peakRef.current + 6)
      setPower(peakRef.current)
      setPeak(peakRef.current)
    }, 90)
  }

  const handleToggleOrStart = () => {
    if (active) {
      finishBurst(peakRef.current)
      return
    }
    if (silentMode) {
      startSilentHold()
    } else {
      startMicShout()
    }
  }

  return (
    <div className="rounded-xl border border-cyan-400/25 bg-gradient-to-br from-cyan-950/45 via-slate-950/65 to-amber-950/30 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-200">
          <Megaphone size={13} className="text-amber-300" />
          电子喇叭 · 喊出量子烟火
        </span>
        <button
          type="button"
          onClick={() => { cleanupAudio(); setActive(false); setSilentMode(v => !v) }}
          className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border transition-colors ${
            silentMode
              ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
              : 'border-cyan-400/25 text-cyan-300/70 hover:text-cyan-100'
          }`}
        >
          <VolumeX size={10} />
          {silentMode ? '静音蓄力中' : '切静音蓄力'}
        </button>
      </div>

      <p className="text-[11px] text-cyan-100/75 leading-relaxed">
        {silentMode
          ? `在图书馆或宿舍不方便出声？点击开始蓄力、再点释放，把压力在「${locationName}」炸成一朵烟火！`
          : `点击开始后对着麦克风大喊一声（或深呼一口气），再点「炸开烟火」——音量越大，地图烟火越绚烂！`}
      </p>

      {/* 实时能量/分贝条 */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300/70">
          <span>{silentMode ? '蓄力能量' : '实时音量分贝'}</span>
          <span className="text-amber-300 font-bold">{active ? `${power} / 峰值 ${peak}` : (lastBurst ? `上次 ${lastBurst.power}` : '待命')}</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-black/45 overflow-hidden border border-cyan-400/20">
          <div
            className="h-full rounded-full transition-all duration-75"
            style={{
              width: `${active ? power : (lastBurst?.power || 0)}%`,
              background: 'linear-gradient(90deg, #0ff0fc 0%, #7b2fff 55%, #ff6b35 85%, #ffd700 100%)',
            }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleToggleOrStart}
        className={`w-full py-2.5 px-3 rounded-xl text-xs font-mono font-bold tracking-wide transition-all touch-target border ${
          active
            ? 'border-amber-400 bg-gradient-to-r from-orange-500/35 to-amber-500/35 text-amber-100 shadow-[0_0_20px_rgba(245,166,35,0.35)] animate-pulse'
            : 'border-cyan-400/45 bg-cyan-400/15 text-cyan-100 hover:bg-cyan-400/25'
        }`}
      >
        {active
          ? '🎆 点击立刻炸开量子烟火！'
          : (silentMode ? '🤫 点击开始静音蓄力' : '📣 点击打开电子喇叭大喊')}
      </button>

      {micError && (
        <p className="text-[11px] text-amber-300/85 font-mono">{micError}</p>
      )}

      {lastBurst && (
        <div className="rounded-lg border border-amber-400/30 bg-amber-950/35 p-2.5 text-xs text-amber-100 leading-relaxed">
          <Sparkles size={12} className="inline mr-1 text-amber-300" />
          {lastBurst.msg}
          <span className="block text-[10px] font-mono text-amber-300/75 mt-1">+10 烟火能量值已点亮该片区</span>
        </div>
      )}

      <p className="text-[10px] text-cyan-200/45 inline-flex items-center gap-1">
        <ShieldCheck size={11} className="shrink-0 text-emerald-300/70" />
        纯本地声波能量计算，绝不录音、绝不上传任何音频
      </p>
    </div>
  )
}
