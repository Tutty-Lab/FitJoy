import * as THREE from 'three'

// Everything that stands still becomes a few big meshes, one per kind of surface. It looks the same,
// but the phone draws a few dozen pieces per picture instead of more than a thousand.
type Batch = { material: THREE.MeshStandardMaterial; first: THREE.Mesh; meshes: THREE.Mesh[] }

const surface = (mesh: THREE.Mesh, m: THREE.MeshStandardMaterial) => [
  m.roughness, m.metalness, m.side, m.emissive.getHex(), m.emissiveIntensity, m.flatShading, m.onBeforeCompile.toString(),
  m.map && [m.map.source.uuid, m.map.colorSpace, m.map.wrapS, m.map.wrapT, m.map.magFilter, m.map.minFilter, m.map.channel].join(),
  mesh.castShadow, mesh.receiveShadow,
].join('|')

export function* batchStatic(scene: THREE.Scene, moving: THREE.Object3D[]) {
  scene.updateMatrixWorld(true)
  const skip = new Set(moving), batches = new Map<string, Batch>()
  const collect = (o: THREE.Object3D) => {
    if (skip.has(o) || !o.visible) return
    const mesh = o as THREE.Mesh, m = mesh.material
    if (mesh.isMesh && !(o as THREE.InstancedMesh).isInstancedMesh && m instanceof THREE.MeshStandardMaterial && !m.transparent && !m.wireframe) {
      const key = surface(mesh, m)
      if (!batches.has(key)) batches.set(key, { material: m, first: mesh, meshes: [] })
      batches.get(key)!.meshes.push(mesh)
    }
    o.children.forEach(collect)
  }
  collect(scene)
  const v = new THREE.Vector3(), uv = new THREE.Vector2(), normal = new THREE.Matrix3(), c = new THREE.Color()
  for (const { material, first, meshes } of batches.values()) {
    let corners = 0, points = 0
    for (const { geometry: g } of meshes) { points += g.attributes.position.count; corners += g.index?.count ?? g.attributes.position.count }
    const position = new Float32Array(points * 3), normals = new Float32Array(points * 3), colors = new Float32Array(points * 3), index = new Uint32Array(corners)
    const uvs = material.map ? new Float32Array(points * 2) : undefined
    let p = 0, n = 0, budget = 0
    for (const mesh of meshes) {
      const g = mesh.geometry, m = mesh.material as THREE.MeshStandardMaterial, { position: from, normal: up, color: tint, uv: at } = g.attributes as Record<string, THREE.BufferAttribute>, count = from.count
      const flipped = mesh.matrixWorld.determinant() < 0
      normal.getNormalMatrix(mesh.matrixWorld)
      if (uvs) m.map!.updateMatrix()
      for (let i = 0; i < count; i++) {
        v.fromBufferAttribute(from, i).applyMatrix4(mesh.matrixWorld).toArray(position, (p + i) * 3)
        v.fromBufferAttribute(up, i).applyMatrix3(normal).normalize().toArray(normals, (p + i) * 3)
        c.copy(m.color)
        if (m.vertexColors && tint) { c.r *= tint.getX(i); c.g *= tint.getY(i); c.b *= tint.getZ(i) }
        c.toArray(colors, (p + i) * 3)
        if (uvs) uv.fromBufferAttribute(at, i).applyMatrix3(m.map!.matrix).toArray(uvs, (p + i) * 2)
      }
      const total = g.index?.count ?? count
      for (let i = 0; i < total; i += 3) for (let k = 0; k < 3; k++) {
        const corner = i + (flipped ? 2 - k : k)
        index[n++] = p + (g.index ? g.index.getX(corner) : corner)
      }
      p += count
      if ((budget += count) > 12000) { budget = 0; yield }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    if (uvs) geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    geometry.setIndex(new THREE.BufferAttribute(index, 1))
    const one = material.clone()
    one.color.set(0xffffff); one.vertexColors = true; one.onBeforeCompile = material.onBeforeCompile
    if (one.map) { one.map = one.map.clone(); one.map.offset.set(0, 0); one.map.repeat.set(1, 1); one.map.rotation = 0; one.map.center.set(0, 0) } // already in the uvs
    const all = new THREE.Mesh(geometry, one)
    all.castShadow = first.castShadow; all.receiveShadow = first.receiveShadow; all.frustumCulled = false
    for (const mesh of meshes) if (mesh.children.length) mesh.layers.disableAll(); else mesh.removeFromParent()
    scene.add(all)
    yield
  }
}
