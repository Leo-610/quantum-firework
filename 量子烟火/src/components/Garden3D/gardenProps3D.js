/**
 * 量子烟火 · 精品级 3D 花圃与庭院建筑道具建模模块 v3.1
 * - 程序化 PBR 纹理与独立灰度凹凸贴图（石材、草编、原木、砂砾走道、深色耕作土）
 * - 9 座独立抬高方形种植箱（中央培土丘 + 浅色砌框 + 角榫 + 白色小砾石/嫩芽/草簇/育苗木标牌）
 * - 大块错缝砌石围墙 + 砂浆缝 + 压顶石 + 圆润角柱石球 + 石缝青苔草簇
 * - 田园木质藤蔓花架拱门（缠绕藤蔓 + 粉白蔷薇 + 垂坠暖光灯串）
 * - 精致草帽守护精灵雕像（草编纹理帽 + 8瓣立体向日葵 + 雕花金边底座）
 * - 飞檐翘角石灯笼、木质水桶与浇水壶道具、樱花/翠绿远景树、3D 飞舞蝴蝶
 */

import * as THREE from 'three'

// ═══════════════════════════════════════════════════════════════════
// 共享几何 / 材质 / 贴图缓存（9 块地床与 72+ 砌石共享，杜绝重复实例化）
// ═══════════════════════════════════════════════════════════════════
const _propsCache = {
  geos: {},
  mats: {},
  textures: {},
}

function cachedGeo(key, factory) {
  if (!_propsCache.geos[key]) _propsCache.geos[key] = factory()
  return _propsCache.geos[key]
}

function cachedMat(key, factory) {
  if (!_propsCache.mats[key]) _propsCache.mats[key] = factory()
  return _propsCache.mats[key]
}

/** 确定性伪随机（保证每次加载的花圃细节布局完全一致） */
function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ═══════════════════════════════════════════════════════════════════
// 程序化 PBR 纹理 & 凹凸贴图（零外部依赖，加载极快）
// ═══════════════════════════════════════════════════════════════════

