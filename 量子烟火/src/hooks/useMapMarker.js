import { useEffect, useRef, useCallback } from 'react'
import {
  CAMPUS_LANDMARKS,
  initAMap,
  addLandmarkMarkers,
  addEmotionPillar,
  addEmberMarkers,
  addFireworkBurst,
  highlightGardenZone,
  addHeatmapLayer,
  flyTo,
  enableCoordPicker,
  setWorldStyle,
  applyWeatherToMap,
  WORLD_STYLES,
} from '../api/amap'
import { useWorldStore } from '../store/worldStore'
import { useEmotionStore } from '../store/emotionStore'
import { useWeatherStore } from '../store/weatherStore'
import { useIsMobile } from './useMediaQuery'

/** 地图初始化与地标管理 Hook */
export function useMap(containerId) {
  const mapRef = useRef(null)
  const buildingsRef = useRef(null)
  const markersRef = useRef([])
  const heatmapRef = useRef(null)
  const pillarsRef = useRef(new Map())
  const embersRef = useRef([])
  const gardenZoneRef = useRef([])
  const coordPickerOffRef = useRef(null)

  const setMapInstance = useWorldStore(s => s.setMapInstance)
  const setSelectedLandmark = useWorldStore(s => s.setSelectedLandmark)
  const world = useWorldStore(s => s.world)
  const heatmapData = useEmotionStore(s => s.heatmapData)
  const plants = useEmotionStore(s => s.plants)
  const weatherTheme = useWeatherStore(s => s.theme)
  const isMobile = useIsMobile()

  useEffect(() => {
    if (mapRef.current) return

    initAMap(containerId)
      .then(({ map, buildings }) => {
        mapRef.current = map
        buildingsRef.current = buildings
        setMapInstance(map)

        // 使用硬编码坐标添加标记
        const addMarkers = (landmarks) => {
          // 清除旧标记
          markersRef.current.forEach(({ marker, label }) => {
            map.remove(marker)
            map.remove(label)
          })
          markersRef.current = addLandmarkMarkers(map, landmarks, (landmark) => {
            setSelectedLandmark(landmark)
            flyTo(map, { lng: landmark.lng, lat: landmark.lat })
          })
        }

        // 直接使用硬编码坐标渲染
        addMarkers(CAMPUS_LANDMARKS)
        console.log('✅ 使用硬编码地标坐标')

        // 开发模式：挂载坐标拾取工具到 window
        window.__qf_enableCoordPicker = () => {
          if (coordPickerOffRef.current) {
            coordPickerOffRef.current()
            coordPickerOffRef.current = null
            console.log('🗺️ 坐标拾取模式已关闭')
          } else {
            coordPickerOffRef.current = enableCoordPicker(map)
          }
        }
        console.log('💡 提示：在控制台输入 window.__qf_enableCoordPicker() 开启坐标拾取工具')
      })
      .catch(err => {
        console.warn('地图初始化失败（Key 未配置或网络问题）:', err.message)
      })

    return () => {
      coordPickerOffRef.current?.()
      mapRef.current?.destroy()
      mapRef.current = null
      buildingsRef.current = null
    }
  }, [containerId])

  // 世界切换 → 销毁旧 Buildings、重建新的，更新 buildingsRef
  useEffect(() => {
    if (!mapRef.current || !buildingsRef.current) return
    buildingsRef.current = setWorldStyle(mapRef.current, buildingsRef.current, world)
  }, [world])

  // 量子纠缠：切入表世界时，在里世界曾种下植物的坐标点亮「烟火余烬」
  useEffect(() => {
    if (!mapRef.current) return
    if (embersRef.current.length > 0) {
      mapRef.current.remove(embersRef.current)
      embersRef.current = []
    }
    if (world === 'outer' && plants.length > 0) {
      embersRef.current = addEmberMarkers(mapRef.current, plants, (plant) => {
        flyTo(mapRef.current, { lng: plant.lng, lat: plant.lat, zoom: 18.2, pitch: 58 })
      })
    }
  }, [world, plants])

  // 实况天气 → 地图 pitch 微调（移动端跳过）
  useEffect(() => {
    if (!mapRef.current || isMobile) return
    applyWeatherToMap(mapRef.current, weatherTheme, { isMobile })
  }, [weatherTheme, isMobile])

  // 热力图数据更新（支持清空）
  useEffect(() => {
    if (!mapRef.current) return
    if (heatmapData.length === 0) {
      if (heatmapRef.current) {
        heatmapRef.current.setDataSet({ data: [], max: 10 })
      }
      return
    }
    if (heatmapRef.current) {
      heatmapRef.current.setDataSet({ data: heatmapData, max: 10 })
    } else {
      heatmapRef.current = addHeatmapLayer(mapRef.current, heatmapData)
    }
  }, [heatmapData])

  // 种植情绪植物光柱
  const plantEmotion = useCallback(({ id, lng, lat, color }) => {
    if (!mapRef.current) return
    if (typeof lng !== 'number' || typeof lat !== 'number') return
    const elements = addEmotionPillar(mapRef.current, { lng, lat, color })
    const key = id ?? `${lng},${lat},${Date.now()}`
    pillarsRef.current.set(key, elements)
    flyTo(mapRef.current, { lng, lat, zoom: 18.5, pitch: 65 })
  }, [])

  // 移除单条情绪植物光柱
  const removeEmotionPillar = useCallback((id) => {
    if (!mapRef.current || id == null) return
    const elements = pillarsRef.current.get(id)
    if (elements && elements.length > 0) {
      mapRef.current.remove(elements)
      pillarsRef.current.delete(id)
    }
  }, [])

  // 清空所有情绪植物光柱
  const clearEmotionPillars = useCallback(() => {
    if (!mapRef.current) return
    pillarsRef.current.forEach((elements) => {
      if (elements && elements.length > 0) {
        mapRef.current.remove(elements)
      }
    })
    pillarsRef.current.clear()
  }, [])

  // 电子喇叭绽放量子烟火
  const launchFirework = useCallback(({ lng, lat, power = 70 }) => {
    if (!mapRef.current) return
    if (typeof lng !== 'number' || typeof lat !== 'number') return
    addFireworkBurst(mapRef.current, { lng, lat, power })
  }, [])

  // 点亮并飞往「秘密情绪花圃」
  const highlightGarden = useCallback(({ lng, lat, title, count }) => {
    if (!mapRef.current) return false
    if (typeof lng !== 'number' || typeof lat !== 'number') return false
    if (gardenZoneRef.current.length > 0) {
      try {
        mapRef.current.remove(gardenZoneRef.current)
      } catch {
        // ignore
      }
      gardenZoneRef.current = []
    }
    gardenZoneRef.current = highlightGardenZone(mapRef.current, { lng, lat, title, count })
    return true
  }, [])

  return { mapRef, buildingsRef, plantEmotion, removeEmotionPillar, clearEmotionPillars, launchFirework, highlightGarden }
}
