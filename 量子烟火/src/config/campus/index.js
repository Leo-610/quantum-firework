import bjtu from './bjtu.js'
import pku from './pku.js'
import community from './community.js'

const REGISTRY = { bjtu, pku, community }

export const AVAILABLE_SCENES = [
  { id: 'bjtu', label: '北交大校园', type: 'campus' },
  { id: 'community', label: '社区示范版', type: 'community' },
  { id: 'pku', label: '北大燕园', type: 'campus' },
]

function resolveSceneId() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const fromUrl = params.get('scene') || params.get('campus')
    if (fromUrl && REGISTRY[fromUrl]) return fromUrl
  }
  const raw = import.meta.env.VITE_CAMPUS || 'bjtu'
  return REGISTRY[raw] ? raw : 'bjtu'
}

export const CAMPUS_ID = resolveSceneId()
export const SCENE_ID = CAMPUS_ID
export const campus = REGISTRY[CAMPUS_ID]
export const scene = campus

export function switchScene(nextId) {
  if (typeof window === 'undefined' || !REGISTRY[nextId] || nextId === CAMPUS_ID) return
  const url = new URL(window.location.href)
  url.searchParams.set('scene', nextId)
  url.searchParams.delete('campus')
  window.location.href = url.toString()
}

export const CAMPUS_LANDMARKS = campus.landmarks
export const CAMPUS_MAP = campus.map
export const CAMPUS_INNER_LOCATIONS = campus.innerLocations
export const CAMPUS_CANTEENS = campus.canteens
export const CAMPUS_EMOTION_LOCATION_MAP = campus.emotionLocationMap

/** @deprecated 使用 CAMPUS_LANDMARKS */
export const BJTU_LANDMARKS = CAMPUS_LANDMARKS

export function getLandmarkById(id) {
  return campus.landmarks.find(lm => lm.id === id)
}

export function getLiveCoords(locationId) {
  const loc = campus.innerLocations.find(item => item.id === locationId)
  if (!loc) return null
  if (loc.gardenAlias) {
    const alias = getLandmarkById(loc.gardenAlias)
    if (alias) return { lng: alias.lng, lat: alias.lat }
  }
  const found = getLandmarkById(locationId)
  if (found) return { lng: found.lng, lat: found.lat }
  return null
}

export function getCounselingCenter() {
  return campus.landmarks.find(lm => lm.type === 'counseling')
}
