import { FOREST_EXTENSION, LAND_WIDTH_SCALE, LAND_LENGTH_SCALE } from '../world/WorldConfig'
import * as THREE from 'three'
import { terrainColor } from '../materials/GrassMaterial'

// percent (0–100) → world coordinate (kept for placing props by map percent)
const SPAN = 24
export const wx = (px: number) => ((px - 50) / 100) * SPAN * LAND_WIDTH_SCALE
export const wz = (py: number) => ((py - 50) / 100) * SPAN * LAND_LENGTH_SCALE

// Organic coastline radius and a smooth rolling heightfield for the top surface.
export function coastAt(theta: number) {
  const baseRadius = 1 / Math.hypot(Math.cos(theta) / (6.7 * LAND_WIDTH_SCALE), Math.sin(theta) / (15 * LAND_LENGTH_SCALE)) + 0.55 * Math.sin(3 * theta + 1) + 0.3 * Math.cos(5 * theta - 0.6) + 0.2 * Math.sin(7 * theta + 2)
  // Widen the wooded middle of the island, tapering into the existing coast at both ends.
  const forestDepth = (baseRadius * Math.sin(theta) + 4) / 11
  const weight = Math.max(0, 1 - forestDepth * forestDepth)
  return baseRadius + FOREST_EXTENSION * weight * weight * Math.abs(Math.cos(theta))
}
export function heightAt(_x: number, _z: number) { return 0.55 }
const BASE_Y = -0.35

// A chunky island block: a rolling grass top clipped to the organic coastline, thick stone cliff
// sides and a bottom cap — one merged, vertex-coloured mesh so it reads as a solid handcrafted base.
function buildIslandSolid() {
  const AN = 110, RA = 22
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const col = new THREE.Color()
  const push = (x: number, y: number, z: number, c: THREE.Color) => { positions.push(x, y, z); colors.push(c.r, c.g, c.b) }

  // --- top cap: radial grid clipped at the coastline ---
  for (let a = 0; a <= AN; a++) {
    const th = (a / AN) * Math.PI * 2, coast = coastAt(th)
    for (let r = 0; r <= RA; r++) {
      const rad = coast * (r / RA)
      const x = Math.cos(th) * rad, z = Math.sin(th) * rad, y = heightAt(x, z)
      terrainColor(y, x, z, col); col.lerp(new THREE.Color(0xf3dfb2), THREE.MathUtils.smoothstep(r / RA, .87, .97)); push(x, y, z, col)
    }
  }
  for (let a = 0; a < AN; a++) for (let r = 0; r < RA; r++) {
    const i0 = a * (RA + 1) + r, i1 = i0 + 1, i2 = i0 + (RA + 1), i3 = i2 + 1
    indices.push(i0, i2, i1, i1, i2, i3)
  }

  // --- cliff side wall: coast edge down to BASE_Y, banded sand → stone ---
  const wallStart = positions.length / 3
  const cTop = new THREE.Color(0xd9cdae), cLow = new THREE.Color(0x9a9079)
  for (let a = 0; a <= AN; a++) {
    const th = (a / AN) * Math.PI * 2, coast = coastAt(th)
    const x = Math.cos(th) * coast, z = Math.sin(th) * coast, yTop = heightAt(x, z)
    // a little outward flare at the base so the cliff looks weighty
    const flare = 1.06
    push(x, yTop, z, cTop)
    push(x * flare, BASE_Y, z * flare, cLow)
  }
  for (let a = 0; a < AN; a++) {
    const t0 = wallStart + a * 2, b0 = t0 + 1, t1 = wallStart + (a + 1) * 2, b1 = t1 + 1
    indices.push(t0, b0, t1, t1, b0, b1)
  }

  // --- bottom cap fan ---
  const botCenter = positions.length / 3
  push(0, BASE_Y, 0, cLow)
  for (let a = 0; a < AN; a++) {
    const b0 = wallStart + a * 2 + 1, b1 = wallStart + (a + 1) * 2 + 1
    indices.push(botCenter, b1, b0)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices); geo.computeVertexNormals()
  return geo
}

// Build the island block (+ a large matte floor that catches its soft shadow) and add to the scene.
export function createIsland(scene: THREE.Scene) {
  const island = new THREE.Mesh(buildIslandSolid(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }))
  island.castShadow = true; island.receiveShadow = true; scene.add(island)

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x4bd6e5, roughness: 1 }))
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.28; floor.receiveShadow = true; scene.add(floor)
  // Shallow turquoise shelf and broken foam follow the actual coast contour.
  const ring=(offset:number,width:number,color:number,opacity:number)=>{
    const positions:number[]=[], indices:number[]=[]
    for(let i=0;i<=220;i++){
      const th=i/220*Math.PI*2, radius=coastAt(th)*1.055+offset
      for(const r of [radius,radius+width])positions.push(Math.cos(th)*r,-.265,Math.sin(th)*r)
      if(i<220){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
    scene.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false})))
  }
  ring(-.15,1.5,0x9de3d6,.7)
  ring(.03,.075,0xf4ffef,.8)
  ring(.7,.035,0xe0fff4,.45)
  const rippleGeo=new THREE.TorusGeometry(.3,.018,5,28,Math.PI*1.3)
  const rippleMat=new THREE.MeshBasicMaterial({color:0xd5faf0,transparent:true,opacity:.65})
  for(let i=0;i<60;i++){
    const angle=i*2.39996,rad=15+(i%9)*.75
    const ripple=new THREE.Mesh(rippleGeo,rippleMat)
    ripple.rotation.x=-Math.PI/2;ripple.rotation.z=angle
    ripple.scale.setScalar(.7+(i%4)*.25)
    ripple.position.set(Math.cos(angle)*rad,-.25,Math.sin(angle)*rad);scene.add(ripple)
  }
  return island
}
