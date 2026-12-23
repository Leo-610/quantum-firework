/** 北京海淀 · 北下关社区示范配置（GCJ-02，面向城市社区居民的情绪与烟火空间） */

const COUNSELING = {
  id: 'psych_center',
  name: '社区心理服务站 · 公益热线',
  type: 'counseling',
  poiKeywords: [
    '北下关街道社区服务中心',
    '社区心理咨询室',
    '北下关社区卫生服务中心',
  ],
  lng: 116.34821,
  lat: 39.95248,
  accentColor: '#6ee7b7',
  info: {
    org: '北下关街道社会心理服务站 / 全国心理援助热线',
    building: '社区党群与便民服务中心',
    audience: '面向社区全体居民（通勤青年、老年人、家庭照护者等）公益开放',
    service: '提供公益心理疏导、社区社工陪伴及 24 小时危机干预热线转介',
    address: '北京市海淀区交大东路片区 北下关街道社会心理服务站',
    studentPhone: '12356',
    studentPhoneLabel: '全国统一心理援助热线（24小时公益）',
    staffPhone: '010-82951332',
    staffPhoneLabel: '北京心理危机研究与干预中心热线',
    hours: '公益热线 24 小时接听；社区服务站请以街道公示时间为准',
  },
  tags: ['社区公益', '12356热线', '全龄友好'],
}

export default {
  id: 'community',
  sceneType: 'community',
  name: '北下关社区（示范）',
  shortName: '北下关社区',
  englishName: 'Beixiaguan Community',
  englishShort: 'COMMUNITY',
  siteUrl: 'https://bjtu.app/?scene=community',
  mapCanvasText: 'HOME',
  heritageLabel: '街区记忆',
  weatherLabel: '海淀',
  outerPlaceLabel: '选择社区烟火点',
  supportToggleLabel: '专业心理支持 · 社区与公益热线',
  innerPlaceholder: '加班太累、独居孤单、家庭琐事、深夜睡不着...\n任何心事，这里都接住。（Ctrl+Enter 发送）',
  innerPlaceholderMobile: '加班太累、独居孤单、深夜睡不着… 任何心事，这里都接住。',

  map: {
    center: [116.3478, 39.9516],
    zoom: 16.8,
    pitch: 52,
    rotation: -8,
    radius: 1000,
  },

  assets: {
    badge: '/bjtu-badge.png',
    badgeWhite: '/bjtu-badge-white.png',
    wordmark: '/bjtu-wordmark.png',
    wordmarkLight: '/bjtu-wordmark-light.png',
  },

  shareMeta: {
    title: '量子烟火 · 社区双模态情感与烟火空间',
    shortTitle: '量子烟火 · 社区版',
    description:
      '面向城市社区的双模态情感与生活智能体：里世界匿迹倾诉、安放情绪、直连社区心理服务与 12356 热线；表世界记录社区食堂、菜市场与街角小馆的烟火日常。',
    keywords: '社区心理,量子烟火,社区食堂,12356,AI陪伴,里世界,表世界',
  },

  bootPhases: {
    map: '加载社区 3D 街区地图…',
    calibrate: '校准社区公园 · 便民食堂 · 心理服务站坐标…',
  },

  innerLocations: [
    { id: 'park', name: '社区公园', gardenAlias: null },
    { id: 'community_lib', name: '社区图书馆', gardenAlias: null },
    { id: 'conv_store', name: '24h便利店', gardenAlias: null },
    { id: 'metro', name: '地铁口', gardenAlias: null },
    { id: 'corner_bench', name: '街角长椅', gardenAlias: null },
    { id: 'home', name: '小区家中', gardenAlias: null },
  ],

  canteens: [
    { id: 'community_canteen', name: '社区食堂', desc: '老年助餐与邻里简餐，干净实惠' },
    { id: 'street_market', name: '便民菜市场', desc: '清晨烟火气，蔬果熟食齐全' },
    { id: 'corner_noodle', name: '街角小馆', desc: '下班路上的热汤面与家常菜' },
  ],

  emotionLocationMap: {
    社区公园: '社区公园的晚风吹过树梢，散步的人们擦肩而过，你也值得在这里慢下来喘口气。',
    社区图书馆: '社区图书馆的台灯安安静静地亮着，不分年龄和身份，每个人都能在这里暂时躲一躲。',
    '24h便利店': '深夜 24 小时便利店的暖光从不打烊，一碗热关东煮和一句欢迎光临，也是城市的温柔。',
    地铁口: '早晚高峰的地铁口人潮汹涌，但走出闸机那一刻，你正在回到属于自己的生活。',
    街角长椅: '街角长椅听过太多通话与沉默，坐下来歇五分钟，再决定要不要继续赶路。',
    小区家中: '万家灯火里有一盏属于你，关上门，不必扮演任何角色，允许自己只是累了。',
  },

  landmarks: [
    {
      id: 'community_canteen', name: '社区食堂', type: 'canteen',
      poiKeywords: ['北下关社区食堂', '交大东路社区餐厅'],
      lng: 116.34695, lat: 39.95192,
    },
    {
      id: 'street_market', name: '便民菜市场', type: 'canteen',
      poiKeywords: ['大柳树菜市场', '交大东路便民市场'],
      lng: 116.34935, lat: 39.95065,
    },
    {
      id: 'corner_noodle', name: '街角小馆', type: 'canteen',
      poiKeywords: ['交大东路餐馆', '北下关美食'],
      lng: 116.34615, lat: 39.95045,
    },
    {
      id: 'park', name: '社区公园', type: 'outdoor',
      poiKeywords: ['北下关社区公园', '街心公园'],
      lng: 116.34895, lat: 39.95295,
    },
    {
      id: 'community_lib', name: '社区图书馆', type: 'academic',
      poiKeywords: ['北下关街道图书馆', '社区阅览室'],
      lng: 116.34745, lat: 39.95275,
    },
    {
      id: 'conv_store', name: '24h便利店', type: 'academic',
      poiKeywords: ['交大东路便利店', '24小时便利店'],
      lng: 116.34585, lat: 39.95142,
    },
    {
      id: 'metro', name: '地铁口', type: 'outdoor',
      poiKeywords: ['大钟寺地铁站', '西直门地铁站'],
      lng: 116.35045, lat: 39.95135,
    },
    {
      id: 'corner_bench', name: '街角长椅', type: 'outdoor',
      poiKeywords: ['交大东路步行街'],
      lng: 116.34715, lat: 39.95095,
    },
    {
      id: 'home', name: '小区家中', type: 'dorm',
      poiKeywords: ['交大东路社区', '北下关小区'],
      lng: 116.34835, lat: 39.95025,
    },
    {
      id: 'heritage_plaza', name: '社区文化广场', type: 'heritage',
      poiKeywords: ['北下关文化广场'],
      lng: 116.34795, lat: 39.95175,
      story: {
        title: '街区里的“附近”',
        summary: '清晨的太极、傍晚的遛弯与孩童的笑声，让钢筋水泥的街区重新有了邻里温度。',
        relation: '连接高校周边与老旧小区，是不同年龄层居民共享的日常客厅。',
        legacy: '在快节奏城市中重建温柔的“附近性”与互助感。',
      },
      tags: ['邻里共享', '社区记忆', '城市温度'],
    },
    COUNSELING,
  ],
}
