/**
 * 量子烟火 · 精品级 3D 花圃与庭院建筑道具建模模块
 * - 程序化 PBR 纹理与凹凸贴图（石材、草编、原木、青草泥土过渡、垄沟耕土）
 * - 立体圆角隆起垄沟花圃地床（告别生硬平板方块）
 * - 倒角砌石围墙 + 四角雕花石墩 + 青苔草簇
 * - 田园木质藤蔓花架拱门（缠绕藤蔓 + 粉白蔷薇 + 垂坠暖光灯串）
 * - 精致草帽守护精灵雕像（草编纹理帽 + 8瓣立体向日葵 + 雕花金边底座）
 * - 飞檐翘角石灯笼、木质水桶与浇水壶道具、樱花/翠绿远景树、3D 飞舞蝴蝶
 */

import * as THREE from 'three'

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

// ═══════════════════════════════════════════════════════════════════
// 1. 立体圆角隆起垄沟花圃地床（告别生硬方块！）
// ═══════════════════════════════════════════════════════════════════

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape()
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

export function buildDetailedSoilPlot(soilTex, slotIndex) {
  const g = new THREE.Group()
  g.userData.slotIndex = slotIndex

  // 底部圆角肥沃土台（带柔和倒角）
  const baseShape = createRoundedRectShape(1.86, 1.86, 0.22)
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
  })
  baseGeo.rotateX(Math.PI / 2)

  const soilMat = new THREE.MeshStandardMaterial({
    map: soilTex,
    bumpMap: soilTex,
    bumpScale: 0.04,
    color: 0xa67349,
    roughness: 0.92,
  })
  const baseMesh = new THREE.Mesh(baseGeo, soilMat)
  baseMesh.position.y = 0.22
  baseMesh.receiveShadow = true
  baseMesh.castShadow = true
  baseMesh.userData.slotIndex = slotIndex
  g.add(baseMesh)

  // 3 条真实立体隆起的耕土垄沟
  const ridgeMat = new THREE.MeshStandardMaterial({
    map: soilTex,
    bumpMap: soilTex,
    bumpScale: 0.05,
    color: 0x8f5d36,
    roughness: 0.95,
  })
  for (const rz of [-0.52, 0, 0.52]) {
    const ridge = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 1.32, 6, 12),
      ridgeMat
    )
    ridge.rotation.z = Math.PI / 2
    ridge.scale.set(1, 0.42, 1.08)
    ridge.position.set(0, 0.24, rz)
    ridge.receiveShadow = true
    ridge.userData.slotIndex = slotIndex
    g.add(ridge)
  }

  // 地块周围木质小插标（仅前排/角落微点缀）
  if (slotIndex % 4 === 0) {
    const peg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.022, 0.22, 6),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
    )
    peg.position.set(0.76, 0.3, 0.76)
    peg.rotation.z = -0.1
    g.add(peg)
  }

  return g
}

// ═══════════════════════════════════════════════════════════════════
// 2. 倒角砌石矮墙 + 四角雕花石墩 + 石缝青苔草簇
// ═══════════════════════════════════════════════════════════════════

