import type { FreeSpot } from './PathGenerator'
import schoolAsset from './assets/school.json'
import chapelAsset from './assets/chapel.json'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { COTTAGES, PATHS, LAND_WIDTH_SCALE, LAND_LENGTH_SCALE } from '../world/WorldConfig'
import { coastAt, heightAt, wx, wz } from '../generators/IslandGenerator'
import { cottage } from '../generators/HouseGenerator'
import { bush } from '../generators/VegetationGenerator'

// Extra scenery that thickens the island into a proper little town + forest, built from free CC0
// Kenney props. The forest reuses the platformer-kit trees (public/map/kenney-platformer) so it
// matches the rest of the scenery; the hand-picked props come from public/map/kenney-extra.
// Everything lives in one group with its own disposer and never touches the other generators.

const BASE = import.meta.env.BASE_URL
const GROUND = 0.55 // flat island top (heightAt returns 0.55)

// Deterministic RNG so the layout is identical every load.
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Cottage footprints (copied from WorldBuilder's `homes`, world coords) so the forest keeps clear.
const HOMES: [number, number][] = [
  [-2.7, 8.1], [3.65, 5.1], [-4.1, 5.45], [-.9, 5.05], [4.5, 8.4], [.9, 9.45],
  [-4.5, 2.85], [-1.85, 2.6], [3.45, 2.65], [4.5, -4.2], [-3.35, -7.05], [-1.1, -11.3],
]
const roads = PATHS.flatMap(points => {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(wx(x), 0, wz(z))), false, 'catmullrom', 0.5)
  return curve.getSpacedPoints(Math.ceil(curve.getLength() * 2))
})


// Extra cottages that expand the town over the sparse southern half (z < ~2), using the SAME
// clay cottage() generator and palette as the existing village. [x, z, rotation].
const EXTRA_HOMES: [number, number, number][] = [
  [2.9, -1.6, -.4], [-3.0, -0.3, .3], [4.1, -7.6, -.6],
  [-4.3, -3.2, .7], [-2.6, -9.6, .2], [2.4, -11.0, -.5],
]

const onLand = (x: number, z: number, margin: number) =>
  Math.hypot(x, z) < coastAt(Math.atan2(z, x)) - margin
const far = (x: number, z: number, pts: [number, number][], d: number) =>
  pts.every(([px, pz]) => Math.hypot(x - px, z - pz) > d)

// Load one GLB, recentre it onto its base, scale to a target height, return a reusable prototype.
function loadProto(loader: GLTFLoader, url: string, targetH: number): Promise<THREE.Object3D> {
  return new Promise((resolve, reject) => {
    loader.load(url, ({ scene: model }) => {
      model.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
      const box = new THREE.Box3().setFromObject(model); const size = new THREE.Vector3(); box.getSize(size)
      const center = new THREE.Vector3(); box.getCenter(center)
      model.position.set(-center.x, -box.min.y, -center.z)
      const s = targetH / Math.max(size.y, 0.001)
      const wrap = new THREE.Group(); wrap.add(model); wrap.scale.setScalar(s)
      resolve(wrap)
    }, undefined, reject)
  })
}

type Spot = [x: number, z: number, rot?: number]

