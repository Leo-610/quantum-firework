/**
 * 量子烟火 · Three.js 精品级 3D 治愈花园引擎 v2
 * - 程序化 PBR 纹理：斑驳青草地、真实垄沟耕地、鹅卵石小径、草帽精灵笑脸
 * - 精细庭院建模：36 块独立倒角石砖围边、原木栅栏、北侧木质花架与暖光彩灯、飞檐石灯笼、手捧向日葵的草帽守护精灵、飘动 3D 白云与星夜弯月
 * - 6 种情绪植物 × 3 阶段高精度 3D 立体模型 + 王者农场风格金色小花篮收获徽章
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildDetailedPlant3D } from './plantModels3D'

const PLOT_SPACING = 2.08

export function getSlotPosition(index) {
  const row = Math.floor(index / 3) - 1
  const col = (index % 3) - 1
  return { x: col * PLOT_SPACING, z: row * PLOT_SPACING }
}

// ═══════════════════════════════════════════════════════════════════
// 程序化 Canvas 纹理（零外部图片依赖，加载极快且细腻自然）
// ═══════════════════════════════════════════════════════════════════

function createGrassTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#5fa949'
  ctx.fillRect(0, 0, 512, 512)

  // 柔和斑驳草地层次
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512
    const y = Math.random() * 512
    const r = 8 + Math.random() * 28
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(126, 200, 80, 0.22)' : 'rgba(62, 130, 52, 0.2)'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // 细密草丝纹理
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512
    const y = Math.random() * 512
    ctx.strokeStyle = Math.random() > 0.4 ? 'rgba(154, 224, 96, 0.35)' : 'rgba(46, 108, 42, 0.3)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 5 - Math.random() * 6)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 6)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createFurrowedSoilTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#8b5e38'
  ctx.fillRect(0, 0, 256, 256)

  // 真实翻土垄沟明暗条纹
  const rows = 6
  const rowH = 256 / rows
  for (let i = 0; i < rows; i++) {
    const y = i * rowH
    const g = ctx.createLinearGradient(0, y, 0, y + rowH)
    g.addColorStop(0, '#684122')
    g.addColorStop(0.35, '#9d6c43')
    g.addColorStop(0.65, '#8c5c36')
    g.addColorStop(1, '#5e391c')
    ctx.fillStyle = g
    ctx.fillRect(0, y, 256, rowH)
  }
  // 泥土颗粒感
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(210,165,120,0.18)' : 'rgba(55,30,12,0.22)'
    ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createStatueFaceTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#f5f2eb'
  ctx.fillRect(0, 0, 256, 128)

  // 弯弯笑眼
  ctx.strokeStyle = '#3f3f46'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(100, 62, 11, Math.PI * 1.1, Math.PI * 1.9)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(156, 62, 11, Math.PI * 1.1, Math.PI * 1.9)
  ctx.stroke()

  // 柔粉腮红
  ctx.fillStyle = 'rgba(251, 146, 160, 0.45)'
  ctx.beginPath()
  ctx.ellipse(86, 74, 10, 6, 0, 0, Math.PI * 2)
  ctx.ellipse(170, 74, 10, 6, 0, 0, Math.PI * 2)
  ctx.fill()

  // 治愈微笑
  ctx.strokeStyle = '#52525b'
  ctx.lineWidth = 4.5
  ctx.beginPath()
  ctx.arc(128, 72, 12, Math.PI * 0.15, Math.PI * 0.85)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** 绘制精致金色收获小花篮徽章（致敬王者农场收获气泡） */
