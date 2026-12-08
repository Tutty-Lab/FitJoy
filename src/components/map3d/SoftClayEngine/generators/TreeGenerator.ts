import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

const GREENS = [0x5fa468, 0x6fb173, 0x82bd84]

// A unit tree (scale 1): a short trunk under a chunky rounded-cube canopy (a big cube plus a smaller
// offset one), the stylized "box tree" look. Built once and reused as instanced geometry.
const unitTrunk = (() => { const g = new THREE.CylinderGeometry(0.18, 0.24, 0.7, 12); g.translate(0, 0.34, 0); return g })()
const unitFoliage = (() => {
  const cubes: [number, number, number, number, number][] = [
    // [size, y, dx, dz, round]
    [1.5, 1.6, 0, 0, 0.42], [0.95, 2.45, 0.3, 0.18, 0.3], [0.8, 1.5, -0.55, -0.2, 0.26],
  ]
  const parts = cubes.map(([sz, y, dx, dz, round]) => {
    const g = new RoundedBoxGeometry(sz, sz * 1.02, sz, 4, round) as unknown as THREE.BufferGeometry
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(dx, y, dz))
    return g
  })
  return mergeGeometries(parts, false)!
})()

export type TreeTransform = { x: number; y: number; z: number; s: number; rot: number }

// Build the whole forest as two InstancedMeshes (trunks + canopies), each canopy tinted per tree.
export function buildForest(transforms: TreeTransform[]) {
  const g = new THREE.Group()
  const n = transforms.length
  const trunks = new THREE.InstancedMesh(unitTrunk, clay(PAL.trunk), n)
  const canopy = new THREE.InstancedMesh(unitFoliage, clay(0xffffff), n) // base white × per-instance green
  trunks.castShadow = trunks.receiveShadow = true
  canopy.castShadow = canopy.receiveShadow = true
  const m = new THREE.Matrix4(), col = new THREE.Color()
  transforms.forEach((t, i) => {
    m.makeTranslation(t.x, t.y, t.z).multiply(new THREE.Matrix4().makeRotationY(t.rot)).multiply(new THREE.Matrix4().makeScale(t.s, t.s, t.s))
    trunks.setMatrixAt(i, m); canopy.setMatrixAt(i, m)
    canopy.setColorAt(i, col.setHex(GREENS[Math.floor(Math.random() * 3)]))
  })
  trunks.instanceMatrix.needsUpdate = true; canopy.instanceMatrix.needsUpdate = true
  if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true
  g.add(trunks, canopy)
  return g
}
