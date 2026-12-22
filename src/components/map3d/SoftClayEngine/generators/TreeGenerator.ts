import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ink, swaying } from '../materials/InkMaterial'

// Two kinds of trees, drawn round and simple like the rest of the story: leafy ones like little clouds and pointed firs.
// All trees of a kind are one InstancedMesh; the crowns sway in the wind, the trunks stand still.
export type TreeTransform = { x: number; y: number; z: number; s: number; rot: number }

const LEAVES = [0x9cbf5f, 0x86ad55, 0xb4cc6b, 0x9cbf5f, 0xf2bf4a, 0x86ad55, 0xe89a45]
const FIRS = [0x5f9270, 0x4f8066, 0x739f6c]

const trunk = new THREE.CylinderGeometry(.15, .24, 1, 10).translate(0, .5, 0)
const crown = mergeGeometries([
  [0, 1.72, 0, .92], [-.68, 1.4, .1, .64], [.68, 1.46, .08, .66], [-.32, 2.28, -.1, .62], [.4, 2.2, -.05, .58], [.05, 1.3, .5, .56],
].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 16, 12).translate(x, y, z)))
const fir = mergeGeometries([0, 1, 2].map(i => new THREE.LatheGeometry(
  [[0, 1.12], [.3, .62], [.62, .18], [.82, .02], [.72, -.06], [0, -.02]].reverse().map(([r, y]) => new THREE.Vector2(r * (1 - i * .2), y * (1 - i * .06))), 14).translate(0, .62 + i * .72, 0)))

function kind(shape: THREE.BufferGeometry, trees: TreeTransform[], colors: number[], trunkHeight: number) {
  const g = new THREE.Group()
  if (!trees.length) return g
  const trunks = new THREE.InstancedMesh(trunk, ink({ color: 0x8d5a34 }), trees.length)
  const crowns = new THREE.InstancedMesh(shape, ink({ color: 0xffffff }, 'crown', swaying(.6, .035)), trees.length)
  trunks.castShadow = trunks.receiveShadow = crowns.castShadow = true // no shade within a crown: it stays one clear shape
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), tint = new THREE.Color()
  trees.forEach((t, i) => {
    q.setFromAxisAngle(up, t.rot); at.set(t.x, t.y, t.z)
    crowns.setMatrixAt(i, m.compose(at, q, size.setScalar(t.s)))
    trunks.setMatrixAt(i, m.compose(at, q, size.set(t.s, t.s * trunkHeight, t.s)))
    crowns.setColorAt(i, tint.setHex(colors[Math.abs(Math.round(t.x * 7 + t.z * 31)) % colors.length]))
  })
  trunks.frustumCulled = crowns.frustumCulled = false
  g.add(trunks, crowns)
  return g
}

export const buildForest = (trees: TreeTransform[]) => kind(crown, trees, LEAVES, 1.1)
export const buildFirs = (trees: TreeTransform[]) => kind(fir, trees, FIRS, .7)
