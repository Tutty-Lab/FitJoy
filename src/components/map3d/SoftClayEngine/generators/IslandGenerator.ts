import * as THREE from 'three'
import { S } from '../world/WorldConfig'
import { terrainColor, terrainMaterial } from '../materials/GrassMaterial'

// percent (0–100) → world coordinate
export const wx = (px: number) => ((px - 50) / 100) * S
export const wz = (py: number) => ((py - 50) / 100) * S

// Organic coastline radius and a smooth heightfield: plateau inland, a soft sand beach, then a gentle
// slope under the water — so the coast reads as rounded clay, never a staircase cliff.
export function coastAt(theta: number) {
  return 9.1 + 0.55 * Math.sin(3 * theta + 1) + 0.3 * Math.cos(5 * theta - 0.6) + 0.2 * Math.sin(7 * theta + 2)
}
export function heightAt(x: number, z: number) {
  const r = Math.hypot(x, z)
  const coast = coastAt(Math.atan2(z, x))
  const land = coast - r
  const base = THREE.MathUtils.smoothstep(land, -1.6, 1.8) * 1.35
  const inland = THREE.MathUtils.smoothstep(land, 0.4, 3.2)
  const hills = Math.max(0, 0.46 * Math.sin(0.5 * x + 0.3) * Math.cos(0.46 * z) + 0.3 * Math.sin(0.9 * x) * Math.sin(0.8 * z - 0.5)) * inland
  const under = land < -1.6 ? Math.max(-0.7, land * 0.35 + 0.56) : 0
  return base + hills + under
}

// Build the terrain mesh (smooth rolling land with a sand beach) and add it to the scene.
export function createTerrain(scene: THREE.Scene) {
  const G = 112 // dense enough that the gentle heightfield shows no faceting, lighter than 140²
  const geo = new THREE.PlaneGeometry(S + 6, S + 6, G, G); geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const col: number[] = []
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = heightAt(x, z); pos.setY(i, y)
    terrainColor(y, x, z, c); col.push(c.r, c.g, c.b)
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals()
  const land = new THREE.Mesh(geo, terrainMaterial())
  land.receiveShadow = true; scene.add(land)
  return land
}
