import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Heart } from 'lucide-react'

const PRESETS = [
  '谢谢自己今天虽然有点累，但还是认真撑过来了！',
  '谢谢自己按时吃饭喝水，没有忘记好好照顾身体。',
  '谢谢自己允许自己停下来喘口气，没有一味苛责自己。',
  '谢谢自己今天完成了一件看似微不足道的小事。',
]

/**
 * 3D 花园养花解压互动 · 感谢一次自己
 */
export default function SelfGratitudeModal({ plantName = '情绪植物', onComplete, onClose }) {
  const [text, setText] = useState('')

  const handleSubmit = () => {
    const val = text.trim() || PRESETS[0]
    onComplete?.(val)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-30 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-amber-400/45 bg-[#14121d] p-4 space-y-3 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-amber-200 inline-flex items-center gap-1.5">
            <Heart size={15} className="text-rose-300" /> 感谢一次今天的自己
          </p>
          <button type="button" onClick={onClose} className="text-white/55 hover:text-white">
            <X size={16} />
          </button>
        </div>

        <p className="text-[11px] text-amber-100/75 leading-relaxed">
          对今天的自己说一句小小的谢谢——你的温柔肯定就是「{plantName}」最喜欢的阳光养分。
        </p>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setText(p)}
              className="text-[11px] text-left px-2.5 py-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 text-amber-100/90 hover:bg-amber-500/25 transition-colors"
            >
              💛 {p}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="或者自己写一句想感谢自己的话…"
          className="cyber-input w-full rounded-xl p-2.5 text-xs resize-none"
        />

        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-2.5 rounded-xl text-xs font-mono font-bold border border-amber-400/60 bg-amber-500/30 text-white hover:bg-amber-500/45 transition-colors"
        >
          💛 抱抱今天的自己 · 植物成长 +1 级（+5⚡）
        </button>
      </div>
    </motion.div>
  )
}
