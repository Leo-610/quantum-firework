/**
 * 量子烟火 · Three.js 精品级 3D 治愈花园引擎 v3.1
 * - 程序化 PBR 纹理：斑驳青草地、深褐耕作土 + 独立灰度凹凸图、砂砾走道、鹅卵石小径、草帽精灵笑脸
 * - 参考图对齐的花圃建模：9 座独立抬高方形种植箱 + 中央培土丘 + 浅色砌框 + 白色小砾石/嫩芽/育苗木标牌 + 大块错缝砌石墙与圆润石球角柱
 * - 外围山谷庄园景观：连绵远山、波光小溪与拱形木桥、红瓦暖光小木屋、绣球花带、多瓣野花
 * - 原木栅栏、北侧木质花架与暖光彩灯、飞檐石灯笼、手捧向日葵的草帽守护精灵、飘动 3D 白云与星夜弯月
 * - 6 种情绪植物 × 3 阶段高精度 3D 立体模型 + 王者农场风格金色小花篮收获徽章
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildDetailedPlant3D } from './plantModels3D'
import {
  createSkyDomeTexture,
  createStoneTexture,
  createStoneBumpTexture,
  createSoilBumpTexture,
  createWoodTexture,
  createStrawHatTexture,
  createCourtyardPathTexture,
  createGravelTexture,
  buildDetailedSoilPlot,
  buildSoilDetailsInstanced,
  buildGravelInfill,
  buildDetailedStoneBorder,
  buildVineGardenArchway,
  buildDetailedGuardianStatue,
  buildDetailedStoneLantern,
  buildGardenPropsCluster,
  buildDetailedWoodenFence,
  buildScenicTree,
  buildButterfly,
  disposeGardenPropsCache,
} from './gardenProps3D'
import {
  buildRollingHills,
  buildBrookAndBridge,
  buildGardenCottage,
  buildBorderFlowerHedges,
  buildWildflowerClusters,
  buildMiniLantern,
  buildInstancedGrassTufts,
  buildCourtyardPebbles,
  buildFenceBird,
  buildSunbeams,
  createSoftPetalParticleTexture,
} from './gardenLandscape3D'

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

// 精细 3D 植物建模已拆分至 ./plantModels3D.js
// 精细 3D 花圃地床/石墙/花架/雕像/道具建模已拆分至 ./gardenProps3D.js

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

export function createGarden3DEngine(container, { onSelectSlot, onClickStatue, detailLevel } = {}) {
  const width = container.clientWidth || window.innerWidth
  const height = container.clientHeight || window.innerHeight
  // 高/低模分级：移动端或窄屏自动降级细节密度，降低顶点与实例化开销
  const lod = detailLevel || (width < 768 ? 'low' : 'high')

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x9bd7ec)
  scene.fog = new THREE.FogExp2(0x9bd7ec, 0.022)

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140)
  camera.position.set(0, 9.2, 14.2)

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
  controls.maxDistance = 24
  controls.minPolarAngle = Math.PI * 0.15
  controls.maxPolarAngle = Math.PI * 0.44
  controls.target.set(0, 0.8, -0.5)

  // 光照系统（2K 软阴影 + 暖金主阳 + 柔和边缘补光 + 星夜暖灯）
  const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 1.08)
  scene.add(hemiLight)

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.85)
  sunLight.position.set(10, 15, 9)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.set(2048, 2048)
  sunLight.shadow.camera.near = 1
  sunLight.shadow.camera.far = 46
  sunLight.shadow.camera.left = -14
  sunLight.shadow.camera.right = 14
  sunLight.shadow.camera.top = 14
  sunLight.shadow.camera.bottom = -14
  sunLight.shadow.bias = -0.00035
  scene.add(sunLight)

  // 柔和边缘轮廓补光（提升植物与石雕立体感）
  const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.55)
  rimLight.position.set(-10, 8, -9)
  scene.add(rimLight)

  const nightLampLight = new THREE.PointLight(0xfbbf24, 0, 18)
  nightLampLight.position.set(0, 3.8, 0)
  scene.add(nightLampLight)

  // 程序化 PBR 纹理资源
  const grassTex = createGrassTexture()
  const soilTex = createFurrowedSoilTexture()
  const soilBumpTex = createSoilBumpTexture()
  const stoneBumpTex = createStoneBumpTexture()
  const faceTex = createStatueFaceTexture()
  const harvestTex = createHarvestBasketTexture()
  const stoneTex = createStoneTexture()
  const woodTex = createWoodTexture()
  const strawTex = createStrawHatTexture()
  const courtyardTex = createCourtyardPathTexture()
  const gravelTex = createGravelTexture()
  const daySkyTex = createSkyDomeTexture(false)
  const nightSkyTex = createSkyDomeTexture(true)

  // 渐变天空穹顶（日间晴空暖阳 / 夜间深蓝星穹）
  const skyDomeMat = new THREE.MeshBasicMaterial({ map: daySkyTex, side: THREE.BackSide, fog: false })
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(56, 32, 20), skyDomeMat)
  scene.add(skyDome)

  // 1. 斑驳青草地 + 柔和边缘沙土庭院 + 不规则青石踏脚石
  const grassGround = new THREE.Mesh(
    new THREE.CircleGeometry(42, 64),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.94 })
  )
  grassGround.rotation.x = -Math.PI / 2
  grassGround.receiveShadow = true
  scene.add(grassGround)

  const dirtPath = new THREE.Mesh(
    new THREE.CircleGeometry(7.8, 48),
    new THREE.MeshStandardMaterial({ map: courtyardTex, transparent: true, roughness: 0.96, depthWrite: false })
  )
  dirtPath.rotation.x = -Math.PI / 2
  dirtPath.position.y = 0.02
  dirtPath.receiveShadow = true
  scene.add(dirtPath)

  // 入口不规则青石踏脚石 + 石缝小草
  const stoneStepMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.025,
    color: 0xd6d3cd,
    roughness: 0.84,
  })
  for (let i = 0; i < 7; i++) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.07, 7), stoneStepMat)
    step.scale.set(1.15, 1, 0.85)
    step.rotation.y = i * 0.9
    step.position.set((i % 2 === 0 ? -0.38 : 0.38), 0.035, 4.15 + i * 0.74)
    step.receiveShadow = true
    step.castShadow = true
    scene.add(step)
  }

  // 2. 大块错缝砌石矮墙 + 圆润角柱石球 + 砂砾走道 + 9 座独立抬高种植箱
  const borderHalf = PLOT_SPACING * 1.5 + 0.3
  scene.add(buildDetailedStoneBorder(borderHalf, stoneTex, { bumpTex: stoneBumpTex, detailLevel: lod }))
  scene.add(buildGravelInfill(borderHalf, gravelTex))

  const plotMeshes = []
  const plotHighlight = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.12, 4),
    new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide })
  )
  plotHighlight.rotation.x = -Math.PI / 2
  plotHighlight.rotation.z = Math.PI / 4
  plotHighlight.position.y = 0.44
  scene.add(plotHighlight)

  const plotPositions = []
  for (let i = 0; i < 9; i++) {
    const { x, z } = getSlotPosition(i)
    const soilPlot = buildDetailedSoilPlot(soilTex, i, { bumpTex: soilBumpTex, detailLevel: lod })
    soilPlot.position.set(x, 0, z)
    scene.add(soilPlot)
    plotMeshes.push(soilPlot)
    plotPositions.push({ x, z, slotIndex: i })
  }
  scene.add(buildSoilDetailsInstanced(plotPositions, { detailLevel: lod }))

  // 3. 精装庭院摆件：草帽守护精灵、藤蔓蔷薇花架拱门、雕花木栅栏、4 盏飞檐石灯笼、木桶与浇水壶、樱花/绿意远景树
  const statue = buildDetailedGuardianStatue(faceTex, stoneTex, strawTex)
  statue.position.set(4.65, 0.02, 2.35)
  statue.rotation.y = -0.54
  scene.add(statue)

  const propsCluster = buildGardenPropsCluster(woodTex)
  propsCluster.position.set(-4.65, 0.02, 2.2)
  propsCluster.rotation.y = 0.55
  scene.add(propsCluster)

  const archway = buildVineGardenArchway(woodTex)
  archway.position.set(0, 0, -5.35)
  scene.add(archway)

  const fLeft = buildDetailedWoodenFence(5.8, 5, woodTex)
  fLeft.position.set(-5.7, 0, -5.35)
  scene.add(fLeft)

  const fRight = buildDetailedWoodenFence(5.8, 5, woodTex)
  fRight.position.set(5.7, 0, -5.35)
  scene.add(fRight)

  // 概念图同款：左前斜向矮栅栏 + 后景草坡错落小栅栏 + 右后栅栏上的可爱小黄鸟
  const fSideLeft = buildDetailedWoodenFence(3.8, 4, woodTex)
  fSideLeft.position.set(-9.6, 0, -2.9)
  fSideLeft.rotation.y = 0.52
  scene.add(fSideLeft)

  for (const [fx, fz, flen] of [[-1.6, -8.8, 2.2], [2.4, -8.6, 2.4], [6.4, -9.2, 2.0]]) {
    const fBack = buildDetailedWoodenFence(flen, 3, woodTex)
    fBack.position.set(fx, 0, fz)
    fBack.scale.setScalar(0.82)
    scene.add(fBack)
  }

  const fenceBird = buildFenceBird()
  fenceBird.position.set(5.2, 0.78, -5.35)
  fenceBird.rotation.y = -0.35
  scene.add(fenceBird)

  for (const [lx, lz] of [[-4.35, -3.75], [4.35, -3.75], [-4.35, 3.75], [4.35, 3.75]]) {
    const lantern = buildDetailedStoneLantern(stoneTex)
    lantern.position.set(lx, 0.02, lz)
    scene.add(lantern)
  }

  // 远景绿树与概念图黄金构图大樱花树
  const treePositions = [
    [-10.4, -7.8, 1.38, true], [-5.2, -10.2, 1.18, false], [6.2, -7.8, 1.32, true],
    [11.8, -6.2, 1.28, false], [-10.4, 2.2, 1.2, false], [11.8, 3.2, 1.14, true],
    [-8.6, 8.2, 1.22, false], [10.6, 7.8, 1.12, false],
  ]
  for (const [tx, tz, sc, isSakura] of treePositions) {
    const tr = buildScenicTree(sc, isSakura, woodTex)
    tr.position.set(tx, 0, tz)
    scene.add(tr)
  }

  // 雕像左右迷你暖光小提灯（概念图右下角细节）
  for (const [mx, mz] of [[3.72, 2.45], [5.48, 2.72]]) {
    const ml = buildMiniLantern()
    ml.position.set(mx, 0.02, mz)
    scene.add(ml)
  }

  // 4. 山谷庄园级外围景观：连绵绿意远山、蜿蜒波光小溪与拱形原木桥、红瓦桁架炊烟小木屋、绣球灌木花带、380 簇立体草坪、多瓣野花簇
  scene.add(buildRollingHills())

  const { group: brookGroup, waterTex: brookWaterTex } = buildBrookAndBridge(woodTex, stoneTex)
  scene.add(brookGroup)

  const { group: cottageGroup, windowMat: cottageWinMat, smokePuffs } = buildGardenCottage(woodTex, stoneTex)
  cottageGroup.position.set(-7.6, 0, -7.2)
  cottageGroup.rotation.y = 0.48
  scene.add(cottageGroup)

  scene.add(buildBorderFlowerHedges(borderHalf))
  scene.add(buildInstancedGrassTufts(lod === 'low' ? 240 : 520))
  scene.add(buildCourtyardPebbles(lod === 'low' ? 110 : 220))
  scene.add(buildWildflowerClusters(lod === 'low' ? 22 : 42))

  // 午后暖金斜射丁达尔阳光光束（仅日间可见）
  const { group: sunbeamsGroup, tex: sunbeamTex } = buildSunbeams()
  scene.add(sunbeamsGroup)

  // 3D 飞舞彩蝶（环绕花圃盘旋扇翅）
  const butterflies = []
  const bfColors = [0xfef08a, 0xf9a8d4, 0x7dd3fc, 0xfde047]
  for (let i = 0; i < 4; i++) {
    const bf = buildButterfly(bfColors[i % bfColors.length])
    bf.userData = {
      radius: 2.2 + i * 0.9,
      speed: 0.45 + i * 0.12,
      phase: i * 1.7,
      baseY: 1.5 + (i % 2) * 0.7,
    }
    scene.add(bf)
    butterflies.push(bf)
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

  // 氛围微光粒子（柔光樱花瓣/阳光微尘，彻底消除方块白点！）
  const moteCount = 68
  const motePositions = new Float32Array(moteCount * 3)
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 18
    motePositions[i * 3 + 1] = 0.5 + Math.random() * 5.2
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 18
  }
  const moteGeo = new THREE.BufferGeometry()
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
  const moteTex = createSoftPetalParticleTexture()
  const moteMat = new THREE.PointsMaterial({
    map: moteTex,
    color: 0xffd6e7,
    size: 0.28,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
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

    // 3D 飞舞彩蝶盘旋扇翅
    for (const bf of butterflies) {
      const { radius, speed, phase, baseY } = bf.userData
      const ang = t * speed + phase
      bf.position.set(
        Math.cos(ang) * radius,
        baseY + Math.sin(t * 2.6 + phase) * 0.25,
        Math.sin(ang) * radius
      )
      bf.rotation.y = -ang
      const flap = Math.sin(t * 16 + phase) * 0.65
      bf.children.forEach((w) => {
        if (w.userData.isLeftWing) w.rotation.y = flap
        if (w.userData.isRightWing) w.rotation.y = -flap
      })
    }

    // 小溪波光流动 + 小木屋袅袅炊烟缓缓升腾
    brookWaterTex.offset.x -= 0.0045
    for (const sp of smokePuffs) {
      const cyc = (t * 0.22 + sp.userData.offset) % 1
      sp.position.y = sp.userData.baseY + cyc * 1.9
      sp.position.x = 0.92 + Math.sin(t * 1.2 + sp.userData.offset * 6) * 0.14 + cyc * 0.25
      sp.scale.setScalar(0.65 + cyc * 1.15)
    }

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
        mesh.position.set(x, 0.36, z)
        mesh.userData.slotIndex = idx
        plantsGroup.add(mesh)
        activePlantMeshes.push(mesh)
      })
    },
    setSelectedSlot(idx) {
      const { x, z } = getSlotPosition(idx)
      plotHighlight.position.set(x, 0.44, z)
    },
    setWatering(active, slotIdx = 0) {
      if (active) {
        const { x, z } = getSlotPosition(slotIdx)
        rainGroup.position.set(x, 0.36, z)
      }
      rainGroup.visible = Boolean(active)
    },
    setTimeTheme(mode = 'day') {
      const isNight = mode === 'night'
      cloudsGroup.visible = !isNight
      sunbeamsGroup.visible = !isNight
      skyDomeMat.map = isNight ? nightSkyTex : daySkyTex
      skyDomeMat.needsUpdate = true
      if (isNight) {
        scene.background = new THREE.Color(0x071525)
        scene.fog = new THREE.FogExp2(0x071525, 0.026)
        hemiLight.color.setHex(0x38bdf8)
        hemiLight.groundColor.setHex(0x064e3b)
        hemiLight.intensity = 0.58
        sunLight.color.setHex(0xbae6fd)
        sunLight.intensity = 0.82
        rimLight.color.setHex(0x6366f1)
        rimLight.intensity = 0.45
        nightLampLight.intensity = 3.6
        cottageWinMat.emissiveIntensity = 1.65
        moteMat.color.setHex(0x6ee7b7)
        moteMat.size = 0.34
      } else {
        scene.background = new THREE.Color(0x9bd7ec)
        scene.fog = new THREE.FogExp2(0xd8e9cf, 0.014)
        hemiLight.color.setHex(0xfffbeb)
        hemiLight.groundColor.setHex(0x4d7c0f)
        hemiLight.intensity = 1.12
        sunLight.color.setHex(0xffe9b8)
        sunLight.intensity = 1.95
        rimLight.color.setHex(0xfde68a)
        rimLight.intensity = 0.48
        nightLampLight.intensity = 0
        cottageWinMat.emissiveIntensity = 0.45
        moteMat.color.setHex(0xffd6e7)
        moteMat.size = 0.28
      }
    },
    resetCamera() {
      camera.position.set(0, 9.2, 14.2)
      controls.target.set(0, 0.8, -0.5)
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
      soilBumpTex.dispose()
      stoneBumpTex.dispose()
      faceTex.dispose()
      harvestTex.dispose()
      stoneTex.dispose()
      woodTex.dispose()
      strawTex.dispose()
      courtyardTex.dispose()
      gravelTex.dispose()
      daySkyTex.dispose()
      nightSkyTex.dispose()
      brookWaterTex.dispose()
      sunbeamTex.dispose()
      moteTex.dispose()
      disposeGardenPropsCache()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    },
  }
}
