import * as THREE from 'three'

// Atmosphere, kept light for mobile GPUs: a soft pastel sky gradient as the background plus gentle
// distance fog, instead of a full post-processing stack (no EffectComposer passes needed here).
function skyTexture() {
  const c = document.createElement('canvas'); c.width = 2; c.height = 256
  const g = c.getContext('2d')!; const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#dff0ef'); grad.addColorStop(0.55, '#cfe8e6'); grad.addColorStop(1, '#eef3e4')
  g.fillStyle = grad; g.fillRect(0, 0, 2, 256)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function applyAtmosphere(scene: THREE.Scene) {
  scene.background = skyTexture()
  scene.fog = new THREE.Fog(0xdcecea, 48, 92)
}
