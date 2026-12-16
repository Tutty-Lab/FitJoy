import * as THREE from 'three'

// Kenney trees share a palette texture for leaves and bark. Recolor only the leaves.
export function autumnTree(model: THREE.Object3D) {
  model.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return
    for (const material of ([] as THREE.Material[]).concat(node.material)) {
      material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
          #include <map_fragment>
          vec3 tint = diffuseColor.rgb;
          if (tint.g > max(tint.r,tint.b)) {
            diffuseColor.rgb = mix(vec3(.28,.075,.018), vec3(1.,.64,.065), smoothstep(.06,.68,tint.g));
          }
        `)
      }
    }
  })
}
