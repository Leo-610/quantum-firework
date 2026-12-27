import React from 'react'
import { motion } from 'framer-motion'
import { X, Undo2 } from 'lucide-react'
import { resolvePlantVisual } from '../../constants/plantVisuals'

const PLANT_RARITY = {
  crystal: 'rarity-epic',
  flower: 'rarity-rare',
  grass: 'rarity-common',
  tree: 'rarity-rare',
  mushroom: 'rarity-epic',
  star: 'rarity-legendary',
}

/** 情绪植物种下效果卡片 */
export default function PlantEffect({ plantData, onClose, onWithdraw }) {
  const visual = resolvePlantVisual(plantData.plantType)
  const rarityClass = PLANT_RARITY[visual.key] || 'rarity-rare'
  const isUnlinked = plantData.locationMode === 'unlinked'
  const locLabel = plantData.locationName || '当前片区'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`relative rounded-xl p-4 overflow-hidden rarity-frame rarity-frame--inner ${rarityClass}`}
      style={{
        background: `radial-gradient(ellipse at center, ${plantData.glow || 'rgba(15,240,252,0.1)'} 0%, rgba(5,10,24,0.9) 70%)`,
        border: `1px solid ${plantData.color || '#0ff0fc'}40`,
        boxShadow: `0 0 30px ${plantData.glow || 'rgba(15,240,252,0.2)'}`,
        '--ritual-color': plantData.color || '#0ff0fc',
      }}
    >
      <div className="ritual-ring" aria-hidden="true" />

      {/* 关闭 */}
      <button
        onClick={onClose}
        className="absolute top-2 right-3 text-cyan-400/40 hover:text-cyan-400"
      >
        <X size={16} />
      </button>

      {/* 植物动画 */}
      <div className="relative text-center mb-3">
        <motion.div
          initial={{ scale: 0.7, opacity: 0.6 }}
          animate={{ scale: 1.15, opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="ritual-seed"
          style={{ borderColor: plantData.color || '#0ff0fc' }}
        />
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            filter: [
              `drop-shadow(0 0 10px ${plantData.color || visual.color})`,
              `drop-shadow(0 0 22px ${plantData.color || visual.color})`,
              `drop-shadow(0 0 10px ${plantData.color || visual.color})`,
            ],
          }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-block plant-pillar"
        >
          <img
            src={visual.image}
            alt={visual.name}
            className="w-24 h-24 rounded-2xl object-cover border border-white/15 shadow-xl"
          />
        </motion.div>
      </div>

      <div className="text-center">
        <p className="text-xs font-mono mb-1" style={{ color: plantData.color || visual.color }}>
          {isUnlinked ? '✦ 已安放于私密空间' : '✦ 已在地图上种下'}
        </p>
        <p className="text-sm font-bold text-white">
          「{visual.name}」
        </p>
        <p className="text-xs text-cyan-400/55 mt-1">
          {isUnlinked
            ? '代表你此刻的心境 · 未关联地图坐标 · 仅本机可见'
            : `已粗略锚定于「${locLabel}」片区 · 仅本机可见`}
        </p>

        {onWithdraw && (
          <div className="mt-3 pt-2.5 border-t border-cyan-400/15 flex items-center justify-center">
            <button
              type="button"
              onClick={() => onWithdraw(plantData)}
              className="relative z-10 inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-md border border-cyan-400/25 bg-cyan-400/05 text-cyan-300/80 hover:text-red-300 hover:border-red-400/40 hover:bg-red-500/10 transition-colors"
            >
              <Undo2 size={12} /> 撤回本次记录
            </button>
          </div>
        )}
      </div>

      {/* 呼吸光效背景 */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${plantData.glow || 'rgba(15,240,252,0.1)'} 0%, transparent 70%)`,
        }}
      />
    </motion.div>
  )
}
