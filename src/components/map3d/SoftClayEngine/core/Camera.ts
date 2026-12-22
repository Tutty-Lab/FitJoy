import * as THREE from 'three'
import { ROOM } from '../../../../data/mapPlaces'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CAMERA_POS, CAMERA_TARGET, FOREST_EXTENSION, LAND_LENGTH_SCALE, LAND_WIDTH_SCALE } from '../world/WorldConfig'

// Orthographic three-quarter camera for the miniature-diorama look (no perspective distortion).
export function createCamera() {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -220, 340)
  camera.position.set(...CAMERA_POS); camera.lookAt(...CAMERA_TARGET)
  return camera
}

// Match the canvas aspect exactly (no stretch) but slide the frustum vertically so the island sits
// centred with calm negative space, rather than sinking to the bottom on tall portrait screens.
export function fitFrustum(camera: THREE.OrthographicCamera, w: number, h: number) {
  if (w <= 0 || h <= 0) return
  const aspect = w / h
  // Project the island footprint onto the fixed camera axes before fitting a portrait viewport.
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion)
  const extent = (axis: THREE.Vector3) => Math.abs(axis.x) * (6.7 * LAND_WIDTH_SCALE + FOREST_EXTENSION)
    + Math.abs(axis.z) * 15 * LAND_LENGTH_SCALE + Math.abs(axis.y) * 4
  // The island fits between the title and the day card, so it sits a little above the middle.
  const top = 70, bottom = 150
  const halfW = 1.06 * Math.max(extent(right), w / Math.max(200, h - top - bottom) * extent(up))
  const halfH = halfW / aspect
  camera.left = -halfW; camera.right = halfW; const lift = halfH * (bottom - top) / (h * camera.zoom)
  camera.top = halfH - lift; camera.bottom = -halfH - lift
  camera.updateProjectionMatrix()
}

// Locked reference angle: no rotation, only zoom and screen-plane pan clamped to the island.
export function createControls(camera: THREE.OrthographicCamera, dom: HTMLElement) {
  const controls = new OrbitControls(camera, dom)
  controls.enableDamping = false
  controls.enableRotate = false
  controls.enableZoom = true; controls.minZoom = 1; controls.maxZoom = 12 * ROOM
  controls.enablePan = true; controls.touches.ONE = THREE.TOUCH.PAN; controls.screenSpacePanning = false; controls.panSpeed = 1
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN
  controls.mouseButtons.LEFT = THREE.MOUSE.PAN // drag with the mouse to roam the map (was locked)
  controls.target.set(...CAMERA_TARGET)
  controls.addEventListener('change', () => {
    // Include the harbour and northern headland beyond the original oval.
    const t = controls.target
    const cx = THREE.MathUtils.clamp(t.x, -18 * ROOM, 20 * ROOM)
    const cz = THREE.MathUtils.clamp(t.z, -37 * ROOM, 40 * ROOM)
    camera.position.x += cx - t.x; camera.position.z += cz - t.z
    t.x = cx; t.z = cz
  })
  return controls
}
