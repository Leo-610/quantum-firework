/**
 * 北京海淀 · 北下关 / 明光村社区示范配置
 * 所有坐标均为实测 GCJ-02 坐标（对齐高德底图真实建筑、公园、商街与社区服务点）
 */

const COUNSELING = {
  id: 'psych_center',
  name: '北下关社区服务与公益热线',
  type: 'counseling',
  poiKeywords: [
    '北下关地区综合治理办公室',
    '北下关街道社区服务中心',
    '北下关街道社会心理服务站',
  ],
  lng: 116.349958,
  lat: 39.948844,
  accentColor: '#6ee7b7',
  info: {
    org: '北下关街道社区服务片区 / 全国心理援助热线',
    building: '北下关地区综合治理与便民服务片区（交大东路南段）',
    audience: '面向社区全体居民（通勤青年、老年人、家庭照护者等）公益开放',
    service: '提供公益心理疏导、社区社工陪伴及 24 小时危机干预热线转介',
    address: '北京市海淀区交大东路52号院东侧 北下关地区综合服务片区',
    studentPhone: '12356',
    studentPhoneLabel: '全国统一心理援助热线（24小时公益）',
    staffPhone: '010-82951332',
    staffPhoneLabel: '北京心理危机研究与干预中心热线',
    hours: '公益热线 24 小时接听；社区线下服务以街道公示时间为准',
  },
  tags: ['社区公益', '12356热线', '全龄友好'],
}

