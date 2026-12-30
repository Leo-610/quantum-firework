/**
 * 量子烟火 · 3D 治愈花园外围山谷景观与建筑精装模块
 * - 连绵远景绿意山丘（告别“空中圆盘”地平线）
 * - 蜿蜒波光小溪 + 跨溪拱形原木小木桥
 * - 田园红瓦暖光园艺小木屋（星夜模式窗灯自动点亮）
 * - 石墙外围绣球花 & 薰衣草层次灌木花带
 * - 真实多瓣立体野花草簇（替代廉价圆球野花）
 */

import * as THREE from 'three'

function createWaterRippleTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 256, 256)
  g.addColorStop(0, '#38bdf8')
  g.addColorStop(0.5, '#0ea5e9')
  g.addColorStop(1, '#22d3ee')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)'
  ctx.lineWidth = 2.4
  for (let i = 0; i < 28; i++) {
    const x = (i * 37) % 256
    const y = (i * 53) % 256
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 22, y - 6, x + 44, y + 2)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 1.5)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** 1. 远景连绵柔和山丘（环绕半径 24~36） */
export function buildRollingHills() {
  const g = new THREE.Group()
  const hillConfigs = [
    { x: -16, z: -22, rx: 14, ry: 4.8, rz: 9, color: 0x4d9a4a },
    { x: 2, z: -25, rx: 16, ry: 5.6, rz: 10, color: 0x3f8b45 },
    { x: 19, z: -20, rx: 13, ry: 4.4, rz: 9, color: 0x55a64e },
    { x: -24, z: -4, rx: 11, ry: 3.6, rz: 12, color: 0x4c9448 },
    { x: 25, z: -2, rx: 12, ry: 3.8, rz: 13, color: 0x458e44 },
    { x: -20, z: 16, rx: 12, ry: 3.2, rz: 10, color: 0x529c4c },
    { x: 20, z: 17, rx: 13, ry: 3.4, rz: 10, color: 0x4a9447 },
  ]
  for (const h of hillConfigs) {
    const geo = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)
    const mat = new THREE.MeshStandardMaterial({ color: h.color, roughness: 0.94 })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.scale.set(h.rx, h.ry, h.rz)
    mesh.position.set(h.x, -0.15, h.z)
    mesh.receiveShadow = true
    g.add(mesh)
  }
  return g
}

/** 2. 蜿蜒波光小溪 + 鹅卵石河岸 + 拱形原木小木桥 */
export function buildBrookAndBridge(woodTex, stoneTex) {
  const g = new THREE.Group()
  const waterTex = createWaterRippleTexture()

  // 蜿蜒溪流路径（绕过花园右侧与后侧）
  const brookPts = [
    new THREE.Vector3(12.5, 0.04, 11.0),
    new THREE.Vector3(8.8, 0.04, 5.2),
    new THREE.Vector3(7.6, 0.04, 0.2),
    new THREE.Vector3(8.4, 0.04, -5.0),
    new THREE.Vector3(12.2, 0.04, -11.5),
  ]
  const brookCurve = new THREE.CatmullRomCurve3(brookPts)
  const waterGeo = new THREE.TubeGeometry(brookCurve, 44, 1.05, 8, false)
  waterGeo.scale(1, 0.08, 1)

  const waterMat = new THREE.MeshPhysicalMaterial({
    map: waterTex,
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.16,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1,
    transparent: true,
    opacity: 0.88,
  })
  const waterMesh = new THREE.Mesh(waterGeo, waterMat)
  waterMesh.position.y = 0.02
  waterMesh.receiveShadow = true
  g.add(waterMesh)

  // 两岸圆润鹅卵石
  const pebbleMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    color: 0xcbd5e1,
    roughness: 0.78,
  })
  for (let i = 0; i <= 26; i++) {
    const t = i / 26
    const p = brookCurve.getPoint(t)
    const tangent = brookCurve.getTangent(t)
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
    for (const side of [-1, 1]) {
      const r = 0.14 + ((i * 13 + (side > 0 ? 5 : 2)) % 5) * 0.035
      const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), pebbleMat)
      pebble.scale.set(1.25, 0.55, 1.05)
      pebble.position.set(
        p.x + normal.x * side * (1.02 + (i % 3) * 0.08),
        r * 0.32,
        p.z + normal.z * side * (1.02 + (i % 3) * 0.08)
      )
      pebble.rotation.y = i * 0.7
      pebble.receiveShadow = true
      g.add(pebble)
    }
  }

  // 跨溪拱形原木小木桥（位于右侧 z ≈ 0.2）
  const bridge = new THREE.Group()
  bridge.position.set(7.65, 0.05, 0.2)
  bridge.rotation.y = 0.12

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0xa16207,
    roughness: 0.82,
  })
  const plankCount = 11
  for (let i = 0; i < plankCount; i++) {
    const u = (i / (plankCount - 1)) * 2 - 1 // -1..1
    const archY = 0.12 + (1 - u * u) * 0.42
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 1.55), woodMat)
    plank.position.set(u * 1.48, archY, 0)
    plank.rotation.z = -u * 0.34
    plank.castShadow = true
    plank.receiveShadow = true
    bridge.add(plank)
  }

  // 双侧弧形扶手与立柱
  for (const side of [-0.74, 0.74]) {
    const railPts = []
    for (let k = -2; k <= 2; k++) {
      const u = k / 2
      const archY = 0.12 + (1 - u * u) * 0.42
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.68, 8), woodMat)
      post.position.set(u * 1.4, archY + 0.32, side)
      post.castShadow = true
      bridge.add(post)
      railPts.push(new THREE.Vector3(u * 1.45, archY + 0.62, side))
    }
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 16, 0.04, 8, false),
      woodMat
    )
    rail.castShadow = true
    bridge.add(rail)
  }

  g.add(bridge)
  return { group: g, waterTex }
}

