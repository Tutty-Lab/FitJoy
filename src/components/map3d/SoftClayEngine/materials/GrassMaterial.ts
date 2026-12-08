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
  out.copy(cGrass)
  out.lerp(cLight, 0.08 + 0.03 * Math.cos(x * .3 + z * .2))
}
