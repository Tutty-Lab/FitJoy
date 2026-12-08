import * as THREE from 'three'
import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

// A smooth lathe-turned lighthouse with soft red bands and a glowing lamp.
export function lighthouse() {
  const g = new THREE.Group()
  const prof = [[1.25, 0], [1.2, 0.15], [1.08, 0.9], [0.92, 2.0], [0.82, 2.9], [0.96, 3.05], [0.99, 3.4], [0.74, 3.5], [0.74, 4.0], [0.5, 4.2], [0.0, 4.6]]
    .map(([r, y]) => new THREE.Vector2(r, y))
  const tower = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), clay(PAL.white, 0.85))
  tower.geometry.computeVertexNormals(); g.add(tower)

  for (const y of [0.9, 2.0]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.55, 40), clay(PAL.roof, 0.85))
    band.position.y = y; g.add(band)
  }

  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: PAL.lamp, emissive: 0xffcf6a, emissiveIntensity: 0.8, roughness: 0.6 }))
  lamp.position.y = 3.72; g.add(lamp)

  g.scale.setScalar(0.92); return g
}
