/** 情绪植物视觉资产映射（支持自定义 Nano Banana PNG 覆盖，默认使用高精度发光矢量图） */

export const PLANT_SPECIES = [
  {
    key: 'crystal',
    aliases: ['crystal', '水晶草', '紫晶簇', '海蓝晶', '月光石', '金曜石', '祖母绿'],
    name: '水晶草 · 晶簇',
    emotion: '焦虑 / 思索',
    color: '#9b72ff',
    desc: '压力凝结成微光晶体，提醒你：紧绷背后是认真。',
    image: '/plants/crystal.svg',
  },
  {
    key: 'flower',
    aliases: ['flower', '蓝色花', '月光花', '薰衣草', '彼岸花', '向日葵', '睡莲', '莲', '合欢', '满天星', '小雏菊'],
    name: '月光花 · 情绪花',
    emotion: '失落 / 温柔',
    color: '#ff9ec4',
    desc: '在低谷里静静绽放，允许自己柔软与难过。',
    image: '/plants/flower.svg',
  },
  {
    key: 'grass',
    aliases: ['grass', '迷雾藤', '忘忧草', '勿忘我', '苔藓', '四叶草', '幸运草', '深海水草', '蒲公英'],
    name: '迷雾藤 · 忘忧草',
    emotion: '迷茫 / 释怀',
    color: '#4ade80',
    desc: '不必急着看清终点，扎根当下就会长出方向。',
    image: '/plants/grass.svg',
  },
  {
    key: 'tree',
    aliases: ['tree', '赤焰树', '微光树', '白杨', '银杏', '垂柳', '罗汉松', '梧桐', '樱花', '松柏', '仙人掌'],
    name: '微光树 · 守望木',
    emotion: '坚韧 / 沉淀',
    color: '#34d399',
    desc: '在风里慢慢长出年轮，把走过的路变成力量。',
    image: '/plants/tree.svg',
  },
  {
    key: 'mushroom',
    aliases: ['mushroom', '云朵菇', '紫曜菇', '月光藜', '朝阳菇', '琥珀菌'],
    name: '云朵菇 · 夜光菌',
    emotion: '疲惫 / 休憩',
    color: '#fbbf24',
    desc: '像一团柔软的云，提醒你：累了就停下来歇一会儿。',
    image: '/plants/mushroom.svg',
  },
  {
    key: 'star',
    aliases: ['star', '星光草'],
    name: '星光草 · 跃迁穗',
    emotion: '欣喜 / 希望',
    color: '#38bdf8',
    desc: '收集生活中微小的确幸，在夜空里悄悄发亮。',
    image: '/plants/star.svg',
  },
]

export function resolvePlantVisual(plantType) {
  if (!plantType) return PLANT_SPECIES[1]
  const lower = String(plantType).toLowerCase()
  return (
    PLANT_SPECIES.find(sp => sp.key === lower || sp.aliases.some(a => lower.includes(a.toLowerCase()))) ||
    PLANT_SPECIES[1]
  )
}

/** 按成长阶段返回截然不同的植物插画：0 萌芽 → 1 抽枝含苞 → 2 华丽盛放 */
export function getPlantStageImage(plantType, growthStage = 2) {
  const stage = Number(growthStage)
  if (stage <= 0) return '/plants/stage0-sprout.svg'
  const visual = resolvePlantVisual(plantType)
  if (stage === 1) return `/plants/${visual.key}-bud.svg`
  return visual.image
}