function createHarvestBasketTexture() {
  const c = document.createElement('canvas')
  c.width = 160
  c.height = 160
  const ctx = c.getContext('2d')

  // 外层金色圣光晕
  const glow = ctx.createRadialGradient(80, 80, 18, 80, 80, 74)
  glow.addColorStop(0, 'rgba(255, 251, 215, 0.98)')
  glow.addColorStop(0.55, 'rgba(251, 191, 36, 0.78)')
  glow.addColorStop(1, 'rgba(245, 158, 11, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(80, 80, 74, 0, Math.PI * 2)
  ctx.fill()

  // 奶白金边圆底
  ctx.fillStyle = '#fffdf0'
  ctx.beginPath()
  ctx.arc(80, 80, 42, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#f59e0b'
  ctx.lineWidth = 5
  ctx.stroke()

  // 精致金色小篮子矢量绘制
  ctx.strokeStyle = '#d97706'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  // 提手
  ctx.beginPath()
  ctx.arc(80, 72, 16, Math.PI, 0)
  ctx.stroke()
  // 篮身
  ctx.fillStyle = '#f59e0b'
  ctx.beginPath()
  ctx.moveTo(56, 74)
  ctx.lineTo(104, 74)
  ctx.lineTo(96, 102)
  ctx.lineTo(64, 102)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#fef3c7'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(62, 84)
  ctx.lineTo(98, 84)
  ctx.moveTo(65, 93)
  ctx.lineTo(95, 93)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// 精细 3D 植物建模已拆分至 ./plantModels3D.js（带叶脉/花瓣丝光/树皮/菌褶程序化纹理与曲面几何）

// ═══════════════════════════════════════════════════════════════════
// 精细庭院建筑与氛围摆件（石砖围边、草帽雕像、木栅栏、花架、石灯笼、白云）
// ═══════════════════════════════════════════════════════════════════

function buildBrickBorder(borderHalf) {
  const g = new THREE.Group()
  const palette = [0xd6d3d1, 0xcbd5e1, 0xe2e8f0, 0xc4c2be]
  const brickCountPerSide = 9
  const totalSpan = borderHalf * 2
  const brickLen = totalSpan / brickCountPerSide - 0.04

  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < brickCountPerSide; i++) {
      const offset = -borderHalf + (i + 0.5) * (totalSpan / brickCountPerSide)
      const mat = new THREE.MeshStandardMaterial({
        color: palette[(i + side) % palette.length],
        roughness: 0.82,
      })
      const isHoriz = side < 2
      const brick = new THREE.Mesh(
        new THREE.BoxGeometry(isHoriz ? brickLen : 0.34, 0.28, isHoriz ? 0.34 : brickLen),
        mat
      )
      if (side === 0) brick.position.set(offset, 0.15, -borderHalf)
      if (side === 1) brick.position.set(offset, 0.15, borderHalf)
      if (side === 2) brick.position.set(-borderHalf, 0.15, offset)
      if (side === 3) brick.position.set(borderHalf, 0.15, offset)
      brick.castShadow = true
      brick.receiveShadow = true
      g.add(brick)
    }
  }
  return g
}

function buildGuardianStatue(faceTex) {
  const statue = new THREE.Group()
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e0dc, roughness: 0.72 })

  // 三层精致圆石雕花底座
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.15, 24), stoneMat)
  b1.position.y = 0.075
  b1.receiveShadow = true
  statue.add(b1)

  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.78, 0.14, 24), stoneMat)
  b2.position.y = 0.22
  b2.receiveShadow = true
  statue.add(b2)

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.42, 20), stoneMat)
  ped.position.y = 0.48
  ped.castShadow = true
  statue.add(ped)

  // 紫色能量宝石
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 0.9 })
  )
  gem.position.set(0, 0.48, 0.36)
  statue.add(gem)

  // 小精灵身体与微笑圆头
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf5f2eb, roughness: 0.45 })
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16), bodyMat)
  body.scale.set(0.92, 1.12, 0.85)
  body.position.y = 0.94
  body.castShadow = true
  statue.add(body)

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 24, 18),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.42 })
  )
  head.position.y = 1.44
  head.rotation.y = -Math.PI / 2
  head.castShadow = true
  statue.add(head)

  // 精致金色草帽 + 白色小雏菊装饰
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.06, 24), hatMat)
  brim.position.y = 1.68
  brim.rotation.x = -0.14
  brim.castShadow = true
  statue.add(brim)

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hatMat
  )
  crown.position.y = 1.68
  crown.castShadow = true
  statue.add(crown)

  const ribbon = new THREE.Mesh(
    new THREE.TorusGeometry(0.31, 0.035, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.5 })
  )
  ribbon.position.y = 1.72
  ribbon.rotation.x = Math.PI / 2 - 0.14
  statue.add(ribbon)

  const daisy = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 0.35 })
  )
  daisy.position.set(0.24, 1.76, 0.24)
  statue.add(daisy)

  // 手捧 3D 向日葵
  const sfStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.03, 0.48, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a })
  )
  sfStem.position.set(0.28, 1.05, 0.26)
  sfStem.rotation.z = -0.35
  statue.add(sfStem)

  const sfHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.05, 14),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.35 })
  )
  sfHead.position.set(0.38, 1.28, 0.28)
  sfHead.rotation.x = Math.PI / 2
  statue.add(sfHead)

  // 底座旁一圈野花小草丛
  const bushColors = [0x4ade80, 0x22c55e, 0xfacc15, 0xf472b6]
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8
    const b = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({ color: bushColors[i % bushColors.length], roughness: 0.7 })
    )
    b.position.set(Math.cos(a) * 0.92, 0.16, Math.sin(a) * 0.92)
    statue.add(b)
  }

  statue.userData.isStatue = true
  return statue
}

