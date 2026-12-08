import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { COTTAGES, STORY_TRAIL } from '../world/WorldConfig'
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
const TRAIL = STORY_TRAIL.map(([px, py]) => [wx(px), wz(py)] as [number, number])

// Extra cottages that expand the town over the sparse southern half (z < ~2), using the SAME
// clay cottage() generator and palette as the existing village. [x, z, rotation].
const EXTRA_HOMES: [number, number, number][] = [
  [2.6, -1.8, -.4], [-2.4, -0.3, .3], [4.3, -1.0, -.8], [0.2, -4.6, -.2],
  [3.9, -7.3, -.6], [-4.2, -2.6, .7], [-4.4, -9.0, .5], [1.2, -9.4, .1],
  [-2.4, -9.2, .2], [2.6, -10.8, -.5],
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

export function addKenneyExtra(scene: THREE.Scene) {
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
      g.position.set(x, GROUND, z); g.rotation.y = rot
      group.add(g)
    }
  }

  // ---- extra cottages: expand the town across the sparse southern half, same clay style ----
  const allHomes: [number, number][] = [...HOMES]
  EXTRA_HOMES.forEach(([x, z, rot], i) => {
    const c = COTTAGES[(i + 4) % COTTAGES.length]
    const house = cottage(c.wall, c.roof, c.w, c.h, c.d)
    house.scale.setScalar(0.84)
    house.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
    house.position.set(x, GROUND, z); house.rotation.y = rot
    group.add(house)
    allHomes.push([x, z])
    // a couple of bushes nestled by each new house
    if (i % 2 === 0) {
      const b = bush(0.55 + (i % 3) * 0.08)
      b.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
      b.position.set(x + 1.1, GROUND, z + 0.7); b.rotation.y = i
      group.add(b)
    }
  })

  // ---- forest: rejection-sampled trees spread across the whole long island, clear of every
  // cottage (original + new), trail and coast, so the enlarged town stays readable. ----
  const rng = mulberry32(90125)
  const trees: Spot[] = []
  let tries = 0
  while (trees.length < 32 && tries < 9000) {
    tries++
    const x = (rng() * 2 - 1) * 6.6
    const z = (rng() * 2 - 1) * 11.4
    if (!onLand(x, z, 1.1)) continue
    if (!far(x, z, allHomes, 1.9)) continue
    if (!far(x, z, TRAIL, 1.35)) continue
    if (!far(x, z, trees.map(t => [t[0], t[1]] as [number, number]), 1.55)) continue
    trees.push([x, z, rng() * Math.PI * 2])
  }
  const pines = trees.filter((_, i) => i % 3 !== 0)
  const leafy = trees.filter((_, i) => i % 3 === 0)

  // ---- hand-placed props (coords from kenney-extra/README) ----
  const props: { file: string; folder: string; h: number; spots: Spot[] }[] = [
    { file: 'boat-ship', folder: 'kenney-extra', h: 1.9, spots: [[6.6, -9.8, -0.5]] },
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

  const jobs: Promise<unknown>[] = [
    loadProto(loader, `${BASE}map/kenney-platformer/tree-pine.glb`, 2.1).then(p => alive && scatter(p, pines, 0.4)),
    loadProto(loader, `${BASE}map/kenney-platformer/tree.glb`, 1.9).then(p => alive && scatter(p, leafy, 0.4)),
    ...props.map(p =>
      loadProto(loader, `${BASE}map/${p.folder}/${p.file}.glb`, p.h).then(proto => {
        if (!alive) return
        // boat floats on the water, slightly below island top
        const y = p.file === 'boat-ship' ? 0.05 : GROUND
        for (const [x, z, rot = 0] of p.spots) {
          const g = proto.clone(); g.position.set(x, y, z); g.rotation.y = rot; group.add(g)
        }
      }),
    ),
  ]
  Promise.allSettled(jobs)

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
