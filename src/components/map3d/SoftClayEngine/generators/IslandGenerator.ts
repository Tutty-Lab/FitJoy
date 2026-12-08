import * as THREE from 'three'
import { terrainColor } from '../materials/GrassMaterial'

// percent (0–100) → world coordinate (kept for placing props by map percent)
const SPAN = 24
export const wx = (px: number) => ((px - 50) / 100) * SPAN
export const wz = (py: number) => ((py - 50) / 100) * SPAN

// Organic coastline radius and a smooth rolling heightfield for the top surface.
export function coastAt(theta: number) {
  return 9.1 + 0.55 * Math.sin(3 * theta + 1) + 0.3 * Math.cos(5 * theta - 0.6) + 0.2 * Math.sin(7 * theta + 2)
}
export function heightAt(x: number, z: number) {
  const r = Math.hypot(x, z)
  const coast = coastAt(Math.atan2(z, x))
  const land = coast - r
  const base = THREE.MathUtils.smoothstep(land, -0.4, 2.2) * 1.3
  const inland = THREE.MathUtils.smoothstep(land, 0.6, 3.4)
  const hills = Math.max(0, 0.5 * Math.sin(0.5 * x + 0.3) * Math.cos(0.46 * z) + 0.32 * Math.sin(0.9 * x) * Math.sin(0.8 * z - 0.5)) * inland
  return base + hills + 0.35 // lift so the grass top sits above the cliff lip
}

const BASE_Y = -3.0 // bottom of the island block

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
      terrainColor(y, x, z, col); push(x, y, z, col)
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

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x2a3749, roughness: 1 }))
  floor.rotation.x = -Math.PI / 2; floor.position.y = BASE_Y - 0.02; floor.receiveShadow = true; scene.add(floor)
  return island
}