function buildGardenArchway() {
  const g = new THREE.Group()
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 })
  for (const dir of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.1, 10), woodMat)
    post.position.set(dir * 1.9, 1.55, 0)
    post.castShadow = true
    g.add(post)
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.2, 0.26), woodMat)
  beam.position.set(0, 3.05, 0)
  beam.castShadow = true
  g.add(beam)

  // 垂挂暖光星星灯串
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.1 })
  for (let i = -3; i <= 3; i++) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), bulbMat)
    bulb.position.set(i * 0.54, 2.86 - Math.cos(i * 0.4) * 0.12, 0.12)
    g.add(bulb)
  }
  return g
}

function buildWoodenFence(length = 6, posts = 4) {
  const g = new THREE.Group()
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 })
  for (let i = 0; i < posts; i++) {
    const x = -length / 2 + (i * length) / (posts - 1)
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), woodMat)
    p.position.set(x, 0.42, 0)
    p.castShadow = true
    g.add(p)
  }
  for (const y of [0.3, 0.62]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length + 0.2, 0.1, 0.08), woodMat)
    rail.position.set(0, y, 0)
    rail.castShadow = true
    g.add(rail)
  }
  return g
}

function buildStoneLantern() {
  const g = new THREE.Group()
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.82 })
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.14, 6), stoneMat)
  base.position.y = 0.07
  g.add(base)

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.5, 6), stoneMat)
  post.position.y = 0.38
  post.castShadow = true
  g.add(post)

  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.32, 6),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.0, roughness: 0.25 })
  )
  lamp.position.y = 0.78
  g.add(lamp)

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.26, 6),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.55 })
  )
  roof.position.y = 1.06
  roof.castShadow = true
  g.add(roof)
  return g
}

function buildLushBgTree(scale = 1) {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.28, 1.5, 10),
    new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 })
  )
  trunk.position.y = 0.75
  trunk.castShadow = true
  g.add(trunk)

  const greens = [0x15803d, 0x16a34a, 0x22c55e]
  const balls = [
    [0, 1.9, 0, 0.92],
    [0.58, 1.55, 0.28, 0.66],
    [-0.55, 1.6, 0.22, 0.68],
    [0.12, 1.62, -0.58, 0.64],
    [0, 2.38, 0, 0.56],
  ]
  balls.forEach(([x, y, z, r], i) => {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 1),
      new THREE.MeshStandardMaterial({ color: greens[i % greens.length], roughness: 0.75 })
    )
    m.position.set(x, y, z)
    m.castShadow = true
    g.add(m)
  })
  g.scale.setScalar(scale)
  return g
}

function buildFluffyCloud() {
  const g = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.88 })
  const puffs = [[0, 0, 0, 1.1], [0.95, -0.1, 0.1, 0.85], [-0.95, -0.15, -0.1, 0.8], [0.45, 0.35, 0, 0.7]]
  for (const [x, y, z, r] of puffs) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat)
    p.position.set(x, y, z)
    g.add(p)
  }
  return g
}

// ═══════════════════════════════════════════════════════════════════
// 主引擎入口
// ═══════════════════════════════════════════════════════════════════