/** 3. 田园红瓦暖光园艺小木屋（左后方视觉地标） */
export function buildGardenCottage(woodTex, stoneTex) {
  const g = new THREE.Group()

  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xcbc7bf, roughness: 0.85 })
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef9ef, roughness: 0.78 })
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x854d0e, roughness: 0.82 })
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.68 })
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  })

  // 石砌地基
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 2.8), stoneMat)
  base.position.y = 0.21
  base.receiveShadow = true
  base.castShadow = true
  g.add(base)

  // 奶油白小屋墙体
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.0, 2.5), wallMat)
  body.position.y = 1.42
  body.castShadow = true
  body.receiveShadow = true
  g.add(body)

  // 四角深木承重柱
  for (const sx of [-1.52, 1.52]) {
    for (const sz of [-1.22, 1.22]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.05, 0.16), woodMat)
      col.position.set(sx, 1.42, sz)
      col.castShadow = true
      g.add(col)
    }
  }

  // 人字红瓦坡屋顶 + 立体波浪红陶瓦楞条
  const roofShape = new THREE.Shape()
  roofShape.moveTo(-2.12, 0)
  roofShape.lineTo(0, 1.5)
  roofShape.lineTo(2.12, 0)
  roofShape.lineTo(1.88, -0.1)
  roofShape.lineTo(0, 1.22)
  roofShape.lineTo(-1.88, -0.1)
  roofShape.closePath()
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 3.16, bevelEnabled: false })
  roofGeo.translate(0, 0, -1.58)
  const roof = new THREE.Mesh(roofGeo, roofMat)
  roof.position.y = 2.38
  roof.castShadow = true
  g.add(roof)

  // 两侧斜坡立体红陶瓦楞条
  const tileRibMat = new THREE.MeshStandardMaterial({ color: 0xb43409, roughness: 0.65 })
  for (const side of [-1, 1]) {
    for (let t = 0; t < 5; t++) {
      const u = (t + 0.5) / 5
      const rx = side * u * 1.92
      const ry = 2.38 + (1 - u) * 1.48 + 0.05
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.18, 8), tileRibMat)
      rib.rotation.x = Math.PI / 2
      rib.position.set(rx, ry, 0)
      rib.castShadow = true
      g.add(rib)
    }
  }
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.22, 8), tileRibMat)
  ridgeCap.rotation.x = Math.PI / 2
  ridgeCap.position.set(0, 3.9, 0)
  g.add(ridgeCap)

  // 山墙三角填充 + 正面欧式人字深木桁架
  const gableShape = new THREE.Shape()
  gableShape.moveTo(-1.55, 0)
  gableShape.lineTo(0, 1.18)
  gableShape.lineTo(1.55, 0)
  gableShape.closePath()
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 2.5, bevelEnabled: false })
  gableGeo.translate(0, 0, -1.25)
  const gable = new THREE.Mesh(gableGeo, wallMat)
  gable.position.y = 2.4
  g.add(gable)

  const hBeam = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.14, 0.12), woodMat)
  hBeam.position.set(0, 2.42, 1.26)
  g.add(hBeam)
  const vBeam = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.12, 0.12), woodMat)
  vBeam.position.set(0, 2.96, 1.26)
  g.add(vBeam)
  for (const dir of [-1, 1]) {
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), woodMat)
    diag.position.set(dir * 0.42, 2.74, 1.26)
    diag.rotation.z = dir * 0.62
    g.add(diag)
  }

  // 砖砌小烟囱 + 5 团缓缓上升的乳白色袅袅炊烟
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.15, 0.44), stoneMat)
  chimney.position.set(0.92, 3.28, -0.45)
  chimney.castShadow = true
  g.add(chimney)

  const smokePuffs = []
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.56,
  })
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.12 + i * 0.04, 10, 8), smokeMat)
    puff.position.set(0.92 + i * 0.06, 4.0 + i * 0.34, -0.45)
    puff.userData = { baseY: 3.95, offset: i / 5 }
    g.add(puff)
    smokePuffs.push(puff)
  }

  // 门前 3 块圆润入户小石板
  for (let i = 0; i < 3; i++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 7), stoneMat)
    st.scale.set(1.15, 1, 0.85)
    st.position.set(-0.55 + (i % 2 === 0 ? -0.1 : 0.12), 0.03, 1.85 + i * 0.62)
    st.receiveShadow = true
    g.add(st)
  }

  // 圆拱木门
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.32, 0.08), woodMat)
  door.position.set(-0.55, 1.08, 1.26)
  g.add(door)

  // 暖光玻璃窗 + 十字木窗框 + 窗台小花箱
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.68, 0.08), windowMat)
  win.position.set(0.68, 1.48, 1.26)
  g.add(win)

  const winFrameH = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.07, 0.12), woodMat)
  winFrameH.position.set(0.68, 1.48, 1.27)
  g.add(winFrameH)
  const winFrameV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.12), woodMat)
  winFrameV.position.set(0.68, 1.48, 1.27)
  g.add(winFrameV)

  const flowerBox = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.2, 0.24), woodMat)
  flowerBox.position.set(0.68, 1.04, 1.35)
  g.add(flowerBox)
  for (let i = -1; i <= 1; i++) {
    const fl = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 0),
      new THREE.MeshStandardMaterial({ color: i === 0 ? 0xf472b6 : 0xfde047, roughness: 0.5 })
    )
    fl.position.set(0.68 + i * 0.24, 1.18, 1.36)
    g.add(fl)
  }

  return { group: g, windowMat, smokePuffs }
}

