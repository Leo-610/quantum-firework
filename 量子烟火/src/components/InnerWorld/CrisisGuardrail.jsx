import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HeartHandshake, Phone, MapPin, ShieldAlert, X } from 'lucide-react'
import { campus, getCounselingCenter } from '../../config/campus'
import { useWorldStore } from '../../store/worldStore'
import { flyTo } from '../../api/amap'

const CRISIS_KEYWORDS = [
  '自杀',
  '轻生',
  '不想活',
  '活不下去',
  '结束生命',
  '跳楼',
  '割腕',
  '自残',
  '自伤',
  '想死',
  '去死',
  '寻死',
  '一死了之',
  '伤害自己',
  '活着没意思',
  '离开这个世界',
]

/** 仅在浏览器本地检测危机信号，不记录、不上报原文 */
export function detectCrisisSignal(text) {
  if (!text || typeof text !== 'string') return false
  const normalized = text.replace(/\s+/g, '')
  return CRISIS_KEYWORDS.some(keyword => normalized.includes(keyword))
}

/** 危机关键词温和引导卡片 */
export default function CrisisGuardrail({ visible, onDismiss }) {
  const mapInstance = useWorldStore(s => s.mapInstance)
  const setSelectedLandmark = useWorldStore(s => s.setSelectedLandmark)
  const setPanelOpen = useWorldStore(s => s.setPanelOpen)
  const counselingCenter = getCounselingCenter()

  const handleLocateSupport = () => {
    if (!counselingCenter) return
    setPanelOpen(false)
    setSelectedLandmark(counselingCenter)
    if (mapInstance) {
      flyTo(mapInstance, {
        lng: counselingCenter.lng,
        lat: counselingCenter.lat,
        zoom: 18.2,
        pitch: 58,
      })
    }
  }

  const info = counselingCenter?.info || {}
  const hotlines = []
  if (info.studentPhone) {
    hotlines.push({
      phone: info.studentPhone,
      label: info.studentPhoneLabel || (campus.sceneType === 'community' ? '社区公益心理热线' : '校内心理中心热线'),
    })
  }
  if (!hotlines.some(h => h.phone === '12356')) {
    hotlines.push({
      phone: '12356',
      label: '全国统一心理援助热线（24小时公益）',
    })
  }
  if (!hotlines.some(h => h.phone === '010-82951332')) {
    hotlines.push({
      phone: '010-82951332',
      label: '北京心理危机研究与干预中心',
    })
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="relative rounded-xl border border-emerald-400/45 bg-emerald-950/75 p-3.5 text-emerald-50 shadow-[0_0_24px_rgba(16,185,129,0.18)]"
        >
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="收起提示"
              className="absolute top-2.5 right-2.5 p-1 rounded text-emerald-200/50 hover:text-emerald-100 transition-colors"
            >
              <X size={14} />
            </button>
          )}

          <div className="flex items-start gap-2 pr-5">
            <ShieldAlert size={16} className="shrink-0 text-emerald-300 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-emerald-200 tracking-wide">
                你不必独自扛过这一刻
              </p>
              <p className="text-[11px] text-emerald-100/80 leading-relaxed mt-1">
                感受到你此刻可能正承受着很大的痛苦。AI 陪伴无法替代专业危机干预，建议优先联系信任的人或直接拨打免费专业热线（本次提示仅在本地触发，不会上报你的输入内容）：
              </p>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-1.5">
            {hotlines.map(item => (
              <a
                key={item.phone}
                href={`tel:${item.phone}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs hover:bg-emerald-500/25 transition-colors touch-target"
              >
                <span className="inline-flex items-center gap-1.5 text-emerald-100/90 truncate">
                  <Phone size={12} className="shrink-0 text-emerald-300" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-mono font-bold text-emerald-200 shrink-0">{item.phone}</span>
              </a>
            ))}
          </div>

          {counselingCenter && (
            <button
              type="button"
              onClick={handleLocateSupport}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-300/40 bg-emerald-400/20 py-2 text-xs font-mono text-emerald-100 hover:bg-emerald-400/30 transition-colors touch-target"
            >
              <HeartHandshake size={13} />
              <MapPin size={12} />
              在地图上定位：{counselingCenter.name}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
