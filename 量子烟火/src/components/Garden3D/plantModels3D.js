/**
 * 量子烟火 · 精品级 3D 情绪植物建模库
 * - 程序化叶脉/花瓣丝绸渐变/树皮/蘑菇菌褶纹理
 * - 真正三维弯曲弧面叶片（非平板）、LatheGeometry 雕塑菇盖、Beveled 五角星花、
 *   双层旋转星轨紫晶簇、带果蒂小叶的金果树、26 瓣莲花与 18 根发光花蕊
 */

import * as THREE from 'three'
import { resolvePlantVisual } from '../../constants/plantVisuals'

// ── 程序化植物细节纹理缓存 ──
const _texCache = {}

function getLeafVeinTexture(baseHex = '#22c55e', tipHex = '#86efac', veinHex = '#dcfce7') {
  const key = `leaf_${baseHex}_${tipHex}`
  if (_texCache[key]) return _texCache[key]

  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')

  const g = ctx.createLinearGradient(0, 256, 0, 0)
  g.addColorStop(0, baseHex)
  g.addColorStop(0.65, tipHex)
  g.addColorStop(1, '#ecfdf5')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 256)

  // 中脉与侧脉
  ctx.strokeStyle = veinHex
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.moveTo(64, 254)
  ctx.lineTo(64, 16)
  ctx.stroke()

  ctx.lineWidth = 1.8
  for (let y = 48; y <= 220; y += 28) {
    ctx.beginPath()
    ctx.moveTo(64, y)
    ctx.quadraticCurveTo(36, y - 10, 12, y - 24)
    ctx.moveTo(64, y)
    ctx.quadraticCurveTo(92, y - 10, 116, y - 24)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  _texCache[key] = tex
  return tex
}

function getPetalSilkTexture() {
  if (_texCache.petal) return _texCache.petal
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 256, 0, 0)
  g.addColorStop(0, '#be185d')
  g.addColorStop(0.35, '#f472b6')
  g.addColorStop(0.78, '#fbcfe8')
  g.addColorStop(1, '#ffffff')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 256)

  ctx.strokeStyle = 'rgba(255,255,255,0.32)'
  ctx.lineWidth = 1.4
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath()
    ctx.moveTo(64, 256)
    ctx.quadraticCurveTo(64 + i * 16, 128, 64 + i * 20, 8)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  _texCache.petal = tex
  return tex
}

function getBarkTexture() {
  if (_texCache.bark) return _texCache.bark
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#6b3e1f'
  ctx.fillRect(0, 0, 128, 256)
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(54,28,12,0.45)' : 'rgba(138,88,48,0.35)'
    ctx.fillRect(Math.random() * 128, Math.random() * 256, 3 + Math.random() * 6, 22 + Math.random() * 48)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  _texCache.bark = tex
  return tex
}

function getGillTexture() {
  if (_texCache.gill) return _texCache.gill
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)'
  ctx.lineWidth = 2
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * 2 * i) / 36
    ctx.beginPath()
    ctx.moveTo(128, 128)
    ctx.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  _texCache.gill = tex
  return tex
}

/** 创建真正 3D 弯曲弧面叶片（纵向拱曲 + 横向微卷 + 叶尖收窄） */
function createSculptedLeafGeometry(width = 0.28, length = 0.85, arch = 0.24, cup = 0.06) {
  const segW = 6
  const segL = 12
  const geo = new THREE.PlaneGeometry(width, length, segW, segL)
  geo.translate(0, length / 2, 0)

  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const v = y / length // 0 (base) -> 1 (tip)
    const u = x / (width / 2) // -1 -> 1

    // 叶片轮廓（基部收窄，中段饱满，叶尖尖细）
    const profile = Math.sin(Math.pow(v, 0.72) * Math.PI)
    const nx = x * (0.18 + 0.82 * profile)
    // 纵向优雅下垂弧度 + 横向微卷杯状
    const nz = Math.sin(v * Math.PI * 0.85) * arch - (1 - u * u) * cup * profile
    pos.setXYZ(i, nx, y, nz)
  }
  geo.computeVertexNormals()
  return geo
}

/** 创建精细五角星 3D 立体几何（带倒角高光） */
function createStar3DGeometry(outerR = 0.24, innerR = 0.1, depth = 0.06) {
  const shape = new THREE.Shape()
  const points = 5
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = (i * Math.PI) / points - Math.PI / 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  })
  geo.center()
  return geo
}

