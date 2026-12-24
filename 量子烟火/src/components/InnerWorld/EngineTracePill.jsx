import React, { useEffect, useState } from 'react'
import { Cpu } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

/** AI 引擎状态微胶囊：让用户与评委直观看到当前驱动引擎与流转状态 */
export default function EngineTracePill({ isProcessing = false, lastProvider = null }) {
  const [healthProvider, setHealthProvider] = useState(null)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/health`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data?.provider) setHealthProvider(data.provider)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const provider = lastProvider || healthProvider
  const label =
    provider === 'gemini'
      ? 'Gemini 3.5 Flash Lite'
      : provider === 'coze'
        ? 'Coze 多智能体'
        : '双引擎自适应'

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-cyan-400/20 bg-cyan-950/35 text-[10px] font-mono text-cyan-300/80">
      <Cpu size={11} className={isProcessing ? 'text-cyan-300 animate-spin' : 'text-emerald-300'} />
      <span>
        {isProcessing
          ? `${label} · 流式感通与工作流并行中…`
          : `驱动引擎：${label}`}
      </span>
    </div>
  )
}
