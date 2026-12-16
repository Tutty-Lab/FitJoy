import * as THREE from 'three'

// Fade the horizon into the muted coastal water.
function backdropTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const g = c.getContext('2d')!; const rg = g.createRadialGradient(256, 230, 40, 256, 256, 420)
  rg.addColorStop(0, '#d5e4d6'); rg.addColorStop(1, '#90b5b1')
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function applyAtmosphere(scene: THREE.Scene) {
  scene.background = backdropTexture()
}
