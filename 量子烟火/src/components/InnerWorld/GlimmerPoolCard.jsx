import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, RefreshCw, Send, ShieldCheck, Heart } from 'lucide-react'
import { campus, SCENE_ID } from '../../config/campus'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

const LOCAL_FALLBACK_GLIMMERS = {
  community: [
    { id: 'fb-c1', text: '下班路过元大都公园晚风很舒服，今天辛苦啦，回家吃顿热乎饭吧。', areaName: '元大都公园' },
    { id: 'fb-c2', text: '明光村夜里的便利店还亮着暖灯，愿每个晚归的邻居都能平安到家。', areaName: '全时便利店' },
  ],
  bjtu: [
    { id: 'fb-b1', text: '思源楼的灯很亮，但今天先照顾好自己，早点回宿舍睡个好觉。', areaName: '思源楼' },
    { id: 'fb-b2', text: '西操场的晚风很舒服，跑两圈或者慢慢走一圈，烦恼会轻一点。', areaName: '操场' },
    { id: 'fb-b3', text: '论文卡住的时候就去明湖边吹五分钟风，思路常常是在发呆时自己跑出来的。', areaName: '明湖' },
    { id: 'fb-b4', text: '银杏大道的叶子黄了又绿，眼下觉得过不去的坎，明年秋天回头看只是小插曲。', areaName: '银杏大道' },
    { id: 'fb-b5', text: '如果今天实在复习不进去，合上书早点睡吧，睡醒后的效率比硬撑高十倍。', areaName: '宿舍' },
    { id: 'fb-b6', text: '哪怕这次实验/代码还没跑通，也不影响你是一个很棒的人。', areaName: '实验室' },
  ],
}

/**
 * 「只传微光、不传心事」公共善意漂流池
 * - 拾取：随机获取同场景邻里/同学留下的纯鼓励短句
 * - 投递：发送一句 6–60 字不含个人隐私的善意祝福，经后端正则 + AI 审核后汇入微光池
 */
