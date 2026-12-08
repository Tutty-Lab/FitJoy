# kenney-extra — complementary CC0 props for the V3 map

Extra low-poly props added alongside `public/map/kenney-platformer/` to enrich the
Soft Clay island (harbour, shoreline, little camp). All **CC0 1.0 (public domain)**
by **Kenney** (kenney.nl), fetched as self-contained GLBs via poly.pizza. No paid
assets. Each GLB is **vertex-coloured with no texture** (0 images), so it renders
cleanly under the island's `MeshStandardMaterial` clay look — no colormap atlas needed,
unlike the platformer kit.

## Files
| file | use | ~KB |
|---|---|---|
| `boat-ship.glb` | harbour boat / moored ship | 582 |
| `rock.glb` | small shoreline boulder | 8 |
| `rock-flat.glb` | flat skipping-stone rock | 13 |
| `rock-formation.glb` | larger cliff-base boulder cluster | 12 |
| `campfire.glb` | little camp accent | 42 |
| `tent.glb` | little camp accent | 21 |
| `lamp-post.glb` | street / path lamp (Kenney "Lamp Square Floor") | 11 |
| `barrel-open.glb` | open barrel — harbour/market detail | 23 |
| `signpost.glb` | wooden signpost for the path | 6 |
| `fish.glb` | fish — harbour / market stall accent | 24 |
| `cannon.glb` | cannon for the lighthouse headland | 63 |
| `pot-stew.glb` | cooking pot (pairs with `campfire`) | 32 |
| `lounge-chair.glb` | beach chair | 19 |
| `rock-flat-grass.glb` | grassy flat shore rock | 15 |

## How to place (same convention as `KenneyScenery.ts`)
Load by filename from this folder, recentre to base, clone per placement
`[x, z, height, rotation?]` in world coords. Example additive generator:

```ts
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'

type Placement = [x: number, z: number, height: number, rotation?: number]
const extra: Record<string, Placement[]> = {
  'boat-ship':      [[6.2, -9.5, 1.6, -0.5]],   // out on the water past the harbour
  'rock-formation': [[-7.8, 1.2, 0.9]],
  'rock':           [[7.4, 3.1, 0.4], [-6.9, -4.2, 0.35]],
  'rock-flat':      [[5.1, 6.8, 0.3]],
  campfire:         [[-2.4, -6.1, 0.4]],
  tent:             [[-3.5, -6.4, 0.9, 0.3]],
  'lamp-post':      [[1.2, 4.9, 0.9], [-1.4, 2.1, 0.9]],
  'barrel-open':    [[5.6, -8.4, 0.5, 0.4]],       // on the quay by the boat
  signpost:         [[0.4, 7.2, 0.8, -0.2]],
  fish:             [[5.9, -8.9, 0.15]],            // catch on the quay
  cannon:           [[6.0, 1.6, 0.6, -0.9]],        // lighthouse headland
  'pot-stew':       [[-2.0, -5.7, 0.35]],           // next to the campfire
  'lounge-chair':   [[4.2, 9.1, 0.4, -0.6]],        // on the beach
  'rock-flat-grass':[[-6.2, 3.4, 0.4]],
}

export function addKenneyExtra(scene: THREE.Scene) {
  const loader = new GLTFLoader()
  const disposers: (() => void)[] = []
  for (const [name, places] of Object.entries(extra)) {
    loader.load(import.meta.env.BASE_URL + 'map/kenney-extra/' + name + '.glb', ({ scene: model }) => {
      model.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true } })
      const box = new THREE.Box3().setFromObject(model); const c = new THREE.Vector3(); box.getCenter(c)
      model.position.set(-c.x, -box.min.y, -c.z)
      const base = new THREE.Group(); base.add(model)
      for (const [x, z, h, rot = 0] of places) {
        const g = base.clone()
        g.position.set(x, h - 0.55, z); g.rotation.y = rot   // -0.55 ≈ heightAt offset
        scene.add(g)
      }
    })
  }
  return () => disposers.forEach(d => d())
}
```

Placement coords above are a starting point — tune to the final composition.
The boat is the heaviest (582 KB); drop it if the harbour already has a boat.
