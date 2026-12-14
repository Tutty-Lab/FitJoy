import * as THREE from 'three'

const meadow = new THREE.Color(0x95d25c)
const moss = new THREE.Color(0x4cad68)
const clover = new THREE.Color(0x66ba59)
const dune = new THREE.Color(0xffdf9b)

// Broad zones of cooler forest and sunny meadow, with a narrow sand fringe.
export function terrainColor(inland: number, x: number, z: number, out: THREE.Color) {
  const grove = Math.exp(-((x+7)**2/160 + (z+7)**2/140))
  const blades = Math.sin(x*2.4+z)*Math.cos(z*1.7-x*.6)
  const patches = .37 + .21*Math.sin(x*.8+Math.sin(z)) + .14*Math.cos(z*1.4+x*.35) + .09*blades
  out.copy(meadow).lerp(clover,patches).lerp(moss,grove*.92)
  const edge = inland + .26*Math.sin(z*1.3+x*.85)
  out.lerp(dune,1-THREE.MathUtils.smoothstep(edge,.48,2.25))
}