export function createGarden3DEngine(container, { onSelectSlot, onClickStatue } = {}) {
  const width = container.clientWidth || window.innerWidth
  const height = container.clientHeight || window.innerHeight

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x9bd7ec)
  scene.fog = new THREE.FogExp2(0x9bd7ec, 0.022)

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140)
  camera.position.set(0, 7.6, 11.2)

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  container.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.enablePan = false
  controls.minDistance = 5.2
  controls.maxDistance = 17.5
  controls.minPolarAngle = Math.PI * 0.15
  controls.maxPolarAngle = Math.PI * 0.44
  controls.target.set(0, 0.6, 0.2)

  // 光照系统
  const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 1.0)
  scene.add(hemiLight)

  const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.75)
  sunLight.position.set(10, 15, 8)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.set(1024, 1024)
  sunLight.shadow.camera.near = 1
  sunLight.shadow.camera.far = 42
  sunLight.shadow.camera.left = -13
  sunLight.shadow.camera.right = 13
  sunLight.shadow.camera.top = 13
  sunLight.shadow.camera.bottom = -13
  sunLight.shadow.bias = -0.0004
  scene.add(sunLight)

  const nightLampLight = new THREE.PointLight(0xfbbf24, 0, 16)
  nightLampLight.position.set(0, 3.6, 0)
  scene.add(nightLampLight)

  // 纹理资源
  const grassTex = createGrassTexture()
  const soilTex = createFurrowedSoilTexture()
  const faceTex = createStatueFaceTexture()
  const harvestTex = createHarvestBasketTexture()

  // 1. 斑驳青草地 + 暖色泥土庭院 + 鹅卵石踏脚石
  const grassGround = new THREE.Mesh(
    new THREE.CircleGeometry(36, 56),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.94 })
  )
  grassGround.rotation.x = -Math.PI / 2
  grassGround.receiveShadow = true
  scene.add(grassGround)

  const dirtPath = new THREE.Mesh(
    new THREE.CircleGeometry(6.9, 40),
    new THREE.MeshStandardMaterial({ color: 0xc2a882, roughness: 0.96 })
  )
  dirtPath.rotation.x = -Math.PI / 2
  dirtPath.position.y = 0.015
  dirtPath.receiveShadow = true
  scene.add(dirtPath)

  // 入口鹅卵石小路
  const stoneStepMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 })
  for (let i = 0; i < 7; i++) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.05, 10), stoneStepMat)
    step.position.set((i % 2 === 0 ? -0.35 : 0.35), 0.03, 4.1 + i * 0.72)
    step.receiveShadow = true
    scene.add(step)
  }

  // 2. 36 块独立倒角石砖围边 + 9 块带真实垄沟纹理的肥沃耕地
  const borderHalf = PLOT_SPACING * 1.5 + 0.28
  scene.add(buildBrickBorder(borderHalf))

  const plotMeshes = []
  const plotHighlight = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.06, 4),
    new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide })
  )
  plotHighlight.rotation.x = -Math.PI / 2
  plotHighlight.rotation.z = Math.PI / 4
  plotHighlight.position.y = 0.31
  scene.add(plotHighlight)

  const soilMat = new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.92 })
  for (let i = 0; i < 9; i++) {
    const { x, z } = getSlotPosition(i)
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 1.9), soilMat)
    soil.position.set(x, 0.18, z)
    soil.receiveShadow = true
    soil.userData.slotIndex = i
    scene.add(soil)
    plotMeshes.push(soil)
  }

  // 3. 庭院精致摆件：草帽守护精灵、北侧木质星星花架、原木栅栏、4 盏石灯笼、远景大树与野花
  const statue = buildGuardianStatue(faceTex)
  statue.position.set(4.5, 0.02, 2.3)
  statue.rotation.y = -0.52
  scene.add(statue)

  const archway = buildGardenArchway()
  archway.position.set(0, 0, -5.2)
  scene.add(archway)

  const fLeft = buildWoodenFence(5.5, 4)
  fLeft.position.set(-5.6, 0, -5.2)
  scene.add(fLeft)

  const fRight = buildWoodenFence(5.5, 4)
  fRight.position.set(5.6, 0, -5.2)
  scene.add(fRight)

  for (const [lx, lz] of [[-4.3, -3.7], [4.3, -3.7], [-4.3, 3.7], [4.3, 3.7]]) {
    const lantern = buildStoneLantern()
    lantern.position.set(lx, 0.02, lz)
    scene.add(lantern)
  }

  const treePositions = [
    [-9.2, -7.2, 1.3], [-5.2, -9.2, 1.1], [5.8, -8.8, 1.2],
    [9.4, -6.2, 1.25], [-9.8, 1.6, 1.15], [9.8, 2.4, 1.1],
    [-8.0, 7.6, 1.2], [8.2, 7.2, 1.1],
  ]
  for (const [tx, tz, sc] of treePositions) {
    const tr = buildLushBgTree(sc)
    tr.position.set(tx, 0, tz)
    scene.add(tr)
  }

  // 草坪野花点缀
  const flowerColors = [0xf472b6, 0xfde047, 0x60a5fa, 0xffffff]
  for (let i = 0; i < 36; i++) {
    const angle = Math.random() * Math.PI * 2
    const dist = 7.2 + Math.random() * 6.5
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.6 })
    )
    fl.position.set(Math.cos(angle) * dist, 0.1, Math.sin(angle) * dist)
    scene.add(fl)
  }

  // 天空 3D 飘动白云（日间可见）
  const cloudsGroup = new THREE.Group()
  const cloudList = []
  for (let i = 0; i < 5; i++) {
    const cl = buildFluffyCloud()
    cl.position.set(-14 + i * 7, 9.5 + (i % 2) * 1.4, -14 - (i % 3) * 3)
    cloudsGroup.add(cl)
    cloudList.push(cl)
  }
  scene.add(cloudsGroup)

  // 氛围微光粒子（日间花瓣/微光，夜间萤火虫）
  const moteCount = 75
  const motePositions = new Float32Array(moteCount * 3)
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 18
    motePositions[i * 3 + 1] = 0.5 + Math.random() * 4.8
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 18
  }
  const moteGeo = new THREE.BufferGeometry()
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
  const moteMat = new THREE.PointsMaterial({ color: 0xfef08a, size: 0.16, transparent: true, opacity: 0.8 })
  const motes = new THREE.Points(moteGeo, moteMat)
  scene.add(motes)

  // 浇水 3D 露珠雨滴
  const rainGroup = new THREE.Group()
  rainGroup.visible = false
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  const drops = []
  for (let i = 0; i < 42; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 6), dropMat)
    drop.scale.set(0.68, 2.2, 0.68)
    drop.position.set((Math.random() - 0.5) * 1.5, Math.random() * 3.4, (Math.random() - 0.5) * 1.5)
    rainGroup.add(drop)
    drops.push(drop)
  }
  scene.add(rainGroup)

  // 植物容器组
  const plantsGroup = new THREE.Group()
  scene.add(plantsGroup)
  const activePlantMeshes = []

  // Raycaster 点击拾取
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let downPos = { x: 0, y: 0 }

  const onPointerDown = (e) => { downPos = { x: e.clientX, y: e.clientY } }
  const onPointerUp = (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)

    if (raycaster.intersectObject(statue, true).length > 0) {
      onClickStatue?.()
      return
    }
    const hits = raycaster.intersectObjects([...plotMeshes, ...activePlantMeshes], true)
    if (hits.length > 0) {
      let obj = hits[0].object
      while (obj && obj.userData.slotIndex == null && obj.parent) obj = obj.parent
      if (obj && obj.userData.slotIndex != null) onSelectSlot?.(obj.userData.slotIndex)
    }
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown)
  renderer.domElement.addEventListener('pointerup', onPointerUp)

  const onResize = () => {
    const w = container.clientWidth || window.innerWidth
    const h = container.clientHeight || window.innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  let rafId
  const clock = new THREE.Clock()
  const animate = () => {
    const t = clock.getElapsedTime()
    controls.update()

    // 植物微风轻摆 + 双星轨旋转 + 3D星花旋转 + 金色小花篮悬浮
    activePlantMeshes.forEach((mesh, idx) => {
      mesh.rotation.z = Math.sin(t * 1.45 + idx * 0.9) * 0.03
      mesh.rotation.x = Math.cos(t * 1.1 + idx * 1.3) * 0.016
      mesh.traverse((child) => {
        if (child.userData.isHarvestBadge) {
          child.position.y = 2.48 + Math.sin(t * 2.8 + idx) * 0.14
        }
        if (child.userData.spinRing) {
          child.rotation.z = t * 0.9
        }
        if (child.userData.spinRingReverse) {
          child.rotation.z = -t * 1.15
        }
        if (child.userData.spinStar) {
          child.rotation.y = t * 1.1 + idx
        }
      })
    })

    // 白云缓缓飘动
    for (const cl of cloudList) {
      cl.position.x += 0.006
      if (cl.position.x > 18) cl.position.x = -18
    }

    // 氛围微光粒子上升
    const posArr = moteGeo.attributes.position.array
    for (let i = 0; i < moteCount; i++) {
      posArr[i * 3 + 1] += 0.008
      if (posArr[i * 3 + 1] > 5.4) posArr[i * 3 + 1] = 0.5
    }
    moteGeo.attributes.position.needsUpdate = true

    if (rainGroup.visible) {
      for (const d of drops) {
        d.position.y -= 0.13
        if (d.position.y < 0.25) d.position.y = 3.4
      }
    }

    renderer.render(scene, camera)
    rafId = requestAnimationFrame(animate)
  }
  animate()

  return {
    syncPlants(slots) {
      while (plantsGroup.children.length > 0) plantsGroup.remove(plantsGroup.children[0])
      activePlantMeshes.length = 0
      slots.forEach((plant, idx) => {
        if (!plant) return
        const { x, z } = getSlotPosition(idx)
        const stage = Math.min(2, Number(plant.growthStage) || 0)
        // 仅「盛放且未采摘」时在头顶亮起金色小花篮徽章
        const badgeTex = stage >= 2 && !plant.harvested ? harvestTex : null
        const mesh = buildDetailedPlant3D(plant.plantType, stage, badgeTex)
        mesh.position.set(x, 0.28, z)
        mesh.userData.slotIndex = idx
        plantsGroup.add(mesh)
        activePlantMeshes.push(mesh)
      })
    },
    setSelectedSlot(idx) {
      const { x, z } = getSlotPosition(idx)
      plotHighlight.position.set(x, 0.305, z)
    },
    setWatering(active, slotIdx = 0) {
      if (active) {
        const { x, z } = getSlotPosition(slotIdx)
        rainGroup.position.set(x, 0.28, z)
      }
      rainGroup.visible = Boolean(active)
    },
    setTimeTheme(mode = 'day') {
      const isNight = mode === 'night'
      cloudsGroup.visible = !isNight
      if (isNight) {
        scene.background = new THREE.Color(0x071525)
        scene.fog = new THREE.FogExp2(0x071525, 0.032)
        hemiLight.color.setHex(0x38bdf8)
        hemiLight.groundColor.setHex(0x064e3b)
        hemiLight.intensity = 0.55
        sunLight.color.setHex(0xbae6fd)
        sunLight.intensity = 0.78
        nightLampLight.intensity = 3.2
        moteMat.color.setHex(0x6ee7b7)
        moteMat.size = 0.24
      } else {
        scene.background = new THREE.Color(0x9bd7ec)
        scene.fog = new THREE.FogExp2(0x9bd7ec, 0.02)
        hemiLight.color.setHex(0xfffbeb)
        hemiLight.groundColor.setHex(0x3f6212)
        hemiLight.intensity = 1.0
        sunLight.color.setHex(0xfff7ed)
        sunLight.intensity = 1.75
        nightLampLight.intensity = 0
        moteMat.color.setHex(0xfef08a)
        moteMat.size = 0.16
      }
    },
    resetCamera() {
      camera.position.set(0, 7.6, 11.2)
      controls.target.set(0, 0.6, 0.2)
      controls.update()
    },
    dispose() {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      grassTex.dispose()
      soilTex.dispose()
      faceTex.dispose()
      harvestTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    },
  }
}
