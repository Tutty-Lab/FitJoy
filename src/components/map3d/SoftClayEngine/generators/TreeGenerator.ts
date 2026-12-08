import * as THREE from 'three'
import { inflatedBall } from '../geometry/OrganicGeometry'
import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

const GREENS = [0x5fa468, 0x6fb173, 0x82bd84]

// An inflated clay tree — a rounded trunk topped by a cluster of smooth foliage balls.
export function tree(s = 1) {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.17 * s, 0.75 * s, 14), clay(PAL.trunk))
  trunk.position.y = 0.36 * s; g.add(trunk)

  const ball = (r: number, y: number, dx = 0, dz = 0) => {
    const m = new THREE.Mesh(inflatedBall(r * s, 2), clay(GREENS[Math.floor(Math.random() * 3)]))
    m.position.set(dx * s, y * s, dz * s); m.scale.y = 1.08; return m
  }
  g.add(ball(0.66, 1.18)); g.add(ball(0.46, 1.62, 0.22, 0.12)); g.add(ball(0.42, 1.5, -0.26, -0.1))
  return g
}
