import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

const CANOPY = [PAL.foliageDark, PAL.foliageLight, 0xd57c34, 0xf6ab25]

// A unit tree (scale 1): a short trunk under a chunky rounded-cube canopy (a big cube plus a smaller
// offset one), the stylized "box tree" look. Built once and reused as instanced geometry.
const unitTrunk = (() => { const g = new THREE.CylinderGeometry(0.18, 0.24, 0.7, 12); g.translate(0, 0.34, 0); return g })()
const unitFoliage = (() => {
  const lobes = [
    [0, 1.75, 0, .88, 1.04, .8],
    [-.6, 1.52, .08, .65, .73, .66],
    [.56, 1.72, .12, .64, .78, .66],
    [.12, 2.4, -.12, .62, .72, .6],
  ]
  const parts = lobes.map(([x,y,z,sx,sy,sz]) => {
    const g = new THREE.SphereGeometry(1, 16, 12)
    g.scale(sx,sy,sz); g.translate(x,y,z)
    const colors = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for (let i=0; i<colors.count; i++) {
      const f = g.attributes.position.getY(i)/3
      colors.setXYZ(i,.52+.65*f,.32+.78*f,.42+.58*f)
    }
    g.setAttribute('color',colors)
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
  const canopy = new THREE.InstancedMesh(unitFoliage, clay(0xffffff), n) // base white × per-instance foliage
  canopy.material.vertexColors = true
  trunks.castShadow = trunks.receiveShadow = true
  canopy.castShadow = canopy.receiveShadow = true
  const m = new THREE.Matrix4(), col = new THREE.Color()
  transforms.forEach((t, i) => {
    m.makeTranslation(t.x, t.y, t.z).multiply(new THREE.Matrix4().makeRotationY(t.rot)).multiply(new THREE.Matrix4().makeScale(t.s, t.s, t.s))
    trunks.setMatrixAt(i, m); canopy.setMatrixAt(i, m)
    canopy.setColorAt(i, col.setHex(CANOPY[Math.abs(Math.round(t.x*7+t.z*31)) % CANOPY.length]))
  })
  trunks.instanceMatrix.needsUpdate = true; canopy.instanceMatrix.needsUpdate = true
  if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true
  g.add(trunks, canopy)
  return g
}
