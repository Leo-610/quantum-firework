import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, MapPin, Sparkles, Flame } from 'lucide-react'
import { useWorldStore } from '../../store/worldStore'
import { CAMPUS_INNER_LOCATIONS, CAMPUS_CANTEENS, campus } from '../../config/campus'

const TYPE_LABELS = {
  canteen: campus.sceneType === 'community' ? '🍽️ 现实生活红黑榜点位' : '🍽️ 食堂红黑榜点位',
  academic: campus.sceneType === 'community' ? '🌱 情绪安放点' : '🌱 校园情绪安放点',
  outdoor: campus.sceneType === 'community' ? '🌱 情绪安放点' : '🌱 户外情绪安放点',
  dorm: campus.sceneType === 'community' ? '🌱 情绪安放点' : '🌱 宿舍情绪安放点',
}

/**
 * 地图普通地标快捷操作卡：
 * 点击思源楼/图书馆/元大都公园/食堂等任意地标，可一键直达里世界倾诉或表世界吐槽
 */
export default function PlaceActionCard() {
  const landmark = useWorldStore(s => s.selectedLandmark)
  const setSelectedLandmark = useWorldStore(s => s.setSelectedLandmark)
  const openInnerAtLocation = useWorldStore(s => s.openInnerAtLocation)
  const openOuterAtPlace = useWorldStore(s => s.openOuterAtPlace)

  if (!landmark || landmark.type === 'heritage' || landmark.type === 'counseling') {
    return null
  }

  const matchedInner = CAMPUS_INNER_LOCATIONS.find(
    loc => loc.id === landmark.id || loc.gardenAlias === landmark.id
  )
  const matchedOuter = CAMPUS_CANTEENS.find(c => c.id === landmark.id)

  if (!matchedInner && !matchedOuter) return null

  const isCanteen = landmark.type === 'canteen'

  return (
    <AnimatePresence>
      <motion.div
        key={landmark.id}
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.25 }}
        className="fixed left-1/2 -translate-x-1/2 bottom-20 sm:bottom-8 z-50 w-[min(92vw,360px)] pointer-events-auto"
      >
        <div
          className={`relative rounded-2xl p-4 border backdrop-blur-xl shadow-2xl ${
            isCanteen
              ? 'bg-[#180a02]/92 border-orange-400/35 shadow-[0_0_28px_rgba(255,107,53,0.18)]'
              : 'bg-[#061022]/92 border-cyan-400/35 shadow-[0_0_28px_rgba(15,240,252,0.18)]'
          }`}
        >
          <button
            type="button"
            onClick={() => setSelectedLandmark(null)}
            aria-label="关闭地标卡片"
            className="absolute top-3 right-3 p-1 rounded-full text-white/45 hover:text-white/90 transition-colors"
          >
            <X size={14} />
          </button>

          <div className="flex items-center gap-2 pr-6">
            <MapPin size={15} className={isCanteen ? 'text-orange-400 shrink-0' : 'text-cyan-400 shrink-0'} />
            <div>
              <p className="text-sm font-bold text-white leading-tight">{landmark.name}</p>
              <p className={`text-[10px] font-mono mt-0.5 ${isCanteen ? 'text-orange-300/65' : 'text-cyan-300/65'}`}>
                {TYPE_LABELS[landmark.type] || '空间地标'} · {campus.shortName}
              </p>
            </div>
          </div>

          <p className="text-xs text-white/75 leading-relaxed mt-2">
            {matchedOuter
              ? (matchedOuter.desc || '该点位支持「现实生活红黑榜」：可查看该店热评红黑榜、撰写 12 种文体点评并生成五维战力海报。')
              : '该点位属于「里世界情绪安放点」（不参与餐饮点评）：可在此自由倾诉、绽放烟火并领取种子去 3D 花园种下。'}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {matchedInner && (
              <button
                type="button"
                onClick={() => openInnerAtLocation(matchedInner.id)}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-cyan-300/65 bg-cyan-500/25 text-white hover:bg-cyan-500/35 transition-colors touch-target"
              >
                <Sparkles size={13} /> 在此倾诉 · 领种子放烟火
              </button>
            )}
            {matchedOuter && (
              <button
                type="button"
                onClick={() => openOuterAtPlace(matchedOuter.id)}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-mono font-bold border border-orange-300/65 bg-orange-500/28 text-white hover:bg-orange-500/40 transition-colors touch-target"
              >
                <Flame size={13} /> 看红黑榜 & 写点评
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
