import React, { useState, useCallback } from 'react'
import { ImageDown, Sparkles, X, Download } from 'lucide-react'
import { campus } from '../../config/campus'

const RADAR_AXES = [
  { key: 'price', label: '性价比' },
  { key: 'fullness', label: '抗饿度' },
  { key: 'queue', label: '排队难度' },
  { key: 'shake', label: campus.sceneType === 'community' ? '分量诚意' : '阿姨手抖' },
  { key: 'risk', label: '踩雷率' },
]

function wrapChineseLines(ctx, text, maxWidth, maxLines = 8) {
  const lines = []
  const paragraphs = String(text || '').split(/\n+/)
  for (const para of paragraphs) {
    let line = ''
    for (const ch of para) {
      const test = line + ch
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line)
        line = ch
        if (lines.length >= maxLines) break
      } else {
        line = test
      }
    }
    if (line && lines.length < maxLines) lines.push(line)
    if (lines.length >= maxLines) break
  }
  if (lines.length === maxLines && text.length > lines.join('').length) {
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'
  }
  return lines
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

async function renderPosterDataUrl({ canteenName, dishName, styleLabel, rewrittenText, radarData }) {
  const W = 900
  const H = 1280
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // 背景渐变
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#1a0a02')
  bg.addColorStop(0.55, '#120600')
  bg.addColorStop(1, '#080c18')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // 顶部与底部氛围光
  const glowTop = ctx.createRadialGradient(W * 0.5, 140, 20, W * 0.5, 140, 440)
  glowTop.addColorStop(0, 'rgba(255, 107, 53, 0.25)')
  glowTop.addColorStop(1, 'rgba(255, 107, 53, 0)')
  ctx.fillStyle = glowTop
  ctx.fillRect(0, 0, W, 620)

  const glowBottom = ctx.createRadialGradient(W * 0.8, H - 140, 20, W * 0.8, H - 140, 360)
  glowBottom.addColorStop(0, 'rgba(15, 240, 252, 0.14)')
  glowBottom.addColorStop(1, 'rgba(15, 240, 252, 0)')
  ctx.fillStyle = glowBottom
  ctx.fillRect(0, H - 500, W, 500)

  // 外边框
  drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 28)
  ctx.strokeStyle = 'rgba(255, 107, 53, 0.35)'
  ctx.lineWidth = 2
  ctx.stroke()

  // 标题栏
  ctx.fillStyle = '#ff6b35'
  ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('量子烟火 · 表世界文豪榜', 72, 112)

  ctx.fillStyle = 'rgba(255, 214, 170, 0.65)'
  ctx.font = '22px "JetBrains Mono", monospace'
  const dateStr = new Date().toLocaleDateString('zh-CN')
  ctx.fillText(`${campus.name}  ·  ${dateStr}`, 72, 152)

  // 菜品与文体标签
  const tagText = `${canteenName || '烟火点'} · ${dishName || '今日特供'}   |   ${styleLabel || '文豪'}版`
  drawRoundedRect(ctx, 72, 184, W - 144, 58, 14)
  ctx.fillStyle = 'rgba(255, 107, 53, 0.14)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(245, 166, 35, 0.45)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#ffd6a5'
  ctx.font = 'bold 25px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText(tagText, 96, 222)

  // 文豪改写卡片
  drawRoundedRect(ctx, 72, 268, W - 144, 340, 20)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 107, 53, 0.25)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#f5a623'
  ctx.font = 'bold 20px "JetBrains Mono", monospace'
  ctx.fillText('“ AI 文豪化点评 ”', 102, 310)

  ctx.fillStyle = '#fff5eb'
  ctx.font = '26px "PingFang SC", "Microsoft YaHei", sans-serif'
  const lines = wrapChineseLines(ctx, rewrittenText, W - 210, 7)
  lines.forEach((line, idx) => {
    ctx.fillText(line, 102, 358 + idx * 36)
  })

  // 五维战力雷达图（与标题及底部分割线均保留充足呼吸间距，避免标签重叠）
  const cx = W / 2
  const cy = 856
  const maxR = 134
  const n = RADAR_AXES.length

  ctx.fillStyle = '#ff8c42'
  ctx.font = 'bold 22px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  ctx.fillText('◈ 五维战力评估 ◈', cx, 646)

  // 网格同心五边形
  for (let level = 1; level <= 4; level++) {
    const r = (maxR * level) / 4
    ctx.beginPath()
    for (let i = 0; i < n; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
      const x = cx + r * Math.cos(angle)
      const y = cy + r * Math.sin(angle)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.strokeStyle = 'rgba(255, 107, 53, 0.22)'
    ctx.lineWidth = 1.2
    ctx.stroke()
  }

  // 轴线与维度文字
  RADAR_AXES.forEach((axis, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const x = cx + maxR * Math.cos(angle)
    const y = cy + maxR * Math.sin(angle)
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(x, y)
    ctx.strokeStyle = 'rgba(255, 107, 53, 0.2)'
    ctx.stroke()

    const val = Number(radarData?.[axis.key] ?? 7)
    const lx = cx + (maxR + 50) * Math.cos(angle)
    const ly = cy + (maxR + 30) * Math.sin(angle)
    ctx.fillStyle = '#ffd28a'
    ctx.font = 'bold 21px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${axis.label} ${val}`, lx, ly + 6)
  })

  // 数据多边形
  ctx.beginPath()
  RADAR_AXES.forEach((axis, i) => {
    const val = Math.max(0, Math.min(10, Number(radarData?.[axis.key] ?? 7)))
    const r = (maxR * val) / 10
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n
    const x = cx + r * Math.cos(angle)
    const y = cy + r * Math.sin(angle)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.closePath()
  ctx.fillStyle = 'rgba(255, 107, 53, 0.32)'
  ctx.fill()
  ctx.strokeStyle = '#ff6b35'
  ctx.lineWidth = 3
  ctx.stroke()

  // 底部二维码与落款
  ctx.textAlign = 'left'
  ctx.beginPath()
  ctx.moveTo(72, 1045)
  ctx.lineTo(W - 72, 1045)
  ctx.strokeStyle = 'rgba(255, 107, 53, 0.25)'
  ctx.lineWidth = 1
  ctx.stroke()

  const qrImg = await loadImage('/bjtu-app-qrcode.png')
  if (qrImg) {
    drawRoundedRect(ctx, W - 208, 1074, 136, 136, 14)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.drawImage(qrImg, W - 200, 1082, 120, 120)
  }

  ctx.fillStyle = '#0ff0fc'
  ctx.font = 'bold 24px "JetBrains Mono", monospace'
  ctx.fillText('Quantum Fireworks · 量子烟火', 72, 1116)

  ctx.fillStyle = 'rgba(255, 224, 194, 0.72)'
  ctx.font = '20px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('扫码体验双世界 3D 地图 · bjtu.app', 72, 1156)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.font = '16px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.fillText('注：文案与五维评分均为 AI 趣味互动生成，仅供娱乐参考', 72, 1196)

  return canvas.toDataURL('image/png')
}

/** 表世界 · 文豪战力海报生成器 */
export default function ShareCardGenerator({ canteenName, dishName, styleLabel, rewrittenText, radarData }) {
  const [posterUrl, setPosterUrl] = useState(null)
  const [generating, setGenerating] = useState(false)

  const handleGenerate = useCallback(async () => {
    setGenerating(true)
    try {
      const url = await renderPosterDataUrl({
        canteenName,
        dishName,
        styleLabel,
        rewrittenText,
        radarData,
      })
      setPosterUrl(url)
    } finally {
      setGenerating(false)
    }
  }, [canteenName, dishName, styleLabel, rewrittenText, radarData])

  const handleDownload = useCallback(() => {
    if (!posterUrl) return
    const a = document.createElement('a')
    a.href = posterUrl
    a.download = `量子烟火-${dishName || '烟火战力'}-${styleLabel || '海报'}.png`
    a.click()
  }, [posterUrl, dishName, styleLabel])

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={handleGenerate}
        disabled={generating}
        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono border border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 transition-colors touch-target"
      >
        <Sparkles size={13} />
        <ImageDown size={13} />
        {generating ? '正在绘制战力海报…' : '一键生成可转发「文豪战力海报」'}
      </button>

      {posterUrl && (
        <div className="relative rounded-xl border border-amber-400/30 bg-black/55 p-3">
          <button
            type="button"
            onClick={() => setPosterUrl(null)}
            aria-label="关闭海报预览"
            className="absolute top-2.5 right-2.5 p-1 rounded-full bg-black/60 text-amber-200/70 hover:text-amber-100"
          >
            <X size={14} />
          </button>
          <img
            src={posterUrl}
            alt="量子烟火文豪战力海报"
            className="w-full rounded-lg border border-orange-400/20 shadow-lg"
          />
          <button
            type="button"
            onClick={handleDownload}
            className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono bg-orange-500/25 border border-orange-400/50 text-orange-100 hover:bg-orange-500/35 transition-colors touch-target"
          >
            <Download size={13} /> 保存 PNG 海报到本地
          </button>
        </div>
      )}
    </div>
  )
}
