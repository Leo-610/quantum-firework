import React, { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, Utensils, MessageSquareText, Sparkles, Flame, Copy, Check, Clock, ChevronDown, Download, Trash2 } from 'lucide-react'
import { runFoodWorkflow } from '../../api/coze'
import { CAMPUS_LANDMARKS, flyTo } from '../../api/amap'
import { campus, CAMPUS_CANTEENS } from '../../config/campus'
import { useWorldStore } from '../../store/worldStore'
import { useFoodStore } from '../../store/foodStore'
import { useEmotionStore } from '../../store/emotionStore'
import RadarChart from './RadarChart'
import StyleRewriter from './StyleRewriter'
import OuterFoodDisclaimer, { FoodResultNotice } from './OuterFoodDisclaimer'
import QuantumEmberCard from './QuantumEmberCard'
import ShareCardGenerator from './ShareCardGenerator'
import RoastLeaderboard from './RoastLeaderboard'
import Sigil from '../Sigil'

const CANTEENS = CAMPUS_CANTEENS.map(c => ({ ...c, Icon: Building2 }))

/** 表世界主面板 */
export default function OuterWorldPanel({ isMobile = false }) {
  const [selectedCanteen, setSelectedCanteen] = useState(CANTEENS[0]?.id || 'canteen_xuehuo')
  const [dishName, setDishName] = useState('')
  const [review, setReview] = useState('')
  const [style, setStyle] = useState(campus.sceneType === 'community' ? 'neighbor' : 'hupu')
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [])
  const mapInstance = useWorldStore(s => s.mapInstance)
  const preferredOuterPlaceId = useWorldStore(s => s.preferredOuterPlaceId)
  const clearPreferredTargets = useWorldStore(s => s.clearPreferredTargets)
  const addLog = useFoodStore(s => s.addLog)
  const foodLogs = useFoodStore(s => s.logs)
  const addEnergy = useEmotionStore(s => s.addEnergy)
  const alreadyRoastedHere = (foodLogs || []).some(l => l.canteenId === selectedCanteen)
  const currentCanteenName = CANTEENS.find(c => c.id === selectedCanteen)?.name || '当前地点'

  useEffect(() => {
    if (preferredOuterPlaceId && CANTEENS.some(c => c.id === preferredOuterPlaceId)) {
      setSelectedCanteen(preferredOuterPlaceId)
      clearPreferredTargets()
    }
  }, [preferredOuterPlaceId, clearPreferredTargets])

  useEffect(() => {
    if (!mapInstance) return
    const target = CAMPUS_LANDMARKS.find(lm => lm.id === selectedCanteen)
    if (!target) return
    flyTo(mapInstance, { lng: target.lng, lat: target.lat, zoom: 18.2, pitch: 55 })
  }, [mapInstance, selectedCanteen])

  const textRarityClass = text => {
    const len = text?.length || 0
    if (len >= 180) return 'rarity-legendary'
    if (len >= 120) return 'rarity-epic'
    if (len >= 60) return 'rarity-rare'
    return 'rarity-common'
  }

  const radarRarityClass = data => {
    if (!data) return 'rarity-common'
    const values = [data.price, data.fullness, data.queue, data.shake, data.risk]
    const avg = values.reduce((a, b) => a + b, 0) / values.length
    if (avg >= 8.5) return 'rarity-legendary'
    if (avg >= 7.2) return 'rarity-epic'
    if (avg >= 5.5) return 'rarity-rare'
    return 'rarity-common'
  }

  const handleSubmit = async () => {
    if (!review.trim() || isLoading || alreadyRoastedHere) return
    setIsLoading(true)
    setResult(null)
    setError(null)

    try {
      const dish = dishName || '今日特供'
      const data = await runFoodWorkflow({
        dishName: dish,
        userText: review,
        targetStyle: style,
      })
      setResult(data)
      const canteen = CANTEENS.find(c => c.id === selectedCanteen)
      addLog({
        canteenId: selectedCanteen,
        canteenName: canteen?.name || '',
        dishName: dish,
        review,
        styleId: data.style_id || style,
        styleLabel: STYLE_LABELS[data.style_id || style] || STYLE_LABELS[style],
        rewritten_text: data.rewritten_text || '',
        radar_data: data.radar_data || null,
      })
      addEnergy(10, canteen?.name || '')
    } catch (e) {
      console.error('美食工作流错误:', e)
      setError('文豪出走神了，稍候再试试？')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={`flex flex-col gap-3 sm:gap-4 ${isMobile ? 'p-3' : 'p-4'}`}>
      {/* 标题 */}
      <div className="flex flex-col items-center gap-2 pt-1 sm:pt-2">
        <Sigil variant="outer" icon={Flame} size={isMobile ? 44 : 52} />
        <div className="text-center">
          <h2 className="font-display text-lg font-bold neon-text-orange tracking-widest">
            表 世 界 · 现 实 生 活 红 黑 榜
          </h2>
          <p className="text-[11px] text-orange-300/75 mt-1 font-mono">
            选定食堂/周边点位 → 看该地红黑榜热评 → 同处写文豪点评
          </p>
        </div>
      </div>

      <OuterFoodDisclaimer />

      {/* 量子纠缠 · 烟火余烬（承接里世界情绪着陆） */}
      <QuantumEmberCard onPickPlace={setSelectedCanteen} />

      {/* 食堂/烟火点选择 */}
      <div>
        <p className="text-xs text-orange-400/60 mb-2 font-mono inline-flex items-center gap-1">
          <Building2 size={12} /> {campus.outerPlaceLabel || '选择食堂'}
        </p>
        <div className={`flex gap-2 ${isMobile ? 'flex-col' : 'flex-col sm:flex-row'}`}>
          {CANTEENS.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCanteen(c.id)}
              className={`
                flex-1 text-xs rounded transition-all duration-300 touch-target
                ${isMobile ? 'py-3 px-3 min-h-[52px] flex items-center gap-3' : 'py-2 px-2'}
                ${selectedCanteen === c.id
                  ? 'bg-orange-500/15 border border-orange-400/60 text-orange-300 shadow-[0_0_8px_rgba(255,107,53,0.3)]'
                  : 'bg-orange-500/04 border border-orange-400/15 text-orange-400/50 hover:border-orange-400/30'
                }
              `}
            >
              <div className={isMobile ? '' : 'text-lg'}>
                <c.Icon size={isMobile ? 20 : 18} />
              </div>
              <div className="font-mono mt-0.5">{c.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 选定地点专属红黑榜（吐槽输入与地点榜单二合一，告别入口分散） */}
      <RoastLeaderboard
        filterCanteenId={selectedCanteen}
        filterCanteenName={CANTEENS.find(c => c.id === selectedCanteen)?.name || ''}
        onPickCanteen={setSelectedCanteen}
      />

      {/* 菜品名称 */}
      <div>
        <p className="text-xs text-orange-400/60 mb-2 font-mono inline-flex items-center gap-1">
          <Utensils size={12} /> 菜品名称（选填）
        </p>
        <input
          value={dishName}
          onChange={e => setDishName(e.target.value)}
          placeholder="例：红烧肉、麻婆豆腐..."
          className="ember-input rarity-field w-full rounded-lg px-3 py-2 text-sm"
        />
      </div>

      {/* 吐槽输入 */}
      <div>
        <p className="text-xs text-orange-400/60 mb-2 font-mono inline-flex items-center gap-1">
          <MessageSquareText size={12} /> 你的吐槽（越真实越好）
        </p>
        <textarea
          value={review}
          onChange={e => { setReview(e.target.value); setError(null) }}
          onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleSubmit() }}
          placeholder={isMobile
            ? '全是肥肉、排队太久、分量少得可怜… 什么都能吐槽！'
            : "全是肥肉、排队太久、分量少得可怜...\n什么都能吐槽！（Ctrl+Enter 发送）"}
          rows={isMobile ? 3 : 3}
          className="ember-input rarity-field w-full rounded-lg p-3 text-sm resize-none leading-relaxed"
        />
      </div>

      {/* 文体选择 */}
      <StyleRewriter selected={style} onSelect={setStyle} isMobile={isMobile} />

      {/* 提交（一个地点限吐槽 1 次） */}
      {alreadyRoastedHere ? (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/12 p-3 text-center space-y-1.5">
          <p className="text-xs font-mono font-bold text-amber-100">
            ✅ 你已吐槽过「{currentCanteenName}」（每个地点限吐槽 1 次）
          </p>
          <p className="text-[11px] text-amber-100/75">
            可以给上方榜单里的热评点 <strong className="text-pink-200">🌸 送花</strong>，或切换上方其他食堂继续吐槽！
          </p>
        </div>
      ) : (
        <button
          onClick={handleSubmit}
          disabled={isLoading || !review.trim()}
          className={`
            btn-ember w-full py-3.5 text-sm tracking-wider transition-all touch-target
            ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="inline-block w-4 h-4 border-2 border-orange-400/30 border-t-orange-400 rounded-full animate-spin" />
              文豪正在创作...
            </span>
          ) : (
            <span className="inline-flex items-center justify-center gap-2">
              <Sparkles size={14} /> 一键文豪化吐槽（本点位限 1 次）
            </span>
          )}
        </button>
      )}

      {/* 错误提示 */}
      {error && (
        <p className="text-xs text-red-400/80 text-center font-mono px-2">⚠️ {error}</p>
      )}

      {/* 结果区 */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-4"
          >
            {/* 改写结果 */}
            <div className={`glass-outer rounded-xl p-4 rarity-frame ${textRarityClass(result.rewritten_text)}`}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs neon-text-orange font-mono">
                  ❆ {STYLE_LABELS[style]}版 · 已出炉
                </p>
                <button
                  onClick={() => handleCopy(result.rewritten_text)}
                  className="flex items-center gap-1 text-[10px] font-mono text-orange-400/50 hover:text-orange-300 transition-colors"
                >
                  {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                  {copied ? '已复制' : '复制'}
                </button>
              </div>
              <p className="text-sm text-orange-100/85 leading-relaxed">
                {result.rewritten_text}
              </p>
              <FoodResultNotice />
            </div>

            {/* 五维雷达图 */}
            {result.radar_data && (
              <RadarChart
                data={result.radar_data}
                title={dishName || '今日特供'}
                rarityClass={radarRarityClass(result.radar_data)}
                isMobile={isMobile}
              />
            )}

            {/* 一键生成文豪战力海报 */}
            <ShareCardGenerator
              canteenName={CANTEENS.find(c => c.id === selectedCanteen)?.name || ''}
              dishName={dishName || '今日特供'}
              styleLabel={STYLE_LABELS[result.style_id || style] || STYLE_LABELS[style]}
              rewrittenText={result.rewritten_text}
              radarData={result.radar_data}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <FoodHistoryStats />
      <FoodHistory />
    </div>
  )
}

const STYLE_LABELS = {
  neighbor: '邻里种草',
  hutong:   '胡同大爷',
  hupu:    '虎扑JR',
  luxun:   '鲁迅',
  bingxin: '冰心',
  daiyu:   '黛玉',
  zhangailing: '张爱玲',
  wangxiaobo:  '王小波',
  manbo:   '曼波',
  erciyuan: '二刺螈',
  zhen:    '甄嬛',
  sushi:   '苏轼',
  luban:   '鲁班手札',
  manual:  '说明书',
}

function FoodHistoryStats() {
  const logs = useFoodStore(s => s.logs)
  if (logs.length === 0) {
    return (
      <div className="glass-outer p-4 rounded-xl text-center border border-orange-400/10">
        <p className="text-xs text-orange-400/40 font-mono leading-relaxed">
          还没有烟火落地<br />
          <span className="text-orange-400/60">吐槽一道菜，留下今天的记录</span>
        </p>
      </div>
    )
  }

  return (
    <div className="glass-outer p-3 rounded-xl text-center">
      <p className="text-xs text-orange-400/50 font-mono">
        你在{campus.shortName}共记下了
        <span className="neon-text-orange text-base mx-2 font-bold">{logs.length}</span>
        条烟火（仅本机可见）
      </p>
    </div>
  )
}

/** 表世界历史 — 折叠展开，最多显示最近 10 条，支持导出、单删与清空 */
function FoodHistory() {
  const logs = useFoodStore(s => s.logs)
  const removeLog = useFoodStore(s => s.removeLog)
  const clearLogs = useFoodStore(s => s.clearLogs)
  const [open, setOpen] = useState(false)
  const [exportInfo, setExportInfo] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  if (logs.length === 0) return null

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 4000)
      return
    }
    clearLogs()
    setConfirmClear(false)
    setExportInfo(null)
  }

  const recent = [...logs].reverse().slice(0, 10)

  const formatTime = (iso) => {
    const d = new Date(iso)
    const mo = d.getMonth() + 1
    const da = d.getDate()
    const hh = String(d.getHours()).padStart(2, '0')
    const mm = String(d.getMinutes()).padStart(2, '0')
    return `${mo}/${da} ${hh}:${mm}`
  }

  const buildTopStyles = (list) => {
    const counts = list.reduce((acc, item) => {
      const key = item.styleLabel || STYLE_LABELS[item.styleId] || '未知'
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([style, count]) => `${style}×${count}`)
  }

  const handleExport = () => {
    if (logs.length === 0) return
    const payload = {
      exportedAt: new Date().toISOString(),
      count: logs.length,
      logs,
    }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const fileName = `quantum-fireworks-foods-${Date.now()}.json`
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)

    const last = logs[logs.length - 1]
    setExportInfo({
      fileName,
      sizeKb: (blob.size / 1024).toFixed(1),
      latestTime: last?.timestamp ? formatTime(last.timestamp) : '未知',
      topStyles: buildTopStyles(logs),
    })
  }

  return (
    <div className="glass-outer rounded-xl overflow-hidden">
      <div className="w-full flex items-center justify-between px-4 py-3 text-xs font-mono text-orange-400/60">
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          className="inline-flex items-center gap-1.5 hover:text-orange-400/90 transition-colors"
        >
          <Clock size={12} /> 烟火历史 · {logs.length} 条
          <ChevronDown
            size={14}
            className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          />
        </button>
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border border-orange-400/20 text-orange-300/70 hover:text-orange-200 transition-colors"
            title="导出烟火记录 JSON"
          >
            <Download size={12} /> 导出
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-md border transition-colors
              ${confirmClear
                ? 'border-red-400/60 bg-red-500/20 text-red-200'
                : 'border-orange-400/20 text-orange-300/60 hover:text-red-300 hover:border-red-400/40'
              }
            `}
            title="清空全部本机烟火记录"
          >
            <Trash2 size={12} /> {confirmClear ? '确认清空？' : '清空'}
          </button>
        </div>
      </div>

      {exportInfo && (
        <div className="px-4 pb-3">
          <div className="rounded-lg border border-orange-400/15 bg-orange-400/04 p-3">
            <div className="text-[10px] font-mono text-orange-400/70">已导出 JSON · {exportInfo.sizeKb} KB</div>
            <div className="text-xs text-orange-100/80 mt-1 truncate">{exportInfo.fileName}</div>
            <div className="text-[10px] text-orange-400/50 mt-1">
              最新记录：{exportInfo.latestTime} · Top：{exportInfo.topStyles.join(' / ')}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 flex flex-col gap-2">
              {recent.map((item, i) => (
                <div key={item.id ?? i} className="flex items-start gap-2 border-l-2 border-orange-400/20 pl-3">
                  <span className="text-base leading-none mt-0.5">🍜</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-orange-400/40 font-mono">
                      {formatTime(item.timestamp)} · {item.canteenName || '烟火点'} · {item.styleLabel || STYLE_LABELS[item.styleId] || ''}
                    </p>
                    <p className="text-xs text-orange-100/60 leading-relaxed truncate">
                      {(item.dishName ? `${item.dishName} · ` : '')}
                      {(item.rewritten_text || item.review || '').slice(0, 40)}
                      {(item.rewritten_text || item.review || '').length > 40 ? '…' : ''}
                    </p>
                  </div>
                  {item.id != null && (
                    <button
                      type="button"
                      onClick={() => removeLog(item.id)}
                      className="shrink-0 p-1 rounded text-orange-400/35 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      title="删除这条记录"
                      aria-label="删除这条记录"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

