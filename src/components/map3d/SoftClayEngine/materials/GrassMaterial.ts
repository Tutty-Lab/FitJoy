import * as THREE from 'three'
import { PAL } from '../world/WorldConfig'

// Vertex-coloured matte terrain surface.
export const terrainMaterial = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })

const cSand = new THREE.Color(PAL.sand)
const cGrass = new THREE.Color(PAL.grass)
const cLight = new THREE.Color(PAL.foliageLight)
const cDark = new THREE.Color(PAL.foliageDark)

// Height-driven terrain colour: a wide sand beach low down, grass above, with gentle light/dark
// variation on the slopes. Writes into `out` to avoid per-vertex allocations.
export function terrainColor(y: number, x: number, z: number, out: THREE.Color) {
  if (y < 0.42) out.copy(cSand)
  else if (y < 0.82) out.lerpColors(cSand, cGrass, THREE.MathUtils.smoothstep(y, 0.42, 0.82))
  else {
    out.copy(cGrass)
    out.lerp(cLight, THREE.MathUtils.clamp((y - 0.9) / 1.1, 0, 1))
    out.lerp(cDark, Math.max(0, 0.18 * Math.sin(x * 0.7) * Math.cos(z * 0.6)))
  }
  return out
}
