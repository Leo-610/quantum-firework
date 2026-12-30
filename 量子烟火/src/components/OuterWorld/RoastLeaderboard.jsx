import React, { useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Trophy, AlertTriangle, MapPin, ChevronDown, ChevronUp, X, Sprout } from 'lucide-react'
import { campus, SCENE_ID } from '../../config/campus'
import { useFoodStore } from '../../store/foodStore'
import { useWorldStore } from '../../store/worldStore'
import { useEmotionStore, getTodayDateKey } from '../../store/emotionStore'
import EnergyBadgeBar from '../InnerWorld/EnergyBadgeBar'

const VOTES_KEY = `qf_roast_votes_${SCENE_ID}`

function loadVotes() {
  try {
    const raw = localStorage.getItem(VOTES_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const SEED_ROASTS = {
  bjtu: [
    {
      id: 'roast-bjtu-1',
      canteenId: 'canteen_xuehuo',
      canteenName: '学活食堂',
      dishName: '红烧肉',
      styleLabel: '虎扑体',
      quote: '家人们实话实说，打开盒盖一看纯纯“肥肉艺术展”，瘦肉处于失联状态，建议直接改名“红烧高血脂”，这波纯纯避坑！',
      likes: 128,
      radar: { price: 4, fullness: 7, queue: 6, shake: 8, risk: 9 },
    },
    {
      id: 'roast-bjtu-2',
      canteenId: 'canteen_one',
      canteenName: '一食堂',
      dishName: '麻辣香锅',
      styleLabel: '鲁迅体',
      quote: '我横竖睡不着，仔细看了半夜小票，才从字缝里看出字来，满本都写着四个字——“藕片三十八”。',
      likes: 106,
      radar: { price: 5, fullness: 9, queue: 9, shake: 6, risk: 6 },
    },
    {
      id: 'roast-bjtu-3',
      canteenId: 'canteen_muslim',
      canteenName: '清真食堂',
      dishName: '大盘鸡拌面',
      styleLabel: '苏轼体',
      quote: '大盘如海，宽面作舟，鸡块敦厚而土豆绵软。虽午时排队如长龙，然一箸入口，便觉人间烟火不过如此！',
      likes: 94,
      radar: { price: 9, fullness: 10, queue: 8, shake: 2, risk: 2 },
    },
    {
      id: 'roast-bjtu-4',
      canteenId: 'canteen_xuehuo',
      canteenName: '学活食堂',
      dishName: '西红柿炒蛋',
      styleLabel: '甄嬛体',
      quote: '对不起，臣妾觉得此菜甚是稀奇。阿姨玉手一抖，鸡蛋便如落花般散尽，只余满盘红汤，倒显得臣妾不配吃蛋了。',
      likes: 83,
      radar: { price: 7, fullness: 6, queue: 5, shake: 9, risk: 7 },
    },
    {
      id: 'roast-bjtu-5',
      canteenId: 'canteen_one',
      canteenName: '一食堂',
      dishName: '早八牛肉拉面',
      styleLabel: '说明书体',
      quote: '【品名】早八续航热汤面；【规格】面条足量、牛肉片厚度约 0.3mm；【功效】7:50 饮下热汤可迅速重启早八受损大脑。',
      likes: 76,
      radar: { price: 9, fullness: 8, queue: 4, shake: 4, risk: 2 },
    },
  ],
  pku: [
    {
      id: 'roast-pku-1',
      canteenId: 'canteen_nongyuan',
      canteenName: '农园食堂',
      dishName: '香锅窗口',
      styleLabel: '虎扑体',
      quote: '下课晚走五分钟，队伍直接从二楼拐到一楼，但端上桌那一刻还是真香，兄弟们冲就完了！',
      likes: 112,
      radar: { price: 7, fullness: 9, queue: 10, shake: 5, risk: 4 },
    },
    {
      id: 'roast-pku-2',
      canteenId: 'canteen_jiayuan',
      canteenName: '家园食堂',
      dishName: '铁板烤肉饭',
      styleLabel: '鲁迅体',
      quote: '排队的人大约的确是极多的，但铁板滋滋作响、香气扑鼻，让人忍不住再等上十分钟。',
      likes: 89,
      radar: { price: 8, fullness: 9, queue: 8, shake: 3, risk: 3 },
    },
  ],
  community: [
    {
      id: 'roast-com-1',
      canteenId: 'canteen_community',
      canteenName: '便民社区食堂',
      dishName: '招牌红烧排骨',
      styleLabel: '邻里种草',
      quote: '味道很家常不咸不腻，分量也实在，就是晚去十分钟排骨就光盘了，街坊们记得早点去打！',
      likes: 92,
      radar: { price: 9, fullness: 8, queue: 7, shake: 3, risk: 2 },
    },
    {
      id: 'roast-com-2',
      canteenId: 'canteen_noodle',
      canteenName: '街角刀削面',
      dishName: '油泼辣子面',
      styleLabel: '胡同大爷',
      quote: '嚯，这面条真筋道！辣子泼得倍儿香，加班回来炫这么一碗那叫一个舒坦，就是蒜味后劲儿大。',
      likes: 78,
      radar: { price: 8, fullness: 9, queue: 5, shake: 2, risk: 3 },
    },
    {
      id: 'roast-com-3',
      canteenId: 'canteen_conv',
      canteenName: '24h 便利店',
      dishName: '深夜关东煮',
      styleLabel: '张爱玲体',
      quote: '凌晨一点的便利店亮着惨白的光，萝卜煮得透亮暖胃，结账时却发现三串鱼丸吃出了正餐的体面与苍凉。',
      likes: 65,
      radar: { price: 5, fullness: 6, queue: 2, shake: 4, risk: 6 },
    },
  ],
}

const TABS = [
  { id: 'hot', label: '🔥 综合热榜', Icon: Flame },
  { id: 'risk', label: '🖤 黑榜避坑', Icon: AlertTriangle },
  { id: 'value', label: '❤️ 红榜好评', Icon: Trophy },
]

/**
 * 表世界 · 现实生活红黑榜（支持全校总榜，也支持按 filterCanteenId 按地点聚合展示）
 */
export default function RoastLeaderboard({ onPickCanteen, inDrawer = false, onClose, filterCanteenId = '', filterCanteenName = '' }) {
  const logs = useFoodStore(s => s.logs)
  const flowerBalance = useEmotionStore(s => s.flowerBalance)
  const dailyFreeFlowerDate = useEmotionStore(s => s.dailyFreeFlowerDate)
  const spendFlower = useEmotionStore(s => s.spendFlower)
  const setGardenOpen = useWorldStore(s => s.setGardenOpen)
  const freeLeft = dailyFreeFlowerDate === getTodayDateKey() ? 0 : 1
  const gardenFlowers = Number(flowerBalance) || 0

  const [tab, setTab] = useState('hot')
  const [expanded, setExpanded] = useState(true)
  const [openQuotes, setOpenQuotes] = useState({})
  const [votes, setVotes] = useState(() => loadVotes())
  const [flowerTip, setFlowerTip] = useState(null)

  const toggleQuote = (id) => {
    setOpenQuotes(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleGiveFlower = (item) => {
    const res = spendFlower()
    if (!res.ok) {
      setFlowerTip({
        empty: true,
        text: '今日免费 1 朵已用完！去里世界 3D 花园养花即可收获更多花花送给喜欢的美食～',
      })
      return
    }
    setVotes((prev) => {
      const curr = typeof prev[item.id] === 'number' ? prev[item.id] : (prev[item.id] ? 1 : 0)
      const next = { ...prev, [item.id]: curr + 1 }
      try {
        localStorage.setItem(VOTES_KEY, JSON.stringify(next))
      } catch {
        // ignore storage quota
      }
      return next
    })
    setFlowerTip({
      empty: false,
      text: res.usedFree
        ? `🌸 已送出今日免费 1 朵花给「${item.canteenName} · ${item.dishName}」！`
        : `🌸 已消耗 1 朵里世界收获的花花送给「${item.canteenName} · ${item.dishName}」！`,
    })
    setTimeout(() => setFlowerTip(prev => (prev && !prev.empty ? null : prev)), 3200)
  }

  const rankedList = useMemo(() => {
    const seeds = SEED_ROASTS[SCENE_ID] || SEED_ROASTS.bjtu
    const userItems = (logs || []).map((log, idx) => ({
      id: `user-${log.id || idx}`,
      canteenId: log.canteenId,
      canteenName: log.canteenName || '烟火点',
      dishName: log.dishName || '今日特供',
      styleLabel: log.styleLabel || '文豪',
      quote: String(log.rewritten_text || log.review || '').trim(),
      likes: 18 + (idx % 5) * 3,
      radar: log.radar_data || { price: 6, fullness: 7, queue: 6, shake: 6, risk: 7 },
      isMine: true,
    }))

    let merged = [...userItems, ...seeds].map((item) => {
      const given = typeof votes[item.id] === 'number' ? votes[item.id] : (votes[item.id] ? 1 : 0)
      return {
        ...item,
        displayLikes: item.likes + given,
        voted: given > 0,
      }
    })

    if (filterCanteenId) {
      merged = merged.filter(
        item => item.canteenId === filterCanteenId || (filterCanteenName && item.canteenName === filterCanteenName)
      )
    }

    const limit = filterCanteenId ? 3 : 5
    if (tab === 'risk') {
      return merged.sort((a, b) => (b.radar?.risk || 0) - (a.radar?.risk || 0) || b.displayLikes - a.displayLikes).slice(0, limit)
    }
    if (tab === 'value') {
      return merged.sort((a, b) => (b.radar?.price || 0) - (a.radar?.price || 0) || b.displayLikes - a.displayLikes).slice(0, limit)
    }
    return merged.sort((a, b) => b.displayLikes - a.displayLikes).slice(0, limit)
  }, [logs, tab, votes, filterCanteenId, filterCanteenName])

  const rankBadge = (idx) => (idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`)

  return (
    <div className="rounded-xl border border-orange-400/25 bg-gradient-to-br from-orange-950/90 via-slate-950/92 to-amber-950/85 p-3 space-y-2.5 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => { if (!inDrawer) setExpanded(v => !v) }}
          className="flex-1 flex items-center gap-1.5 min-w-0 text-left"
        >
          <Trophy size={14} className="text-amber-300 shrink-0" />
          <span className="text-xs font-mono font-bold text-orange-200 truncate">
            {filterCanteenName ? `${filterCanteenName} · 红黑榜` : `${campus.shortName} · 现实生活红黑榜`}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300/90">
            {rankedList.length > 0 ? `TOP ${rankedList.length}` : '待首发'}
          </span>
        </button>
        {inDrawer ? (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-orange-300/70 hover:text-orange-100 hover:bg-orange-500/15 transition-colors"
            aria-label="收起吐槽排行榜"
          >
            <X size={15} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            className="p-0.5 text-orange-300/65 hover:text-orange-100"
            aria-label="折叠或展开排行榜"
          >
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      {(inDrawer || expanded) && (
        <>
          {/* 送花余额条（每日免费 1 朵 + 里世界 3D 花园收获） */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-pink-400/25 bg-pink-500/10 px-2.5 py-1.5 text-[10px] font-mono">
            <span className="text-pink-100">
              🌸 可送花花：今日免费 <strong className="text-amber-200">{freeLeft}</strong> 朵 + 里世界收获 <strong className="text-emerald-200">{gardenFlowers}</strong> 朵
            </span>
            <button
              type="button"
              onClick={() => {
                onClose?.()
                setGardenOpen(true)
              }}
              className="inline-flex items-center gap-1 text-emerald-200 hover:text-emerald-100 underline underline-offset-2"
            >
              <Sprout size={11} /> 去花园赚花花
            </button>
          </div>

          {flowerTip && (
            <div className={`rounded-lg px-2.5 py-1.5 text-[11px] font-mono flex items-center justify-between gap-2 ${
              flowerTip.empty
                ? 'border border-amber-400/45 bg-amber-500/15 text-amber-100'
                : 'border border-pink-400/40 bg-pink-500/15 text-pink-100'
            }`}>
              <span>{flowerTip.text}</span>
              {flowerTip.empty && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.()
                    setGardenOpen(true)
                  }}
                  className="shrink-0 px-2 py-0.5 rounded bg-emerald-500/30 border border-emerald-400/50 text-emerald-100 text-[10px] font-bold hover:bg-emerald-500/45"
                >
                  去养花 →
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-3 gap-1">
            {TABS.map(({ id, label, Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-mono border transition-colors ${
                    active
                      ? 'border-orange-400/70 bg-orange-500/25 text-orange-100 font-bold'
                      : 'border-orange-400/15 bg-black/25 text-orange-300/60 hover:text-orange-200'
                  }`}
                >
                  <Icon size={10} /> {label}
                </button>
              )
            })}
          </div>

          <div className={`space-y-2 ${inDrawer ? 'max-h-[54vh] overflow-y-auto pr-0.5' : ''}`}>
            {rankedList.length === 0 && (
              <p className="text-[11px] text-orange-200/65 text-center py-3 font-mono">
                这里还没有红黑榜点评，在下方写下第一条点评霸占榜首吧！
              </p>
            )}
            {rankedList.map((item, idx) => {
              const isLong = item.quote.length > 42
              const isOpen = Boolean(openQuotes[item.id])
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-orange-400/15 bg-black/35 p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-mono shrink-0">{rankBadge(idx)}</span>
                      <button
                        type="button"
                        onClick={() => item.canteenId && onPickCanteen?.(item.canteenId)}
                        className="text-xs font-bold text-orange-100 hover:text-amber-300 truncate inline-flex items-center gap-1 transition-colors"
                        title="点击选中并飞往该地点"
                      >
                        <MapPin size={10} className="text-orange-400 shrink-0" />
                        {item.canteenName} · {item.dishName}
                      </button>
                      {item.isMine && (
                        <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-cyan-500/20 text-cyan-200 shrink-0">
                          我的
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleGiveFlower(item)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border transition-colors ${
                        item.voted
                          ? 'border-pink-400/70 bg-pink-500/25 text-pink-100'
                          : 'border-orange-400/30 bg-orange-500/12 text-orange-100 hover:border-pink-400/60 hover:bg-pink-500/20'
                      }`}
                      title="送 1 朵花给这条点评（每日免费 1 朵，更多从里世界养花获得）"
                    >
                      🌸 送花 {item.displayLikes}
                    </button>
                  </div>

                  <div
                    onClick={() => isLong && toggleQuote(item.id)}
                    className={isLong ? 'cursor-pointer group' : ''}
                  >
                    <p
                      className={`text-[11px] text-orange-100/85 leading-relaxed whitespace-pre-wrap ${
                        isOpen ? '' : 'line-clamp-2'
                      }`}
                    >
                      “{item.quote}”
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleQuote(item.id)
                        }}
                        className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-mono text-amber-300/85 hover:text-amber-200 transition-colors"
                      >
                        {isOpen ? (
                          <>收起全文 <ChevronUp size={11} /></>
                        ) : (
                          <>展开完整评论 <ChevronDown size={11} /></>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-orange-300/55">
                    <span>{item.styleLabel}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-amber-300/85">性价比 {item.radar?.price ?? '-'}</span>
                      <span className={(item.radar?.risk || 0) >= 7 ? 'text-rose-300' : 'text-emerald-300/80'}>
                        踩雷率 {item.radar?.risk ?? '-'}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

/** 右侧悬浮按钮（位于音乐键正上方）+ 按里/表世界智能切换专属榜单（里世界：片区烟火战力 PK 榜；表世界：吐槽排行榜） */
export function RoastLeaderboardFab({ isMobile = false }) {
  const [open, setOpen] = useState(false)
  const [iconError, setIconError] = useState(false)
  const world = useWorldStore(s => s.world)
  const isGardenOpen = useWorldStore(s => s.isGardenOpen)
  const openOuterAtPlace = useWorldStore(s => s.openOuterAtPlace)

  useEffect(() => {
    const onOpenRank = () => setOpen(true)
    window.addEventListener('qf-open-rank', onOpenRank)
    return () => window.removeEventListener('qf-open-rank', onOpenRank)
  }, [])

  if (isGardenOpen) return null

  const isInner = world === 'inner'
  const fabLabel = isInner ? '片区烟火战力榜' : '吐槽排行榜'

  return (
    <div
      className="fixed z-[56] flex flex-col items-end gap-2 pointer-events-none"
      style={{
        right: 'max(12px, env(safe-area-inset-right))',
        bottom: isMobile
          ? 'max(18.5rem, calc(env(safe-area-inset-bottom) + 17.5rem))'
          : '76px',
      }}
    >
      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            key={world}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto w-[min(calc(100vw-24px),22rem)]"
          >
            {isInner ? (
              <EnergyBadgeBar inDrawer onClose={() => setOpen(false)} />
            ) : (
              <RoastLeaderboard
                inDrawer
                onClose={() => setOpen(false)}
                onPickCanteen={(canteenId) => {
                  openOuterAtPlace(canteenId)
                  setOpen(false)
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-label={open ? `收起${fabLabel}` : `打开${fabLabel}`}
        title={fabLabel}
        className={`pointer-events-auto w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg overflow-hidden ${
          open
            ? (isInner
                ? 'border border-cyan-300/80 bg-cyan-600/85 text-white shadow-[0_0_18px_rgba(15,240,252,0.45)]'
                : 'border border-amber-300/80 bg-orange-600/85 text-white shadow-[0_0_18px_rgba(255,107,53,0.45)]')
            : 'hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80'
        }`}
      >
        {open ? (
          <ChevronDown size={20} />
        ) : iconError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950/90 border border-amber-300/65 rounded-full text-amber-300">
            <Trophy size={16} />
            <span className="text-[9px] font-mono leading-none mt-0.5">榜单</span>
          </div>
        ) : (
          <img
            src="/roast-rank-icon.png"
            alt={fabLabel}
            width={48}
            height={48}
            onError={() => setIconError(true)}
            draggable={false}
            className="w-12 h-12 rounded-full object-cover select-none"
          />
        )}
      </button>
    </div>
  )
}
