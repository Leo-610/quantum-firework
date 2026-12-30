import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Sparkles } from 'lucide-react'

const KNOTS = [
  { id: 0, color: '#f472b6', label: '粉色丝线', tangled: { x: 118, y: 78 }, smooth: { x: 56, y: 46 }, ctrlTangled: '190,170 40,140', ctrlSmooth: '120,46 180,46' },
  { id: 1, color: '#38bdf8', label: '晴空丝线', tangled: { x: 186, y: 122 }, smooth: { x: 56, y: 80 }, ctrlTangled: '60,40 220,165', ctrlSmooth: '120,80 180,80' },
  { id: 2, color: '#fbbf24', label: '暖阳丝线', tangled: { x: 96, y: 142 }, smooth: { x: 56, y: 114 }, ctrlTangled: '210,50 85,175', ctrlSmooth: '120,114 180,114' },
  { id: 3, color: '#34d399', label: '青草丝线', tangled: { x: 168, y: 66 }, smooth: { x: 56, y: 148 }, ctrlTangled: '75,165 205,70', ctrlSmooth: '120,148 180,148' },
  { id: 4, color: '#c084fc', label: '星夜丝线', tangled: { x: 142, y: 108 }, smooth: { x: 56, y: 182 }, ctrlTangled: '215,135 55,65', ctrlSmooth: '120,182 180,182' },
]

/**
 * 3D 花园养花解压小游戏 · 理毛线小游戏
 * 点击 5 个打结的彩色毛线结，将缠绕的思绪一根根理成平顺柔光丝带，完成后植物成长 +1 阶段
 */
export default function YarnUntangleModal({ plantName = '情绪植物', onComplete, onClose }) {
  const [untangled, setUntangled] = useState([])
  const allDone = untangled.length >= KNOTS.length

  const handleTapKnot = (id) => {
    if (untangled.includes(id)) return
    const next = [...untangled, id]
    setUntangled(next)
    if (next.length >= KNOTS.length) {
      setTimeout(() => {
        onComplete?.()
      }, 650)
    }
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
        className="w-full max-w-md rounded-2xl border border-pink-400/45 bg-[#10101e] p-4 space-y-3 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-pink-200 inline-flex items-center gap-1.5">
            🧶 理毛线小游戏 · 给「{plantName}」松松土
          </p>
          <button type="button" onClick={onClose} className="text-white/55 hover:text-white">
            <X size={16} />
          </button>
        </div>

        <p className="text-[11px] text-pink-100/75 leading-relaxed">
          像整理心里打结的小念头一样，依次点击画布中发光的毛线结，把 5 根缠绕的毛线一根根理顺（进度 {untangled.length}/{KNOTS.length}）。
        </p>

        <div className="relative rounded-xl border border-white/15 bg-slate-950/80 overflow-hidden">
          <svg viewBox="0 0 280 220" className="w-full h-56 select-none">
            {KNOTS.map((k) => {
              const isSmooth = untangled.includes(k.id)
              const startX = isSmooth ? 28 : 26
              const startY = isSmooth ? k.smooth.y : 110
              const endX = 254
              const endY = isSmooth ? k.smooth.y : 110
              const d = isSmooth
                ? `M ${startX},${startY} C ${k.ctrlSmooth} ${endX},${endY}`
                : `M ${startX},${startY} C ${k.ctrlTangled} ${endX},${endY}`

              return (
                <g key={k.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={k.color}
                    strokeWidth={isSmooth ? 4 : 3.2}
                    strokeLinecap="round"
                    opacity={isSmooth ? 0.95 : 0.72}
                    style={{ transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  {!isSmooth && (
                    <g
                      onClick={() => handleTapKnot(k.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={k.tangled.x}
                        cy={k.tangled.y}
                        r={17}
                        fill={k.color}
                        opacity={0.22}
                      />
                      <circle
                        cx={k.tangled.x}
                        cy={k.tangled.y}
                        r={10}
                        fill={k.color}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                      <text
                        x={k.tangled.x}
                        y={k.tangled.y + 3.5}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="bold"
                        fill="#0f172a"
                      >
                        解
                      </text>
                    </g>
                  )}
                </g>
              )
            })}
          </svg>

          {allDone && (
            <div className="absolute inset-0 bg-emerald-950/65 backdrop-blur-[2px] flex flex-col items-center justify-center gap-1.5">
              <Sparkles size={24} className="text-amber-300" />
              <p className="text-sm font-bold text-emerald-100">✨ 毛线和思绪都理顺啦！</p>
              <p className="text-[11px] font-mono text-emerald-200/80">正在为「{plantName}」注入成长能量…</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
