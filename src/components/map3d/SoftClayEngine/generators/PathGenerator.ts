import * as THREE from 'three'
import { PATHS } from '../world/WorldConfig'
import { clay } from '../materials/ClayMaterial'
import { heightAt, wx, wz } from './IslandGenerator'

// Gentle sand paths linking the buildings — flattened clay ribbons laid on the terrain, following
// the curves defined in WorldConfig.
export function createPaths(scene: THREE.Scene) {
  const mat = clay(0xe4d4ad, 1)
  for (const pts of PATHS) {
    const v = pts.map(([px, py]) => new THREE.Vector3(wx(px), heightAt(wx(px), wz(py)) + 0.04, wz(py)))
    const curve = new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.5)
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.34, 8, false), mat)
    m.scale.y = 0.14; m.receiveShadow = true; scene.add(m)
  }
}
