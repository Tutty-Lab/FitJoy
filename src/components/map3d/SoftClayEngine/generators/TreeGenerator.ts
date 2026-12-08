import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { inflatedBall } from '../geometry/OrganicGeometry'
import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

const GREENS = [0x5fa468, 0x6fb173, 0x82bd84]

// A unit tree (scale 1): trunk + a merged cluster of three inflated foliage balls. Built once and
// reused as instanced geometry so the whole forest costs just two draw calls.
const unitTrunk = (() => { const g = new THREE.CylinderGeometry(0.13, 0.17, 0.75, 14); g.translate(0, 0.36, 0); return g })()
const unitFoliage = (() => {
  const balls: [number, number, number, number][] = [[0.66, 1.18, 0, 0], [0.46, 1.62, 0.22, 0.12], [0.42, 1.5, -0.26, -0.1]]
  const parts = balls.map(([r, y, dx, dz]) => {
    const g = inflatedBall(r, 2)
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(dx, y, dz).multiply(new THREE.Matrix4().makeScale(1, 1.08, 1)))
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