export function addKenneyExtra(scene: THREE.Scene, placeParcel: (house: THREE.Object3D, x: number, z: number) => boolean, freeSpot: FreeSpot) {
  const group = new THREE.Group()
  scene.add(group)
  const loader = new GLTFLoader()
  let alive = true

  const scatter = (proto: THREE.Object3D, spots: Spot[], jitterScale = 0) => {
    const rng = mulberry32(spots.length * 131 + 7)
    for (const [x, z, rot = 0] of spots) {
      const g = proto.clone()
      const j = jitterScale ? 1 + (rng() - 0.5) * jitterScale : 1
      g.scale.multiplyScalar(j)
      g.position.set(x * LAND_WIDTH_SCALE, GROUND, z * LAND_LENGTH_SCALE); g.rotation.y = rot
      const size = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3())
      const pt = freeSpot(g.position.x,g.position.z,Math.hypot(size.x,size.z)/2)
      if (!pt) continue
      g.position.set(pt.x,GROUND,pt.z)
      group.add(g)
    }
  }

  // The civic buildings share the cottage palette but have distinct rooflines.
  // ---- extra cottages: expand the town across the sparse southern half, same clay style ----
  const allHomes: [number, number][] = [...HOMES]
  EXTRA_HOMES.forEach(([x, z], i) => {
    const c = COTTAGES[(i + 4) % COTTAGES.length]
    const house = i === 1 ? new THREE.ObjectLoader().parse(schoolAsset) : i === 5 ? new THREE.ObjectLoader().parse(chapelAsset) : cottage(c.wall, c.roof, c.w, c.h, c.d)
    house.scale.setScalar(i === 1 || i === 5 ? 1 : .84)
    house.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
    if (!placeParcel(house, x * LAND_WIDTH_SCALE, z * LAND_LENGTH_SCALE)) return
    group.add(house)
    allHomes.push([house.position.x / LAND_WIDTH_SCALE, house.position.z / LAND_LENGTH_SCALE])
    // a couple of bushes nestled by each new house
    if (i % 2 === 0) {
      const b = bush(0.55 + (i % 3) * 0.08)
      b.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
      b.position.set(x * LAND_WIDTH_SCALE + 1.1, GROUND, z * LAND_LENGTH_SCALE + 0.7); b.rotation.y = i
      group.add(b)
    }
  })

  // Fill gaps beside the market streets while leaving road and doorway clearance.
  const lanes: [number, number][] = [[-4.6, 8.8], [-2.8, 10.2], [3.1, 9.7], [5.1, 6.6],
    [-5.6, 4.3], [4.9, 3.7], [2.8, 0.8], [-4.7, -1.5], [3.7, -5.9], [-3.7, -11.3]]
  for (const [x, z] of lanes) {
    const px = x * LAND_WIDTH_SCALE, pz = z * LAND_LENGTH_SCALE
    if (!onLand(px, pz, 1.6) || !far(x, z, allHomes, 1.5)) continue
    const nearest = roads.reduce((a, b) => Math.hypot(a.x - px, a.z - pz) < Math.hypot(b.x - px, b.z - pz) ? a : b)
    if (Math.hypot(nearest.x - px, nearest.z - pz) < 2) continue
    const c = COTTAGES[allHomes.length % COTTAGES.length]
    const house = cottage(c.wall, c.roof, c.w, c.h, c.d)
    house.scale.setScalar(.76)
    if (!placeParcel(house, px, pz)) continue
    group.add(house)
    allHomes.push([house.position.x / LAND_WIDTH_SCALE, house.position.z / LAND_LENGTH_SCALE])
  }

  // ---- forest: rejection-sampled trees spread across the whole long island, clear of every
  // cottage (original + new), trail and coast, so the enlarged town stays readable. ----
  const rng = mulberry32(90125)
  const trees: Spot[] = []
  const groves = [[-6,-3],[-5,-8],[6,-1],[5,-8]]
  let tries = 0
  while (trees.length < 64 && tries < 9000) {
    tries++
    const [cx, cz] = groves[tries % groves.length]
    const bearing = rng() * Math.PI * 2, distance = Math.sqrt(rng())
    const x = cx + Math.cos(bearing) * distance * 2.9
    const z = cz + Math.sin(bearing) * distance * 3.4
    if (!onLand(x * LAND_WIDTH_SCALE, z * LAND_LENGTH_SCALE, 1.1)) continue
    if (!far(x, z, allHomes, 1.65)) continue      // keep trees off the houses
    if (roads.some(p => Math.hypot(p.x - x * LAND_WIDTH_SCALE, p.z - z * LAND_LENGTH_SCALE) < 1.65)) continue         // keep the day path clear and visible
    if (!far(x, z, trees.map(t => [t[0], t[1]] as [number, number]), .94)) continue // airy spacing
    trees.push([x, z, rng() * Math.PI * 2])
  }
  const pines = trees.filter((_, i) => i % 3 !== 0)
  const leafy = trees.filter((_, i) => i % 3 === 0)

  // ---- hand-placed props (coords from kenney-extra/README) ----
  const props: { file: string; folder: string; h: number; spots: Spot[] }[] = [
    { file: 'boat-ship', folder: 'kenney-extra', h: 1.9, spots: [[6.6, -9.8, -0.5], [-6.9, -6.4, 2.3]] },
    { file: 'rock-formation', folder: 'kenney-extra', h: 1.2, spots: [[-7.4, 1.2], [6.9, 5.4, 1.1]] },
    { file: 'rock', folder: 'kenney-extra', h: 0.5, spots: [[7.1, 3.0], [-6.6, -4.2], [5.8, -6.1], [-5.2, -9.4], [4.4, -10.6]] },
    { file: 'rock-flat', folder: 'kenney-extra', h: 0.4, spots: [[5.0, 6.8], [-5.9, 7.6], [-4.6, -11.4]] },
    { file: 'rock-flat-grass', folder: 'kenney-extra', h: 0.5, spots: [[-6.2, 3.4], [6.3, -2.1], [5.6, -9.0]] },
    { file: 'campfire', folder: 'kenney-extra', h: 0.6, spots: [[-2.3, -6.0]] },
    { file: 'pot-stew', folder: 'kenney-extra', h: 0.5, spots: [[-2.9, -5.5, 0.6]] },
    { file: 'tent', folder: 'kenney-extra', h: 1.2, spots: [[-3.6, -6.4, 0.3]] },
    { file: 'lounge-chair', folder: 'kenney-extra', h: 0.6, spots: [[4.3, 9.0, -0.6]] },
    { file: 'lamp-post', folder: 'kenney-extra', h: 1.5, spots: [[1.4, 4.7, 0], [-1.5, 2.0, 0], [2.2, 7.4, 0], [1.9, -2.6, 0], [-0.4, -8.4, 0]] },
    { file: 'signpost', folder: 'kenney-extra', h: 1.1, spots: [[0.5, 6.9, -0.2], [1.1, -5.2, 0.3]] },
    { file: 'barrel-open', folder: 'kenney-extra', h: 0.7, spots: [[5.4, -8.2, 0.4], [4.8, -8.6, -0.3]] },
    { file: 'fish', folder: 'kenney-extra', h: 0.3, spots: [[5.7, -8.9]] },
    { file: 'cannon', folder: 'kenney-extra', h: 0.9, spots: [[6.0, 1.4, -0.9]] },
  ]

  // boats are collected so the sea loop can rock them gently
  const boats: { obj: THREE.Object3D; baseY: number; phase: number }[] = []

  // Surround both flower beds, leaving an opening on the west side towards town.
  const garden = new THREE.Group()
  garden.position.set(4.5 * LAND_WIDTH_SCALE, GROUND, -4.82 * LAND_LENGTH_SCALE)
  const gardenSite = freeSpot(garden.position.x,garden.position.z,2.9)
  if (gardenSite) garden.position.set(gardenSite.x,GROUND,gardenSite.z)
  if (gardenSite) group.add(garden)
  const wood = new THREE.MeshStandardMaterial({color:0xd7ad78})
  const fence = (x:number,z:number,w:number,d:number) => {
    for (const y of [.24,.52]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w,.09,d),wood)
      rail.position.set(x,y,z); garden.add(rail)
    }
  }
  for (const z of [-2.4,2.4]) fence(0,z,2.8,.1)
  fence(1.4,0,.1,4.8)
  for (const z of [-1.55,1.55]) fence(-1.4,z,.1,1.7)
  for (const x of [-1.4,1.4]) for (const z of [-2.4,-.7,.7,2.4]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.15,.72,.15),wood)
    post.position.set(x,.36,z); garden.add(post)
  }
  // Chickens peck beside the beds. Local coordinates keep the flock inside the fence.
  for (const [x,z,heading] of [[-.92,-1.5,.5],[-.95,.2,2.5],[.88,1.7,-1]]) {
    const bird = new THREE.Group()
    bird.position.set(x,0,z); bird.rotation.y = heading; garden.add(bird)
    const oval = (x:number,y:number,z:number,w:number,h:number,d:number,color:number) => {
      const part = new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color}))
      part.scale.set(w,h,d);part.position.set(x,y,z);bird.add(part)
    }
    oval(0,.24,0,.18,.2,.26,0xffe6be)
    oval(0,.45,.18,.13,.14,.13,0xffefd3)
    oval(0,.59,.18,.05,.07,.09,0xd75242)
    oval(0,.45,.32,.055,.045,.08,0xeaa23e)
    oval(.105,.48,.24,.024,.024,.024,0x393530)
    oval(-.105,.48,.24,.024,.024,.024,0x393530)
  }

  const jobs: Promise<unknown>[] = [
    ...['flowers', 'flowers-tall'].map((file, row) =>
      loadProto(loader, `${BASE}map/kenney-platformer/${file}.glb`, .45 + row * .12).then(proto => {
        if (!alive) return
        const beds: Spot[] = Array.from({ length: 7 }, (_, i) => [4.2 + row * .6, -5.6 + i * .26, i * .7])
        if (!gardenSite) return
        for (const [x,z,rot=0] of beds) {
          const flower=proto.clone()
          flower.position.set((x-4.5)*LAND_WIDTH_SCALE,0,(z+4.82)*LAND_LENGTH_SCALE)
          flower.rotation.y=rot
          garden.add(flower)
        }
      }),
    ),
    loadProto(loader, `${BASE}map/kenney-platformer/tree-pine.glb`, 2.1).then(p => alive && scatter(p, pines, 0.4)),
    loadProto(loader, `${BASE}map/kenney-platformer/tree.glb`, 1.9).then(p => alive && scatter(p, leafy, 0.4)),
    ...props.map(p =>
      loadProto(loader, `${BASE}map/${p.folder}/${p.file}.glb`, p.h).then(proto => {
        if (!alive) return
        // boat floats on the water, slightly below island top
        const y = p.file === 'boat-ship' ? 0.05 : GROUND
        p.spots.forEach(([x, z, rot = 0], k) => {
          const px = x * LAND_WIDTH_SCALE, pz = z * LAND_LENGTH_SCALE
          const angle = Math.atan2(pz, px)
          const coast = coastAt(angle)
          const radius = Math.hypot(px, pz)
          const size = new THREE.Box3().setFromObject(proto).getSize(new THREE.Vector3())
          const clearance = Math.hypot(size.x, size.z) / 2 + 0.25
          const anchored = p.file === 'boat-ship'
            ? Math.max(radius, coast + clearance)
            : Math.min(radius, coast - clearance)
          const g = proto.clone()
          g.position.set(Math.cos(angle) * anchored, y, Math.sin(angle) * anchored)
          g.rotation.y = rot
          if (p.file !== 'boat-ship') {
            const pt = freeSpot(g.position.x,g.position.z,clearance)
            if (!pt) return
            g.position.set(pt.x,y,pt.z)
          }
          group.add(g)
          if (p.file === 'boat-ship') boats.push({ obj: g, baseY: y, phase: k * 2.1 })
        })
      }),
    ),
  ]
  Promise.allSettled(jobs)

  // ---- sea: a live, wind-rippled water surface, foam waves, drifting wind streaks, bobbing
  // boats and circling seagulls. All animation is driven from the water's onBeforeRender. ----
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  // An undulating, light-catching water sheet over Codex's flat floor (overlay, never edits it).
  // Standard material so the moving surface normals sparkle under the key light = visible wind.
  const SEG = 60
  const waterGeo = new THREE.PlaneGeometry(150, 150, SEG, SEG)
  const base = (waterGeo.attributes.position.array as Float32Array).slice() // rest positions
  const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({
    color: 0x2f94b8, transparent: true, opacity: 0.55, roughness: 0.35, metalness: 0, depthWrite: false,
  }))
  water.rotation.x = -Math.PI / 2; water.position.y = -0.26; water.renderOrder = -1
  water.receiveShadow = true; group.add(water)
  const pos = waterGeo.attributes.position as THREE.BufferAttribute
  const rippleWater = (t: number) => {
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1]
      const h = Math.sin(x * 0.35 + t * 1.1) * 0.12
        + Math.cos(y * 0.28 - t * 0.9) * 0.1
        + Math.sin((x + y) * 0.2 + t * 1.6) * 0.05
      pos.setZ(i, h)
    }
    pos.needsUpdate = true
    waterGeo.computeVertexNormals()
  }
  rippleWater(0) // give it shape even under reduced motion

  // expanding foam rings scattered across the whole sea
  const ringGeo = new THREE.RingGeometry(0.72, 0.9, 28)
  const waves = Array.from({ length: 14 }, (_, i) => {
    const a = i * 2.39996, r = 12.5 + (i % 6) * 1.6
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xeafff8, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }))
    m.rotation.x = -Math.PI / 2; m.position.set(Math.cos(a) * r, -0.248, Math.sin(a) * r); m.renderOrder = 2
    group.add(m)
    return { m, phase: (i / 14) * 2 + (i % 3) * 0.3 }
  })

  // thin wind streaks drifting across the sea (curved dashes blown in one direction)
  const streakGeo = new THREE.TorusGeometry(0.9, 0.028, 4, 20, Math.PI * 0.8)
  const streakMat = new THREE.MeshBasicMaterial({ color: 0xd8f6ef, transparent: true, opacity: 0.5, depthWrite: false })
  const streaks = Array.from({ length: 9 }, (_, i) => {
    const m = new THREE.Mesh(streakGeo, streakMat)
    m.rotation.x = -Math.PI / 2; m.rotation.z = -0.5; m.renderOrder = 2; m.scale.setScalar(0.8 + (i % 3) * 0.4)
    const z = -12 + (i * 3.1) % 24
    m.position.set(-6 + (i * 2.6) % 20, -0.246, z) // resting spot (reduced motion keeps this)
    group.add(m)
    return { m, phase: (i / 9), z }
  })

  // seagulls: tiny white chevrons circling above the sea
  const gullGeo = new THREE.BufferGeometry()
  gullGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0.35, 0, 0, -0.25, 0.12, 0.5, -0.1, 0, 0,
    0.35, 0, 0, -0.1, 0, 0, -0.25, 0.12, -0.5,
  ], 3))
  gullGeo.computeVertexNormals()
  const gullMat = new THREE.MeshBasicMaterial({ color: 0xf7f9fb, side: THREE.DoubleSide })
  const gulls = Array.from({ length: 5 }, (_, i) => {
    const g = new THREE.Mesh(gullGeo, gullMat); g.scale.setScalar(0.8 + (i % 3) * 0.2)
    group.add(g)
    return { g, cx: (i - 2) * 3.5, cz: -2 + (i % 2) * 5, r: 5.5 + (i % 3) * 2, h: 6 + (i % 3), speed: 0.22 + i * 0.03, phase: i * 1.7 }
  })

  if (!reduced) {
    water.onBeforeRender = () => {
      const t = performance.now() / 1000
      rippleWater(t)
      for (const b of boats) { b.obj.position.y = b.baseY + Math.sin(t * 0.9 + b.phase) * 0.08; b.obj.rotation.z = Math.sin(t * 0.7 + b.phase) * 0.05 }
      for (const w of waves) {
        const u = ((t * 0.25 + w.phase) % 1)
        w.m.scale.setScalar(0.5 + u * 1.6)
        ;(w.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - u)
      }
      for (const s of streaks) {
        const u = ((t * 0.08 + s.phase) % 1)      // drift one way, then wrap around
        s.m.position.set(-13 + u * 26, -0.246, s.z)
        s.m.visible = u > 0.05 && u < 0.95         // fade out as it wraps
      }
      for (const s of gulls) {
        const ang = s.phase + t * s.speed
        s.g.position.set(s.cx + Math.cos(ang) * s.r, s.h + Math.sin(t * 1.3 + s.phase) * 0.5, s.cz + Math.sin(ang) * s.r)
        s.g.rotation.y = Math.PI / 2 - ang
      }
    }
  } else {
    // static but present: fade the waves to a calm single state, park the gulls
    gulls.forEach((s, i) => { const ang = s.phase; s.g.position.set(s.cx + Math.cos(ang) * s.r, s.h, s.cz + Math.sin(ang) * s.r); s.g.rotation.y = Math.PI / 2 - ang; void i })
  }

  // disposer: drop every geometry/material this group created and detach it
  return () => {
    alive = false
    group.traverse(o => {
      const m = o as THREE.Mesh
      if (m.geometry) m.geometry.dispose()
      const mm = m.material as THREE.Material | THREE.Material[] | undefined
      if (Array.isArray(mm)) mm.forEach(x => x.dispose()); else mm?.dispose()
    })
    scene.remove(group)
  }
}
