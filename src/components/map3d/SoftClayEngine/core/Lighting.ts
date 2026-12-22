import * as THREE from 'three'
import { ROOM } from '../../../../data/mapPlaces'

// Aim along the shorter axis of the shadow frustum and cover both headlands.
export function addLighting(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xe9ecff, 0xd9d3c4, 2.05))
  const key = new THREE.DirectionalLight(0xfff0d2, 1.3)
  key.position.set(-36 * ROOM, 54 * ROOM, 21 * ROOM)
  key.castShadow = true
  key.shadow.mapSize.set(3072, 3072)
  key.shadow.bias = -.00018
  key.shadow.normalBias = .025
  Object.assign(key.shadow.camera, {
    left: -41 * ROOM, right: 41 * ROOM, top: 31 * ROOM, bottom: -31 * ROOM, near: 12, far: 110 * ROOM,
  })
  key.shadow.camera.updateProjectionMatrix()
  scene.add(key)
}
