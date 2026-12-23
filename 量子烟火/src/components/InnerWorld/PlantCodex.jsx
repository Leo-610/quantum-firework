import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookMarked, ChevronDown, Lock } from 'lucide-react'
import { useEmotionStore } from '../../store/emotionStore'

const CODEX_SPECIES = [
  {
    key: 'crystal',
    aliases: ['crystal', '紫晶簇', '海蓝晶', '月光石', '金曜石', '祖母绿'],
    name: '水晶草 · 晶簇',
    emoji: '💎',
    emotion: '焦虑 / 思索',
    color: '#9b72ff',
    desc: '压力凝结成微光晶体，提醒你：紧绷背后是认真。',
  },
  {
    key: 'flower',
    aliases: ['flower', '月光花', '薰衣草', '彼岸花', '向日葵', '睡莲', '莲', '合欢', '满天星', '小雏菊'],
    name: '月光花 · 情绪花',
    emoji: '🌸',
    emotion: '失落 / 温柔',
    color: '#ff9ec4',
    desc: '在低谷里静静绽放，允许自己柔软与难过。',
  },
  {
    key: 'grass',
    aliases: ['grass', '忘忧草', '勿忘我', '苔藓', '四叶草', '幸运草', '深海水草', '蒲公英'],
    name: '迷雾藤 · 忘忧草',
    emoji: '🌿',
    emotion: '迷茫 / 释怀',
    color: '#4ade80',
    desc: '不必急着看清终点，扎根当下就会长出方向。',
  },
  {
    key: 'tree',
    aliases: ['tree', '白杨', '银杏', '垂柳', '罗汉松', '梧桐', '樱花', '松柏', '仙人掌'],
    name: '微光树 · 守望木',
    emoji: '🌲',
    emotion: '坚韧 / 沉淀',
    color: '#34d399',
    desc: '在风里慢慢长出年轮，把走过的路变成力量。',
  },
  {
    key: 'mushroom',
    aliases: ['mushroom', '紫曜菇', '云朵菇', '月光藜', '朝阳菇', '琥珀菌'],
    name: '云朵菇 · 夜光菌',
    emoji: '🍄',
    emotion: '疲惫 / 休憩',
    color: '#fbbf24',
    desc: '像一团柔软的云，提醒你：累了就停下来歇一会儿。',
  },
  {
    key: 'star',
    aliases: ['star', '星光草'],
    name: '星光草 · 跃迁穗',
    emoji: '⭐',
    emotion: '欣喜 / 希望',
    color: '#38bdf8',
    desc: '收集生活中微小的确幸，在夜空里悄悄发亮。',
  },
]

function matchSpecies(plantType) {
  if (!plantType) return null
  const lower = String(plantType).toLowerCase()
  return CODEX_SPECIES.find(sp =>
    sp.key === lower || sp.aliases.some(a => lower.includes(a.toLowerCase()))
  )
}

/** 情绪植物图鉴（纯本机收集进度） */
export default function PlantCodex() {
  const plants = useEmotionStore(s => s.plants)
  const [open, setOpen] = useState(false)

  const stats = useMemo(() => {
    const counts = {}
    for (const p of plants) {
      const matched = matchSpecies(p.plantType)
      if (matched) {
        counts[matched.key] = (counts[matched.key] || 0) + 1
      }
    }
    const unlockedCount = Object.keys(counts).length
    return { counts, unlockedCount }
  }, [plants])

  return (
    <div className="glass-inner rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-mono text-cyan-400/70 hover:text-cyan-200 transition-colors"
      >
        <span className="inline-flex items-center gap-1.5">
          <BookMarked size={13} className="text-cyan-300" />
          情绪植物图鉴 · 已点亮 {stats.unlockedCount}/{CODEX_SPECIES.length}
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 grid grid-cols-2 gap-2">
              {CODEX_SPECIES.map(sp => {
                const count = stats.counts[sp.key] || 0
                const unlocked = count > 0
                return (
                  <div
                    key={sp.key}
                    className={`rounded-lg p-2.5 border transition-all ${
                      unlocked
                        ? 'bg-cyan-950/45 border-cyan-400/35'
                        : 'bg-black/25 border-white/10 opacity-55'
                    }`}
                    style={unlocked ? { boxShadow: `0 0 14px ${sp.color}22` } : undefined}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base leading-none">
                        {unlocked ? sp.emoji : <Lock size={13} className="text-cyan-300/40" />}
                      </span>
                      <span className="text-[10px] font-mono text-cyan-300/70">
                        {unlocked ? `×${count}` : '未解锁'}
                      </span>
                    </div>
                    <p
                      className="text-xs font-semibold mt-1.5 truncate"
                      style={{ color: unlocked ? sp.color : 'rgba(207,250,254,0.45)' }}
                    >
                      {sp.name}
                    </p>
                    <p className="text-[10px] font-mono text-cyan-200/50 mt-0.5">{sp.emotion}</p>
                    <p className="text-[10px] text-cyan-100/60 leading-snug mt-1">
                      {unlocked ? sp.desc : '倾诉对应心境即可点亮该图鉴'}
                    </p>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
