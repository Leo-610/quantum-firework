import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookMarked, ChevronDown, Lock } from 'lucide-react'
import { useEmotionStore } from '../../store/emotionStore'
import { PLANT_SPECIES, resolvePlantVisual } from '../../constants/plantVisuals'

/** 情绪植物图鉴（发光植物插画 + 纯本机收集进度） */
export default function PlantCodex() {
  const plants = useEmotionStore(s => s.plants)
  const [open, setOpen] = useState(false)

  const stats = useMemo(() => {
    const counts = {}
    for (const p of plants) {
      const matched = resolvePlantVisual(p.plantType)
      if (matched) {
        counts[matched.key] = (counts[matched.key] || 0) + 1
      }
    }
    const unlockedCount = Object.keys(counts).length
    return { counts, unlockedCount }
  }, [plants])

  return (
    <div className="glass-inner rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-mono text-cyan-400/70 hover:text-cyan-200 transition-colors"
      >
        <span className="inline-flex items-center gap-1.5">
          <BookMarked size={13} className="text-cyan-300" />
          情绪植物图鉴 · 已点亮 {stats.unlockedCount}/{PLANT_SPECIES.length}
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 grid grid-cols-2 gap-2">
              {PLANT_SPECIES.map(sp => {
                const count = stats.counts[sp.key] || 0
                const unlocked = count > 0
                return (
                  <div
                    key={sp.key}
                    className={`rounded-lg p-2.5 border transition-all ${
                      unlocked
                        ? 'bg-cyan-950/45 border-cyan-400/35'
                        : 'bg-black/25 border-white/10 opacity-60'
                    }`}
                    style={unlocked ? { boxShadow: `0 0 14px ${sp.color}26` } : undefined}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10 shrink-0">
                        <img
                          src={sp.image}
                          alt={sp.name}
                          className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale opacity-35 blur-[1px]'}`}
                        />
                        {!unlocked && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                            <Lock size={13} className="text-cyan-200/70" />
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-cyan-300/75">
                        {unlocked ? `×${count}` : '未解锁'}
                      </span>
                    </div>
                    <p
                      className="text-xs font-semibold mt-2 truncate"
                      style={{ color: unlocked ? sp.color : 'rgba(207,250,254,0.45)' }}
                    >
                      {sp.name}
                    </p>
                    <p className="text-[10px] font-mono text-cyan-200/50 mt-0.5">{sp.emotion}</p>
                    <p className="text-[10px] text-cyan-100/60 leading-snug mt-1">
                      {unlocked ? sp.desc : '倾诉对应心境即可点亮该图鉴'}
                    </p>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
