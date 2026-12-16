import * as THREE from 'three'
import { PAL } from '../world/WorldConfig'

const meadow = new THREE.Color(PAL.grass)
const groveShade = new THREE.Color(PAL.grove)
const wheat = new THREE.Color(PAL.wheat)
const dune = new THREE.Color(PAL.sand)

// Broad zones of shaded forest and sunny meadow, with a narrow sand fringe.
export function terrainColor(inland: number, x: number, z: number, out: THREE.Color) {
  const grove = Math.exp(-((x+7)**2/160 + (z+7)**2/140))
  const blades = Math.sin(x*2.4+z)*Math.cos(z*1.7-x*.6)
  const patches = .37 + .21*Math.sin(x*.8+Math.sin(z)) + .14*Math.cos(z*1.4+x*.35) + .09*blades
  out.copy(meadow).lerp(wheat,patches).lerp(groveShade,grove*.92)
  const edge = inland + .26*Math.sin(z*1.3+x*.85)
  out.lerp(dune,1-THREE.MathUtils.smoothstep(edge,.48,2.25))
}
