import * as THREE from 'three'

// A gable roof as a triangle extruded along the building depth, with a bevel on every edge so the
// silhouette is soft and rounded — no sharp roof ridges.
export function gableRoofGeometry(w: number, d: number, hr: number) {
  const sh = new THREE.Shape()
  sh.moveTo(-w, 0); sh.lineTo(w, 0); sh.lineTo(0, hr); sh.lineTo(-w, 0)
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 3, steps: 1 })
  g.translate(0, 0, -d / 2); g.computeVertexNormals()
  return g
}
