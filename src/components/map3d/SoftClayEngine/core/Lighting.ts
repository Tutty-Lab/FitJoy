import * as THREE from 'three'

// Soft studio lighting: ambient hemisphere fill, a warm directional key with soft shadows, and a
// cool fill from the opposite side — gentle, no crushed blacks or blown highlights.
export function addLighting(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfffbef, 0xffdfab, 1.5))
  scene.add(new THREE.AmbientLight(0xfffbf2, 0.52))

  const key = new THREE.DirectionalLight(0xffeed1, 1.9)
  key.position.set(-14, 22, 12); key.castShadow = true
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.radius = 5
  const sc = key.shadow.camera as THREE.OrthographicCamera
  sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 70
  scene.add(key)

  const fill = new THREE.DirectionalLight(0xe5f8ff, 0.72)
  fill.position.set(12, 10, -10); scene.add(fill)
}
