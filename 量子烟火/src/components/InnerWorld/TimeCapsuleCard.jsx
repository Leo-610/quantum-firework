import React, { useMemo, useState } from 'react'
import { Hourglass, Sparkles, Check } from 'lucide-react'
import { useEmotionStore } from '../../store/emotionStore'

/**
 * 「7 天时光胶囊」情绪种子回访卡（纯本机 localStorage，零隐私风险）
 */
export default function TimeCapsuleCard() {
  const plants = useEmotionStore(s => s.plants)
  const markCapsuleOpened = useEmotionStore(s => s.markCapsuleOpened)
  const [previewMode, setPreviewMode] = useState(false)

  const { unlocked, sealed } = useMemo(() => {
    const now = Date.now()
    const caps = plants.filter(p => p.capsuleUnlockAt && !p.capsuleOpened)
    const ready = caps.filter(p => previewMode || p.capsuleUnlockAt <= now)
    const waiting = caps.filter(p => !previewMode && p.capsuleUnlockAt > now)
    return { unlocked: ready, sealed: waiting }
  }, [plants, previewMode])

  if (unlocked.length === 0 && sealed.length === 0) return null

  return (
    <div className="rounded-xl border border-violet-400/35 bg-violet-950/35 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-violet-200 font-semibold">
          <Hourglass size={12} className="text-violet-300" />
          时光胶囊 · 情绪种子
        </span>
        {sealed.length > 0 && (
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="text-[10px] font-mono text-violet-300/70 hover:text-violet-100 underline decoration-dotted"
          >
            预览到期绽放
          </button>
        )}
      </div>

      {unlocked.length > 0 ? (
        <div className="mt-2 space-y-2">
          {unlocked.slice(0, 2).map(cap => (
            <div key={cap.id} className="rounded-lg border border-violet-300/25 bg-black/30 p-2.5">
              <p className="text-xs text-violet-100 leading-relaxed">
                <Sparkles size={11} className="inline mr-1 text-violet-300" />
                你曾在「{cap.locationName || '私密星海'}」封存过一粒「{cap.plantType}」时光胶囊，现在的你轻松一点了吗？
              </p>
              {cap.echoText && (
                <p className="text-[11px] text-violet-200/70 mt-1 leading-relaxed">
                  当时留下的回响：{cap.echoText.slice(0, 60)}{cap.echoText.length > 60 ? '…' : ''}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  markCapsuleOpened(cap.id)
                  setPreviewMode(false)
                }}
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-md border border-violet-400/40 bg-violet-500/20 text-violet-100 hover:bg-violet-500/35 transition-colors"
              >
                <Check size={11} /> 收下这份释然
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-violet-200/75 mt-1.5 leading-relaxed">
          已为你封存 <span className="font-mono font-bold text-violet-200">{sealed.length}</span> 粒 7 天时光胶囊，到期再次打开这里时会自动绽放回访。
        </p>
      )}
    </div>
  )
}
