import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Sprout, Flame, TrendingDown, Heart, ArrowRight } from 'lucide-react'
import { campus, SCENE_ID } from '../config/campus'
import { useWorldStore } from '../store/worldStore'
import { useEmotionStore, getTodayDateKey } from '../store/emotionStore'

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
  const flowerBalance = useEmotionStore(s => s.flowerBalance)
  const dailyFreeFlowerDate = useEmotionStore(s => s.dailyFreeFlowerDate)
  const freeFlowers = dailyFreeFlowerDate === getTodayDateKey() ? 0 : 1
  const totalFlowers = freeFlowers + (Number(flowerBalance) || 0)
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
              <strong className="text-amber-200">里世界</strong>＝压力变烟火与种子，养花收获花花；
              <strong className="text-orange-200">表世界</strong>＝美食红黑榜，用花花送花打榜
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="shrink-0 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded-full border border-pink-400/45 bg-pink-500/15 text-pink-100"
              title="每日免费 1 朵 + 里世界 3D 花园收获的花花，可用于表世界送花或赠送好友"
            >
              🌸 {totalFlowers} 朵花花
            </span>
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
        </div>

        {/* 主线双入口（对应导师流程图：自由选择去里世界释放压力 / 去表世界看看什么好吃） */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => openInnerWithMode('kid')}
            className="flex items-center justify-between gap-2.5 py-2.5 px-3 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-cyan-500/28 via-sky-500/18 to-violet-500/22 hover:from-cyan-500/38 hover:to-violet-500/32 text-left transition-all shadow-[0_0_18px_rgba(15,240,252,0.16)]"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                ✨ 去里世界释放压力
              </p>
              <p className="text-[10px] text-cyan-100/80 mt-0.5 truncate">
                把说不出口的压力变成一束烟火 → 种花收获花花
              </p>
            </div>
            <ArrowRight size={14} className="text-cyan-200 shrink-0" />
          </button>

          <button
            type="button"
            onClick={openOuterRedBlack}
            className="flex items-center justify-between gap-2.5 py-2.5 px-3 rounded-xl border border-orange-400/65 bg-gradient-to-r from-orange-500/25 via-amber-500/18 to-rose-500/20 hover:from-orange-500/35 hover:to-rose-500/30 text-left transition-all shadow-[0_0_18px_rgba(255,107,53,0.16)]"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold text-orange-50 truncate">
                🔥 去表世界看看什么好吃
              </p>
              <p className="text-[10px] text-orange-100/80 mt-0.5 truncate">
                美食烟火焚烧烦恼 · 看好吃榜 / 送花 / 吐槽
              </p>
            </div>
            <ArrowRight size={14} className="text-orange-200 shrink-0" />
          </button>
        </div>

        {/* 快捷直达 3D 治愈花园 */}
        <button
          type="button"
          onClick={() => setGardenOpen(true)}
          className="w-full flex items-center justify-between gap-2 py-2 px-3 rounded-xl border border-emerald-400/50 bg-emerald-500/15 hover:bg-emerald-500/25 text-left transition-all"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Sprout size={15} className="text-emerald-300 shrink-0" />
            <p className="text-[11px] font-mono font-bold text-emerald-50 truncate">
              直达 3D 治愈花园 · 呐喊 / 4秒深呼吸 / 理毛线 / 感谢自己 → 收获花花
            </p>
          </div>
          <span className="shrink-0 text-[10px] font-mono text-emerald-200">进入 ↗</span>
        </button>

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