/** 4. 石墙外围绣球花 & 薰衣草灌木花带（柔和衔接石墙与草坪） */
export function buildBorderFlowerHedges(borderHalf) {
  const g = new THREE.Group()
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 })
  const hydrangeaColors = [0x93c5fd, 0xf9a8d4, 0xc4b5fd, 0xfef08a]

  const anchors = [
    [-borderHalf - 0.52, -borderHalf + 0.5],
    [-borderHalf - 0.52, 0],
    [-borderHalf - 0.52, borderHalf - 0.6],
    [borderHalf + 0.52, -borderHalf + 0.5],
    [borderHalf + 0.52, -0.4],
    [-borderHalf + 0.6, -borderHalf - 0.52],
    [borderHalf - 0.6, -borderHalf - 0.52],
  ]

  anchors.forEach(([ax, az], idx) => {
    const shrub = new THREE.Group()
    shrub.position.set(ax, 0, az)

    // 3 团深浅绿灌木底座
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + idx
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28 + (k === 0 ? 0.08 : 0), 1), bushMat)
      b.scale.set(1.2, 0.72, 1.15)
      b.position.set(Math.cos(a) * 0.16, 0.18, Math.sin(a) * 0.16)
      b.castShadow = true
      shrub.add(b)
    }

    // 4 朵饱满绣球花簇
    const fColor = hydrangeaColors[idx % hydrangeaColors.length]
    const fMat = new THREE.MeshStandardMaterial({
      color: fColor,
      emissive: fColor,
      emissiveIntensity: 0.16,
      roughness: 0.5,
    })
    for (let k = 0; k < 4; k++) {
      const a = (Math.PI * 2 * k) / 4 + idx * 0.5
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 1), fMat)
      bloom.position.set(Math.cos(a) * 0.22, 0.36 + (k % 2) * 0.08, Math.sin(a) * 0.22)
      shrub.add(bloom)
    }

    g.add(shrub)
  })

  return g
}

