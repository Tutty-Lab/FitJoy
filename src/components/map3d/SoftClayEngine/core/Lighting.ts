import * as THREE from 'three'

// Aim along the shorter axis of the shadow frustum and cover both headlands.
export function addLighting(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff8ef, 0xb6d6ea, 1.08))
  const key = new THREE.DirectionalLight(0xffedd4, 2.35)
  key.position.set(-36, 54, 21)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -.00018
  key.shadow.normalBias = .025
  Object.assign(key.shadow.camera, {
    left: -41, right: 41, top: 31, bottom: -31, near: 12, far: 110,
  })
  key.shadow.camera.updateProjectionMatrix()
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xd4f5ff, .65)
  rim.position.set(5, 6, -15)
  scene.add(rim)
}
