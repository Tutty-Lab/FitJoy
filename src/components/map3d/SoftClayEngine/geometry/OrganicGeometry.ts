import * as THREE from 'three'

// An inflated, smooth-shaded ball — the organic volume used for tree foliage and bushes. Enough
// subdivision and smooth vertex normals to avoid any visible faceting.
export function inflatedBall(radius: number, detail = 2) {
  const g = new THREE.IcosahedronGeometry(radius, detail)
  g.computeVertexNormals()
  return g
}