/** 5. 精致多瓣立体野花草簇（彻底替代圆球野花） */
export function buildWildflowerClusters(count = 34) {
  const g = new THREE.Group()
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65, side: THREE.DoubleSide })
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.25 })
  const palette = [0xf472b6, 0xffffff, 0x93c5fd, 0xfef08a, 0xc4b5fd]

  const bladeGeo = new THREE.ConeGeometry(0.032, 0.24, 4)
  const petalGeo = new THREE.CircleGeometry(0.055, 6)

  for (let i = 0; i < count; i++) {
    const angle = (i * 2.39996) + 0.4 // 黄金角均匀自然分布
    const dist = 6.8 + ((i * 19) % 100) / 100 * 8.2
    const cx = Math.cos(angle) * dist
    const cz = Math.sin(angle) * dist
    // 避开右侧小溪河道与正前方小路
    if (cx > 5.8 && cx < 10.6 && cz > -7 && cz < 7) continue
    if (Math.abs(cx) < 1.2 && cz > 3.5 && cz < 9.5) continue

    const cluster = new THREE.Group()
    cluster.position.set(cx, 0.02, cz)

    // 3 片辐射小草叶
    for (let b = 0; b < 3; b++) {
      const ba = (Math.PI * 2 * b) / 3 + i
      const blade = new THREE.Mesh(bladeGeo, leafMat)
      blade.position.set(Math.cos(ba) * 0.06, 0.1, Math.sin(ba) * 0.06)
      blade.rotation.set(Math.sin(ba) * 0.4, 0, -Math.cos(ba) * 0.4)
      cluster.add(blade)
    }

    // 1 朵 5 瓣立体小花
    const pMat = new THREE.MeshStandardMaterial({
      color: palette[i % palette.length],
      roughness: 0.45,
      side: THREE.DoubleSide,
    })
    const head = new THREE.Group()
    head.position.set(0, 0.22, 0)
    head.rotation.x = -Math.PI / 2 + 0.18
    for (let p = 0; p < 5; p++) {
      const pa = (Math.PI * 2 * p) / 5
      const pet = new THREE.Mesh(petalGeo, pMat)
      pet.position.set(Math.cos(pa) * 0.052, Math.sin(pa) * 0.052, 0)
      head.add(pet)
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), coreMat)
    head.add(core)
    cluster.add(head)

    g.add(cluster)
  }

  return g
}

/** 6. 九宫格花圃内部细碎浅沙砾底板（还原概念图九宫格之间的浅暖沙砾步道） */
export function buildGravelFloor(borderHalf) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#c8ae88'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(245, 232, 208, 0.36)' : 'rgba(128, 98, 62, 0.28)'
    ctx.fillRect(x, y, 2, 2)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.SRGBColorSpace

  const span = borderHalf * 2 - 0.16
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(span, 0.12, span),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96 })
  )
  mesh.position.y = 0.08
  mesh.receiveShadow = true
  return { mesh, tex }
}

/** 7. 雕像旁迷你低矮暖光小提灯（概念图右下角细节） */
export function buildMiniLantern() {
  const g = new THREE.Group()
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.72 })
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  })
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.24), frameMat)
  base.position.y = 0.03
  g.add(base)
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), glowMat)
  core.position.y = 0.17
  g.add(core)
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.12, 4), frameMat)
  cap.rotation.y = Math.PI / 4
  cap.position.y = 0.34
  g.add(cap)
  return g
}

/** 8. 380 簇 InstancedMesh 立体草坪草叶（毛茸茸逆光草坪，彻底消除平面贴图感） */
export function buildInstancedGrassTufts(count = 380) {
  const bladeGeo = new THREE.ConeGeometry(0.036, 0.36, 3)
  bladeGeo.translate(0, 0.18, 0)
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.74,
    side: THREE.DoubleSide,
  })

  const matrices = []
  const colors = []
  const dummy = new THREE.Object3D()
  const col = new THREE.Color()

  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996
    const t = ((i * 37) % 100) / 100
    const dist = 5.4 + t * 10.5
    const x = Math.cos(angle) * dist
    const z = Math.sin(angle) * dist

    if (Math.abs(x) < 4.1 && Math.abs(z) < 4.1) continue
    if (x > 6.2 && x < 10.2 && z > -7.5 && z < 7.5) continue
    if (Math.abs(x) < 1.35 && z > 3.6 && z < 9.2) continue

    for (let b = 0; b < 3; b++) {
      const ba = (Math.PI * 2 * b) / 3 + i * 0.7
      dummy.position.set(x + Math.cos(ba) * 0.06, 0.01, z + Math.sin(ba) * 0.06)
      dummy.rotation.set(Math.sin(ba) * 0.38, ba, -Math.cos(ba) * 0.38)
      const s = 0.75 + ((i + b * 7) % 5) * 0.16
      dummy.scale.set(s, s * (0.9 + (b % 2) * 0.3), s)
      dummy.updateMatrix()
      matrices.push(dummy.matrix.clone())

      const warmShift = ((i * 13 + b) % 10) / 10
      col.setRGB(0.28 + warmShift * 0.2, 0.58 + warmShift * 0.18, 0.14 + warmShift * 0.08)
      colors.push(col.clone())
    }
  }

  const inst = new THREE.InstancedMesh(bladeGeo, mat, matrices.length)
  for (let i = 0; i < matrices.length; i++) {
    inst.setMatrixAt(i, matrices[i])
    inst.setColorAt(i, colors[i])
  }
  inst.instanceMatrix.needsUpdate = true
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true
  inst.receiveShadow = true
  return inst
}

