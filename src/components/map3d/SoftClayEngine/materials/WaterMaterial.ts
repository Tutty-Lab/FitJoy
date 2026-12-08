import * as THREE from 'three'
import { PAL } from '../world/WorldConfig'
import { clay } from './ClayMaterial'

// Calm stylized ocean: a matte turquoise plane with a gentle animated ripple, a lighter shallow-water
// disc hugging the island, and a soft pale shoreline foam ring. Returns an update(t) for the ripple.
export function createWater(scene: THREE.Scene, reducedMotion: boolean) {
  const seaGeo = new THREE.PlaneGeometry(150, 150, 48, 48); seaGeo.rotateX(-Math.PI / 2)
  const sea = new THREE.Mesh(seaGeo, clay(PAL.ocean, 0.65)); sea.position.y = -0.18; sea.receiveShadow = true; scene.add(sea)
  const seaPos = seaGeo.attributes.position as THREE.BufferAttribute
  const seaBase = Float32Array.from({ length: seaPos.count }, (_, i) => seaPos.getY(i))

  const shallow = new THREE.Mesh(new THREE.CircleGeometry(12.5, 64), clay(0x97cfcb, 0.7))
  shallow.rotation.x = -Math.PI / 2; shallow.position.y = -0.12; scene.add(shallow)

  const foam = new THREE.Mesh(new THREE.RingGeometry(9.1, 9.9, 96), new THREE.MeshBasicMaterial({ color: 0xeaf4f1, transparent: true, opacity: 0.32, depthWrite: false }))
  foam.rotation.x = -Math.PI / 2; foam.position.y = -0.08; scene.add(foam)

  return (t: number) => {
    if (reducedMotion) return
    for (let i = 0; i < seaPos.count; i++) {
      const x = seaPos.getX(i), z = seaPos.getZ(i)
      seaPos.setY(i, seaBase[i] + Math.sin(x * 0.28 + t) * 0.09 + Math.cos(z * 0.32 + t * 0.8) * 0.09)
    }
    seaPos.needsUpdate = true
  }
}
