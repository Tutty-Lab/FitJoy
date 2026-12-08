import * as THREE from 'three'
import { clay } from '../materials/ClayMaterial'
import { coastAt, heightAt, wx, wz } from './IslandGenerator'

const FLOWERS = [0xf4a7c3, 0xffffff, 0xffd84a, 0xb48ad6, 0xff9a6b]

// Scatter the grass with tiny flowers and pebbles for a handcrafted, lived-in density. Everything is
// instanced, so the whole scatter is only two draw calls. `onGrass` keeps items on the raised land.
export function buildScatter(flowerCount = 150, pebbleCount = 60) {
  const group = new THREE.Group()
  const rand = (a: number, b: number) => a + Math.random() * (b - a)
  const samplePoint = (): [number, number, number] | null => {
    const th = rand(0, Math.PI * 2), rad = Math.sqrt(Math.random()) * (coastAt(th) - 1.0)
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad, y = heightAt(x, z)
    return y > 0.7 ? [x, y, z] : null
  }

  // flowers: little rounded tufts
  const flowerGeo = new THREE.SphereGeometry(0.11, 8, 6)
  const flowers = new THREE.InstancedMesh(flowerGeo, clay(0xffffff), flowerCount)
  const m = new THREE.Matrix4(), col = new THREE.Color(), s = new THREE.Vector3(), q = new THREE.Quaternion(), p = new THREE.Vector3()
  let fi = 0
  for (let tries = 0; fi < flowerCount && tries < flowerCount * 4; tries++) {
    const pt = samplePoint(); if (!pt) continue
    const sc = rand(0.7, 1.4)
    m.compose(p.set(pt[0], pt[1] + 0.06, pt[2]), q, s.set(sc, sc * 1.3, sc))
    flowers.setMatrixAt(fi, m); flowers.setColorAt(fi, col.setHex(FLOWERS[Math.floor(Math.random() * FLOWERS.length)]))
    fi++
  }
  flowers.count = fi; flowers.castShadow = false; flowers.receiveShadow = false
  flowers.instanceMatrix.needsUpdate = true; if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true
  group.add(flowers)

  // pebbles: small grey stones
  const pebbleGeo = new THREE.IcosahedronGeometry(0.14, 0)
  const pebbles = new THREE.InstancedMesh(pebbleGeo, clay(0xb3ab9a, 0.95), pebbleCount)
  let pi = 0
  for (let tries = 0; pi < pebbleCount && tries < pebbleCount * 4; tries++) {
    const pt = samplePoint(); if (!pt) continue
    const sc = rand(0.6, 1.3)
    q.setFromEuler(new THREE.Euler(rand(0, 3), rand(0, 3), rand(0, 3)))
    m.compose(p.set(pt[0], pt[1] + 0.04, pt[2]), q, s.set(sc * 1.3, sc * 0.7, sc))
    pebbles.setMatrixAt(pi, m); pi++
  }
  pebbles.count = pi; pebbles.castShadow = true; pebbles.receiveShadow = true
  pebbles.instanceMatrix.needsUpdate = true
  group.add(pebbles)

  return group
}
