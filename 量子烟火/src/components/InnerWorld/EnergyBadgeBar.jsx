import React, { useState, useMemo, useEffect } from 'react'
import { Flame, Trophy, ChevronDown, TrendingDown, Globe2, Heart, X } from 'lucide-react'
import { useEmotionStore, getRoleBadge } from '../../store/emotionStore'
import { campus, SCENE_ID } from '../../config/campus'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

/**
 * 「全校/社区真实片区烟火战力 PK 榜 + 公益实效看板 + 个人角色勋章」
 * - 默认展开显示完整 3 格公益实效看板与片区战力 PK 进度条；支持 inDrawer 悬浮模式
 */
export default function EnergyBadgeBar({ inDrawer = false, onClose }) {
  const energyPoints = useEmotionStore(s => s.energyPoints)
  const areaEnergy = useEmotionStore(s => s.areaEnergy)
  const stressLogs = useEmotionStore(s => s.stressLogs)
  const [open, setOpen] = useState(true)
  const [cloudStats, setCloudStats] = useState(null)

  const badge = getRoleBadge(energyPoints)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/stats?scene=${SCENE_ID}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data) setCloudStats(data)
      })
      .catch(() => {})
    return () => { active = false }
  }, [energyPoints, stressLogs.length])

  const localStats = useMemo(() => {
    const validDeltas = stressLogs.filter(s => typeof s.delta === 'number')
    const totalReleased = validDeltas.reduce((acc, s) => acc + Math.max(0, s.delta), 0)
    const avgDrop = validDeltas.length > 0
      ? (validDeltas.reduce((acc, s) => acc + s.delta, 0) / validDeltas.length).toFixed(1)
      : null
    return { totalReleased, avgDrop, count: validDeltas.length }
  }, [stressLogs])

  // 合并云端全校/社区战力与本机即时增量，形成实时片区 PK 榜
  const mergedAreas = useMemo(() => {
    if (cloudStats?.rankedAreas?.length) {
      return cloudStats.rankedAreas
    }
    return Object.entries(areaEnergy || {})
      .map(([name, points]) => ({ name, points }))
      .sort((a, b) => b.points - a.points)
      .slice(0, 5)
  }, [cloudStats, areaEnergy])

  const maxAreaPoints = mergedAreas[0]?.points || 1

  return (
    <div
      className={`rounded-xl border border-amber-400/25 px-3 py-2.5 ${
        inDrawer
          ? 'bg-gradient-to-br from-cyan-950/92 via-slate-950/95 to-amber-950/85 shadow-2xl backdrop-blur-xl'
          : 'bg-gradient-to-r from-cyan-950/45 via-slate-950/60 to-amber-950/35'
      }`}
    >
      <div className="w-full flex items-center justify-between gap-2 text-left">
        <button
          type="button"
          onClick={() => { if (!inDrawer) setOpen(v => !v) }}
          className="flex-1 flex items-center gap-2 min-w-0 text-left"
        >
          <span className="text-base leading-none">{badge.emoji}</span>
          <div className="min-w-0">
            <p className="text-xs font-mono font-bold text-amber-200 truncate">
              {badge.title} · <span className="text-cyan-300">{energyPoints}</span> 烟火值
            </p>
            <p className="text-[10px] font-mono text-cyan-200/65 truncate">
              {cloudStats
                ? `${campus.shortName}共释压 ${cloudStats.totalReleases} 次 · 平均降压 ${cloudStats.avgStressDrop} 分`
                : (localStats.avgDrop != null
                    ? `本机记录 ${localStats.count} 次释压 · 平均压力下降 ${localStats.avgDrop} 分`
                    : `点亮${campus.shortName}片区战力 · 喊烟火/小学生解压/采摘均可加分`)}
            </p>
          </div>
        </button>
        {inDrawer ? (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-amber-300/75 hover:text-amber-100 hover:bg-amber-500/15 transition-colors shrink-0"
            aria-label="收起烟火战力榜"
          >
            <X size={15} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(v => !v)}
            className="p-0.5 text-amber-300/65 hover:text-amber-200 shrink-0"
            aria-label="展开或收起烟火战力榜"
          >
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      {(inDrawer || open) && (
        <div className="mt-2.5 pt-2.5 border-t border-amber-400/15 space-y-2.5 text-[11px]">
          {/* 全校/社区公益实效聚合卡片 */}
          {cloudStats && (
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-lg bg-black/30 border border-cyan-400/15 py-1.5 px-1">
                <p className="text-xs font-mono font-bold text-cyan-200">{cloudStats.totalReleases}</p>
                <p className="text-[9px] text-cyan-200/60 mt-0.5">累计释压(次)</p>
              </div>
              <div className="rounded-lg bg-black/30 border border-emerald-400/20 py-1.5 px-1">
                <p className="text-xs font-mono font-bold text-emerald-300 inline-flex items-center justify-center gap-0.5">
                  <TrendingDown size={11} /> -{cloudStats.avgStressDrop}
                </p>
                <p className="text-[9px] text-emerald-200/60 mt-0.5">平均降压分</p>
              </div>
              <div className="rounded-lg bg-black/30 border border-pink-400/20 py-1.5 px-1">
                <p className="text-xs font-mono font-bold text-pink-200 inline-flex items-center justify-center gap-0.5">
                  <Heart size={10} /> {cloudStats.totalGlimmers}
                </p>
                <p className="text-[9px] text-pink-200/60 mt-0.5">善意微光(缕)</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-cyan-200/70 font-mono text-[10px]">
            <span className="inline-flex items-center gap-1">
              <Flame size={11} className="text-amber-300" />
              下一勋章：{badge.next ? `还差 ${Math.max(0, badge.next - energyPoints)} 烟火值` : '已达最高守夜徽章 ✨'}
            </span>
            {localStats.totalReleased > 0 && (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                我累计卸压 {localStats.totalReleased} 分
              </span>
            )}
          </div>

          {mergedAreas.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono text-amber-300/80 flex items-center justify-between">
                <span className="inline-flex items-center gap-1">
                  <Trophy size={10} /> {campus.shortName}片区烟火战力 PK 榜
                </span>
                <span className="inline-flex items-center gap-1 text-[9px] text-cyan-300/60">
                  <Globe2 size={9} /> {cloudStats?.storage === 'kv' ? '云端实时' : '匿名聚合'}
                </span>
              </p>
              {mergedAreas.slice(0, 4).map((item, idx) => {
                const pct = Math.max(14, Math.round((item.points / maxAreaPoints) * 100))
                return (
                  <div key={item.name} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10px] font-mono text-cyan-100/85">
                      <span>{idx === 0 ? '👑 ' : `${idx + 1}. `}{item.name}</span>
                      <span className="text-amber-300">{item.points} ⚡</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-black/40 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: idx === 0
                            ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                            : 'linear-gradient(90deg, #06b6d4, #34d399)',
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
