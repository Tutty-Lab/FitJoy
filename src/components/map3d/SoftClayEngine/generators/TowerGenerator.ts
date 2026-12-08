import * as THREE from 'three'
import { roundedBox } from '../geometry/RoundedGeometry'
import { clay } from '../materials/ClayMaterial'

// A chunky stone watchtower: a tall rounded-stone shaft, a wider parapet cap and little battlements.
export function tower() {
  const g = new THREE.Group()
  const stone = 0xe4ddcb, darker = 0xcfc6ae

  const shaft = new THREE.Mesh(roundedBox(1.5, 3.4, 1.5, 0.22), clay(stone)); shaft.position.y = 1.7; g.add(shaft)
  const cap = new THREE.Mesh(roundedBox(1.8, 0.5, 1.8, 0.16), clay(darker)); cap.position.y = 3.5; g.add(cap)

  for (const [dx, dz] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]] as [number, number][]) {
    const b = new THREE.Mesh(roundedBox(0.46, 0.5, 0.46, 0.1), clay(stone)); b.position.set(dx, 3.95, dz); g.add(b)
  }
  // a couple of windows
  for (const y of [1.3, 2.4]) { const w = new THREE.Mesh(roundedBox(0.3, 0.42, 0.1, 0.06), clay(0x5a6b74)); w.position.set(0, y, 0.76); g.add(w) }
  return g
}