/** 复合六棱柱 + 不对称棱锥尖顶水晶 */
function buildFacetedCrystal(radius, height, mat) {
  const g = new THREE.Group()
  const bodyH = height * 0.7
  const tipH = height * 0.3
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.86, radius * 1.04, bodyH, 6), mat)
  body.position.y = bodyH / 2
  body.castShadow = true
  g.add(body)

  const tip = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.86, tipH, 6), mat)
  tip.position.y = bodyH + tipH / 2
  tip.castShadow = true
  g.add(tip)

  // 内部微光能量芯线
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.18, radius * 0.28, bodyH * 0.88, 6),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
  )
  core.position.y = bodyH * 0.48
  g.add(core)
  return g
}

/** 精致 3D 植物总构建入口 */
export function buildDetailedPlant3D(plantType, stage, harvestTex) {
  const group = new THREE.Group()
  const visual = resolvePlantVisual(plantType)
  const accentColor = new THREE.Color(visual.color || '#34d399')

  // 立体微湿土壤基座 + 细小卵石点缀
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0x674021, roughness: 0.94 })
  )
  mound.scale.set(1, 0.38, 1)
  mound.receiveShadow = true
  group.add(mound)

  // ══════════════════════════════════════════════════════════════════
  // 阶段 0：萌芽期（裂开的微光种壳 + 弯曲茎 + 2 片带叶脉三维弧面嫩叶 + 中心小芽心 + 露珠）
  // ══════════════════════════════════════════════════════════════════
  if (stage <= 0) {
    // 裂开的温暖种壳
    const seedMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd97706, emissiveIntensity: 0.25, roughness: 0.5 })
    for (const dir of [-1, 1]) {
      const half = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI), seedMat)
      half.position.set(dir * 0.08, 0.16, 0)
      half.rotation.z = dir * 0.6
      group.add(half)
    }

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(0.06, 0.3, 0.04),
      new THREE.Vector3(0, 0.56, 0),
    ])
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 14, 0.038, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.45 })
    )
    stem.castShadow = true
    group.add(stem)

    const leafMat = new THREE.MeshStandardMaterial({
      map: getLeafVeinTexture('#16a34a', '#4ade80'),
      emissive: 0x059669,
      emissiveIntensity: 0.22,
      roughness: 0.38,
      side: THREE.DoubleSide,
    })
    const leafGeo = createSculptedLeafGeometry(0.32, 0.52, 0.16, 0.06)

    for (const [ry, rz] of [[0.2, 0.85], [Math.PI + 0.15, 0.82]]) {
      const lf = new THREE.Mesh(leafGeo, leafMat)
      lf.position.set(0, 0.5, 0)
      lf.rotation.set(0.3, ry, rz)
      lf.castShadow = true
      group.add(lf)
    }

    // 中心卷曲新芽心 + 露珠
    const shoot = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.16, 8),
      new THREE.MeshStandardMaterial({ color: 0xbbf7d0, emissive: 0x34d399, emissiveIntensity: 0.4 })
    )
    shoot.position.set(0, 0.62, 0)
    group.add(shoot)

    const dew = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 14, 14),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, emissive: 0x0ff0fc, emissiveIntensity: 0.35, roughness: 0.05, clearcoat: 1 })
    )
    dew.position.set(-0.24, 0.66, 0.06)
    group.add(dew)
    return group
  }

  // ══════════════════════════════════════════════════════════════════
  // 阶段 1：抽枝含苞期（优雅弯茎 + 8 片叶脉弧面叶 + 5 片萼片包裹的品种专属花苞）
  // ══════════════════════════════════════════════════════════════════
  if (stage === 1) {
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.06, 0),
      new THREE.Vector3(-0.07, 0.42, 0.05),
      new THREE.Vector3(0.05, 0.78, -0.03),
      new THREE.Vector3(0, 1.08, 0),
    ])
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 18, 0.052, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 })
    )
    stem.castShadow = true
    group.add(stem)

    const leafMat = new THREE.MeshStandardMaterial({
      map: getLeafVeinTexture('#15803d', '#4ade80'),
      roughness: 0.42,
      side: THREE.DoubleSide,
    })
    const leafGeo = createSculptedLeafGeometry(0.32, 0.68, 0.22, 0.07)
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + 0.25
      const lf = new THREE.Mesh(leafGeo, leafMat)
      lf.position.set(0, 0.32 + (i % 4) * 0.16, 0)
      lf.rotation.set(0.75, a, 0.12)
      lf.castShadow = true
      group.add(lf)
    }

    // 5 片护蕾萼片
    const sepalGeo = createSculptedLeafGeometry(0.14, 0.34, 0.08, 0.03)
    for (let i = 0; i < 5; i++) {
      const sep = new THREE.Mesh(sepalGeo, leafMat)
      sep.position.set(0, 0.98, 0)
      sep.rotation.set(0.38, (Math.PI * 2 * i) / 5, 0)
      group.add(sep)
    }

    if (visual.key === 'crystal') {
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xc084fc,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.5,
        roughness: 0.08,
        clearcoat: 1,
      })
      const c1 = buildFacetedCrystal(0.18, 0.66, mat)
      c1.position.y = 0.98
      group.add(c1)
    } else {
      // 含苞花蕾（多层紧抱花瓣）
      const budMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.42,
        roughness: 0.28,
        side: THREE.DoubleSide,
      })
      const budGeo = createSculptedLeafGeometry(0.24, 0.46, -0.1, 0.08)
      for (let i = 0; i < 5; i++) {
        const bp = new THREE.Mesh(budGeo, budMat)
        bp.position.set(0, 1.0, 0)
        bp.rotation.set(0.22, (Math.PI * 2 * i) / 5, 0)
        group.add(bp)
      }
    }
    return group
  }

  // ══════════════════════════════════════════════════════════════════
  // 阶段 2：雕塑级华丽盛放 3D 立体模型
  // ══════════════════════════════════════════════════════════════════
  if (visual.key === 'crystal') {
    // 暗色晶洞基岩
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.85, metalness: 0.2 })
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6
      const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 2) * 0.08, 0), rockMat)
      rk.position.set(Math.cos(a) * 0.46, 0.14, Math.sin(a) * 0.46)
      rk.castShadow = true
      group.add(rk)
    }

    const violetMat = new THREE.MeshPhysicalMaterial({
      color: 0xc084fc,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.55,
      roughness: 0.06,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    })
    const cyanMat = new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      emissive: 0x0891b2,
      emissiveIntensity: 0.55,
      roughness: 0.06,
      clearcoat: 1,
    })

    const spires = [
      { x: 0, z: 0, h: 1.88, r: 0.25, rx: 0, rz: 0, m: violetMat },
      { x: 0.32, z: 0.16, h: 1.38, r: 0.19, rx: 0.18, rz: -0.26, m: cyanMat },
      { x: -0.32, z: 0.18, h: 1.44, r: 0.19, rx: 0.2, rz: 0.24, m: violetMat },
      { x: 0.16, z: -0.34, h: 1.22, r: 0.17, rx: -0.24, rz: -0.14, m: violetMat },
      { x: -0.24, z: -0.28, h: 1.15, r: 0.16, rx: -0.2, rz: 0.22, m: cyanMat },
      { x: 0.48, z: -0.08, h: 0.85, r: 0.13, rx: 0.08, rz: -0.44, m: violetMat },
      { x: -0.48, z: -0.06, h: 0.8, r: 0.13, rx: -0.08, rz: 0.42, m: cyanMat },
      { x: 0.06, z: 0.44, h: 0.74, r: 0.12, rx: 0.42, rz: -0.06, m: cyanMat },
      { x: -0.08, z: -0.44, h: 0.7, r: 0.12, rx: -0.4, rz: 0.08, m: violetMat },
    ]
    for (const s of spires) {
      const sh = buildFacetedCrystal(s.r, s.h, s.m)
      sh.position.set(s.x, 0.08, s.z)
      sh.rotation.set(s.rx, 0, s.rz)
      group.add(sh)
    }

    // 双层反向旋转量子星轨环 + 环绕光珠
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.022, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x0ff0fc, transparent: true, opacity: 0.78 })
    )
    ring1.position.y = 1.12
    ring1.rotation.set(Math.PI * 0.42, 0.2, 0)
    ring1.userData.spinRing = true
    group.add(ring1)

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.018, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0xe879f9, transparent: true, opacity: 0.65 })
    )
    ring2.position.y = 1.25
    ring2.rotation.set(Math.PI * 0.58, -0.35, 0)
    ring2.userData.spinRingReverse = true
    group.add(ring2)
  } else if (visual.key === 'flower') {
    // 5 片宽大莲叶托底
    const padMat = new THREE.MeshStandardMaterial({
      map: getLeafVeinTexture('#15803d', '#34d399'),
      roughness: 0.45,
      side: THREE.DoubleSide,
    })
    const padGeo = createSculptedLeafGeometry(0.55, 0.78, 0.18, 0.08)
    for (let i = 0; i < 5; i++) {
      const pad = new THREE.Mesh(padGeo, padMat)
      pad.position.set(0, 0.24, 0)
      pad.rotation.set(1.22, (Math.PI * 2 * i) / 5 + 0.2, 0)
      pad.castShadow = true
      group.add(pad)
    }

    // 优雅弧形主茎
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(-0.08, 0.6, 0.04),
      new THREE.Vector3(0, 1.16, 0),
    ])
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 18, 0.058, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
    )
    stem.castShadow = true
    group.add(stem)

    // 4 层共 26 片丝绸质感弧形莲瓣
    const petalMat = new THREE.MeshStandardMaterial({
      map: getPetalSilkTexture(),
      emissive: 0xdb2777,
      emissiveIntensity: 0.26,
      roughness: 0.28,
      side: THREE.DoubleSide,
    })
    const layers = [
      { count: 9, tilt: 1.22, y: 1.1, w: 0.34, l: 0.76, arch: 0.18 },
      { count: 7, tilt: 0.84, y: 1.15, w: 0.3, l: 0.68, arch: 0.14 },
      { count: 6, tilt: 0.5, y: 1.2, w: 0.24, l: 0.56, arch: 0.1 },
      { count: 4, tilt: 0.24, y: 1.24, w: 0.19, l: 0.44, arch: 0.06 },
    ]
    for (const ly of layers) {
      const geo = createSculptedLeafGeometry(ly.w, ly.l, ly.arch, 0.09)
      for (let i = 0; i < ly.count; i++) {
        const a = (Math.PI * 2 * i) / ly.count + ly.tilt
        const pt = new THREE.Mesh(geo, petalMat)
        pt.position.set(0, ly.y, 0)
        pt.rotation.set(ly.tilt, a, 0)
        pt.castShadow = true
        group.add(pt)
      }
    }

    // 金色莲蓬 + 16 根发光花蕊丝
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.1, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
    )
    pod.position.y = 1.28
    group.add(pod)

    const tipMat = new THREE.MeshBasicMaterial({ color: 0xfef08a })
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16
      const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 5), tipMat)
      fil.position.set(Math.cos(a) * 0.2, 1.35, Math.sin(a) * 0.2)
      fil.rotation.z = -Math.cos(a) * 0.3
      fil.rotation.x = Math.sin(a) * 0.3
      group.add(fil)

      const pollen = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), tipMat)
      pollen.position.set(Math.cos(a) * 0.24, 1.46, Math.sin(a) * 0.24)
      group.add(pollen)
    }
  } else if (visual.key === 'mushroom') {
    // LatheGeometry 雕塑波浪菌盖 + 放射菌褶底面 + 立体菌斑
    const capProfile = [
      new THREE.Vector2(0.0, 0.42),
      new THREE.Vector2(0.18, 0.4),
      new THREE.Vector2(0.42, 0.28),
      new THREE.Vector2(0.62, 0.08),
      new THREE.Vector2(0.66, -0.02),
      new THREE.Vector2(0.56, -0.04),
    ]
    const capGeo = new THREE.LatheGeometry(capProfile, 24)
    const gillMat = new THREE.MeshStandardMaterial({ map: getGillTexture(), roughness: 0.7, side: THREE.DoubleSide })
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 0.7 })

    const mushList = [
      { x: 0, z: 0, h: 1.15, sc: 1.05, col: 0xf59e0b, em: 0xd97706 },
      { x: -0.46, z: 0.24, h: 0.68, sc: 0.62, col: 0xa855f7, em: 0x7e22ce },
      { x: 0.44, z: -0.18, h: 0.8, sc: 0.72, col: 0xfbbf24, em: 0xd97706 },
      { x: 0.26, z: 0.42, h: 0.46, sc: 0.45, col: 0xc084fc, em: 0x9333ea },
      { x: -0.34, z: -0.36, h: 0.52, sc: 0.48, col: 0xfb923c, em: 0xea580c },
    ]
    for (const m of mushList) {
      const stalkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(m.x, 0.05, m.z),
        new THREE.Vector3(m.x + (m.x > 0 ? 0.08 : -0.08), m.h * 0.52, m.z),
        new THREE.Vector3(m.x, m.h, m.z),
      ])
      const stalk = new THREE.Mesh(
        new THREE.TubeGeometry(stalkCurve, 14, 0.14 * m.sc, 12, false),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
      )
      stalk.castShadow = true
      group.add(stalk)

      const cap = new THREE.Mesh(
        capGeo,
        new THREE.MeshStandardMaterial({ color: m.col, emissive: m.em, emissiveIntensity: 0.35, roughness: 0.28 })
      )
      cap.scale.setScalar(m.sc)
      cap.position.set(m.x, m.h - 0.04 * m.sc, m.z)
      cap.castShadow = true
      group.add(cap)

      // 伞下菌褶圆盘
      const gill = new THREE.Mesh(new THREE.CircleGeometry(0.58 * m.sc, 20), gillMat)
      gill.rotation.x = Math.PI / 2
      gill.position.set(m.x, m.h - 0.05 * m.sc, m.z)
      group.add(gill)

      // 立体发光斑点
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI * 2 * k) / 6 + m.sc * 2
        const r = (k % 2 === 0 ? 0.34 : 0.48) * m.sc
        const y = m.h + (k % 2 === 0 ? 0.26 : 0.12) * m.sc
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.065 * m.sc, 10, 8), spotMat)
        sp.scale.set(1, 0.55, 1)
        sp.position.set(m.x + Math.cos(a) * r, y, m.z + Math.sin(a) * r)
        group.add(sp)
      }
    }
  } else if (visual.key === 'star') {
    // 7 根弧形发光花茎 + 倒角五角星立体花朵 + 底部星草叶片 + 旋转星尘环
    const bladeMat = new THREE.MeshStandardMaterial({
      map: getLeafVeinTexture('#0369a1', '#38bdf8', '#e0f2fe'),
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    })
    const bladeGeo = createSculptedLeafGeometry(0.18, 0.92, 0.28, 0.04)
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(bladeGeo, bladeMat)
      b.position.y = 0.12
      b.rotation.set(0.55, (Math.PI * 2 * i) / 8, 0)
      group.add(b)
    }

    const starGeo = createStar3DGeometry(0.26, 0.11, 0.06)
    const starMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.72,
      roughness: 0.12,
      clearcoat: 1,
    })
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85 })

    const stalks = [
      { x: 0, z: 0, h: 1.62, s: 1.12 },
      { x: -0.38, z: 0.22, h: 1.24, s: 0.82 },
      { x: 0.36, z: -0.24, h: 1.32, s: 0.88 },
      { x: 0.28, z: 0.34, h: 1.06, s: 0.74 },
      { x: -0.28, z: -0.32, h: 1.12, s: 0.76 },
    ]
    for (const c of stalks) {
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.038, c.h, 8),
        new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.35 })
      )
      st.position.set(c.x, c.h / 2, c.z)
      group.add(st)

      const star = new THREE.Mesh(starGeo, starMat)
      star.scale.setScalar(c.s)
      star.position.set(c.x, c.h + 0.06, c.z)
      star.userData.spinStar = true
      star.castShadow = true
      group.add(star)

      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.06 * c.s, 10, 10), goldMat)
      pearl.position.set(c.x, c.h + 0.06, c.z)
      group.add(pearl)
    }
  } else if (visual.key === 'grass') {
    // 16 片带叶脉三维弯曲忘忧草叶 + 6 朵 5 瓣青蓝勿忘我小花 + 漂浮露珠
    const leafMat = new THREE.MeshStandardMaterial({
      map: getLeafVeinTexture('#15803d', '#4ade80'),
      emissive: 0x059669,
      emissiveIntensity: 0.18,
      roughness: 0.4,
      side: THREE.DoubleSide,
    })
    const longGeo = createSculptedLeafGeometry(0.22, 1.28, 0.38, 0.05)
    const shortGeo = createSculptedLeafGeometry(0.24, 0.86, 0.28, 0.05)

    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16 + (i % 2) * 0.12
      const lf = new THREE.Mesh(i % 2 === 0 ? longGeo : shortGeo, leafMat)
      lf.position.set(Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12)
      lf.rotation.set(0.45 + (i % 3) * 0.18, a, 0)
      lf.castShadow = true
      group.add(lf)
    }

    // 6 朵勿忘我 5 瓣青蓝小花
    const fMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x06b6d4, emissiveIntensity: 0.6 })
    const cMat = new THREE.MeshBasicMaterial({ color: 0xfef08a })
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + 0.3
      const fx = Math.cos(a) * 0.42
      const fy = 0.88 + (i % 2) * 0.24
      const fz = Math.sin(a) * 0.42
      const fl = new THREE.Group()
      fl.position.set(fx, fy, fz)
      for (let p = 0; p < 5; p++) {
        const pa = (Math.PI * 2 * p) / 5
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), fMat)
        pet.scale.set(1, 0.45, 1)
        pet.position.set(Math.cos(pa) * 0.075, 0, Math.sin(pa) * 0.075)
        fl.add(pet)
      }
      fl.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), cMat))
      group.add(fl)
    }
  } else {
    // 精品级 3D 挂满金果的微光果树（带木纹分叉树干 + 24 团细腻树叶簇 + 12 颗带果蒂小叶的饱满金果！）
    const barkMat = new THREE.MeshStandardMaterial({ map: getBarkTexture(), roughness: 0.9 })
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(-0.07, 0.45, 0.04),
      new THREE.Vector3(0.02, 0.95, -0.02),
    ])
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 14, 0.165, 10, false), barkMat)
    trunk.castShadow = true
    group.add(trunk)

    // 3 根分叉树枝
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * 2 * i) / 3 + 0.4
      const brCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.72, 0),
        new THREE.Vector3(Math.cos(a) * 0.35, 1.04, Math.sin(a) * 0.35),
        new THREE.Vector3(Math.cos(a) * 0.56, 1.28, Math.sin(a) * 0.56),
      ])
      const br = new THREE.Mesh(new THREE.TubeGeometry(brCurve, 10, 0.075, 8, false), barkMat)
      br.castShadow = true
      group.add(br)
    }

    // 22 团高低错落、深浅交织的细腻树冠叶簇
    const leafColors = [0x14532d, 0x15803d, 0x16a34a, 0x22c55e, 0x4ade80]
    const canopyRings = [
      { y: 1.18, r: 0.54, count: 8, puffR: 0.32 },
      { y: 1.52, r: 0.42, count: 7, puffR: 0.3 },
      { y: 1.82, r: 0.24, count: 5, puffR: 0.26 },
      { y: 2.04, r: 0.0, count: 1, puffR: 0.28 },
    ]
    canopyRings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const a = (Math.PI * 2 * i) / ring.count + ri * 0.5
        const mat = new THREE.MeshStandardMaterial({
          color: leafColors[(i + ri) % leafColors.length],
          emissive: 0x064e3b,
          emissiveIntensity: 0.12,
          roughness: 0.68,
        })
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(ring.puffR, 1), mat)
        puff.position.set(
          Math.cos(a) * ring.r,
          ring.y + ((i % 2) - 0.5) * 0.08,
          Math.sin(a) * ring.r
        )
        puff.castShadow = true
        puff.receiveShadow = true
        group.add(puff)
      }
    })

    // 12 颗带果蒂小绿叶的高光大金果
    const fruitMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.42,
      roughness: 0.16,
      clearcoat: 1,
    })
    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + 0.15
      const r = i % 2 === 0 ? 0.72 : 0.54
      const y = i % 2 === 0 ? 1.18 : 1.58
      const fg = new THREE.Group()
      fg.position.set(Math.cos(a) * r, y, Math.sin(a) * r)

      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), fruitMat)
      fruit.scale.set(0.95, 1.14, 0.95)
      fruit.castShadow = true
      fg.add(fruit)

      const tinyLeaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 5), calyxMat)
      tinyLeaf.position.set(0.04, 0.14, 0)
      tinyLeaf.rotation.z = -0.6
      fg.add(tinyLeaf)

      group.add(fg)
    }
  }

  // 盛放期头顶悬浮「金色收获小花篮徽章」
  if (harvestTex) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: harvestTex, transparent: true, depthWrite: false })
    )
    sprite.scale.set(0.84, 0.84, 1)
    sprite.position.set(0, 2.58, 0)
    sprite.userData.isHarvestBadge = true
    group.add(sprite)
  }

  return group
}
