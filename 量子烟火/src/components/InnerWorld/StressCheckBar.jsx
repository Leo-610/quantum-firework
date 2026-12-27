import React from 'react'
import { Heart, Sparkles } from 'lucide-react'

const LEVELS = [
  { v: 1, emoji: '😌', label: '挺轻松' },
  { v: 2, emoji: '🙂', label: '小紧绷' },
  { v: 3, emoji: '😮‍💨', label: '有点累' },
  { v: 4, emoji: '😣', label: '压力大' },
  { v: 5, emoji: '🤯', label: '快炸了' },
]

/** 1 秒压力初测（可选、零负担） */
export function StressPreCheck({ value, onChange }) {
  return (
    <div className="rounded-xl border border-cyan-400/15 bg-cyan-950/20 px-3 py-2">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-mono text-cyan-200/80">
          此刻压力值（1秒打卡 · 可量化释压效果）
        </span>
        <span className="text-[10px] font-mono text-cyan-300/70">
          {LEVELS.find(l => l.v === value)?.label || '有点累'} · {value}/5
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {LEVELS.map(item => {
          const active = value === item.v
          return (
            <button
              key={item.v}
              type="button"
              onClick={() => onChange(item.v)}
              className={`py-1 rounded-lg text-center transition-all border ${
                active
                  ? 'border-cyan-400/70 bg-cyan-400/20 text-white shadow-[0_0_8px_rgba(15,240,252,0.25)]'
                  : 'border-white/10 bg-black/20 text-cyan-100/60 hover:border-cyan-400/30'
              }`}
            >
              <div className="text-sm leading-none">{item.emoji}</div>
              <div className="text-[9px] font-mono mt-0.5">{item.v}分</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** 1 秒压力复测 + 「被帮助者 → 帮助者」自然转化邀请 */
export function StressPostCheck({ before, after, onSelectAfter, onBecomeHelper }) {
  const dropped = after != null ? before - after : null

  return (
    <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/35 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono font-semibold text-emerald-200">
          ✦ 释放后复测：现在感觉轻一点了吗？
        </span>
        <span className="text-[10px] font-mono text-emerald-300/70">
          释放前 {before}/5
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1">
        {LEVELS.map(item => {
          const active = after === item.v
          return (
            <button
              key={item.v}
              type="button"
              onClick={() => onSelectAfter(item.v)}
              className={`py-1.5 rounded-lg text-center transition-all border ${
                active
                  ? 'border-emerald-400 bg-emerald-400/25 text-white'
                  : 'border-emerald-400/20 bg-black/25 text-emerald-100/70 hover:border-emerald-400/50'
              }`}
            >
              <div className="text-sm leading-none">{item.emoji}</div>
              <div className="text-[9px] font-mono mt-0.5">{item.v}分</div>
            </button>
          )
        })}
      </div>

      {after != null && (
        <div className="pt-2 border-t border-emerald-400/20">
          {dropped > 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-emerald-100 leading-relaxed">
                <Sparkles size={12} className="inline mr-1 text-amber-300" />
                太好了！你的压力值下降了 <strong className="text-amber-300">{dropped} 分</strong>（{before} → {after}）。
                既然现在轻松了一点，要不要顺手成为「<strong>点亮者</strong>」，给下一位路过这里的人留一句轻松的微光？
              </p>
              {onBecomeHelper && (
                <button
                  type="button"
                  onClick={onBecomeHelper}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-mono border border-amber-400/50 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30 transition-colors"
                >
                  <Heart size={12} /> 成为点亮者 · 留一句微光（+15 烟火值）
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              已记录本次反馈（{before} → {after}）。如果压力依然很重，不必勉强自己，试试「小学生神回复」或者随时联系下方的专业支持热线。
            </p>
          )}
        </div>
      )}
    </div>
  )
}