export function buildDetailedStoneBorder(borderHalf, stoneTex) {
  const g = new THREE.Group()
  const palette = [0xd6d3cd, 0xe2dfd8, 0xcac6be, 0xd9d5cc]
  const brickCount = 9
  const span = borderHalf * 2
  const brickLen = span / brickCount - 0.05

  const makeBeveledBrick = (w, d) => {
    const shape = createRoundedRectShape(w, d, 0.06)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
    geo.rotateX(Math.PI / 2)
    return geo
  }

  const hGeo = makeBeveledBrick(brickLen, 0.34)
  const vGeo = makeBeveledBrick(0.34, brickLen)

  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < brickCount; i++) {
      const offset = -borderHalf + (i + 0.5) * (span / brickCount)
      const mat = new THREE.MeshStandardMaterial({
        map: stoneTex,
        bumpMap: stoneTex,
        bumpScale: 0.03,
        color: palette[(i + side) % palette.length],
        roughness: 0.84,
      })
      const isH = side < 2
      const brick = new THREE.Mesh(isH ? hGeo : vGeo, mat)
      const jitterY = 0.25 + ((i * 7 + side) % 3) * 0.012
      if (side === 0) brick.position.set(offset, jitterY, -borderHalf)
      if (side === 1) brick.position.set(offset, jitterY, borderHalf)
      if (side === 2) brick.position.set(-borderHalf, jitterY, offset)
      if (side === 3) brick.position.set(borderHalf, jitterY, offset)
      brick.castShadow = true
      brick.receiveShadow = true
      g.add(brick)
    }
  }

  // 四角雕花石柱墩 + 圆润石球顶
  const pillarMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.03,
    color: 0xe7e5e0,
    roughness: 0.75,
  })
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88 })

  for (const [cx, cz] of [
    [-borderHalf, -borderHalf],
    [borderHalf, -borderHalf],
    [-borderHalf, borderHalf],
    [borderHalf, borderHalf],
  ]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.44, 8), pillarMat)
    col.position.set(cx, 0.22, cz)
    col.castShadow = true
    col.receiveShadow = true
    g.add(col)

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), pillarMat)
    cap.scale.set(1.15, 0.65, 1.15)
    cap.position.set(cx, 0.48, cz)
    cap.castShadow = true
    g.add(cap)

    // 石墩旁青苔与小草簇
    for (let m = 0; m < 3; m++) {
      const a = m * 2.1 + cx
      const moss = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), mossMat)
      moss.scale.set(1.2, 0.6, 1.2)
      moss.position.set(cx + Math.cos(a) * 0.3, 0.06, cz + Math.sin(a) * 0.3)
      g.add(moss)
    }
  }

  return g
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

  // 缠绕立柱与顶梁的 3D 绿藤 + 盛开粉白蔷薇簇
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 })
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 })
  const roseColors = [0xf472b6, 0xfbcfe8, 0xfff1f2, 0xfb7185]

  for (const dir of [-1, 1]) {
    const pts = []
    for (let k = 0; k <= 12; k++) {
      const t = k / 12
      const angle = t * Math.PI * 3.5 * dir
      pts.push(new THREE.Vector3(
        dir * 2.15 + Math.cos(angle) * 0.24,
        0.35 + t * 2.95,
        Math.sin(angle) * 0.28
      ))
    }
    const vine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 6, false), vineMat)
    g.add(vine)

    for (let k = 2; k < pts.length; k++) {
      const p = pts[k]
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), leafMat)
      leaf.position.copy(p)
      g.add(leaf)

      if (k % 2 === 0) {
        const rose = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.095, 0),
          new THREE.MeshStandardMaterial({
            color: roseColors[k % roseColors.length],
            emissive: 0xbe185d,
            emissiveIntensity: 0.18,
            roughness: 0.45,
          })
        )
        rose.position.set(p.x + dir * 0.06, p.y + 0.04, p.z + 0.08)
        g.add(rose)
      }
    }
  }

  // 顶部蔷薇花冠簇
  for (let i = -4; i <= 4; i++) {
    const lx = i * 0.54
    const lz = Math.sin(i * 1.1) * 0.22
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), leafMat)
    puff.scale.set(1.25, 0.72, 1.1)
    puff.position.set(lx, 3.52, lz)
    puff.castShadow = true
    g.add(puff)

    if (Math.abs(i) % 2 === 0) {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 10, 8),
        new THREE.MeshStandardMaterial({ color: roseColors[Math.abs(i) % roseColors.length], roughness: 0.4 })
      )
      fl.position.set(lx + 0.08, 3.58, lz + 0.16)
      g.add(fl)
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
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.08, 0.85, 0.06),
    new THREE.Vector3(0.05, 1.7, -0.04),
  ])
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 12, 0.2, 10, false),
    new THREE.MeshStandardMaterial({ map: woodTex, color: 0x6b3b18, roughness: 0.9 })
  )
  trunk.castShadow = true
  g.add(trunk)

  const palette = sakura
    ? [0xf9a8d4, 0xfbcfe8, 0xf472b6, 0xfff1f2]
    : [0x15803d, 0x16a34a, 0x22c55e, 0x4ade80]

  const balls = [
    [0, 2.2, 0, 0.98],
    [0.68, 1.75, 0.34, 0.72],
    [-0.64, 1.82, 0.28, 0.74],
    [0.18, 1.8, -0.68, 0.7],
    [-0.36, 1.9, -0.52, 0.64],
    [0.34, 2.55, 0.24, 0.6],
    [-0.3, 2.52, -0.22, 0.58],
    [0, 2.86, 0, 0.5],
  ]
  balls.forEach(([x, y, z, r], i) => {
    const m = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r, 2),
      new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        emissive: sakura ? 0x9d174d : 0x064e3b,
        emissiveIntensity: sakura ? 0.14 : 0.08,
        roughness: 0.72,
      })
    )
    m.position.set(x, y, z)
    m.castShadow = true
    g.add(m)
  })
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
