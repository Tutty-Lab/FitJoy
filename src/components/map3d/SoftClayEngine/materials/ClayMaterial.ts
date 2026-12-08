import * as THREE from 'three'

// Matte ceramic clay — high roughness, zero metalness, smooth shading. The default surface for
// every hero asset.
export const clay = (color: number, roughness = 0.95) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })

// Radial-gradient disc used as a soft contact shadow under objects, so each clay piece feels planted.
export function contactShadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!; const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62)
  rg.addColorStop(0, 'rgba(32,46,52,0.26)'); rg.addColorStop(0.6, 'rgba(32,46,52,0.12)'); rg.addColorStop(1, 'rgba(32,46,52,0)')
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
