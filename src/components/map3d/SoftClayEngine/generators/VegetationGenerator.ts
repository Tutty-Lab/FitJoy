import * as THREE from 'three'
import { inflatedBall } from '../geometry/OrganicGeometry'
import { clay } from '../materials/ClayMaterial'

// A soft sculpted bush.
export function bush(s = 1) {
  const g = new THREE.Group()
  const b = new THREE.Mesh(inflatedBall(0.5 * s, 2), clay(0x86ad55))
  b.position.y = 0.34 * s; b.scale.set(1.2, 0.85, 1.2); g.add(b)
  return g
}

const GREYS = [0xc9bfae, 0xb5a892, 0xddd2bd]

// A rounded clay boulder.
export function rock(s = 1) {
  const g = new THREE.Group()
  const r = new THREE.Mesh(inflatedBall(0.45 * s, 1), clay(GREYS[Math.floor(s * 100) % 3], 0.9))
  r.position.y = 0.24 * s; r.scale.set(1.3, 0.72, 1.0); r.rotation.y = s * 9; g.add(r)
  return g
}
