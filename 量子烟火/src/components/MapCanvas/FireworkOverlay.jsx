import React, { useEffect, useRef } from 'react'

/** 轻量合成烟火绽放音效（无外部音频文件，柔和不刺耳） */
function playFireworkSound(power = 70) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    // 柔和低频绽放脉冲
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(180 + power, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.38)
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.45)

    // 高频星尘微光泛音
    const chime = ctx.createOscillator()
    const chimeGain = ctx.createGain()
    chime.type = 'triangle'
    chime.frequency.setValueAtTime(power >= 80 ? 880 : 660, now + 0.04)
    chime.frequency.exponentialRampToValueAtTime(1320, now + 0.35)
    chimeGain.gain.setValueAtTime(0.035, now + 0.04)
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45)
    chime.connect(chimeGain)
    chimeGain.connect(ctx.destination)
    chime.start(now + 0.04)
    chime.stop(now + 0.48)

    setTimeout(() => ctx.close().catch(() => {}), 700)
  } catch {
    // ignore autoplay restriction
  }
}

/**
 * 全屏高帧率 HTML5 Canvas「量子烟火秀」覆盖层
 * 按分贝/能量分三档呈现专属几何图案：
 * - 25–54：星尘蒲公英
 * - 55–79：量子双环莲花（极坐标玫瑰线花瓣 + 光环冲击波）
 * - 80–100：超新星连环量子烟火秀（主莲花 + 2 朵副烟花 + 星尘二次闪烁）
 */
