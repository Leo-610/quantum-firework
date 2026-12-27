/**
 * 量子烟火 · Three.js 真实 3D 秘密花园渲染引擎
 * - 真实阳光草坪 / 星夜萤火双光照主题
 * - 3×3 石砖围边立体耕地 + 守护小精灵雕像 + 飞檐石灯笼 + 远景树林栅栏
 * - 6 种情绪植物 × 3 个截然不同的真实 3D 立体模型（萌芽 / 抽枝含苞 / 华丽盛放 + 悬浮金色采摘徽章）
 * - OrbitControls 丝滑 360° 旋转缩放 + Raycaster 点击拾取 + 3D 浇水雨滴与升级光环特效
 */

import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { resolvePlantVisual } from '../../constants/plantVisuals'

const PLOT_SPACING = 2.05

/** 9 块耕地的 3D 网格坐标 (row, col) -> (x, z) */
export function getSlotPosition(index) {
  const row = Math.floor(index / 3) - 1
  const col = (index % 3) - 1
  return { x: col * PLOT_SPACING, z: row * PLOT_SPACING }
}

/** 绘制金色悬浮「可采摘微光」徽章纹理（类似农场收获小篮子） */
function createHarvestBadgeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')

  // 外圈金色柔光
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 58)
  grad.addColorStop(0, 'rgba(255, 250, 210, 1)')
  grad.addColorStop(0.55, 'rgba(251, 191, 36, 0.92)')
  grad.addColorStop(1, 'rgba(245, 158, 11, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(64, 64, 58, 0, Math.PI * 2)
  ctx.fill()

  // 内白金圆牌
  ctx.fillStyle = '#fffbeb'
  ctx.beginPath()
  ctx.arc(64, 64, 34, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#f59e0b'
  ctx.lineWidth = 5
  ctx.stroke()

  // 中心星星/小篮子图标
  ctx.fillStyle = '#d97706'
  ctx.font = 'bold 34px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('✨', 64, 66)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** 构建单个 3D 植物模型（阶段 0 萌芽 / 阶段 1 抽枝含苞 / 阶段 2 品种专属华丽盛放） */
function buildPlant3D(plantType, stage, harvestTex) {
  const group = new THREE.Group()
  const visual = resolvePlantVisual(plantType)
  const accentColor = new THREE.Color(visual.color || '#34d399')

  // 土壤小丘
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.95 })
  )
  mound.scale.set(1, 0.45, 1)
  mound.receiveShadow = true
  group.add(mound)

  // ── 阶段 0：萌芽期（破土发光嫩芽） ──
  if (stage <= 0) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.055, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.5 })
    )
    stem.position.y = 0.28
    stem.castShadow = true
    group.add(stem)

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.25,
      roughness: 0.4,
    })
    for (const dir of [-1, 1]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), leafMat)
      leaf.scale.set(1.4, 0.35, 0.75)
      leaf.position.set(dir * 0.18, 0.52, 0)
      leaf.rotation.z = dir * -0.45
      leaf.castShadow = true
      group.add(leaf)
    }
    return group
  }

  // ── 阶段 1：抽枝含苞期（枝叶舒展 + 品种专属花蕾/幼晶） ──
  if (stage === 1) {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.08, 0.95, 10),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.6 })
    )
    stem.position.y = 0.48
    stem.castShadow = true
    group.add(stem)

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI * 2 * i) / 4 + 0.4
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.52, 6), leafMat)
      leaf.position.set(Math.cos(angle) * 0.24, 0.42 + (i % 2) * 0.18, Math.sin(angle) * 0.24)
      leaf.rotation.z = -Math.cos(angle) * 0.85
      leaf.rotation.x = Math.sin(angle) * 0.85
      leaf.castShadow = true
      group.add(leaf)
    }

    const bud = new THREE.Mesh(
      visual.key === 'crystal'
        ? new THREE.OctahedronGeometry(0.28, 0)
        : new THREE.SphereGeometry(0.24, 14, 12),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    )
    bud.scale.set(0.85, 1.35, 0.85)
    bud.position.y = 1.04
    bud.castShadow = true
    group.add(bud)
    return group
  }

  // ── 阶段 2：华丽盛放期（6 大品种各自专属 3D 立体模型） ──
  if (visual.key === 'crystal') {
    const crysMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.35,
    })
    const specs = [
      { x: 0, z: 0, h: 1.55, r: 0.24, rx: 0, rz: 0 },
      { x: 0.3, z: 0.16, h: 1.05, r: 0.17, rx: 0.18, rz: -0.25 },
      { x: -0.28, z: 0.18, h: 1.12, r: 0.18, rx: 0.2, rz: 0.24 },
      { x: 0.14, z: -0.3, h: 0.92, r: 0.15, rx: -0.22, rz: -0.1 },
      { x: -0.22, z: -0.24, h: 0.84, r: 0.14, rx: -0.2, rz: 0.2 },
    ]
    for (const s of specs) {
      const shard = new THREE.Mesh(new THREE.CylinderGeometry(0.02, s.r, s.h, 6), crysMat)
      shard.position.set(s.x, s.h / 2 + 0.05, s.z)
      shard.rotation.set(s.rx, 0, s.rz)
      shard.castShadow = true
      group.add(shard)
    }
  } else if (visual.key === 'flower') {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.08, 1.05, 10),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
    )
    stem.position.y = 0.52
    stem.castShadow = true
    group.add(stem)

    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      emissive: 0xec4899,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 7 : 5
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + ring * 0.35
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), petalMat)
        petal.scale.set(0.65, 1.5, 0.35)
        petal.position.set(Math.cos(a) * (0.36 - ring * 0.14), 1.08 + ring * 0.1, Math.sin(a) * (0.36 - ring * 0.14))
        petal.rotation.y = -a
        petal.rotation.z = ring === 0 ? 0.95 : 0.45
        petal.castShadow = true
        group.add(petal)
      }
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
    )
    core.position.y = 1.15
    group.add(core)
  } else if (visual.key === 'mushroom') {
    const stems = [
      { x: 0, z: 0, h: 0.95, r: 0.18, capR: 0.56, color: 0xf59e0b },
      { x: -0.4, z: 0.22, h: 0.55, r: 0.11, capR: 0.32, color: 0xa855f7 },
      { x: 0.38, z: -0.18, h: 0.62, r: 0.12, capR: 0.36, color: 0xfbbf24 },
    ]
    for (const m of stems) {
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(m.r * 0.85, m.r, m.h, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
      )
      st.position.set(m.x, m.h / 2 + 0.05, m.z)
      st.castShadow = true
      group.add(st)

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(m.capR, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
        new THREE.MeshStandardMaterial({
          color: m.color,
          emissive: m.color,
          emissiveIntensity: 0.4,
          roughness: 0.35,
        })
      )
      cap.position.set(m.x, m.h + 0.02, m.z)
      cap.castShadow = true
      group.add(cap)
    }
  } else if (visual.key === 'star') {
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    })
    const coords = [
      { x: 0, z: 0, h: 1.38, s: 0.26 },
      { x: -0.32, z: 0.18, h: 1.02, s: 0.18 },
      { x: 0.3, z: -0.2, h: 1.12, s: 0.2 },
      { x: 0.22, z: 0.28, h: 0.88, s: 0.16 },
    ]
    for (const c of coords) {
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.04, c.h, 8),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
      )
      stalk.position.set(c.x, c.h / 2, c.z)
      group.add(stalk)

      const star = new THREE.Mesh(new THREE.OctahedronGeometry(c.s, 0), starMat)
      star.position.set(c.x, c.h + 0.06, c.z)
      star.castShadow = true
      group.add(star)
    }
  } else if (visual.key === 'grass') {
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x10b981,
      emissiveIntensity: 0.25,
      roughness: 0.45,
    })
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.25, 5), bladeMat)
      blade.position.set(Math.cos(a) * 0.22, 0.62, Math.sin(a) * 0.22)
      blade.rotation.z = -Math.cos(a) * 0.42
      blade.rotation.x = Math.sin(a) * 0.42
      blade.castShadow = true
      group.add(blade)
    }
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * 2 * i) / 3
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0x0ff0fc, emissive: 0x0ff0fc, emissiveIntensity: 0.8 })
      )
      orb.position.set(Math.cos(a) * 0.34, 1.05 + i * 0.1, Math.sin(a) * 0.34)
      group.add(orb)
    }
  } else {
    // 默认 & tree（微光果树 — 致敬王者农场挂满发光金果的治愈果树！）
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.2, 0.85, 10),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
    )
    trunk.position.y = 0.45
    trunk.castShadow = true
    group.add(trunk)

    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      emissive: 0x065f46,
      emissiveIntensity: 0.18,
      roughness: 0.65,
    })
    const tiers = [
      { y: 1.02, r: 0.66, h: 0.72 },
      { y: 1.45, r: 0.5, h: 0.62 },
      { y: 1.82, r: 0.32, h: 0.48 },
    ]
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), foliageMat)
      cone.position.y = t.y
      cone.castShadow = true
      group.add(cone)
    }

    // 挂在树冠上的发光金果
    const fruitMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    })
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), fruitMat)
      fruit.position.set(Math.cos(a) * 0.45, 0.98 + (i % 2) * 0.36, Math.sin(a) * 0.45)
      group.add(fruit)
    }
  }

  // 盛放期头顶悬浮「金色可采摘微光徽章」
  if (harvestTex) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: harvestTex, transparent: true, depthWrite: false })
    )
    sprite.scale.set(0.68, 0.68, 1)
    sprite.position.set(0, 2.35, 0)
    sprite.userData.isHarvestBadge = true
    group.add(sprite)
  }

  return group
}

