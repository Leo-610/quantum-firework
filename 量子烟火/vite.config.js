import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import bjtu from './src/config/campus/bjtu.js'
import pku from './src/config/campus/pku.js'

const CAMPUS = { bjtu, pku }

function campusHtmlPlugin(campus) {
  const badge = campus.assets.badgeWhite
  const wordmark = campus.assets.wordmarkLight
  const meta = campus.shareMeta
  const site = campus.siteUrl.replace(/\/$/, '')
  const ogImage = `${site}/og-image.png`

  return {
    name: 'campus-html',
    transformIndexHtml(html) {
      let next = html
        .replaceAll('/bjtu-badge-white.png', badge)
        .replaceAll('/bjtu-wordmark-light.png', wordmark)
        .replaceAll('北京交通大学智慧校园 Web 应用：里世界倾诉情绪、种植量子植物；表世界吐槽食堂、文豪改写、五维战力雷达。3D 校园地图 + Coze AI 双模态体验。', meta.description)
        .replaceAll('北京交通大学,北交大,量子烟火,智慧校园,AI,里世界,表世界', meta.keywords)
        .replaceAll('量子烟火 · 北交大智慧校园双模态智能体', meta.title)
        .replaceAll('里世界倾诉情绪、种植量子植物；表世界吐槽食堂、文豪改写、五维战力雷达。3D 北交大校园地图 + Coze AI。', meta.description)
        .replaceAll('里世界倾诉情绪 · 表世界吐槽美食 · 3D 北交大校园地图', meta.description)
        .replaceAll('量子烟火 · 北交大智慧校园双模态智能体封面', `${meta.title}封面`)
        .replaceAll('https://bjtu.app/', `${site}/`)
        .replaceAll('https://bjtu.app/og-image.png', ogImage)
        .replaceAll('alt="北京交通大学"', `alt="${campus.name}"`)
        .replaceAll('BEIJING JIAOTONG UNIVERSITY', campus.englishName.toUpperCase())

      // 交大字标 PNG 已含英文，避免启动屏重复一行
      if (campus.id === 'bjtu') {
        next = next.replace(/\s*<p class="qf-inline-splash__campus-en">[\s\S]*?<\/p>/, '')
      }
      return next
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const campusId = CAMPUS[env.VITE_CAMPUS] ? env.VITE_CAMPUS : 'bjtu'
  const campus = CAMPUS[campusId]

  return {
    plugins: [react(), campusHtmlPlugin(campus)],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('three')) return 'vendor-three'
            if (id.includes('echarts') || id.includes('zrender')) return 'vendor-echarts'
            if (id.includes('framer-motion')) return 'vendor-motion'
            if (id.includes('lucide-react')) return 'vendor-icons'
            if (id.includes('react') || id.includes('zustand') || id.includes('scheduler')) return 'vendor-react'
          },
        },
      },
    },
    define: {
      'import.meta.env.VITE_AMAP_KEY': JSON.stringify(env.VITE_AMAP_KEY || process.env.VITE_AMAP_KEY || ''),
      'import.meta.env.VITE_AMAP_SECURITY_CODE': JSON.stringify(env.VITE_AMAP_SECURITY_CODE || process.env.VITE_AMAP_SECURITY_CODE || ''),
    },
    server: {
      port: 5000,
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY || process.env.VITE_API_PROXY || 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  }
})
