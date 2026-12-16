import { autumnTree } from '../materials/Autumn'
import type { FreeSpot } from './PathGenerator'
import { LAND_WIDTH_SCALE, LAND_LENGTH_SCALE } from '../world/WorldConfig'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

type Placement = [x: number, z: number, height: number, rotation?: number]

const scenery: Record<string, Placement[]> = {
  'arrows': [[6.4, 2.1, .95, -.7]],
  'fence-low-corner-curved': [[-4.5, -9.8, .58, .9], [-4.9, -10.1, .58, -.55]],
  'crate-item': [[-4.5,10,.74],[-4.1,10.3,.52],[1.7, 12.7, .72, .24], [2.3, 12.8, .56, -.24]],
  'crate-strong': [[-3.1, 11.4, 0.76, 0.18]],
  'poles': [[3.3, 12, 0.9]],
  'chest': [[2.1, 11.55, 0.66, -0.2]],
  'hedge': [[-3.9, 7.7, 0.62, 1.57]],
  'hedge-corner': [[-3.8, 8.6, 0.6]],
  'fence-low-straight': [[2.9, 7.4, 0.48], [3.8, 7.4, 0.48]],
  'fence-low-corner': [[4.55, 7.2, 0.48]],
  'plant': [[-3.4, 9, 0.66], [3.8, 6.8, 0.54], [-3.9, -1, 0.85]],
  'flowers-tall': [[-3, 8.9, 0.62], [3.7, 6.3, 0.65], [2.8, -8, 0.45]],
  'grass': [[-3.6, 4.4, 0.32], [3.9, 2, 0.4], [-2.6, -5.2, 0.36], [2.8, -6, 0.34]],
  'tree-pine-small': [[3, 2.5, 1.65], [-3.7, -3, 1.85], [3.3, -7.8, 1.6]],
  'tree': [[-4.3, 4.7, 2.5], [3.7, -2.6, 2.5]],
  'stones': [[1.9, 3.6, 0.17], [-2.8, -3.8, 0.2], [1.1, -10, 0.22]],
  'fence-straight': [[-3.6, -6.2, 0.78, 0.5]],
  'fence-corner-curved': [[-4.3, -6.6, 0.78, 0.5]],
  'arrow': [[1.8, -7.2, 0.65, -0.4]],
  barrel: [[-2.6, 12.4, .82], [-3.4, 12.1, .65], [3.1, 10.5, .72]],
  crate: [[-1.8, 12.1, .65, .2], [3.6, 10.8, .63, -.15]],
  'fence-rope': [[-3.8, 9.3, .52], [-2.7, 9.3, .52], [2.8, -10.2, .56], [3.9, -10.2, .56]],
  'tree-pine': [[-4.1, 1.6, 2.9], [4.1, .5, 3.2], [-3.2, -4.6, 2.6], [3.8, -5.6, 2.9], [-2.4, -8, 2.4]],
  mushrooms: [[-6.1,-7.2,.62],[-5.7,-7.4,.48],[-2.9, -.4, .54], [2.8, -3.5, .43], [-2.7, 2.2, .39]],
  flowers: [[-2.1, 9.4, .32], [3, 6.5, .32], [2, 3.5, .32], [-3, -2.8, .32], [.1, -9, .32]],
  sign: [[-5.8,7.8,1.1],[4.9,-11,1.15],[1.5, 6.2, 1.05, .2], [-1.8, -4.4, 1.1, -.3]],
  rocks: [[-3.9, -8.8, .9], [2.9, -10.7, .8], [-4.7, .1, .55]],
  flag: [[-5.8,8,1.65],[5,-11.4,1.45]],
}

export function addKenneyScenery(scene: THREE.Scene, freeSpot: FreeSpot, manager: THREE.LoadingManager) {
  const loader = new GLTFLoader(manager)
  let active = true
  const textures = new Set<THREE.Texture>()
  for (const [name, placements] of Object.entries(scenery)) {
    loader.load(import.meta.env.BASE_URL + 'map/kenney-platformer/' + name + '.glb', ({ scene: model }) => {
      if (name.startsWith('tree')) autumnTree(model)
      model.traverse(node => {
        if (!(node instanceof THREE.Mesh)) return
        node.castShadow = node.receiveShadow = true
        for (const material of ([] as THREE.Material[]).concat(node.material)) {
          const texture = (material as THREE.MeshStandardMaterial).map
          if (texture) {
            if (active) textures.add(texture)
            else texture.dispose()
          }
          if (!active) material.dispose()
        }
        if (!active) node.geometry.dispose()
      })
      if (!active) return
      const bounds = new THREE.Box3().setFromObject(model)
      const center = bounds.getCenter(new THREE.Vector3())
      model.position.set(-center.x, -bounds.min.y, -center.z)
      for (const [x,z,height,rotation = 0] of placements) {
        const prop = new THREE.Group()
        prop.add(model.clone(true))
        prop.scale.setScalar(height / (bounds.max.y - bounds.min.y))
        const radius = .5 * Math.hypot(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z) * prop.scale.x
        const pt = freeSpot(x*LAND_WIDTH_SCALE,z*LAND_LENGTH_SCALE,radius)
        if (!pt) continue
        prop.position.set(pt.x,.55,pt.z)
        prop.rotation.y = rotation
        scene.add(prop)
      }
    })
  }
  return () => { active = false; textures.forEach(texture => texture.dispose()) }
}