/** 创建庭院守护小精灵雕像（戴草帽的治愈系小雕塑，致敬王者农场氛围） */
function buildGuardianStatue() {
  const statue = new THREE.Group()

  // 两层圆形石阶底座
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8 })
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.96, 0.16, 20), stoneMat)
  base1.position.y = 0.08
  base1.receiveShadow = true
  statue.add(base1)

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.16, 20), stoneMat)
  base2.position.y = 0.24
  base2.receiveShadow = true
  statue.add(base2)

  // 镶嵌紫色能量晶石的柱座
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.65 })
  )
  ped.position.y = 0.52
  ped.castShadow = true
  statue.add(ped)

  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x9333ea, emissiveIntensity: 0.8 })
  )
  gem.position.set(0, 0.52, 0.35)
  statue.add(gem)

  // 圆润治愈系小精灵身体与头部
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.45 })
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), bodyMat)
  body.scale.set(0.9, 1.1, 0.85)
  body.position.y = 0.95
  body.castShadow = true
  statue.add(body)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), bodyMat)
  head.position.y = 1.42
  head.castShadow = true
  statue.add(head)

  // 标志性金色草帽
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.06, 20), hatMat)
  brim.position.y = 1.66
  brim.rotation.x = -0.12
  brim.castShadow = true
  statue.add(brim)

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hatMat
  )
  crown.position.y = 1.66
  crown.castShadow = true
  statue.add(crown)

  statue.userData.isStatue = true
  return statue
}

