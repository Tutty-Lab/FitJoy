import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { autumnTree } from '../materials/Autumn'

// Each model file is read once and kept, also for a later rebuild of the island. Copies are made with clone().
const loader = new GLTFLoader()
const models = new Map<string, Promise<THREE.Object3D | null>>()
let palette: THREE.Source | undefined // all files of the platformer kit use the same picture

export function loadModel(path: string) {
  let model = models.get(path)
  if (!model) {
    model = loader.loadAsync(`${import.meta.env.BASE_URL}map/${path}.glb`).then(({ scene }) => {
      if (path.includes('/tree')) autumnTree(scene)
      scene.traverse(o => {
        if (!(o instanceof THREE.Mesh)) return
        o.castShadow = o.receiveShadow = true
        const { map } = o.material as THREE.MeshStandardMaterial
        if (map && path.startsWith('kenney-platformer/')) map.source = palette ??= map.source
      })
      return scene as THREE.Object3D
    }).catch(() => { models.delete(path); return null }) // tried again with the next island
    models.set(path, model)
  }
  return model
}
