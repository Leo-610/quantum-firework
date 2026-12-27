import React, { useMemo, useState } from 'react'
import { Flame, Trophy, AlertTriangle, ThumbsUp, MapPin, ChevronDown } from 'lucide-react'
import { campus, SCENE_ID } from '../../config/campus'
import { useFoodStore } from '../../store/foodStore'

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
      styleLabel: '虎扑JR',
      quote: '打开盒盖一看纯纯“肥肉艺术展”，瘦肉处于失联状态，建议改名“红烧高血脂”。',
      likes: 128,
      radar: { price: 4, fullness: 7, queue: 6, shake: 8, risk: 9 },
    },
    {
      id: 'roast-bjtu-2',
      canteenId: 'canteen_one',
      canteenName: '一食堂',
      dishName: '麻辣香锅',
      styleLabel: '鲁迅体',
      quote: '我横竖睡不着，仔细看了半夜小票，才从字缝里看出字来，满本都写着“藕片三十八”。',
      likes: 106,
      radar: { price: 5, fullness: 9, queue: 9, shake: 6, risk: 6 },
    },
    {
      id: 'roast-bjtu-3',
      canteenId: 'canteen_muslim',
      canteenName: '清真食堂',
      dishName: '大盘鸡拌面',
      styleLabel: '东北老铁',
      quote: '这一大盘子端上来老实在了！土豆绵软鸡肉管够，唯一缺点是中午排队排到怀疑人生。',
      likes: 94,
      radar: { price: 9, fullness: 10, queue: 8, shake: 2, risk: 2 },
    },
    {
      id: 'roast-bjtu-4',
      canteenId: 'canteen_xuehuo',
      canteenName: '学活食堂',
      dishName: '西红柿炒蛋',
      styleLabel: '古风侠客',
      quote: '一勺挥出，鸡蛋如流星坠落，唯余漫天汤汁与两块孤独的番茄在碗中相望。',
      likes: 83,
      radar: { price: 7, fullness: 6, queue: 5, shake: 9, risk: 7 },
    },
    {
      id: 'roast-bjtu-5',
      canteenId: 'canteen_one',
      canteenName: '一食堂',
      dishName: '早八牛肉拉面',
      styleLabel: '米其林',
      quote: '清晨七点五十的一碗热汤，葱花与薄如蝉翼的牛肉达成微妙平衡，唤醒沉睡灵魂。',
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
      styleLabel: '虎扑JR',
      quote: '下课晚走五分钟，队伍直接从二楼拐到一楼，但端上桌那一刻还是真香。',
      likes: 112,
      radar: { price: 7, fullness: 9, queue: 10, shake: 5, risk: 4 },
    },
    {
      id: 'roast-pku-2',
      canteenId: 'canteen_jiayuan',
      canteenName: '家园食堂',
      dishName: '铁板烤肉饭',
      styleLabel: '鲁迅体',
      quote: '排队的人大约的确是极多的，但香气扑鼻，让人忍不住再等十分钟。',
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
      styleLabel: '热心邻居',
      quote: '味道很家常不咸不腻，就是晚去十分钟排骨就光盘了，手慢无！',
      likes: 92,
      radar: { price: 9, fullness: 8, queue: 7, shake: 3, risk: 2 },
    },
    {
      id: 'roast-com-2',
      canteenId: 'canteen_noodle',
      canteenName: '街角刀削面',
      dishName: '油泼辣子面',
      styleLabel: '虎扑JR',
      quote: '面条筋道辣子巨香，加班回来炫一碗满血复活，就是蒜味后劲太大。',
      likes: 78,
      radar: { price: 8, fullness: 9, queue: 5, shake: 2, risk: 3 },
    },
    {
      id: 'roast-com-3',
      canteenId: 'canteen_conv',
      canteenName: '24h 便利店',
      dishName: '深夜关东煮',
      styleLabel: '文艺青年',
      quote: '萝卜煮得透亮暖胃，但凌晨一点结账时发现三串鱼丸吃出了正餐的仪式感。',
      likes: 65,
      radar: { price: 5, fullness: 6, queue: 2, shake: 4, risk: 6 },
    },
  ],
}