export default function GlimmerPoolCard({
  currentAreaName = '',
  resonanceTopic = '',
  forceCompose = false,
  helperPromptHint = '',
  onGlimmerSent,
}) {
  const [glimmer, setGlimmer] = useState(null)
  const [matchedTopicLabel, setMatchedTopicLabel] = useState('')
  const [warmed, setWarmed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [composeOpen, setComposeOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (forceCompose) {
      setComposeOpen(true)
    }
  }, [forceCompose])

  const pickGlimmer = useCallback(async (excludeId = '', topicOverride = resonanceTopic) => {
    setLoading(true)
    setWarmed(false)
    try {
      const params = new URLSearchParams({ scene: SCENE_ID })
      if (excludeId) params.set('exclude', excludeId)
      if (topicOverride) params.set('topic', String(topicOverride).slice(0, 80))
      const res = await fetch(`${API_BASE}/glimmers?${params.toString()}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (data?.glimmer) {
        setGlimmer(data.glimmer)
        setMatchedTopicLabel(data.matchedBy === 'resonance' ? (data.matchedTopicLabel || '') : '')
        return
      }
      throw new Error('empty')
    } catch {
      const pool = LOCAL_FALLBACK_GLIMMERS[SCENE_ID] || LOCAL_FALLBACK_GLIMMERS.bjtu
      const next = pool.find(item => item.id !== excludeId) || pool[0]
      setGlimmer(next)
      setMatchedTopicLabel('')
    } finally {
      setLoading(false)
    }
  }, [resonanceTopic])

  useEffect(() => {
    pickGlimmer('', resonanceTopic)
  }, [pickGlimmer, resonanceTopic])

  const handleSendGlimmer = async () => {
    const text = draft.trim()
    if (!text || submitting) return
    setSubmitting(true)
    setFeedback(null)

    try {
      const res = await fetch(`${API_BASE}/glimmers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          sceneId: SCENE_ID,
          areaName: currentAreaName,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFeedback({ type: 'error', msg: data.error || '审核未通过，请换一句不含个人信息的鼓励短句' })
        return
      }
      setDraft('')
      setComposeOpen(false)
      if (data.glimmer) setGlimmer(data.glimmer)
      onGlimmerSent?.()
      setFeedback({ type: 'ok', msg: '微光已通过 AI 隐私审核，汇入同片区善意漂流池（+15 烟火值）✨' })
      setTimeout(() => setFeedback(null), 4000)
    } catch {
      setFeedback({ type: 'error', msg: '网络暂时不可用，稍后再投递吧' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border border-emerald-400/25 bg-gradient-to-br from-emerald-950/35 via-cyan-950/30 to-slate-950/50 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-300 font-semibold">
          <Sparkles size={12} />
          {campus.sceneType === 'community' ? '邻里微光漂流池' : '校园微光漂流池'}
        </span>
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => pickGlimmer(glimmer?.id || '')}
            disabled={loading}
            className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-400/25 text-emerald-200/80 hover:text-emerald-100 hover:border-emerald-400/50 transition-colors"
            title="换一缕陌生人的微光"
          >
            <RefreshCw size={10} className={loading ? 'animate-spin' : ''} /> 换一缕
          </button>
          <button
            type="button"
            onClick={() => { setComposeOpen(v => !v); setFeedback(null) }}
            className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 text-cyan-200 hover:bg-cyan-400/20 transition-colors"
          >
            <Heart size={10} /> {composeOpen ? '收起' : '留一句微光'}
          </button>
        </div>
      </div>

      {glimmer && (
        <div className="mt-2 pl-2.5 border-l-2 border-emerald-400/40 space-y-1.5">
          {matchedTopicLabel && (
            <span className="inline-flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 text-cyan-200">
              ⚡ AI 同频共鸣 · 匹配主题：{matchedTopicLabel}
            </span>
          )}
          <p className="text-xs text-emerald-50/90 leading-relaxed">
            “{glimmer.text}”
          </p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono text-emerald-300/55">
              — 漂流自 {campus.shortName}{glimmer.areaName ? ` · ${glimmer.areaName}` : ''}
            </span>
            <button
              type="button"
              onClick={() => setWarmed(true)}
              disabled={warmed}
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border transition-colors ${
                warmed
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                  : 'border-emerald-400/25 text-emerald-200/75 hover:border-amber-400/45 hover:text-amber-200'
              }`}
            >
              {warmed ? '💛 已回传暖意回响' : '💛 温暖到我了'}
            </button>
          </div>
        </div>
      )}

      <p className="text-[10px] text-emerald-200/55 mt-2 inline-flex items-center gap-1 leading-relaxed">
        <ShieldCheck size={11} className="shrink-0 text-emerald-300/80" />
        帮助者情绪护盾：点亮者永不接触负面原文，所有微光均经 AI 隐私脱敏审核
      </p>

      <AnimatePresence>
        {composeOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 pt-2.5 border-t border-emerald-400/15 flex flex-col gap-2">
              {helperPromptHint && (
                <p className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-lg px-2.5 py-1.5 leading-relaxed">
                  🛡️ AI 情绪防火墙已脱敏主题：{helperPromptHint}
                </p>
              )}
              <input
                type="text"
                maxLength={60}
                value={draft}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSendGlimmer() }}
                placeholder="写一句 6–60 字纯鼓励（如：今晚风大，早点休息，你已经很棒了）"
                className="cyber-input w-full rounded-lg px-2.5 py-2 text-xs"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-cyan-200/50">{draft.trim().length}/60 字 · 禁止留联系方式</span>
                <button
                  type="button"
                  onClick={handleSendGlimmer}
                  disabled={submitting || draft.trim().length < 6}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-mono border border-emerald-400/45 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-40 transition-colors"
                >
                  <Send size={11} /> {submitting ? 'AI 审核中…' : '匿名投递微光'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {feedback && (
        <p className={`text-[11px] font-mono mt-2 ${feedback.type === 'ok' ? 'text-emerald-300' : 'text-amber-300'}`}>
          {feedback.msg}
        </p>
      )}
    </div>
  )
}
