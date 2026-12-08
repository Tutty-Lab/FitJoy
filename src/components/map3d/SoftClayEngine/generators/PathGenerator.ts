import * as THREE from 'three'
import { PATHS } from '../world/WorldConfig'
import { clay } from '../materials/ClayMaterial'
import { heightAt, wx, wz } from './IslandGenerator'

// Gentle sand paths linking the buildings — flattened clay ribbons laid on the terrain, following
// the curves defined in WorldConfig.
export function createPaths(scene: THREE.Scene) {
  const mat = clay(0xe7d7b0, 1)
  for (const pts of PATHS) {
    const v = pts.map(([px, py]) => new THREE.Vector3(wx(px), 0, wz(py)))
    const curve = new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.5)
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, 0.62, 10, false), mat)
    m.scale.y = 0.1; m.position.y = heightAt(0,0)+0.035; m.receiveShadow = true; scene.add(m)
  }
}
