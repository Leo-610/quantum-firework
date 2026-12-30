import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Megaphone, VolumeX, Sparkles, ShieldCheck } from 'lucide-react'

const BAR_COUNT = 22

function getTierMeta(val) {
  if (val >= 80) return { label: '🎆 超新星连环烟火级', color: '#ffd700' }
  if (val >= 55) return { label: '🌸 量子双环莲花级', color: '#c084fc' }
  return { label: '💫 星尘蒲公英级', color: '#0ff0fc' }
}

/**
 * 📣 电子喇叭 · 喊出量子烟火
 * - 实时 22 柱霓虹声波频谱可视化（每一分贝变化清晰可见）
 * - 麦克风大喊（纯本地 Web Audio，不录音不上传） + 静音长按蓄力双模式
 * - 释放时同步触发全屏 60fps Canvas 几何量子烟火秀 + 3D 地图烟火光环
 */
export default function ShoutFireworkCard({ locationName = '片区上空', coords = null, centeredShow = false, onBurst }) {
  const [silentMode, setSilentMode] = useState(false)
  const [active, setActive] = useState(false)
  const [power, setPower] = useState(0)
  const [peak, setPeak] = useState(0)
  const [bars, setBars] = useState(() => Array(BAR_COUNT).fill(6))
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
    const clamped = Math.max(28, Math.min(100, Math.round(finalPower)))
    setPower(0)
    setBars(Array(BAR_COUNT).fill(6))

    // 1. 全屏高帧率几何量子烟火秀（保证 100% 清晰可见）
    window.__qf_playFireworkShow?.({ power: clamped, label: locationName, centered: centeredShow })

    // 2. 地图对应坐标同步绽放
    if (coords && typeof coords.lng === 'number' && typeof coords.lat === 'number') {
      window.__qf_launchFirework?.({ lng: coords.lng, lat: coords.lat, power: clamped })
    }

    const msg = clamped >= 80
      ? `🎆 轰！${clamped} 分贝「超新星连环量子烟火」已在「${locationName}」上空炸开，压力全交给晚风吧！`
      : clamped >= 55
        ? `🌸 咻——啪！${clamped} 分贝「量子双环莲花烟火」点亮了「${locationName}」，胸口是不是松快了一点？`
        : `💫 一朵轻柔的 ${clamped} 分贝「星尘蒲公英烟火」在「${locationName}」缓缓散开，轻轻叹口气也很好。`

    setLastBurst({ power: clamped, msg })
    onBurst?.({ power: clamped, msg })
  }, [cleanupAudio, coords, locationName, centeredShow, onBurst])

  const startMicShout = async () => {
    setMicError(null)
    setLastBurst(null)
    peakRef.current = 24
    setPeak(24)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      const ctx = new AudioCtx()
      ctxRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 128
      analyser.smoothingTimeConstant = 0.72
      source.connect(analyser)

      const timeData = new Uint8Array(analyser.frequencyBinCount)
      const freqData = new Uint8Array(analyser.frequencyBinCount)
      setActive(true)

      const tick = () => {
        analyser.getByteTimeDomainData(timeData)
        analyser.getByteFrequencyData(freqData)

        let sum = 0
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128
          sum += v * v
        }
        const rms = Math.sqrt(sum / timeData.length)
        const level = Math.min(100, Math.round(20 + rms * 310))
        setPower(level)
        if (level > peakRef.current) {
          peakRef.current = level
          setPeak(level)
        }

        // 对称中心扩散的 22 柱霓虹声波频谱
        const half = BAR_COUNT / 2
        const nextBars = Array(BAR_COUNT).fill(6)
        for (let i = 0; i < half; i++) {
          const raw = freqData[i + 1] || 0
          const h = Math.max(8, Math.min(100, Math.round((raw / 255) * 100 + level * 0.25)))
          nextBars[half - 1 - i] = h
          nextBars[half + i] = h
        }
        setBars(nextBars)

        rafRef.current = requestAnimationFrame(tick)
      }
      tick()
    } catch {
      setMicError('未获取到麦克风权限，已自动切换为「静音蓄力模式」')
      setSilentMode(true)
    }
  }

  const startSilentHold = () => {
    setMicError(null)
    setLastBurst(null)
    peakRef.current = 24
    setPower(24)
    setPeak(24)
    setActive(true)

    let phase = 0
    holdTimerRef.current = setInterval(() => {
      phase += 0.45
      peakRef.current = Math.min(100, peakRef.current + 5)
      const lvl = peakRef.current
      setPower(lvl)
      setPeak(lvl)
      const nextBars = Array.from({ length: BAR_COUNT }, (_, idx) => {
        const distFromCenter = Math.abs(idx - (BAR_COUNT - 1) / 2) / ((BAR_COUNT - 1) / 2)
        const wave = Math.sin(phase + idx * 0.65) * 14
        return Math.max(10, Math.min(100, Math.round(lvl * (1 - distFromCenter * 0.45) + wave)))
      })
      setBars(nextBars)
    }, 85)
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

  const displayVal = active ? power : (lastBurst?.power || 0)
  const tier = getTierMeta(active ? peak : displayVal)

  return (
    <div className="rounded-xl border border-cyan-400/25 bg-gradient-to-br from-cyan-950/50 via-slate-950/75 to-amber-950/35 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-200">
          <Megaphone size={13} className="text-amber-300" />
          电子喇叭 · 喊出量子烟火
        </span>
        <button
          type="button"
          onClick={() => { cleanupAudio(); setActive(false); setBars(Array(BAR_COUNT).fill(6)); setSilentMode(v => !v) }}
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
          ? `在图书馆或宿舍不方便出声？点击开始蓄力、再点绽放，把压力在「${locationName}」炸成漫天烟火！`
          : `打开喇叭大喊一声，实时声波越强，绽放的几何量子烟火越盛大（星尘蒲公英 → 双环莲花 → 超新星连环）！`}
      </p>

      {/* 动态 22 柱分贝频谱可视化舞台 */}
      <div className="rounded-xl border border-cyan-400/20 bg-black/50 p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span style={{ color: tier.color }} className="font-bold">
            {active || lastBurst ? tier.label : '✦ 等待声波注入'}
          </span>
          <span className="text-amber-200 font-bold">
            {active ? `${power} dB (峰值 ${peak})` : (lastBurst ? `上次 ${lastBurst.power} dB` : '0 dB')}
          </span>
        </div>

        <div className="h-14 flex items-end justify-between gap-[3px] px-1">
          {bars.map((h, i) => {
            const barColor = h >= 80
              ? '#ffd700'
              : h >= 55
                ? '#c084fc'
                : '#0ff0fc'
            return (
              <div
                key={i}
                className="flex-1 rounded-t-full transition-all duration-75"
                style={{
                  height: `${Math.max(8, h)}%`,
                  background: `linear-gradient(to top, ${barColor}55, ${barColor})`,
                  boxShadow: active && h > 30 ? `0 0 8px ${barColor}90` : 'none',
                }}
              />
            )
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleToggleOrStart}
        className={`w-full py-2.5 px-3 rounded-xl text-xs font-mono font-bold tracking-wide transition-all touch-target border ${
          active
            ? 'border-amber-400 bg-gradient-to-r from-orange-500/40 via-pink-500/35 to-amber-500/40 text-amber-50 shadow-[0_0_24px_rgba(245,166,35,0.45)] animate-pulse'
            : 'border-cyan-400/45 bg-cyan-400/15 text-cyan-100 hover:bg-cyan-400/25'
        }`}
      >
        {active
          ? '🎆 点击立刻引爆漫天量子烟火！'
          : (silentMode ? '🤫 点击开始静音蓄力' : '📣 点击打开电子喇叭大喊')}
      </button>

      {micError && (
        <p className="text-[11px] text-amber-300/85 font-mono">{micError}</p>
      )}

      {lastBurst && (
        <div className="rounded-lg border border-amber-400/35 bg-amber-950/35 p-2.5 text-xs text-amber-100 leading-relaxed">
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