/** 9. 沙土庭院贴地细碎小鹅卵石（InstancedMesh 220 颗，还原概念图沙土颗粒细节） */
export function buildCourtyardPebbles(count = 220) {
  const geo = new THREE.DodecahedronGeometry(0.055, 0)
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, flatShading: true })
  const matrices = []
  const colors = []
  const dummy = new THREE.Object3D()
  const col = new THREE.Color()

  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + 0.8
    const t = ((i * 29) % 100) / 100
    const dist = 3.7 + t * 4.4
    const x = Math.cos(a) * dist
    const z = Math.sin(a) * dist
    // 避开石墙内部与小溪
    if (Math.abs(x) < 3.55 && Math.abs(z) < 3.55) continue
    if (x > 6.5) continue

    dummy.position.set(x, 0.02, z)
    dummy.rotation.set(i * 0.4, i * 1.1, i * 0.2)
    const sx = 0.65 + (i % 5) * 0.22
    const sz = 0.55 + ((i * 3) % 5) * 0.2
    dummy.scale.set(sx, 0.32, sz)
    dummy.updateMatrix()
    matrices.push(dummy.matrix.clone())

    const shade = 0.58 + (i % 7) * 0.05
    col.setRGB(shade, shade * 0.94, shade * 0.84)
    colors.push(col.clone())
  }

  const inst = new THREE.InstancedMesh(geo, mat, matrices.length)
  for (let i = 0; i < matrices.length; i++) {
    inst.setMatrixAt(i, matrices[i])
    inst.setColorAt(i, colors[i])
  }
  inst.instanceMatrix.needsUpdate = true
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true
  inst.receiveShadow = true
  return inst
}

/** 10. 栅栏上的可爱 3D 黄色小鸟（概念图右后方彩蛋细节） */
export function buildFenceBird() {
  const g = new THREE.Group()
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.42 })
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 })

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), bodyMat)
  body.scale.set(1.25, 0.92, 0.95)
  body.castShadow = true
  g.add(body)

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), bodyMat)
  head.position.set(0.12, 0.09, 0)
  g.add(head)

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 6), beakMat)
  beak.rotation.z = -Math.PI / 2
  beak.position.set(0.22, 0.085, 0)
  g.add(beak)

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), bodyMat)
  tail.rotation.z = 1.15
  tail.position.set(-0.18, 0.04, 0)
  g.add(tail)

  for (const ez of [-0.055, 0.055]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), eyeMat)
    eye.position.set(0.17, 0.12, ez)
    g.add(eye)
  }

  return g
}

/** 11. 午后暖金斜射丁达尔阳光光束（God Rays，仅日间可见） */
export function buildSunbeams() {
  const g = new THREE.Group()
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, 'rgba(255, 245, 195, 0.24)')
  grad.addColorStop(0.55, 'rgba(255, 238, 170, 0.09)')
  grad.addColorStop(1, 'rgba(255, 238, 170, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 256)

  const tex = new THREE.CanvasTexture(c)
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })

  const specs = [
    { x: 9.5, y: 7.2, z: -8.5, w: 3.4, h: 14, rz: 0.48 },
    { x: 11.8, y: 6.8, z: -6.2, w: 2.6, h: 13, rz: 0.46 },
    { x: 6.8, y: 7.8, z: -9.8, w: 2.4, h: 13, rz: 0.5 },
  ]
  for (const s of specs) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), mat)
    plane.position.set(s.x, s.y, s.z)
    plane.rotation.set(0.18, -0.35, s.rz)
    g.add(plane)
  }

  return { group: g, tex }
}

/** 12. 柔和圆形微光/樱花瓣粒子贴图（彻底告别方块白点！） */
export function createSoftPetalParticleTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 64
  const ctx = c.getContext('2d')
  const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.55, 'rgba(255, 232, 240, 0.78)')
  grad.addColorStop(1, 'rgba(255, 220, 235, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.ellipse(32, 32, 24, 18, 0.35, 0, Math.PI * 2)
  ctx.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