/** 创建中式飞檐小石灯笼 */
function buildStoneLantern() {
  const g = new THREE.Group()
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 })
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), stoneMat)
  post.position.y = 0.28
  post.castShadow = true
  g.add(post)

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.34, 0.32),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    })
  )
  lamp.position.y = 0.7
  g.add(lamp)

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.24, 4),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6 })
  )
  roof.position.y = 0.98
  roof.rotation.y = Math.PI / 4
  roof.castShadow = true
  g.add(roof)
  return g
}

/** 创建背景装饰树 */
function buildBgTree(scale = 1) {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1.3, 8),
    new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 })
  )
  trunk.position.y = 0.65
  trunk.castShadow = true
  g.add(trunk)

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 })
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), leafMat)
  c1.position.y = 1.65
  c1.castShadow = true
  g.add(c1)

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), leafMat)
  c2.position.set(0.45, 1.35, 0.25)
  g.add(c2)

  g.scale.setScalar(scale)
  return g
}

/** 初始化完整 Three.js 3D 秘密花园控制器 */
export function createGarden3DEngine(container, { onSelectSlot, onClickStatue } = {}) {
  const width = container.clientWidth || window.innerWidth
  const height = container.clientHeight || window.innerHeight

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x9bd3e6)
  scene.fog = new THREE.FogExp2(0x9bd3e6, 0.028)

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120)
  camera.position.set(0, 7.6, 10.6)

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  container.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.enablePan = false
  controls.minDistance = 5.5
  controls.maxDistance = 17
  controls.minPolarAngle = Math.PI * 0.16
  controls.maxPolarAngle = Math.PI * 0.43
  controls.target.set(0, 0.5, 0.2)

  // 光源系统（支持日间暖阳 ↔ 星夜萤火实时切换）
  const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 0.95)
  scene.add(hemiLight)

  const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.65)
  sunLight.position.set(9, 14, 7)
  sunLight.castShadow = true
  sunLight.shadow.mapSize.set(1024, 1024)
  sunLight.shadow.camera.near = 1
  sunLight.shadow.camera.far = 40
  sunLight.shadow.camera.left = -12
  sunLight.shadow.camera.right = 12
  sunLight.shadow.camera.top = 12
  sunLight.shadow.camera.bottom = -12
  sunLight.shadow.bias = -0.0005
  scene.add(sunLight)

  const nightLampLight = new THREE.PointLight(0xfbbf24, 0, 14)
  nightLampLight.position.set(0, 3.2, 0)
  scene.add(nightLampLight)

  // 1. 青翠大草坪 + 暖色泥土庭院小径
  const grassGround = new THREE.Mesh(
    new THREE.CircleGeometry(32, 48),
    new THREE.MeshStandardMaterial({ color: 0x5ca447, roughness: 0.95 })
  )
  grassGround.rotation.x = -Math.PI / 2
  grassGround.receiveShadow = true
  scene.add(grassGround)

  const dirtPath = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 36),
    new THREE.MeshStandardMaterial({ color: 0xb69c77, roughness: 0.98 })
  )
  dirtPath.rotation.x = -Math.PI / 2
  dirtPath.position.y = 0.015
  dirtPath.receiveShadow = true
  scene.add(dirtPath)

  // 2. 石砖围边（3×3 耕地外框）
  const borderSize = PLOT_SPACING * 3 + 0.55
  const borderMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 })
  const borderBase = new THREE.Mesh(
    new THREE.BoxGeometry(borderSize, 0.24, borderSize),
    borderMat
  )
  borderBase.position.y = 0.12
  borderBase.receiveShadow = true
  borderBase.castShadow = true
  scene.add(borderBase)

  // 3. 9 块可交互肥沃耕地
  const plotMeshes = []
  const plotHighlight = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.02, 4),
    new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide })
  )
  plotHighlight.rotation.x = -Math.PI / 2
  plotHighlight.rotation.z = Math.PI / 4
  plotHighlight.position.y = 0.29
  scene.add(plotHighlight)

  for (let i = 0; i < 9; i++) {
    const { x, z } = getSlotPosition(i)
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 0.16, 1.86),
      new THREE.MeshStandardMaterial({ color: 0x855834, roughness: 0.92 })
    )
    soil.position.set(x, 0.21, z)
    soil.receiveShadow = true
    soil.userData.slotIndex = i
    scene.add(soil)
    plotMeshes.push(soil)
  }

  // 4. 守护小精灵雕像 + 4 盏中式石灯笼 + 远景树林
  const statue = buildGuardianStatue()
  statue.position.set(4.5, 0.02, 2.5)
  statue.rotation.y = -0.45
  scene.add(statue)

  const lanternPositions = [
    [-4.2, -3.6], [4.2, -3.6], [-4.2, 3.6], [4.2, 3.6],
  ]
  for (const [lx, lz] of lanternPositions) {
    const lantern = buildStoneLantern()
    lantern.position.set(lx, 0.02, lz)
    scene.add(lantern)
  }

  const treePositions = [
    [-8.5, -6.5, 1.25], [-5.5, -8.2, 1.05], [0.5, -9.2, 1.3],
    [6.2, -7.8, 1.15], [9.0, -5.2, 1.2], [-9.2, 1.5, 1.1],
    [9.4, 2.2, 1.0], [-7.6, 6.8, 1.15], [7.8, 6.5, 1.05],
  ]
  for (const [tx, tz, sc] of treePositions) {
    const tr = buildBgTree(sc)
    tr.position.set(tx, 0, tz)
    scene.add(tr)
  }

  // 5. 氛围粒子（日间花瓣/微光，夜间萤火虫）
  const moteCount = 65
  const motePositions = new Float32Array(moteCount * 3)
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 16
    motePositions[i * 3 + 1] = 0.6 + Math.random() * 4.5
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 16
  }
  const moteGeo = new THREE.BufferGeometry()
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
  const moteMat = new THREE.PointsMaterial({
    color: 0xfef08a,
    size: 0.16,
    transparent: true,
    opacity: 0.78,
  })
  const motes = new THREE.Points(moteGeo, moteMat)
  scene.add(motes)

  // 6. 浇水 3D 露珠雨滴组
  const rainGroup = new THREE.Group()
  rainGroup.visible = false
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  const drops = []
  for (let i = 0; i < 36; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), dropMat)
    drop.scale.set(0.7, 2.1, 0.7)
    drop.position.set((Math.random() - 0.5) * 1.4, Math.random() * 3.2, (Math.random() - 0.5) * 1.4)
    rainGroup.add(drop)
    drops.push(drop)
  }
  scene.add(rainGroup)

  // 7. 植物容器组
  const plantsGroup = new THREE.Group()
  scene.add(plantsGroup)
  const harvestTex = createHarvestBadgeTexture()
  const activePlantMeshes = []

  // Raycaster 点击拾取（区分拖拽与点击）
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let downPos = { x: 0, y: 0 }

  const onPointerDown = (e) => {
    downPos = { x: e.clientX, y: e.clientY }
  }

  const onPointerUp = (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y)
    if (dist > 6) return

    const rect = renderer.domElement.getBoundingClientRect()
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)

    // 检查是否点了守护雕像
    const statueHits = raycaster.intersectObject(statue, true)
    if (statueHits.length > 0) {
      onClickStatue?.()
      return
    }

    // 检查点击了哪块耕地/植物
    const targets = [...plotMeshes, ...activePlantMeshes]
    const hits = raycaster.intersectObjects(targets, true)
    if (hits.length > 0) {
      let obj = hits[0].object
      while (obj && obj.userData.slotIndex == null && obj.parent) {
        obj = obj.parent
      }
      if (obj && obj.userData.slotIndex != null) {
        onSelectSlot?.(obj.userData.slotIndex)
      }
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

  // 动画主循环
  let rafId
  const clock = new THREE.Clock()
  const animate = () => {
    const t = clock.getElapsedTime()
    controls.update()

    // 植物微风轻摆 + 盛放采摘徽章悬浮
    activePlantMeshes.forEach((mesh, idx) => {
      mesh.rotation.z = Math.sin(t * 1.6 + idx * 0.9) * 0.035
      mesh.traverse((child) => {
        if (child.userData.isHarvestBadge) {
          child.position.y = 2.3 + Math.sin(t * 2.8 + idx) * 0.14
        }
      })
    })

    // 氛围粒子缓缓上升
    const posArr = moteGeo.attributes.position.array
    for (let i = 0; i < moteCount; i++) {
      posArr[i * 3 + 1] += 0.008
      if (posArr[i * 3 + 1] > 5.2) posArr[i * 3 + 1] = 0.5
    }
    moteGeo.attributes.position.needsUpdate = true

    // 浇水雨滴下落动画
    if (rainGroup.visible) {
      for (const d of drops) {
        d.position.y -= 0.12
        if (d.position.y < 0.25) d.position.y = 3.2
      }
    }

    renderer.render(scene, camera)
    rafId = requestAnimationFrame(animate)
  }
  animate()

  return {
    /** 同步 9 格植物列表 */
    syncPlants(slots) {
      while (plantsGroup.children.length > 0) {
        plantsGroup.remove(plantsGroup.children[0])
      }
      activePlantMeshes.length = 0

      slots.forEach((plant, idx) => {
        if (!plant) return
        const { x, z } = getSlotPosition(idx)
        const stage = Math.min(2, Number(plant.growthStage) || 0)
        const mesh = buildPlant3D(plant.plantType, stage, harvestTex)
        mesh.position.set(x, 0.28, z)
        mesh.userData.slotIndex = idx
        plantsGroup.add(mesh)
        activePlantMeshes.push(mesh)
      })
    },

    /** 高亮当前选中耕地 */
    setSelectedSlot(idx) {
      const { x, z } = getSlotPosition(idx)
      plotHighlight.position.set(x, 0.295, z)
    },

    /** 控制浇水 3D 露珠雨滴 */
    setWatering(active, slotIdx = 0) {
      if (active) {
        const { x, z } = getSlotPosition(slotIdx)
        rainGroup.position.set(x, 0.28, z)
      }
      rainGroup.visible = Boolean(active)
    },

    /** 切换日间暖阳 ☀️ / 星夜萤火 🌙 */
    setTimeTheme(mode = 'day') {
      if (mode === 'night') {
        scene.background = new THREE.Color(0x071525)
        scene.fog = new THREE.FogExp2(0x071525, 0.036)
        hemiLight.color.setHex(0x38bdf8)
        hemiLight.groundColor.setHex(0x064e3b)
        hemiLight.intensity = 0.55
        sunLight.color.setHex(0xbae6fd)
        sunLight.intensity = 0.75
        nightLampLight.intensity = 2.8
        moteMat.color.setHex(0x6ee7b7)
        moteMat.size = 0.22
      } else {
        scene.background = new THREE.Color(0x9bd3e6)
        scene.fog = new THREE.FogExp2(0x9bd3e6, 0.025)
        hemiLight.color.setHex(0xfffbeb)
        hemiLight.groundColor.setHex(0x3f6212)
        hemiLight.intensity = 0.98
        sunLight.color.setHex(0xfff7ed)
        sunLight.intensity = 1.65
        nightLampLight.intensity = 0
        moteMat.color.setHex(0xfef08a)
        moteMat.size = 0.16
      }
    },

    resetCamera() {
      camera.position.set(0, 7.6, 10.6)
      controls.target.set(0, 0.5, 0.2)
      controls.update()
    },

    dispose() {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      harvestTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    },
  }
}