export function createSkyDomeTexture(isNight = false) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, 512)
  if (isNight) {
    g.addColorStop(0, '#040b18')
    g.addColorStop(0.45, '#0b1d3a')
    g.addColorStop(0.75, '#133152')
    g.addColorStop(1, '#0c2238')
  } else {
    g.addColorStop(0, '#38bdf8')
    g.addColorStop(0.42, '#7dd3fc')
    g.addColorStop(0.72, '#bae6fd')
    g.addColorStop(0.92, '#fef3c7')
    g.addColorStop(1, '#fde68a')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 512)

  if (isNight) {
    for (let i = 0; i < 220; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 290
      const r = 0.6 + Math.random() * 1.4
      ctx.fillStyle = `rgba(255,255,255,${0.35 + Math.random() * 0.65})`
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createStoneTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#d6d3cd'
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    const r = 1 + Math.random() * 5
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(100,95,88,0.18)'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // 细微石纹裂隙
  ctx.strokeStyle = 'rgba(90,85,78,0.16)'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 12; i++) {
    ctx.beginPath()
    const sx = Math.random() * 256
    const sy = Math.random() * 256
    ctx.moveTo(sx, sy)
    ctx.lineTo(sx + (Math.random() - 0.5) * 45, sy + (Math.random() - 0.5) * 45)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createWoodTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#9a5b2c'
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 75; i++) {
    const x = Math.random() * 256
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(69, 32, 10, 0.25)' : 'rgba(217, 155, 96, 0.2)'
    ctx.lineWidth = 1.5 + Math.random() * 3
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + 6, 85, x - 6, 170, x + 3, 256)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createStrawHatTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#facc15'
  ctx.fillRect(0, 0, 256, 256)

  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(202, 138, 4, 0.35)' : 'rgba(254, 240, 138, 0.38)'
    ctx.fillRect(0, y, 256, 4)
    for (let x = (y % 16 === 0 ? 0 : 8); x < 256; x += 16) {
      ctx.fillStyle = 'rgba(161, 98, 7, 0.26)'
      ctx.fillRect(x, y, 8, 6)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createCourtyardPathTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 512, 512)

  // 柔和沙土庭院中心到透明边缘过渡
  const grad = ctx.createRadialGradient(256, 256, 110, 256, 256, 252)
  grad.addColorStop(0, 'rgba(202, 173, 128, 0.96)')
  grad.addColorStop(0.62, 'rgba(191, 160, 114, 0.92)')
  grad.addColorStop(0.84, 'rgba(176, 152, 108, 0.52)')
  grad.addColorStop(1, 'rgba(176, 152, 108, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)

  // 细小沙砾质感
  for (let i = 0; i < 1200; i++) {
    const a = Math.random() * Math.PI * 2
    const r = Math.random() * 215
    const x = 256 + Math.cos(a) * r
    const y = 256 + Math.sin(a) * r
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(245, 228, 198, 0.26)' : 'rgba(120, 88, 52, 0.2)'
    ctx.fillRect(x, y, 2 + Math.random() * 2.5, 2 + Math.random() * 2.5)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** 灰度土壤高度图（垄沟明暗 + 土块颗粒），作为独立 bumpMap 使用 */
export function createSoilBumpTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)

  const rows = 6
  const rowH = 256 / rows
  for (let i = 0; i < rows; i++) {
    const y = i * rowH
    const g = ctx.createLinearGradient(0, y, 0, y + rowH)
    g.addColorStop(0, '#2a2a2a')
    g.addColorStop(0.35, '#e6e6e6')
    g.addColorStop(0.68, '#9a9a9a')
    g.addColorStop(1, '#1f1f1f')
    ctx.fillStyle = g
    ctx.fillRect(0, y, 256, rowH)
  }
  const rand = mulberry32(20260620)
  for (let i = 0; i < 1400; i++) {
    const x = rand() * 256
    const y = rand() * 256
    const r = 0.8 + rand() * 3.6
    const v = Math.floor(55 + rand() * 175)
    ctx.fillStyle = `rgba(${v},${v},${v},0.45)`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

/** 灰度石材凹凸图（细孔 + 风化裂纹），替代彩色贴图直接当 bumpMap 的不规范做法 */
export function createStoneBumpTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#8a8a8a'
  ctx.fillRect(0, 0, 256, 256)
  const rand = mulberry32(19980808)
  for (let i = 0; i < 1100; i++) {
    const x = rand() * 256
    const y = rand() * 256
    const r = 0.6 + rand() * 3.2
    const v = Math.floor(55 + rand() * 145)
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = 'rgba(35,35,35,0.28)'
  ctx.lineWidth = 1
  for (let i = 0; i < 14; i++) {
    const sx = rand() * 256
    const sy = rand() * 256
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(sx + (rand() - 0.5) * 50, sy + (rand() - 0.5) * 50)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

// ═══════════════════════════════════════════════════════════════════
// 1. 独立抬高式方形种植箱（中央培土丘 + 浅色砌框 + 砂砾走道）
// ═══════════════════════════════════════════════════════════════════

function createRoundedRectPath(w, h, r) {
  const s = new THREE.Path()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape()
  const p = createRoundedRectPath(w, h, r)
  s.curves = p.curves
  return s
}

/** 把规则方格参数 (u,v)∈[-1,1]² 平滑映射为圆角矩形域，保持网格无退化、拓扑干净 */
function mapToRoundedSquare(u, v, half, radius) {
  const inner = (half - radius) / half
  let x = u
  let z = v
  const au = Math.abs(u)
  const av = Math.abs(v)
  if (au > inner && av > inner) {
    const a = (au - inner) / (1 - inner)
    const b = (av - inner) / (1 - inner)
    const m = Math.hypot(a, b)
    if (m > 1) {
      x = Math.sign(u) * (inner + (a / m) * (1 - inner))
      z = Math.sign(v) * (inner + (b / m) * (1 - inner))
    }
  }
  return { x: x * half, z: z * half }
}

/** 单株中央培土丘高度场：柔和圆锥土丘 + 边缘轻沉 + 确定性有机起伏（对齐参考图） */
export function soilSurfaceHeight(x, z, slotIndex = 0) {
  const seed = slotIndex * 1.37
  const r = Math.hypot(x, z)
  let h = 0.285
  // 中心培土小丘，与幼苗自带土丘自然融合
  h += 0.085 * Math.exp(-(r * r) / (2 * 0.42 * 0.42))
  const edgeDist = Math.min(0.82 - Math.abs(x), 0.82 - Math.abs(z))
  h -= 0.025 * Math.max(0, 1 - Math.max(0, edgeDist) / 0.2)
  h += 0.009 * Math.sin(x * 6.2 + seed) * Math.cos(z * 5.4 - seed * 0.7)
  h += 0.004 * Math.sin((x + z) * 11.5 + seed * 2.1)
  return h
}

/** 生成带顶点色明暗的连续土壤网格（中央土丘 + 微起伏） */
function createFurrowTerrainGeometry(slotIndex, resolution) {
  const n = resolution
  const half = 0.82
  const radius = 0.08
  const positions = []
  const uvs = []
  const colors = []
  const indices = []

  for (let iz = 0; iz <= n; iz++) {
    for (let ix = 0; ix <= n; ix++) {
      const u = (ix / n) * 2 - 1
      const v = (iz / n) * 2 - 1
      const { x, z } = mapToRoundedSquare(u, v, half, radius)
      const y = soilSurfaceHeight(x, z, slotIndex)
      positions.push(x, y, z)
      uvs.push((x + half) / (2 * half), (z + half) / (2 * half))
      const t = THREE.MathUtils.clamp((y - 0.25) / 0.13, 0, 1)
      // 土丘顶部略暖亮、贴近围框处压暗，形成自然 AO
      colors.push(0.76 + t * 0.36, 0.7 + t * 0.38, 0.64 + t * 0.38)
    }
  }
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const a = iz * (n + 1) + ix
      const b = a + 1
      const c = a + (n + 1)
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/** 独立抬高式种植箱浅色砌框（方正倒角、内空，9 座彼此留出砂砾走道） */
function getCurbGeometry() {
  return cachedGeo('soil_curb', () => {
    const shape = createRoundedRectShape(1.86, 1.86, 0.11)
    shape.holes.push(createRoundedRectPath(1.64, 1.64, 0.06))
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 4,
    })
    geo.rotateX(Math.PI / 2)
    return geo
  })
}

function getCurbMaterial() {
  return cachedMat('soil_curb_mat', () => {
    const tex = _propsCache.textures.curbStone || (_propsCache.textures.curbStone = createStoneTexture())
    const bump = _propsCache.textures.stoneBump || (_propsCache.textures.stoneBump = createStoneBumpTexture())
    return new THREE.MeshStandardMaterial({
      map: tex,
      bumpMap: bump,
      bumpScale: 0.018,
      color: 0xd9cebc,
      roughness: 0.82,
    })
  })
}

/** 砂砾走道程序化纹理（铺于 9 座种植箱之间与石墙内圈） */
export function createGravelTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#c8b89b'
  ctx.fillRect(0, 0, 512, 512)
  const rand = mulberry32(5201314)
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 512
    const y = rand() * 512
    const r = 0.7 + rand() * 2.6
    const v = Math.floor(150 + rand() * 85)
    ctx.fillStyle = `rgba(${v},${v - 14},${v - 34},${0.25 + rand() * 0.4})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** 9 座种植箱之间的砂砾走道底板 */
export function buildGravelInfill(borderHalf, gravelTex) {
  const size = borderHalf * 2 - 0.28
  const mat = cachedMat(`gravel_${gravelTex.uuid}`, () => new THREE.MeshStandardMaterial({
    map: gravelTex,
    bumpMap: gravelTex,
    bumpScale: 0.025,
    roughness: 0.95,
  }))
  const mesh = new THREE.Mesh(
    cachedGeo(`gravel_plane_${size.toFixed(2)}`, () => new THREE.PlaneGeometry(size, size)),
    mat
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.05
  mesh.receiveShadow = true
  return mesh
}

/** 单株弯曲草叶（三三角面弧形带，双面渲染） */
function getGrassBladeGeometry() {
  return cachedGeo('grass_blade', () => {
    const geo = new THREE.BufferGeometry()
    const p = new Float32Array([
      -0.017, 0, 0,
      0.017, 0, 0,
      -0.012, 0.11, 0.022,
      0.012, 0.11, 0.022,
      0, 0.23, 0.068,
    ])
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3))
    geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4])
    geo.computeVertexNormals()
    return geo
  })
}

function createSeedTagTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 96
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#f5e6c8'
  ctx.fillRect(0, 0, 128, 96)
  ctx.strokeStyle = '#b58a56'
  ctx.lineWidth = 6
  ctx.strokeRect(4, 4, 120, 88)
  // 手绘小芽图标
  ctx.strokeStyle = '#4d7c0f'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(64, 74)
  ctx.lineTo(64, 40)
  ctx.stroke()
  ctx.fillStyle = '#65a30d'
  ctx.beginPath()
  ctx.ellipse(50, 38, 13, 7, -0.5, 0, Math.PI * 2)
  ctx.ellipse(78, 38, 13, 7, 0.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(120, 90, 55, 0.45)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(30, 84)
  ctx.lineTo(98, 84)
  ctx.stroke()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** 9 座种植箱共享的精细化细节层（白色小砾石、嫩芽、土块、草簇、角榫、育苗木标牌、走道碎石） */
export function buildSoilDetailsInstanced(plotPositions, options = {}) {
  const g = new THREE.Group()
  const high = options.detailLevel !== 'low'
  const rand = mulberry32(7142026)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()

  const clods = []
  const whitePebbles = []
  const sprouts = []
  const blades = []
  const mosses = []
  const tags = []
  const cornerCaps = []
  const channelGravel = []
  const corners = [[-0.84, -0.84], [0.84, -0.84], [-0.84, 0.84], [0.84, 0.84]]

  for (const { x: px, z: pz, slotIndex } of plotPositions) {
    const clodCount = high ? 12 : 5
    for (let i = 0; i < clodCount; i++) {
      const lx = (rand() - 0.5) * 1.42
      const lz = (rand() - 0.5) * 1.42
      clods.push({ x: px + lx, y: soilSurfaceHeight(lx, lz, slotIndex) - 0.008, z: pz + lz, s: 0.55 + rand() * 0.85, r: rand() * 6.28, tone: rand() })
    }
    // 参考图特征：深褐土壤上散落大量浅白小砾石
    const pebbleCount = high ? 22 : 9
    for (let i = 0; i < pebbleCount; i++) {
      const a = rand() * Math.PI * 2
      const rad = 0.2 + Math.sqrt(rand()) * 0.58
      const lx = Math.cos(a) * rad
      const lz = Math.sin(a) * rad
      whitePebbles.push({ x: px + lx, y: soilSurfaceHeight(lx, lz, slotIndex) - 0.002, z: pz + lz, s: 0.55 + rand() * 0.7, r: rand() * 6.28, tone: rand() })
    }
    // 土壤里零星冒出的小绿芽
    const sproutCount = high ? 4 : 2
    for (let i = 0; i < sproutCount; i++) {
      const a = rand() * Math.PI * 2
      const rad = 0.42 + rand() * 0.32
      const lx = Math.cos(a) * rad
      const lz = Math.sin(a) * rad
      sprouts.push({ x: px + lx, y: soilSurfaceHeight(lx, lz, slotIndex), z: pz + lz, s: 0.5 + rand() * 0.35, r: rand() * 6.28, tone: rand() })
    }
    for (let ci = 0; ci < corners.length; ci++) {
      const [cx, cz] = corners[ci]
      cornerCaps.push({ x: px + cx, z: pz + cz, tone: rand() })
      if (high) {
        for (let b = 0; b < 2; b++) {
          const lx = cx + (rand() - 0.5) * 0.12
          const lz = cz + (rand() - 0.5) * 0.12
          blades.push({ x: px + lx, y: 0.26, z: pz + lz, s: 0.5 + rand() * 0.45, r: rand() * 6.28, tilt: (rand() - 0.5) * 0.4, tone: rand() })
        }
      }
      if (ci % 2 === 0) {
        mosses.push({ x: px + cx * 0.96, y: 0.22, z: pz + cz * 0.96, s: 0.55 + rand() * 0.35, r: rand() * 6.28, tone: rand() })
      }
    }
    tags.push({ x: px + 0.68, z: pz + 0.68, r: -0.4 + (slotIndex % 3) * 0.14 })
    // 相邻种植箱之间砂砾走道上的碎石
    if (high) {
      for (let i = 0; i < 6; i++) {
        channelGravel.push({ x: px + (rand() - 0.5) * 2.06, y: 0.065, z: pz + (rand() - 0.5) * 2.06, s: 0.6 + rand() * 0.8, r: rand() * 6.28, tone: rand() })
      }
    }
  }

  const addInstances = (geo, mat, list, apply, shadows = true) => {
    if (!list.length) return
    const mesh = new THREE.InstancedMesh(geo, mat, list.length)
    list.forEach((item, i) => {
      apply(dummy, color, item)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      if (color) mesh.setColorAt(i, color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.castShadow = shadows
    mesh.receiveShadow = true
    g.add(mesh)
  }

  const clodMat = cachedMat('soil_clod', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.96, flatShading: true,
  }))
  addInstances(cachedGeo('soil_clod_geo', () => new THREE.DodecahedronGeometry(0.045, 0)), clodMat, clods, (d, c, it) => {
    d.position.set(it.x, it.y, it.z)
    d.rotation.set(it.r * 0.4, it.r, it.r * 0.25)
    d.scale.set(it.s * 1.15, it.s * 0.55, it.s)
    c.setRGB(0.32 + it.tone * 0.16, 0.2 + it.tone * 0.11, 0.11 + it.tone * 0.07)
  })

  const pebbleMat = cachedMat('soil_pebble', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.72, flatShading: true,
  }))
  addInstances(cachedGeo('soil_pebble_geo', () => new THREE.IcosahedronGeometry(0.028, 0)), pebbleMat, [...whitePebbles, ...channelGravel], (d, c, it) => {
    d.position.set(it.x, it.y, it.z)
    d.rotation.set(it.r, it.r * 0.7, it.r * 0.3)
    d.scale.set(it.s * 1.15, it.s * 0.55, it.s * 0.9)
    c.setRGB(0.78 + it.tone * 0.18, 0.75 + it.tone * 0.16, 0.68 + it.tone * 0.15)
  })

  const sproutMat = cachedMat('soil_sprout', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.5, side: THREE.DoubleSide,
  }))
  addInstances(getGrassBladeGeometry(), sproutMat, sprouts, (d, c, it) => {
    d.position.set(it.x, it.y, it.z)
    d.rotation.set(0.3, it.r, 0.25)
    d.scale.set(it.s * 1.3, it.s * 0.75, it.s * 1.3)
    c.setRGB(0.22 + it.tone * 0.14, 0.56 + it.tone * 0.2, 0.12 + it.tone * 0.09)
  }, false)

  const bladeMat = cachedMat('soil_blade', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.68, side: THREE.DoubleSide,
  }))
  addInstances(getGrassBladeGeometry(), bladeMat, blades, (d, c, it) => {
    d.position.set(it.x, it.y, it.z)
    d.rotation.set(it.tilt, it.r, it.tilt * 0.6)
    d.scale.setScalar(it.s)
    c.setRGB(0.18 + it.tone * 0.16, 0.44 + it.tone * 0.22, 0.1 + it.tone * 0.08)
  }, false)

  const mossMat = cachedMat('soil_moss', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.9, flatShading: true,
  }))
  addInstances(cachedGeo('soil_moss_geo', () => new THREE.DodecahedronGeometry(0.08, 0)), mossMat, mosses, (d, c, it) => {
    d.position.set(it.x, it.y, it.z)
    d.rotation.set(0, it.r, 0)
    d.scale.set(it.s * 1.25, it.s * 0.4, it.s)
    c.setRGB(0.22 + it.tone * 0.1, 0.38 + it.tone * 0.14, 0.08 + it.tone * 0.06)
  }, false)

  const cornerCapMat = cachedMat('soil_corner_cap', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.8, flatShading: true,
  }))
  addInstances(cachedGeo('soil_corner_cap_geo', () => new THREE.BoxGeometry(0.16, 0.03, 0.16)), cornerCapMat, cornerCaps, (d, c, it) => {
    d.position.set(it.x, 0.405, it.z)
    d.rotation.set(0, 0, 0)
    d.scale.setScalar(1)
    c.setRGB(0.84 + it.tone * 0.1, 0.79 + it.tone * 0.1, 0.7 + it.tone * 0.1)
  })

  const stakeMat = cachedMat('soil_tag_stake', () => new THREE.MeshStandardMaterial({
    color: 0xa16207, roughness: 0.85,
  }))
  addInstances(cachedGeo('soil_tag_stake_geo', () => new THREE.CylinderGeometry(0.012, 0.014, 0.18, 6)), stakeMat, tags, (d, _c, it) => {
    d.position.set(it.x, 0.42, it.z)
    d.rotation.set(0, it.r, -0.08)
    d.scale.setScalar(1)
  })

  const tagTex = _propsCache.textures.seedTag || (_propsCache.textures.seedTag = createSeedTagTexture())
  const plaqueMat = cachedMat('soil_tag_plaque', () => new THREE.MeshStandardMaterial({
    map: tagTex, roughness: 0.72, side: THREE.DoubleSide,
  }))
  addInstances(cachedGeo('soil_tag_plaque_geo', () => new THREE.PlaneGeometry(0.14, 0.1)), plaqueMat, tags, (d, _c, it) => {
    d.position.set(it.x - 0.01, 0.49, it.z - 0.02)
    d.rotation.set(-0.12, it.r + 0.45, -0.06)
    d.scale.setScalar(1)
  })

  return g
}

export function buildDetailedSoilPlot(soilTex, slotIndex, options = {}) {
  const bumpTex = options.bumpTex || null
  const high = options.detailLevel !== 'low'
  const g = new THREE.Group()
  g.userData.slotIndex = slotIndex

  const soilMat = cachedMat(`soil_base_${soilTex.uuid}`, () => new THREE.MeshStandardMaterial({
    map: soilTex,
    bumpMap: bumpTex,
    bumpScale: 0.04,
    color: 0x6f4529,
    roughness: 0.95,
  }))
  const terrainMat = cachedMat(`soil_terrain_${soilTex.uuid}`, () => new THREE.MeshStandardMaterial({
    map: soilTex,
    bumpMap: bumpTex,
    bumpScale: 0.055,
    vertexColors: true,
    roughness: 0.96,
  }))

  // 种植箱深色土体基座（共享几何 + 柔和倒角）
  const baseGeo = cachedGeo('soil_base_geo', () => {
    const s = createRoundedRectShape(1.74, 1.74, 0.08)
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.19,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 4,
    })
    geo.rotateX(Math.PI / 2)
    return geo
  })
  const baseMesh = new THREE.Mesh(baseGeo, soilMat)
  baseMesh.position.y = 0.24
  baseMesh.receiveShadow = true
  baseMesh.castShadow = true
  baseMesh.userData.slotIndex = slotIndex
  g.add(baseMesh)

  // 中央培土丘连续网格
  const terrainGeo = cachedGeo(`soil_terrain_${slotIndex}_${high ? 'hi' : 'lo'}`, () =>
    createFurrowTerrainGeometry(slotIndex, high ? 24 : 12)
  )
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat)
  terrainMesh.receiveShadow = true
  terrainMesh.castShadow = true
  terrainMesh.userData.slotIndex = slotIndex
  g.add(terrainMesh)

  // 抬高式浅色方形种植箱围框
  const curb = new THREE.Mesh(getCurbGeometry(), getCurbMaterial())
  curb.position.y = 0.39
  curb.receiveShadow = true
  curb.castShadow = true
  curb.userData.slotIndex = slotIndex
  g.add(curb)

  return g
}

// ═══════════════════════════════════════════════════════════════════
// 2. 大块错缝砌石矮墙 + 压顶石 + 圆润角柱石球 + 石缝青苔草簇（InstancedMesh 优化）
// ═══════════════════════════════════════════════════════════════════

function getUnitBrickGeometry() {
  return cachedGeo('border_brick_unit', () => {
    const shape = createRoundedRectShape(1, 0.42, 0.045)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 4,
    })
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0.1, 0)
    return geo
  })
}

function getCopingGeometry() {
  return cachedGeo('border_coping_unit', () => {
    const shape = createRoundedRectShape(1, 0.48, 0.05)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 4,
    })
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0.034, 0)
    return geo
  })
}

export function buildDetailedStoneBorder(borderHalf, stoneTex, options = {}) {
  const g = new THREE.Group()
  const high = options.detailLevel !== 'low'
  const bumpTex = options.bumpTex || null
  const stoneMat = cachedMat(`border_stone_${stoneTex.uuid}`, () => new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: bumpTex,
    bumpScale: 0.03,
    color: 0xffffff,
    roughness: 0.84,
  }))
  const copingMat = cachedMat(`border_coping_${stoneTex.uuid}`, () => new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: bumpTex,
    bumpScale: 0.025,
    color: 0xffffff,
    roughness: 0.78,
  }))
  const pillarMat = cachedMat(`border_pillar_${stoneTex.uuid}`, () => new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: bumpTex,
    bumpScale: 0.03,
    color: 0xe7e5e0,
    roughness: 0.75,
  }))
  const mortarMat = cachedMat('border_mortar', () => new THREE.MeshStandardMaterial({
    color: 0x9b9489, roughness: 0.96,
  }))
  const mossMat = cachedMat('border_moss', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.88, flatShading: true,
  }))
  const grassMat = cachedMat('border_grass', () => new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.68, side: THREE.DoubleSide,
  }))

  const palette = [0xd2cec4, 0xddd8cd, 0xc7c2b7, 0xd8d2c6]
  const span = borderHalf * 2
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  const rand = mulberry32(3842026)

  // 连续砂浆缝底环（大块砌石之间的浅灰缝）
  const mortarRing = cachedGeo(`border_mortar_${borderHalf.toFixed(2)}`, () => {
    const shape = createRoundedRectShape(span + 0.34, span + 0.34, 0.2)
    shape.holes.push(createRoundedRectPath(span - 0.34, span - 0.34, 0.14))
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false, curveSegments: 6 })
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0.4, 0)
    return geo
  })
  const mortarMesh = new THREE.Mesh(mortarRing, mortarMat)
  mortarMesh.receiveShadow = true
  g.add(mortarMesh)

  // 大块错缝（running bond）砌石：全部合并为 1 个 InstancedMesh
  const bricks = []
  const brickCount = 6
  const step = span / brickCount
  const courses = [
    { y: 0.11, offset: 0, count: brickCount },
    { y: 0.32, offset: 0.5, count: brickCount },
  ]
  for (const course of courses) {
    for (let side = 0; side < 4; side++) {
      for (let i = -1; i <= course.count; i++) {
        const t0 = -borderHalf + (i + course.offset) * step
        const t1 = Math.min(borderHalf, t0 + step - 0.032)
        const a = Math.max(-borderHalf, t0)
        const len = t1 - a
        if (len < 0.18) continue
        const center = a + len / 2
        const jitterY = course.y + (rand() - 0.5) * 0.006
        const tone = palette[(i + side + Math.round(course.offset)) & 3]
        bricks.push({ center, y: jitterY, side, len, tone, rot: side < 2 ? 0 : Math.PI / 2 })
      }
    }
  }
  const brickMesh = new THREE.InstancedMesh(getUnitBrickGeometry(), stoneMat, bricks.length)
  bricks.forEach((b, i) => {
    if (b.side === 0) dummy.position.set(b.center, b.y, -borderHalf)
    if (b.side === 1) dummy.position.set(b.center, b.y, borderHalf)
    if (b.side === 2) dummy.position.set(-borderHalf, b.y, b.center)
    if (b.side === 3) dummy.position.set(borderHalf, b.y, b.center)
    dummy.rotation.set(0, b.rot, 0)
    dummy.scale.set(b.len, 1, 1)
    dummy.updateMatrix()
    brickMesh.setMatrixAt(i, dummy.matrix)
    brickMesh.setColorAt(i, color.setHex(b.tone))
  })
  brickMesh.instanceMatrix.needsUpdate = true
  if (brickMesh.instanceColor) brickMesh.instanceColor.needsUpdate = true
  brickMesh.castShadow = true
  brickMesh.receiveShadow = true
  g.add(brickMesh)

  // 顶部压顶石（略微出挑，形成清晰水平阴影线）
  const copings = []
  const capCount = 6
  const capStep = span / capCount
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < capCount; i++) {
      const offset = -borderHalf + (i + 0.5) * capStep
      copings.push({ offset, side, len: capStep - 0.03, y: 0.445 + (rand() - 0.5) * 0.005, tone: palette[(i + side + 1) & 3] })
    }
  }
  const copingMesh = new THREE.InstancedMesh(getCopingGeometry(), copingMat, copings.length)
  copings.forEach((c, i) => {
    if (c.side === 0) dummy.position.set(c.offset, c.y, -borderHalf)
    if (c.side === 1) dummy.position.set(c.offset, c.y, borderHalf)
    if (c.side === 2) dummy.position.set(-borderHalf, c.y, c.offset)
    if (c.side === 3) dummy.position.set(borderHalf, c.y, c.offset)
    dummy.rotation.set(0, c.side < 2 ? 0 : Math.PI / 2, 0)
    dummy.scale.set(c.len, 1, 1)
    dummy.updateMatrix()
    copingMesh.setMatrixAt(i, dummy.matrix)
    copingMesh.setColorAt(i, color.setHex(c.tone))
  })
  copingMesh.instanceMatrix.needsUpdate = true
  if (copingMesh.instanceColor) copingMesh.instanceColor.needsUpdate = true
  copingMesh.castShadow = true
  copingMesh.receiveShadow = true
  g.add(copingMesh)

  // 四角圆润矮石墩 + 大圆石球顶（对齐参考图）
  const pillarBaseGeo = cachedGeo('pillar_base', () => {
    const s = createRoundedRectShape(0.64, 0.64, 0.1)
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 })
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0.1, 0)
    return geo
  })
  const shaftGeo = cachedGeo('pillar_shaft', () => new THREE.CylinderGeometry(0.26, 0.3, 0.38, 14))
  const collarGeo = cachedGeo('pillar_collar', () => new THREE.TorusGeometry(0.265, 0.028, 8, 18))
  const finialGeo = cachedGeo('pillar_finial', () => new THREE.SphereGeometry(0.25, 16, 12))

  for (const [cx, cz] of [
    [-borderHalf, -borderHalf],
    [borderHalf, -borderHalf],
    [-borderHalf, borderHalf],
    [borderHalf, borderHalf],
  ]) {
    const base = new THREE.Mesh(pillarBaseGeo, pillarMat)
    base.position.set(cx, 0.02, cz)
    base.castShadow = true
    base.receiveShadow = true
    g.add(base)

    const col = new THREE.Mesh(shaftGeo, pillarMat)
    col.position.set(cx, 0.3, cz)
    col.castShadow = true
    col.receiveShadow = true
    g.add(col)

    const collar = new THREE.Mesh(collarGeo, pillarMat)
    collar.rotation.x = Math.PI / 2
    collar.position.set(cx, 0.49, cz)
    g.add(collar)

    const cap = new THREE.Mesh(finialGeo, pillarMat)
    cap.scale.set(1, 0.92, 1)
    cap.position.set(cx, 0.65, cz)
    cap.castShadow = true
    g.add(cap)

    // 石墩旁青苔与草簇
    for (let m = 0; m < 3; m++) {
      const a = m * 2.1 + cx
      const moss = new THREE.Mesh(cachedGeo('pillar_moss', () => new THREE.DodecahedronGeometry(0.11, 0)), mossMat)
      moss.scale.set(1.2, 0.6, 1.2)
      moss.position.set(cx + Math.cos(a) * 0.38, 0.06, cz + Math.sin(a) * 0.38)
      g.add(moss)
    }
  }

  // 石缝青苔与细草（2 个 InstancedMesh 覆盖整圈墙脚）
  if (high) {
    const mossList = []
    const bladeList = []
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < 12; i++) {
        const offset = -borderHalf + (i + 0.5) * (span / 12) + (rand() - 0.5) * 0.08
        const outward = 0.25 + rand() * 0.08
        const sign = i % 2 === 0 ? 1 : -1
        let mx = 0
        let mz = 0
        if (side === 0) { mx = offset; mz = -borderHalf + sign * outward }
        if (side === 1) { mx = offset; mz = borderHalf + sign * outward }
        if (side === 2) { mx = -borderHalf + sign * outward; mz = offset }
        if (side === 3) { mx = borderHalf + sign * outward; mz = offset }
        mossList.push({ x: mx, z: mz, s: 0.65 + rand() * 0.7, r: rand() * 6.28, tone: rand() })
        for (let b = 0; b < 3; b++) {
          bladeList.push({
            x: mx + (rand() - 0.5) * 0.12,
            z: mz + (rand() - 0.5) * 0.12,
            s: 0.65 + rand() * 0.65,
            r: rand() * 6.28,
            tilt: (rand() - 0.5) * 0.5,
            tone: rand(),
          })
        }
      }
    }
    const mossInst = new THREE.InstancedMesh(cachedGeo('border_moss_geo', () => new THREE.DodecahedronGeometry(0.09, 0)), mossMat, mossList.length)
    mossList.forEach((m, i) => {
      dummy.position.set(m.x, 0.045, m.z)
      dummy.rotation.set(0, m.r, 0)
      dummy.scale.set(m.s * 1.25, m.s * 0.4, m.s)
      dummy.updateMatrix()
      mossInst.setMatrixAt(i, dummy.matrix)
      mossInst.setColorAt(i, color.setRGB(0.2 + m.tone * 0.12, 0.36 + m.tone * 0.16, 0.07 + m.tone * 0.05))
    })
    mossInst.instanceMatrix.needsUpdate = true
    if (mossInst.instanceColor) mossInst.instanceColor.needsUpdate = true
    mossInst.receiveShadow = true
    g.add(mossInst)

    const grassInst = new THREE.InstancedMesh(getGrassBladeGeometry(), grassMat, bladeList.length)
    bladeList.forEach((b, i) => {
      dummy.position.set(b.x, 0.03, b.z)
      dummy.rotation.set(b.tilt, b.r, b.tilt * 0.5)
      dummy.scale.setScalar(b.s)
      dummy.updateMatrix()
      grassInst.setMatrixAt(i, dummy.matrix)
      grassInst.setColorAt(i, color.setRGB(0.16 + b.tone * 0.16, 0.42 + b.tone * 0.2, 0.09 + b.tone * 0.08))
    })
    grassInst.instanceMatrix.needsUpdate = true
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true
    g.add(grassInst)
  }

  return g
}

/** 释放模块级共享缓存（引擎 dispose 时调用，避免显存残留） */
export function disposeGardenPropsCache() {
  Object.values(_propsCache.mats).forEach((m) => m.dispose())
  Object.values(_propsCache.geos).forEach((g) => g.dispose())
  Object.values(_propsCache.textures).forEach((t) => t.dispose())
  _propsCache.mats = {}
  _propsCache.geos = {}
  _propsCache.textures = {}
}


// ═══════════════════════════════════════════════════════════════════
// 3. 田园藤蔓木花架拱门（缠绕绿藤 + 粉白蔷薇 + 垂坠星灯）
// ═══════════════════════════════════════════════════════════════════

export function buildVineGardenArchway(woodTex) {
  const g = new THREE.Group()
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    bumpMap: woodTex,
    bumpScale: 0.03,
    color: 0x9a5b2c,
    roughness: 0.8,
  })

  // 双侧双立柱 + 底座石墩
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.82 })
  for (const dir of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.26, 0.72), stoneMat)
    foot.position.set(dir * 2.15, 0.13, 0)
    foot.receiveShadow = true
    g.add(foot)

    for (const dz of [-0.22, 0.22]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 3.2, 12), woodMat)
      post.position.set(dir * 2.15, 1.72, dz)
      post.castShadow = true
      g.add(post)
    }
    // 侧边木格栅
    for (let y = 0.65; y <= 2.6; y += 0.48) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.56), woodMat)
      bar.position.set(dir * 2.15, y, 0)
      g.add(bar)
    }
  }

  // 顶部双横梁 + 7 根田园木格栅椽条
  for (const dz of [-0.26, 0.26]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 0.14), woodMat)
    beam.position.set(0, 3.25, dz)
    beam.castShadow = true
    g.add(beam)
  }
  for (let i = -3; i <= 3; i++) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 1.05), woodMat)
    rafter.position.set(i * 0.72, 3.4, 0)
    rafter.castShadow = true
    g.add(rafter)
  }

  // 缠绕立柱与顶梁的 3D 绿藤 + 细密小叶片与多瓣立体蔷薇（告别粗棱球）
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 })
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.58, side: THREE.DoubleSide })
  const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62, side: THREE.DoubleSide })
  const roseColors = [0xf472b6, 0xfbcfe8, 0xfff1f2, 0xfb7185]

  const makeLeafCluster = (pos, scale = 1) => {
    const cg = new THREE.Group()
    cg.position.copy(pos)
    for (let j = 0; j < 4; j++) {
      const a = (Math.PI * 2 * j) / 4 + pos.y
      const lf = new THREE.Mesh(new THREE.CircleGeometry(0.085 * scale, 6), j % 2 === 0 ? leafMat : darkLeafMat)
      lf.scale.set(1.45, 0.72, 1)
      lf.position.set(Math.cos(a) * 0.06 * scale, (j % 2) * 0.03, Math.sin(a) * 0.06 * scale)
      lf.rotation.set(0.6 + (j % 2) * 0.4, a, 0.3)
      cg.add(lf)
    }
    return cg
  }

  const makeMiniRose = (pos, colorHex) => {
    const rg = new THREE.Group()
    rg.position.copy(pos)
    const rMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: 0xbe185d,
      emissiveIntensity: 0.16,
      roughness: 0.42,
    })
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), rMat)
    rg.add(core)
    for (let p = 0; p < 5; p++) {
      const pa = (Math.PI * 2 * p) / 5
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 5), rMat)
      pet.scale.set(1.15, 0.65, 1.15)
      pet.position.set(Math.cos(pa) * 0.045, 0.008, Math.sin(pa) * 0.045)
      rg.add(pet)
    }
    return rg
  }

  for (const dir of [-1, 1]) {
    const pts = []
    for (let k = 0; k <= 14; k++) {
      const t = k / 14
      const angle = t * Math.PI * 3.8 * dir
      pts.push(new THREE.Vector3(
        dir * 2.15 + Math.cos(angle) * 0.22,
        0.35 + t * 2.95,
        Math.sin(angle) * 0.26
      ))
    }
    const vine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.026, 6, false), vineMat)
    g.add(vine)

    for (let k = 2; k < pts.length; k++) {
      const p = pts[k]
      g.add(makeLeafCluster(p, 1.0))
      if (k % 2 === 0) {
        g.add(makeMiniRose(
          new THREE.Vector3(p.x + dir * 0.05, p.y + 0.03, p.z + 0.08),
          roseColors[k % roseColors.length]
        ))
      }
    }
  }

  // 顶部繁茂绿叶花冠簇 + 多瓣粉白蔷薇
  for (let i = -6; i <= 6; i++) {
    const lx = i * 0.38
    const lz = Math.sin(i * 1.1) * 0.22
    g.add(makeLeafCluster(new THREE.Vector3(lx, 3.52, lz), 1.45))
    g.add(makeLeafCluster(new THREE.Vector3(lx + 0.12, 3.44, lz - 0.15), 1.25))
    if (Math.abs(i) % 2 === 0) {
      g.add(makeMiniRose(
        new THREE.Vector3(lx + 0.06, 3.56, lz + 0.22),
        roseColors[Math.abs(i) % roseColors.length]
      ))
    }
  }

  // 垂坠弧线暖光星星灯串
  const wirePts = []
  for (let i = -4; i <= 4; i++) {
    const t = i / 4
    wirePts.push(new THREE.Vector3(t * 2.05, 3.16 - (1 - t * t) * 0.34, 0.32))
  }
  const wire = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 18, 0.012, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x27272a })
  )
  g.add(wire)

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.3,
    roughness: 0.2,
  })
  for (let i = 1; i < wirePts.length - 1; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), bulbMat)
    bulb.position.set(wirePts[i].x, wirePts[i].y - 0.06, wirePts[i].z)
    g.add(bulb)
  }

  return g
}

// ═══════════════════════════════════════════════════════════════════
// 4. 精致草帽守护精灵雕像（草编纹理帽 + 8瓣向日葵 + 雕花金边底座）
// ═══════════════════════════════════════════════════════════════════

export function buildDetailedGuardianStatue(faceTex, stoneTex, strawTex) {
  const statue = new THREE.Group()
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.025,
    color: 0xebe8e1,
    roughness: 0.68,
  })
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.55,
    roughness: 0.28,
  })

  // 三层雕花圆石底座 + 金边装饰环
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.1, 0.14, 28), stoneMat)
  b1.position.y = 0.07
  b1.receiveShadow = true
  statue.add(b1)

  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.82, 0.14, 28), stoneMat)
  b2.position.y = 0.21
  b2.receiveShadow = true
  statue.add(b2)

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.025, 8, 32), goldTrimMat)
  ring1.rotation.x = Math.PI / 2
  ring1.position.y = 0.28
  statue.add(ring1)

  // 曲线石柱基座（LatheGeometry）
  const pedPts = [
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.36, 0.12),
    new THREE.Vector2(0.28, 0.28),
    new THREE.Vector2(0.34, 0.42),
    new THREE.Vector2(0.38, 0.48),
  ]
  const ped = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 24), stoneMat)
  ped.position.y = 0.28
  ped.castShadow = true
  statue.add(ped)

  // 镶嵌紫色水晶宝石
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 0.9,
      roughness: 0.1,
      clearcoat: 1,
    })
  )
  gem.position.set(0, 0.54, 0.34)
  statue.add(gem)

  // 小精灵身体 + 绿色小围巾 + 可爱圆手臂
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 0.42 })
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 18), bodyMat)
  body.scale.set(0.92, 1.15, 0.86)
  body.position.y = 1.02
  body.castShadow = true
  statue.add(body)

  // 小围巾
  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.055, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.6 })
  )
  scarf.rotation.x = Math.PI / 2 + 0.1
  scarf.position.y = 1.24
  statue.add(scarf)

  // 左右圆润小手臂
  for (const dir of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.18, 6, 10), bodyMat)
    arm.position.set(dir * 0.26, 1.04, 0.12)
    arm.rotation.set(0.55, 0, dir * -0.45)
    arm.castShadow = true
    statue.add(arm)
  }

  // 微笑圆头
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 26, 20),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.4 })
  )
  head.position.y = 1.52
  head.rotation.y = -Math.PI / 2
  head.castShadow = true
  statue.add(head)

  // 编织纹理金色草帽 + 橘红缎带 + 多瓣小雏菊
  const hatMat = new THREE.MeshStandardMaterial({
    map: strawTex,
    bumpMap: strawTex,
    bumpScale: 0.03,
    color: 0xfacc15,
    roughness: 0.62,
  })
  const brimPts = [
    new THREE.Vector2(0.28, 0.04),
    new THREE.Vector2(0.46, 0.01),
    new THREE.Vector2(0.64, -0.04),
    new THREE.Vector2(0.65, -0.07),
    new THREE.Vector2(0.42, -0.02),
    new THREE.Vector2(0.28, 0.0),
  ]
  const brim = new THREE.Mesh(new THREE.LatheGeometry(brimPts, 28), hatMat)
  brim.position.y = 1.76
  brim.rotation.x = -0.14
  brim.castShadow = true
  statue.add(brim)

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hatMat
  )
  crown.position.y = 1.75
  crown.rotation.x = -0.14
  crown.castShadow = true
  statue.add(crown)

  const ribbon = new THREE.Mesh(
    new THREE.TorusGeometry(0.315, 0.038, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 })
  )
  ribbon.position.y = 1.8
  ribbon.rotation.x = Math.PI / 2 - 0.14
  statue.add(ribbon)

  // 草帽边 6 瓣小雏菊
  const daisyGroup = new THREE.Group()
  daisyGroup.position.set(0.26, 1.84, 0.24)
  daisyGroup.rotation.set(0.3, 0.5, -0.2)
  const dCenter = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.4 })
  )
  daisyGroup.add(dCenter)
  const petalWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6
    const pt = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), petalWhite)
    pt.scale.set(1.3, 0.55, 0.8)
    pt.position.set(Math.cos(a) * 0.075, 0, Math.sin(a) * 0.075)
    daisyGroup.add(pt)
  }
  statue.add(daisyGroup)

  // 手捧精致 10 瓣立体向日葵
  const sfStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.52, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  )
  sfStem.position.set(0.3, 1.12, 0.28)
  sfStem.rotation.z = -0.32
  statue.add(sfStem)

  const sfGroup = new THREE.Group()
  sfGroup.position.set(0.4, 1.36, 0.32)
  sfGroup.rotation.set(0.2, 0.3, -0.25)
  const sfCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.85 })
  )
  sfCore.rotation.x = Math.PI / 2
  sfGroup.add(sfCore)
  const sfPetalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.3, roughness: 0.35 })
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), sfPetalMat)
    sp.scale.set(1.5, 0.65, 0.45)
    sp.position.set(Math.cos(a) * 0.145, Math.sin(a) * 0.145, 0)
    sp.rotation.z = a
    sfGroup.add(sp)
  }
  statue.add(sfGroup)

  // 底座周围丰富野花绿植簇
  const bushColors = [0x4ade80, 0x22c55e, 0x16a34a]
  const bloomColors = [0xfacc15, 0xf472b6, 0xffffff, 0x60a5fa]
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10
    const r = 0.98 + (i % 2) * 0.08
    const b = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18, 1),
      new THREE.MeshStandardMaterial({ color: bushColors[i % bushColors.length], roughness: 0.72 })
    )
    b.scale.set(1.15, 0.75, 1.15)
    b.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r)
    statue.add(b)

    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshStandardMaterial({ color: bloomColors[i % bloomColors.length], emissive: bloomColors[i % bloomColors.length], emissiveIntensity: 0.25 })
    )
    fl.position.set(Math.cos(a) * (r - 0.04), 0.28, Math.sin(a) * (r - 0.04))
    statue.add(fl)
  }

  statue.userData.isStatue = true
  return statue
}

// ═══════════════════════════════════════════════════════════════════
// 5. 精致飞檐石灯笼 + 田园木桶与浇水壶道具 + 樱花/绿意远景树 + 蝴蝶
// ═══════════════════════════════════════════════════════════════════

export function buildDetailedStoneLantern(stoneTex) {
  const g = new THREE.Group()
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.03,
    color: 0xb8b5ae,
    roughness: 0.82,
  })
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5 })

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.14, 6), stoneMat)
  base.position.y = 0.07
  g.add(base)

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.48, 6), stoneMat)
  post.position.y = 0.38
  post.castShadow = true
  g.add(post)

  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.18, 0.1, 6), stoneMat)
  tray.position.y = 0.66
  g.add(tray)

  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.3, 6),
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xf59e0b, emissiveIntensity: 1.25, roughness: 0.2 })
  )
  lamp.position.y = 0.86
  g.add(lamp)

  // 六角镂空石柱边框
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 6), stoneMat)
    rib.position.set(Math.cos(a) * 0.2, 0.86, Math.sin(a) * 0.2)
    g.add(rib)
  }

  // 飞檐翘角屋顶（LatheGeometry 柔和弧线）
  const roofPts = [
    new THREE.Vector2(0.01, 0.34),
    new THREE.Vector2(0.08, 0.24),
    new THREE.Vector2(0.24, 0.12),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.48, 0.04),
    new THREE.Vector2(0.32, 0.02),
  ]
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 6), roofMat)
  roof.position.y = 1.0
  roof.castShadow = true
  g.add(roof)

  return g
}

export function buildGardenPropsCluster(woodTex) {
  const g = new THREE.Group()
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x92400e, roughness: 0.82 })
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 })

  // 精致木桶 + 铁箍
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.62, 16), woodMat)
  barrel.position.set(0, 0.31, 0)
  barrel.castShadow = true
  g.add(barrel)

  for (const hy of [0.16, 0.48]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.022, 8, 20), ironMat)
    hoop.rotation.x = Math.PI / 2
    hoop.position.y = hy
    g.add(hoop)
  }

  // 青绿色可爱园艺浇水壶
  const canGroup = new THREE.Group()
  canGroup.position.set(0.62, 0.18, 0.24)
  canGroup.rotation.y = -0.6
  const canMat = new THREE.MeshPhysicalMaterial({ color: 0x10b981, roughness: 0.3, clearcoat: 0.7 })
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.34, 16), canMat)
  canBody.castShadow = true
  canGroup.add(canBody)

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.042, 0.32, 8), canMat)
  spout.position.set(0.22, 0.08, 0)
  spout.rotation.z = -0.75
  canGroup.add(spout)

  const roseHead = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 10), ironMat)
  roseHead.position.set(0.34, 0.2, 0)
  roseHead.rotation.z = 2.35
  canGroup.add(roseHead)

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 16, Math.PI * 1.25), canMat)
  handle.position.set(-0.15, 0.06, 0)
  handle.rotation.z = Math.PI * 0.45
  canGroup.add(handle)
  g.add(canGroup)

  return g
}

export function buildDetailedWoodenFence(length = 5.6, posts = 5, woodTex) {
  const g = new THREE.Group()
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    bumpMap: woodTex,
    bumpScale: 0.025,
    color: 0xa16207,
    roughness: 0.82,
  })
  for (let i = 0; i < posts; i++) {
    const x = -length / 2 + (i * length) / (posts - 1)
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), woodMat)
    p.position.set(x, 0.44, 0)
    p.castShadow = true
    g.add(p)

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 4), woodMat)
    cap.rotation.y = Math.PI / 4
    cap.position.set(x, 0.94, 0)
    g.add(cap)
  }
  for (const y of [0.3, 0.64]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length + 0.16, 0.1, 0.07), woodMat)
    rail.position.set(0, y, 0)
    rail.castShadow = true
    g.add(rail)
  }
  return g
}

export function buildScenicTree(scale = 1, sakura = false, woodTex) {
  const g = new THREE.Group()
  const barkMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: sakura ? 0x6b3e26 : 0x5c361c,
    roughness: 0.9,
  })

  // 根部扩宽 + 优雅弯曲主干
  const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 0.5, 10), barkMat)
  rootFlare.position.y = 0.24
  rootFlare.castShadow = true
  g.add(rootFlare)

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.2, 0),
    new THREE.Vector3(-0.08, 0.95, 0.05),
    new THREE.Vector3(0.04, 1.85, -0.04),
  ])
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.2, 10, false), barkMat)
  trunk.castShadow = true
  g.add(trunk)

  // 3 根自然外展分枝
  const branches = [
    [new THREE.Vector3(0, 1.45, 0), new THREE.Vector3(0.55, 1.95, 0.28)],
    [new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(-0.58, 2.02, 0.2)],
    [new THREE.Vector3(0, 1.55, 0), new THREE.Vector3(0.1, 2.05, -0.55)],
  ]
  for (const [p0, p1] of branches) {
    const bGeo = new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 6, 0.095, 7, false)
    const bMesh = new THREE.Mesh(bGeo, barkMat)
    bMesh.castShadow = true
    g.add(bMesh)
  }

  // 1) 柔和内胆树冠（提供饱满体积与内部暗部阴影，缩小半径避免显出圆球硬边）
  const innerColor = sakura ? 0xf472b6 : 0x15803d
  const innerMat = new THREE.MeshStandardMaterial({
    color: innerColor,
    roughness: 0.85,
  })
  const innerCores = [
    [0, 2.35, 0, 0.78],
    [0.58, 1.98, 0.28, 0.54],
    [-0.58, 2.02, 0.22, 0.56],
    [0.16, 2.0, -0.56, 0.54],
    [-0.32, 2.05, -0.45, 0.5],
    [0, 2.86, 0, 0.48],
  ]
  for (const [x, y, z, r] of innerCores) {
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), innerMat)
    core.position.set(x, y, z)
    core.castShadow = true
    g.add(core)
  }

  // 2) InstancedMesh 220 簇细密蓬松花瓣/叶片外衣（彻底打碎气球轮廓，还原概念图手绘级蓬松树冠！）
  const tuftGeo = cachedGeo('tree_foliage_tuft', () => new THREE.IcosahedronGeometry(0.24, 1))
  const tuftMat = cachedMat(`tree_tuft_${sakura ? 'sakura' : 'green'}`, () => new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: sakura ? 0x9d174d : 0x064e3b,
    emissiveIntensity: sakura ? 0.12 : 0.06,
    roughness: 0.74,
  }))

  const palette = sakura
    ? [0xf9a8d4, 0xfbcfe8, 0xf472b6, 0xffe4ef, 0xfecdd3, 0xfff1f2]
    : [0x15803d, 0x16a34a, 0x22c55e, 0x4ade80, 0x166534, 0x65a30d]

  const tuftCount = 210
  const inst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount)
  const dummy = new THREE.Object3D()
  const col = new THREE.Color()

  for (let i = 0; i < tuftCount; i++) {
    // 黄金螺旋球面分布 + 自然分层偏置
    const u = (i + 0.5) / tuftCount
    const phi = Math.acos(1 - 2 * u)
    const theta = Math.PI * (1 + Math.sqrt(5)) * i

    const baseR = 0.88 + ((i * 17) % 10) * 0.055
    const sx = Math.sin(phi) * Math.cos(theta) * baseR * 1.18
    const sy = Math.cos(phi) * baseR * 0.88 + 2.38
    const sz = Math.sin(phi) * Math.sin(theta) * baseR * 1.12

    dummy.position.set(sx, sy, sz)
    dummy.rotation.set(i * 0.7, i * 1.1, i * 0.4)
    const sc = 0.65 + ((i * 13) % 9) * 0.09
    dummy.scale.set(sc * 1.15, sc * 0.82, sc)
    dummy.updateMatrix()
    inst.setMatrixAt(i, dummy.matrix)

    // 顶部受光偏浅亮，底部偏深沉，打造自然体积光感
    const heightRatio = Math.max(0, Math.min(1, (sy - 1.55) / 1.75))
    const baseHex = palette[i % palette.length]
    col.setHex(baseHex)
    col.offsetHSL(0, 0, (heightRatio - 0.45) * 0.1)
    inst.setColorAt(i, col)
  }
  inst.instanceMatrix.needsUpdate = true
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true
  inst.castShadow = true
  inst.receiveShadow = true
  g.add(inst)

  g.scale.setScalar(scale)
  return g
}

export function buildButterfly(colorHex = 0xfef08a) {
  const g = new THREE.Group()
  const wingMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.3,
  })
  const wingGeo = new THREE.CircleGeometry(0.11, 8)
  wingGeo.scale(1.25, 0.85, 1)

  const leftWing = new THREE.Mesh(wingGeo, wingMat)
  leftWing.position.set(-0.08, 0, 0)
  leftWing.userData.isLeftWing = true
  g.add(leftWing)

  const rightWing = new THREE.Mesh(wingGeo, wingMat)
  rightWing.position.set(0.08, 0, 0)
  rightWing.userData.isRightWing = true
  g.add(rightWing)

  return g
}
