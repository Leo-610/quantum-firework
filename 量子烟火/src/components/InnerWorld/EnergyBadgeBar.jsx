import React, { useState, useMemo } from 'react'
import { Flame, Trophy, ChevronDown, TrendingDown } from 'lucide-react'
import { useEmotionStore, getRoleBadge } from '../../store/emotionStore'
import { campus } from '../../config/campus'

/** 去污名化的「片区烟火能量值 & 角色勋章 & 压力释压统计」条 */
export default function EnergyBadgeBar() {
  const energyPoints = useEmotionStore(s => s.energyPoints)
  const areaEnergy = useEmotionStore(s => s.areaEnergy)
  const stressLogs = useEmotionStore(s => s.stressLogs)
  const [open, setOpen] = useState(false)

  const badge = getRoleBadge(energyPoints)

  const stats = useMemo(() => {
    const rankedAreas = Object.entries(areaEnergy || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)

    const validDeltas = stressLogs.filter(s => typeof s.delta === 'number')
    const totalReleased = validDeltas.reduce((acc, s) => acc + Math.max(0, s.delta), 0)
    const avgDrop = validDeltas.length > 0
      ? (validDeltas.reduce((acc, s) => acc + s.delta, 0) / validDeltas.length).toFixed(1)
      : null

    return { rankedAreas, totalReleased, avgDrop, count: validDeltas.length }
  }, [areaEnergy, stressLogs])

  return (
    <div className="rounded-xl border border-amber-400/25 bg-gradient-to-r from-cyan-950/45 via-slate-950/60 to-amber-950/35 px-3 py-2.5">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base leading-none">{badge.emoji}</span>
          <div className="min-w-0">
            <p className="text-xs font-mono font-bold text-amber-200 truncate">
              {badge.title} · <span className="text-cyan-300">{energyPoints}</span> 烟火值
            </p>
            <p className="text-[10px] font-mono text-cyan-200/60 truncate">
              {stats.avgDrop != null
                ? `已记录 ${stats.count} 次释压 · 平均压力下降 ${stats.avgDrop} 分`
                : `点亮${campus.shortName}片区 · 喊烟火/小学生解压/留微光均可攒能量`}
            </p>
          </div>
        </div>
        <ChevronDown
          size={14}
          className={`shrink-0 text-amber-300/65 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="mt-2.5 pt-2.5 border-t border-amber-400/15 space-y-2 text-[11px]">
          <div className="flex items-center justify-between text-cyan-200/70 font-mono text-[10px]">
            <span className="inline-flex items-center gap-1">
              <Flame size={11} className="text-amber-300" />
              下一勋章：{badge.next ? `还差 ${Math.max(0, badge.next - energyPoints)} 烟火值` : '已达最高守夜徽章 ✨'}
            </span>
            {stats.totalReleased > 0 && (
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <TrendingDown size={11} /> 累计卸压 {stats.totalReleased} 分
              </span>
            )}
          </div>

          {stats.rankedAreas.length > 0 ? (
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-amber-300/75 inline-flex items-center gap-1">
                <Trophy size={10} /> {campus.shortName}片区点亮能量榜（本机）
              </p>
              {stats.rankedAreas.map(([name, pts], idx) => (
                <div key={name} className="flex items-center justify-between text-[11px] font-mono text-cyan-100/80">
                  <span>{idx + 1}. {name}</span>
                  <span className="text-amber-300">{pts} ⚡</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-cyan-200/55">
              完成一次「喊出烟火」「小学生神回复」或「送出一缕微光」，即可点亮对应片区能量！
            </p>
          )}
        </div>
      )}
    </div>
  )
}
