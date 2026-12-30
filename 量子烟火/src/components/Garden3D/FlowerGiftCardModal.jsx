import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Gift, Download, Copy, Check, RefreshCw } from 'lucide-react'
import { resolvePlantVisual, getPlantStageImage } from '../../constants/plantVisuals'

const AI_BLESSINGS = [
  '这朵花在我的 3D 秘密花园里喝过深呼吸的露水、听过烟火绽放的声音，现在把它送给你：愿你今天也被温柔稳稳接住。',
  '把一株刚采摘的星光小花递到你手里——别急着赶路，你已经比想象中做得好很多啦！',
  '风会吹散所有的紧绷与疲惫，送你一朵刚盛放的量子花花，愿你今晚睡个安稳的好觉，明天阳光满格。',
  '听说把刚收获的好心情分给好友，快乐会翻倍。这朵花替我抱抱你：加油，也记得允许自己歇一歇！',
  '穿越屏幕送你一束带露水的电子鲜花：愿你在忙碌的日常里，总能遇见不期而遇的小确幸。',
]

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = ''
  let currY = y
  for (const ch of text) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currY)
      line = ch
      currY += lineHeight
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, currY)
  return currY
}

/**
 * 收获花花后 · 赠送好友（AI 寄语贺卡生成与分享）
 */
export default function FlowerGiftCardModal({ plant, onClose }) {
  const visual = resolvePlantVisual(plant?.plantType || 'flower')
  const [friendName, setFriendName] = useState('')
  const [blessingIdx, setBlessingIdx] = useState(() => Math.floor(Math.random() * AI_BLESSINGS.length))
  const [customBlessing, setCustomBlessing] = useState(AI_BLESSINGS[blessingIdx])
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleNextBlessing = () => {
    const next = (blessingIdx + 1) % AI_BLESSINGS.length
    setBlessingIdx(next)
    setCustomBlessing(AI_BLESSINGS[next])
  }

  const fullShareText = `${friendName.trim() ? `致 ${friendName.trim()}：` : '送你一朵花花：'}我刚在「量子烟火」3D 治愈花园亲手养大并采摘了一株【${visual.name}】送给你🌸\n\n“${customBlessing.trim()}”\n\n来领你的专属情绪种子：https://bjtu.app`

  const handleCopy = () => {
    navigator.clipboard.writeText(fullShareText).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleDownloadCard = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 720
      canvas.height = 1040
      const ctx = canvas.getContext('2d')

      // 治愈星夜渐变背景
      const bg = ctx.createLinearGradient(0, 0, 0, 1040)
      bg.addColorStop(0, '#071a26')
      bg.addColorStop(0.55, '#0f2836')
      bg.addColorStop(1, '#1c1830')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 720, 1040)

      // 柔和外框
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)'
      ctx.lineWidth = 3
      ctx.strokeRect(28, 28, 664, 984)

      // 顶部标签
      ctx.fillStyle = '#fde68a'
      ctx.font = 'bold 26px "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('✦ 量子烟火 · 3D 治愈花园赠花贺卡 ✦', 360, 92)

      // 收花人称呼
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.fillText(friendName.trim() ? `送给 ${friendName.trim()} 的一朵花` : '送给你一朵刚采摘的花', 360, 152)

      // 中央植物圆框光晕
      const rad = ctx.createRadialGradient(360, 365, 30, 360, 365, 185)
      rad.addColorStop(0, 'rgba(251, 191, 36, 0.35)')
      rad.addColorStop(1, 'rgba(251, 191, 36, 0)')
      ctx.fillStyle = rad
      ctx.beginPath()
      ctx.arc(360, 365, 185, 0, Math.PI * 2)
      ctx.fill()

      // 加载植物高清图
      const imgUrl = getPlantStageImage(plant?.plantType || 'flower', 2)
      await new Promise((resolve) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          ctx.save()
          ctx.beginPath()
          ctx.arc(360, 365, 138, 0, Math.PI * 2)
          ctx.clip()
          ctx.drawImage(img, 222, 227, 276, 276)
          ctx.restore()
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)'
          ctx.lineWidth = 4
          ctx.beginPath()
          ctx.arc(360, 365, 138, 0, Math.PI * 2)
          ctx.stroke()
          resolve()
        }
        img.onerror = resolve
        img.src = imgUrl
      })

      // 植物名与花语
      ctx.fillStyle = '#6ee7b7'
      ctx.font = 'bold 28px "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.fillText(`🌸 ${visual.name}`, 360, 558)

      // AI 寄语正文卡片
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(68, 595, 584, 240)
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.35)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(68, 595, 584, 240)

      ctx.fillStyle = '#f8fafc'
      ctx.font = '24px "PingFang SC", "Microsoft YaHei", sans-serif'
      ctx.textAlign = 'left'
      wrapCanvasText(ctx, `“${customBlessing.trim()}”`, 100, 650, 520, 42)

      // 底部落款与网址
      ctx.textAlign = 'center'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
      ctx.font = '20px monospace'
      ctx.fillText('把压力炸成烟火 · 让微光温暖同频的你', 360, 912)
      ctx.fillStyle = '#7dd3fc'
      ctx.font = 'bold 22px monospace'
      ctx.fillText('https://bjtu.app', 360, 954)

      const a = document.createElement('a')
      a.download = `quantum-flower-gift-${Date.now()}.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
    } finally {
      setDownloading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-pink-400/50 bg-[#120f1e] p-4 space-y-3 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-pink-200 inline-flex items-center gap-1.5">
            <Gift size={15} /> 赠送好友 · AI 寄语花朵贺卡
          </p>
          <button type="button" onClick={onClose} className="text-white/55 hover:text-white">
            <X size={16} />
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-pink-400/25 bg-pink-500/10 p-2.5">
          <img
            src={getPlantStageImage(plant?.plantType || 'flower', 2)}
            alt={visual.name}
            className="w-12 h-12 rounded-xl object-cover border border-amber-300/50 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-white">🌸 {visual.name} · 盛放礼花</p>
            <p className="text-[10px] text-pink-100/75 mt-0.5">
              生成精美贺卡发给好友或同学，把刚收获的好心情传递出去！
            </p>
          </div>
        </div>

        <input
          type="text"
          maxLength={16}
          value={friendName}
          onChange={e => setFriendName(e.target.value)}
          placeholder="收花好友称呼（可选，如：同桌、室友、小明）"
          className="cyber-input w-full rounded-xl px-3 py-2 text-xs"
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-pink-200/85">✨ AI 温柔寄语</span>
            <button
              type="button"
              onClick={handleNextBlessing}
              className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-300 hover:text-amber-200"
            >
              <RefreshCw size={11} /> 换一句 AI 寄语
            </button>
          </div>
          <textarea
            rows={3}
            value={customBlessing}
            onChange={e => setCustomBlessing(e.target.value)}
            className="cyber-input w-full rounded-xl p-2.5 text-xs leading-relaxed resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            {copied ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
            {copied ? '已复制寄语' : '复制发微信'}
          </button>
          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={downloading}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-pink-400/65 bg-pink-500/30 text-white hover:bg-pink-500/45 disabled:opacity-50 transition-colors"
          >
            <Download size={13} /> {downloading ? '生成中…' : '保存赠花贺卡'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
