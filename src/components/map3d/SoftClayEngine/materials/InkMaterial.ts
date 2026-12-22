import * as THREE from 'three'

// The island is drawn like Vestibu: flat colours in two clear tones. The brown line comes from core/InkPass.ts.
/** Seconds since the island opened, shared by everything that moves in the wind. */
export const wind = { value: 0 }

/** Shade, a short passage, light. */
const tones = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 120, 255, 255, 255]), 8, 1, THREE.RedFormat)
tones.minFilter = tones.magFilter = THREE.LinearFilter
tones.needsUpdate = true

export type Change = (shader: THREE.WebGLProgramParametersWithUniforms) => void

/** `change` may adapt the shader; `name` tells different changes apart. */
export function ink(options: THREE.MeshToonMaterialParameters, name = '', change?: Change) {
  const material = new THREE.MeshToonMaterial({ gradientMap: tones, ...options })
  if (change) {
    material.onBeforeCompile = shader => { shader.uniforms.wind = wind; change(shader) }
    material.customProgramCacheKey = () => name
  }
  return material
}

/** Leaves and stems lean with the wind, more the higher they are. */
export const swaying = (from: number, much: number): Change => shader => {
  shader.vertexShader = 'uniform float wind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 spot = instanceMatrix[3].xz;
    #else
      vec2 spot = position.xz;
    #endif
    float lean = ${much.toFixed(3)} * max(0., position.y - ${from.toFixed(2)});
    transformed.x += lean * (sin(wind*1.5 + spot.x*.35 + spot.y*.2) + .4*sin(wind*3.7 + spot.y));
    transformed.z += .5 * lean * sin(wind*1.9 + spot.x*.5);`)
}

/** The small models share one picture with strong greens and violet stones. Bring those to the colours of the island. */
const softGreens: Change = shader => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
    #include <map_fragment>
    vec3 was = diffuseColor.rgb;
    if (was.g > max(was.r, was.b)) diffuseColor.rgb = mix(vec3(.13,.24,.09), vec3(.42,.58,.2), smoothstep(.06,.68,was.g));
    else if (was.b > was.r && was.b < was.r*2.2) diffuseColor.rgb = vec3(1.25,1.08,.86) * dot(was, vec3(.33));`)
}

/** Turns every clay surface of the finished island into a drawn one. */
export function drawAll(scene: THREE.Scene) {
  const made = new Map<THREE.Material, THREE.Material>()
  scene.traverse(o => {
    const mesh = o as THREE.Mesh, was = mesh.material
    if (!mesh.isMesh || !(was instanceof THREE.MeshStandardMaterial)) return
    if (!made.has(was)) {
      const { color, map, vertexColors, side, transparent, opacity, emissive, emissiveIntensity } = was
      const now = ink({ color, map, vertexColors, side, transparent, opacity, emissive, emissiveIntensity }, map ? 'soft greens' : '', map ? softGreens : undefined)
      made.set(was, now)
    }
    mesh.material = made.get(was)!
  })
  for (const was of made.keys()) was.dispose()
}
