import * as THREE from 'three'

// Studio-diorama atmosphere: a deep navy backdrop so the island reads as a handcrafted miniature on
// a dark surface (a soft radial vignette keeps the centre a touch lighter). No fog.
function backdropTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const g = c.getContext('2d')!; const rg = g.createRadialGradient(256, 230, 40, 256, 256, 420)
  rg.addColorStop(0, '#3b5370'); rg.addColorStop(1, '#232f41')
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export function applyAtmosphere(scene: THREE.Scene) {
  scene.background = backdropTexture()
}
