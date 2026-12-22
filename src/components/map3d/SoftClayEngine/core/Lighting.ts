import * as THREE from 'three'
import { ROOM } from '../../../../data/mapPlaces'

// Aim along the shorter axis of the shadow frustum and cover both headlands.
export function addLighting(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff8ef, 0xb6d6ea, 1.08))
  const key = new THREE.DirectionalLight(0xffedd4, 2.35)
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
  const rim = new THREE.DirectionalLight(0xd4f5ff, .65)
  rim.position.set(5, 6, -15)
  scene.add(rim)
}