export default {
  id: 'community',
  sceneType: 'community',
  name: '北下关·明光村社区（示范）',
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
    // 聚焦北下关·明光村真实居民社区片区（含元大都公园、京张铁路遗址公园、明光村小区、枫蓝国际商街）
    center: [116.3522, 39.9548],
    zoom: 16.2,
    pitch: 50,
    rotation: -6,
    radius: 1200,
  },

  assets: {
    badge: '/bjtu-badge.png',
    badgeWhite: '/bjtu-badge-white.png',
    wordmark: '/bjtu-wordmark.png',
    wordmarkLight: '/bjtu-wordmark-light.png',
  },

  shareMeta: {
    title: '量子烟火 · 北下关社区双模态情感与烟火空间',
    shortTitle: '量子烟火 · 社区版',
    description:
      '面向北京海淀北下关与明光村社区的双模态情感智能体：里世界匿迹倾诉、安放情绪、直连社区服务与 12356 热线；表世界记录明光村社区便民餐饮与商街烟火日常。',
    keywords: '社区心理,北下关社区,明光村,量子烟火,12356,AI陪伴,里世界,表世界',
  },

  bootPhases: {
    map: '加载北下关·明光村 3D 社区地图…',
    calibrate: '校准元大都公园 · 明光村 · 社区服务点坐标…',
  },

  innerLocations: [
    { id: 'park', name: '元大都公园', gardenAlias: null },
    { id: 'railway_park', name: '京张遗址公园', gardenAlias: null },
    { id: 'conv_store', name: '全时便利店', gardenAlias: null },
    { id: 'cafe', name: '枫蓝咖啡角', gardenAlias: null },
    { id: 'station', name: '北京北站', gardenAlias: null },
    { id: 'home', name: '明光村小区', gardenAlias: null },
  ],

  canteens: [
    { id: 'canteen_qingfeng', name: '庆丰包子铺', desc: '明光村北侧，社区经典早餐简餐' },
    { id: 'canteen_wumei', name: '物美生鲜超市', desc: '明光村便民买菜与日用采购点' },
    { id: 'canteen_chuan', name: '川渝小馆', desc: '明光村社区东侧，下班路上的热腾家常菜' },
  ],

  emotionLocationMap: {
    元大都公园: '元大都城垣遗址公园的晚风穿过银杏与城墙旧址，散步的人们擦肩而过，你也值得在这里慢下来喘口气。',
    京张遗址公园: '京张铁路遗址公园的步道笔直安静，百年铁轨见证过无数次出发与抵达，坐下来歇五分钟再走吧。',
    全时便利店: '明光村深夜亮着暖光的便利店从不打烊，一杯热饮和一句欢迎光临，也是城市的温柔。',
    枫蓝咖啡角: '枫蓝国际街角的咖啡香混着下班人潮，给自己留出二十分钟，什么也不想，只听音乐。',
    北京北站: '北京北站与西直门通勤圈总是步履匆匆，但走出站台那一刻，你正在回到属于自己的生活。',
    明光村小区: '明光村万家灯火里有一盏属于你，关上门，不必扮演任何角色，允许自己只是累了。',
  },

  landmarks: [
    {
      id: 'canteen_qingfeng', name: '庆丰包子铺', type: 'canteen',
      poiKeywords: ['庆丰包子铺 明光村', '庆丰包子铺'],
      lng: 116.350808, lat: 39.958347,
    },
    {
      id: 'canteen_wumei', name: '物美生鲜超市', type: 'canteen',
      poiKeywords: ['物美超市 明光村', '物美'],
      lng: 116.352770, lat: 39.958419,
    },
    {
      id: 'canteen_chuan', name: '川渝小馆', type: 'canteen',
      poiKeywords: ['川渝小馆 明光村'],
      lng: 116.354710, lat: 39.955357,
    },
    {
      id: 'park', name: '元大都公园', type: 'outdoor',
      poiKeywords: ['元大都公园明光村小区处', '元大都城垣遗址公园'],
      lng: 116.354236, lat: 39.957620,
    },
    {
      id: 'railway_park', name: '京张遗址公园', type: 'outdoor',
      poiKeywords: ['京张铁路遗址公园二期', '京张铁路遗址公园'],
      lng: 116.347825, lat: 39.957087,
    },
    {
      id: 'conv_store', name: '全时便利店', type: 'academic',
      poiKeywords: ['全时便利店 明光村'],
      lng: 116.352897, lat: 39.958424,
    },
    {
      id: 'cafe', name: '枫蓝咖啡角', type: 'academic',
      poiKeywords: ['星巴克 枫蓝国际', '枫蓝国际'],
      lng: 116.356106, lat: 39.953340,
    },
    {
      id: 'station', name: '北京北站', type: 'outdoor',
      poiKeywords: ['北京北站', '西直门站'],
      lng: 116.352366, lat: 39.947253,
    },
    {
      id: 'home', name: '明光村小区', type: 'dorm',
      poiKeywords: ['明光村小区', '明光村'],
      lng: 116.353456, lat: 39.955748,
    },
    {
      id: 'heritage_yuandadu', name: '元大都城垣遗址', type: 'heritage',
      poiKeywords: ['元大都城垣遗址公园'],
      lng: 116.353937, lat: 39.958834,
      story: {
        title: '城垣绿带里的“附近”',
        summary: '沿小月河展开的元大都城垣遗址公园，是明光村与北下关居民晨练、遛弯、纳凉的共享客厅。',
        relation: '把七百年前的古城墙遗址，变成了今天全年龄段邻里共享的日常公园。',
        legacy: '在快节奏都市中保留一处可步行抵达的松弛感与邻里温度。',
      },
      tags: ['社区绿肺', '邻里共享', '城市记忆'],
    },
    {
      id: 'heritage_jingzhang', name: '京张铁路遗址步道', type: 'heritage',
      poiKeywords: ['京张铁路遗址公园二期'],
      lng: 116.347825, lat: 39.957087,
      story: {
        title: '从百年铁轨到社区慢行公园',
        summary: '昔日京张铁路线如今化身为贯通海淀居民区的线性绿道与慢行公园。',
        relation: '一端连着北交大与詹天佑的工程记忆，一端连着周边社区居民每天的散步与通勤。',
        legacy: '让历史工程遗产真正融入普通人的社区烟火。',
      },
      tags: ['京张记忆', '社区步道', '校社融合'],
    },
    COUNSELING,
  ],
}