const TABS = [
  { id: 'hot', label: '热梗榜', Icon: Flame },
  { id: 'risk', label: '避坑踩雷', Icon: AlertTriangle },
  { id: 'value', label: '性价比红榜', Icon: Trophy },
]

/**
 * 表世界 · 吐槽排行榜（自动融合用户真实吐槽记录 + 场景热梗榜）
 */
export default function RoastLeaderboard({ onPickCanteen }) {
  const logs = useFoodStore(s => s.logs)
  const [tab, setTab] = useState('hot')
  const [expanded, setExpanded] = useState(true)
  const [votes, setVotes] = useState(() => loadVotes())

  const handleVote = (id) => {
    setVotes((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      try {
        localStorage.setItem(VOTES_KEY, JSON.stringify(next))
      } catch {
        // ignore storage quota
      }
      return next
    })
  }

  const rankedList = useMemo(() => {
    const seeds = SEED_ROASTS[SCENE_ID] || SEED_ROASTS.bjtu
    const userItems = (logs || []).map((log, idx) => ({
      id: `user-${log.id || idx}`,
      canteenId: log.canteenId,
      canteenName: log.canteenName || '烟火点',
      dishName: log.dishName || '今日特供',
      styleLabel: log.styleLabel || '文豪',
      quote: (log.rewritten_text || log.review || '').slice(0, 62),
      likes: 18 + (idx % 5) * 3,
      radar: log.radar_data || { price: 6, fullness: 7, queue: 6, shake: 6, risk: 7 },
      isMine: true,
    }))

    const merged = [...userItems, ...seeds].map((item) => ({
      ...item,
      displayLikes: item.likes + (votes[item.id] ? 1 : 0),
      voted: Boolean(votes[item.id]),
    }))

    if (tab === 'risk') {
      return merged.sort((a, b) => (b.radar?.risk || 0) - (a.radar?.risk || 0) || b.displayLikes - a.displayLikes).slice(0, 5)
    }
    if (tab === 'value') {
      return merged.sort((a, b) => (b.radar?.price || 0) - (a.radar?.price || 0) || b.displayLikes - a.displayLikes).slice(0, 5)
    }
    return merged.sort((a, b) => b.displayLikes - a.displayLikes).slice(0, 5)
  }, [logs, tab, votes])

  const rankBadge = (idx) => (idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`)

  return (
    <div className="rounded-xl border border-orange-400/25 bg-gradient-to-br from-orange-950/45 via-slate-950/75 to-amber-950/35 p-3 space-y-2.5">
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Trophy size={14} className="text-amber-300 shrink-0" />
          <span className="text-xs font-mono font-bold text-orange-200 truncate">
            {campus.shortName} · 吐槽排行榜
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300/90">
            TOP {rankedList.length}
          </span>
        </div>
        <ChevronDown
          size={14}
          className={`text-orange-300/65 shrink-0 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <>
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

          <div className="space-y-2">
            {rankedList.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-lg border border-orange-400/15 bg-black/30 p-2.5 space-y-1.5"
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
                    onClick={() => handleVote(item.id)}
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border transition-colors ${
                      item.voted
                        ? 'border-amber-400/65 bg-amber-500/25 text-amber-200'
                        : 'border-orange-400/25 bg-orange-500/10 text-orange-200/80 hover:border-orange-400/50'
                    }`}
                    title="同意这个吐槽"
                  >
                    <ThumbsUp size={10} /> {item.displayLikes}
                  </button>
                </div>

                <p className="text-[11px] text-orange-100/75 leading-relaxed line-clamp-2">
                  “{item.quote}”
                </p>

                <div className="flex items-center justify-between text-[10px] font-mono text-orange-300/55">
                  <span>{item.styleLabel}版</span>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-300/85">性价比 {item.radar?.price ?? '-'}</span>
                    <span className={(item.radar?.risk || 0) >= 7 ? 'text-rose-300' : 'text-emerald-300/80'}>
                      踩雷率 {item.radar?.risk ?? '-'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
