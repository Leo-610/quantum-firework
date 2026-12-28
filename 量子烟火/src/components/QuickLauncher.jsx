import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Megaphone, Smile, Sprout, Sparkles, Flame, TrendingDown, Heart } from 'lucide-react'
import { campus, SCENE_ID } from '../config/campus'
import { useWorldStore } from '../store/worldStore'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

/**
 * 首屏「3 秒零门槛启动器」
 * - 一句话讲透“量子烟火”品牌含义（烟火释放压力 × 量子微光跨时空共振）
 * - 展示全校/社区真实聚合公益实效（已释放压力次数、平均降压分、领跑片区）
 * - 3 个零心理负担直达按钮：大喊放烟火 / 问问8岁小学生 / 3D 治愈花园
 */
export default function QuickLauncher({ isMobile = false }) {
  const openInnerWithMode = useWorldStore(s => s.openInnerWithMode)
  const setGardenOpen = useWorldStore(s => s.setGardenOpen)
  const [liveStats, setLiveStats] = useState(null)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/stats?scene=${SCENE_ID}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data) setLiveStats(data)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const topArea = liveStats?.rankedAreas?.[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 14 }}
      transition={{ duration: 0.3 }}
      className={`absolute z-40 ${
        isMobile
          ? 'left-3 right-3 bottom-3 pb-safe'
          : 'left-1/2 -translate-x-1/2 bottom-6 w-[min(92vw,540px)]'
      }`}
    >
      <div className={`glass-inner rounded-2xl border border-cyan-400/30 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl ${
        isMobile ? 'p-2.5 space-y-2' : 'p-3.5 space-y-2.5'
      }`}>
        {/* 顶部：一句话讲透「量子烟火」 + 实时全校/社区公益实效条 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-cyan-100 inline-flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-300 shrink-0" />
              30 秒把压力炸成烟火 · 让微光跨时空共振
            </p>
            <p className="text-[10px] text-cyan-100/65 mt-0.5 leading-snug">
              <strong className="text-amber-200/90">烟火</strong>＝把压力瞬间炸开释放；
              <strong className="text-emerald-200/90">量子</strong>＝你点亮的微光会照亮同频陌生人
            </p>
          </div>
          {topArea && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('qf-open-rank'))}
              className="shrink-0 inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full border border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/35 text-amber-100 transition-colors cursor-pointer"
              title="点击查看完整全校/社区片区战力 PK 榜与公益实效看板"
            >
              <Flame size={10} className="text-amber-300" />
              领跑：{topArea.name} {topArea.points}⚡ · 看战力榜 ↗
            </button>
          )}
        </div>

        {/* 3 大零门槛核心玩法直达按钮 */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => openInnerWithMode('shout')}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-100 transition-all"
          >
            <Megaphone size={16} className="text-amber-300" />
            <span className="text-[11px] font-mono font-bold">大喊放烟火</span>
            <span className="text-[9px] text-amber-200/70">声控 60fps 泄压</span>
          </button>

          <button
            type="button"
            onClick={() => openInnerWithMode('kid')}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-cyan-400/45 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-100 transition-all"
          >
            <Smile size={16} className="text-cyan-300" />
            <span className="text-[11px] font-mono font-bold">8岁小学生答</span>
            <span className="text-[9px] text-cyan-200/70">AI 拆解大烦恼</span>
          </button>

          <button
            type="button"
            onClick={() => setGardenOpen(true)}
            className="flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-100 transition-all"
          >
            <Sprout size={16} className="text-emerald-300" />
            <span className="text-[11px] font-mono font-bold">3D 治愈花园</span>
            <span className="text-[9px] text-emerald-200/70">呼吸浇水采微光</span>
          </button>
        </div>

        {/* 公益实效透明微条 */}
        {liveStats && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-cyan-400/15 text-[10px] font-mono text-cyan-200/70">
            <span>
              🎆 {campus.shortName}累计释压 <strong className="text-white">{liveStats.totalReleases}</strong> 次
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <TrendingDown size={11} /> 平均降压 <strong>{liveStats.avgStressDrop}</strong> 分
            </span>
            <span className="inline-flex items-center gap-1 text-pink-200">
              <Heart size={10} /> 已传微光 <strong>{liveStats.totalGlimmers}</strong> 缕
            </span>
          </div>
        )}
      </div>
    </motion.div>
  )
}
