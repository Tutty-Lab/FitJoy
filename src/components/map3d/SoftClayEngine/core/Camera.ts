import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CAMERA_POS, CAMERA_TARGET, FIT, S } from '../world/WorldConfig'

// Orthographic three-quarter camera for the miniature-diorama look (no perspective distortion).
export function createCamera() {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 300)
  camera.position.set(...CAMERA_POS); camera.lookAt(...CAMERA_TARGET)
  return camera
}

// Match the canvas aspect exactly (no stretch) but slide the frustum vertically so the island sits
// centred with calm negative space, rather than sinking to the bottom on tall portrait screens.
export function fitFrustum(camera: THREE.OrthographicCamera, w: number, h: number) {
  const a = w / h
  const halfW = Math.max(FIT, 16 * a)
  const halfH = halfW / a
  const yShift = halfH * (a >= 1 ? 0.04 : 0.03)
  camera.left = -halfW; camera.right = halfW; camera.top = halfH - yShift; camera.bottom = -halfH - yShift
  camera.updateProjectionMatrix()
}

// Locked reference angle: no rotation, only zoom and screen-plane pan clamped to the island.
export function createControls(camera: THREE.OrthographicCamera, dom: HTMLElement) {
  const controls = new OrbitControls(camera, dom)
  controls.enableDamping = true; controls.dampingFactor = 0.08
  controls.enableRotate = false
  controls.enableZoom = true; controls.minZoom = 0.7; controls.maxZoom = 2.2
  controls.enablePan = true; controls.touches.ONE = THREE.TOUCH.PAN; controls.screenSpacePanning = false; controls.panSpeed = 0.8
  controls.mouseButtons.LEFT = THREE.MOUSE.PAN // drag with the mouse to roam the map (was locked)
  controls.target.set(...CAMERA_TARGET)
  const PAN = S / 2
  controls.addEventListener('change', () => {
    const t = controls.target
    const cx = THREE.MathUtils.clamp(t.x, -PAN, PAN), cz = THREE.MathUtils.clamp(t.z, -PAN, PAN)
    camera.position.x += cx - t.x; camera.position.z += cz - t.z
    t.x = cx; t.z = cz
  })
  return controls
}
