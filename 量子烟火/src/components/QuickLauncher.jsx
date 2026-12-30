import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Sprout, Flame, TrendingDown, Heart, ArrowRight } from 'lucide-react'
import { campus, SCENE_ID } from '../config/campus'
import { useWorldStore } from '../store/worldStore'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

/**
 * 首屏「双人群分流线性启动器」
 * - 区分「情绪宣泄者」（主线 3 步闭环：自由倾诉 → 烟火/种子 → 3D 花园）与「好奇逛逛者」（直达 3D 花园 / 现实生活红黑榜）
 * - 明确展示每条路径的预期收益，零门槛零迷失
 */
export default function QuickLauncher({ isMobile = false }) {
  const openInnerWithMode = useWorldStore(s => s.openInnerWithMode)
  const setGardenOpen = useWorldStore(s => s.setGardenOpen)
  const openOuterRedBlack = useWorldStore(s => s.openOuterRedBlack)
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
          : 'left-1/2 -translate-x-1/2 bottom-6 w-[min(92vw,560px)]'
      }`}
    >
      <div className={`glass-inner rounded-2xl border border-cyan-400/35 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl ${
        isMobile ? 'p-2.5 space-y-2' : 'p-4 space-y-3'
      }`}>
        {/* 顶部：品牌一句话释义 + 全校/社区战力领跑 */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-cyan-50 inline-flex items-center gap-1.5">
              <Sparkles size={14} className="text-amber-300 shrink-0" />
              今天想怎么玩？选一条主线直接开始
            </p>
            <p className="text-[10px] text-cyan-100/70 mt-0.5 leading-snug">
              <strong className="text-amber-200">烟火</strong>＝把情绪化作烟火与种子；
              <strong className="text-emerald-200">花园</strong>＝浇水舒缓、采花送同学
            </p>
          </div>
          {topArea && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('qf-open-rank'))}
              className="shrink-0 inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full border border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/35 text-amber-100 transition-colors cursor-pointer"
              title="点击查看全校/社区片区战力 PK 榜与公益实效看板"
            >
              <Flame size={10} className="text-amber-300" />
              领跑：{topArea.name} {topArea.points}⚡ · 榜单 ↗
            </button>
          )}
        </div>

        {/* 主线入口 1（情绪宣泄者）：高辨识度主 CTA */}
        <button
          type="button"
          onClick={() => openInnerWithMode('kid')}
          className="w-full flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-cyan-500/30 via-sky-500/20 to-violet-500/25 hover:from-cyan-500/40 hover:to-violet-500/35 text-left transition-all shadow-[0_0_20px_rgba(15,240,252,0.2)]"
        >
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-white inline-flex items-center gap-1.5">
              ✨ 我想说说今天 · 炸成烟火领种子
            </p>
            <p className="text-[10px] text-cyan-100/80 mt-0.5 truncate">
              主线闭环：① 自由倾诉 → ② 绽放烟火 & 领种子 → ③ 去 3D 花园种下
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-cyan-400/25 border border-cyan-300/50 text-cyan-50">
            开始 <ArrowRight size={12} />
          </span>
        </button>

        {/* 分流入口 2 & 3（好奇逛逛者）：直达 3D 花园 / 现实生活红黑榜 */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setGardenOpen(true)}
            className="flex items-center gap-2 py-2 px-3 rounded-xl border border-emerald-400/55 bg-emerald-500/18 hover:bg-emerald-500/30 text-left transition-all"
          >
            <Sprout size={17} className="text-emerald-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-mono font-bold text-emerald-50 truncate">逛逛 3D 治愈花园</p>
              <p className="text-[9px] text-emerald-200/80 truncate">呼吸浇水 · 喊压力 · 采花送人</p>
            </div>
          </button>

          <button
            type="button"
            onClick={openOuterRedBlack}
            className="flex items-center gap-2 py-2 px-3 rounded-xl border border-orange-400/55 bg-orange-500/18 hover:bg-orange-500/30 text-left transition-all"
          >
            <Flame size={17} className="text-orange-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-mono font-bold text-orange-50 truncate">现实生活红黑榜</p>
              <p className="text-[9px] text-orange-200/80 truncate">食堂/周边点评 · 红黑热榜</p>
            </div>
          </button>
        </div>

        {/* 公益实效透明微条 */}
        {liveStats && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-cyan-400/15 text-[10px] font-mono text-cyan-200/75">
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