export default function FireworkOverlay({ isMobile = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const rockets = []
    const particles = []
    const rings = []
    const banners = []
    const MAX_PARTICLES = 260
    let rafId = null

    const spawnBurst = (cx, cy, power, tier) => {
      playFireworkSound(power)

      const palettes = {
        dandelion: ['#0ff0fc', '#6ee7b7', '#a5f3fc', '#ffffff'],
        lotus: ['#0ff0fc', '#a855f7', '#f5a623', '#f472b6', '#ffffff'],
        supernova: ['#ffd700', '#ff6b35', '#0ff0fc', '#ff2d78', '#c084fc', '#ffffff'],
      }
      const colors = palettes[tier] || palettes.lotus

      // 冲击波光环
      rings.push({
        x: cx,
        y: cy,
        radius: 8,
        maxRadius: tier === 'supernova' ? 210 : tier === 'lotus' ? 155 : 105,
        alpha: 0.9,
        color: colors[0],
        lineWidth: tier === 'supernova' ? 3.2 : 2.2,
      })
      if (tier !== 'dandelion') {
        rings.push({
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: tier === 'supernova' ? 135 : 95,
          alpha: 0.75,
          color: colors[1],
          lineWidth: 1.8,
        })
      }

      // 防止连点放烟花撑爆粒子数组
      if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - Math.floor(MAX_PARTICLES * 0.6))
      }

      // 1) 几何量子莲花花瓣（极坐标 r = 0.55 + 0.45 * cos(k * theta)）
      const petalCount = tier === 'supernova' ? 8 : tier === 'lotus' ? 6 : 5
      const ringParticles = tier === 'supernova' ? 76 : tier === 'lotus' ? 58 : 40
      const baseSpeed = tier === 'supernova' ? 6.8 : tier === 'lotus' ? 5.2 : 3.8

      for (let i = 0; i < ringParticles; i++) {
        const theta = (Math.PI * 2 * i) / ringParticles
        const petalMod = tier === 'dandelion'
          ? 0.85 + Math.random() * 0.3
          : 0.52 + 0.48 * Math.abs(Math.cos((petalCount * theta) / 2))
        const speed = baseSpeed * petalMod * (0.92 + Math.random() * 0.16)
        const color = colors[i % colors.length]
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed,
          trail: [],
          color,
          size: tier === 'supernova' ? 3.2 : 2.6,
          alpha: 1,
          decay: 0.013 + Math.random() * 0.008,
          gravity: 0.045,
          drag: 0.972,
          twinkle: true,
        })
      }

      // 2) 内层星芒核心
      const coreCount = tier === 'supernova' ? 28 : 18
      for (let i = 0; i < coreCount; i++) {
        const theta = Math.random() * Math.PI * 2
        const speed = (1.2 + Math.random() * 2.8) * (tier === 'supernova' ? 1.25 : 1)
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed,
          trail: [],
          color: '#ffffff',
          size: 2.1,
          alpha: 1,
          decay: 0.016 + Math.random() * 0.01,
          gravity: 0.03,
          drag: 0.96,
          twinkle: true,
        })
      }
    }

    const launchRocket = ({ targetX, targetY, power, tier, delayMs = 0 }) => {
      setTimeout(() => {
        rockets.push({
          x: targetX + (Math.random() - 0.5) * 40,
          y: height + 10,
          targetX,
          targetY,
          vx: 0,
          vy: -13 - Math.random() * 3,
          color: tier === 'supernova' ? '#ffd700' : '#0ff0fc',
          trail: [],
          power,
          tier,
        })
        if (!rafId) loop()
      }, delayMs)
    }

    const loop = () => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      // 更新升空光束
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 12) r.trail.shift()

        r.x += (r.targetX - r.x) * 0.06
        r.y += r.vy
        r.vy *= 0.985

        // 绘制升空尾迹（无 shadowBlur，双层发光零卡顿）
        if (r.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(r.trail[0].x, r.trail[0].y)
          for (const pt of r.trail) ctx.lineTo(pt.x, pt.y)
          ctx.strokeStyle = r.color
          ctx.globalAlpha = 0.35
          ctx.lineWidth = 7
          ctx.stroke()
          ctx.globalAlpha = 0.95
          ctx.lineWidth = 2.6
          ctx.stroke()
          ctx.globalAlpha = 1
        }

        if (r.y <= r.targetY || r.vy > -2.5) {
          spawnBurst(r.x, r.y, r.power, r.tier)
          rockets.splice(i, 1)
        }
      }

      // 更新冲击波光环（无 shadowBlur，双层叠加光环）
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]
        ring.radius += (ring.maxRadius - ring.radius) * 0.12
        ring.alpha -= 0.028
        if (ring.alpha <= 0.02) {
          rings.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2)
        ctx.strokeStyle = ring.color
        ctx.globalAlpha = Math.max(0, ring.alpha * 0.3)
        ctx.lineWidth = ring.lineWidth * 3
        ctx.stroke()
        ctx.globalAlpha = Math.max(0, ring.alpha)
        ctx.lineWidth = ring.lineWidth
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      // 更新烟火粒子（彻底移除逐粒子 shadowBlur，改为双层同心发光圆，稳稳 60fps）
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 6) p.trail.shift()

        p.vx *= p.drag
        p.vy = p.vy * p.drag + p.gravity
        p.x += p.vx
        p.y += p.vy
        p.alpha -= p.decay

        if (p.alpha <= 0.02) {
          particles.splice(i, 1)
          continue
        }

        const flicker = p.twinkle ? 0.72 + Math.random() * 0.28 : 1
        const a = Math.max(0, p.alpha * flicker)

        if (p.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(p.trail[0].x, p.trail[0].y)
          for (const pt of p.trail) ctx.lineTo(pt.x, pt.y)
          ctx.strokeStyle = p.color
          ctx.globalAlpha = a * 0.55
          ctx.lineWidth = p.size * 0.75
          ctx.stroke()
        }

        // 外层柔光晕 + 内层高亮核心
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = a * 0.26
        ctx.fill()

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = a
        ctx.fill()
        ctx.globalAlpha = 1
      }

      // 绘制顶部光晕字幕（短暂浮现）
      ctx.globalCompositeOperation = 'source-over'
      for (let i = banners.length - 1; i >= 0; i--) {
        const b = banners[i]
        b.y -= 0.35
        b.alpha -= 0.009
        if (b.alpha <= 0.02) {
          banners.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.globalAlpha = Math.min(1, b.alpha * 1.4)
        ctx.font = 'bold 16px "JetBrains Mono", "PingFang SC", sans-serif'
        ctx.textAlign = 'center'
        ctx.shadowColor = '#0ff0fc'
        ctx.shadowBlur = 14
        ctx.fillStyle = '#fff7ed'
        ctx.fillText(b.text, b.x, b.y)
        ctx.restore()
      }

      if (rockets.length > 0 || particles.length > 0 || rings.length > 0 || banners.length > 0) {
        rafId = requestAnimationFrame(loop)
      } else {
        ctx.clearRect(0, 0, width, height)
        rafId = null
      }
    }

    window.__qf_playFireworkShow = ({ power = 70, label = '', centered = false } = {}) => {
      const tier = power >= 80 ? 'supernova' : power >= 55 ? 'lotus' : 'dandelion'
      // 3D 花园/移动端居中绽放；桌面地图态偏右侧开阔地图区，避免被左侧侧栏遮挡
      const centerX = (centered || isMobile) ? width * 0.5 : width * 0.64
      const centerY = isMobile ? height * 0.34 : height * 0.36

      launchRocket({ targetX: centerX, targetY: centerY, power, tier, delayMs: 0 })

      if (tier === 'supernova') {
        launchRocket({ targetX: centerX - Math.min(180, width * 0.16), targetY: centerY + 45, power: power - 8, tier: 'lotus', delayMs: 260 })
        launchRocket({ targetX: centerX + Math.min(180, width * 0.16), targetY: centerY - 25, power: power - 5, tier: 'lotus', delayMs: 480 })
      } else if (tier === 'lotus') {
        launchRocket({ targetX: centerX + Math.min(130, width * 0.12), targetY: centerY + 35, power: power - 10, tier: 'dandelion', delayMs: 320 })
      }

      const tierName = tier === 'supernova'
        ? '超新星连环量子烟火'
        : tier === 'lotus'
          ? '量子双环莲花烟火'
          : '星尘蒲公英烟火'
      banners.push({
        x: centerX,
        y: centerY - 90,
        text: `✦ ${label ? `${label} · ` : ''}${tierName} (${power} dB) ✦`,
        alpha: 1.35,
      })

      if (!rafId) loop()
    }

    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
      delete window.__qf_playFireworkShow
    }
  }, [isMobile])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-[90]"
      aria-hidden="true"
    />
  )
}
