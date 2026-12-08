import * as THREE from 'three'
import { roundedBox } from '../geometry/RoundedGeometry'
import { gableRoofGeometry } from '../geometry/BeveledGeometry'
import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

// A cozy rounded cottage: soft-cornered walls, a bevelled gable roof, door, two windows and a chimney.
export function cottage(wallC: number, roofC: number, w = 1.7, h = 1.25, d = 1.5) {
  const g = new THREE.Group()
  const body = new THREE.Mesh(roundedBox(w, h, d, 0.16), clay(wallC)); body.position.y = h / 2; g.add(body)

  const roof = new THREE.Mesh(gableRoofGeometry(w * 0.62, d * 1.04, h * 0.72), clay(roofC)); roof.position.y = h; g.add(roof)

  const door = new THREE.Mesh(roundedBox(w * 0.3, h * 0.52, 0.12, 0.05, 3), clay(PAL.door))
  door.position.set(0, h * 0.26, d / 2 + 0.02); g.add(door)

  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(roundedBox(w * 0.24, h * 0.26, 0.1, 0.05, 3), clay(0xdff0ea))
    win.position.set(sx * w * 0.28, h * 0.62, d / 2 + 0.02); g.add(win)
  }

  const chim = new THREE.Mesh(roundedBox(0.26, 0.5, 0.26, 0.07, 3), clay(roofC))
  chim.position.set(w * 0.26, h + h * 0.55, -d * 0.1); g.add(chim)
  return g
}
