import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type Stop = { day: number; status: 'completed' | 'current' | 'locked' }

type Props = {
  stops: Stop[]
  trail: [number, number][]
  current: number
  vestibuUrl: string
  reducedMotion: boolean
  onPick: (day: number) => void
  onProject: (screen: { x: number; y: number; scale: number; visible: boolean }[]) => void
}

// Soft Clay 3D island — a handcrafted miniature diorama. Everything is built from rounded,
// bevelled geometry with matte ceramic materials, a controlled pastel palette, soft studio
// lighting and an orthographic three-quarter camera, for a cozy, premium, therapeutic feel.
const S = 24
const PAL = {
  grass: 0xa9c58a, foliageDark: 0x527d64, foliageLight: 0x8fb58b, sand: 0xe8d8b8,
  wall: 0xf4e9d8, roof: 0xc97960, door: 0x6b9c9a, ocean: 0x78b8b9, trunk: 0x9c7a55,
  white: 0xf6efe0, lamp: 0xffe6a0,
}

function coastAt(theta: number) {
  return 9.1 + 0.55 * Math.sin(3 * theta + 1) + 0.3 * Math.cos(5 * theta - 0.6) + 0.2 * Math.sin(7 * theta + 2)
}
// Smooth everywhere: plateau inland, a soft sand beach, then a gentle slope under the water — so the
// coastline reads as rounded clay, never a staircase cliff.
function heightAt(x: number, z: number) {
  const r = Math.hypot(x, z)
  const coast = coastAt(Math.atan2(z, x))
  const land = coast - r
  const base = THREE.MathUtils.smoothstep(land, -1.6, 1.8) * 1.35
  const inland = THREE.MathUtils.smoothstep(land, 0.4, 3.2)
  const hills = Math.max(0, 0.46 * Math.sin(0.5 * x + 0.3) * Math.cos(0.46 * z) + 0.3 * Math.sin(0.9 * x) * Math.sin(0.8 * z - 0.5)) * inland
  const under = land < -1.6 ? Math.max(-0.7, land * 0.35 + 0.56) : 0
  return base + hills + under
}
const wx = (px: number) => ((px - 50) / 100) * S
const wz = (py: number) => ((py - 50) / 100) * S

function skyTexture() {
  const c = document.createElement('canvas'); c.width = 2; c.height = 256
  const g = c.getContext('2d')!; const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#dff0ef'); grad.addColorStop(0.55, '#cfe8e6'); grad.addColorStop(1, '#eef3e4')
  g.fillStyle = grad; g.fillRect(0, 0, 2, 256)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export default function IslandScene({ stops, vestibuUrl, reducedMotion, onProject }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const projRef = useRef(onProject); projRef.current = onProject

  useEffect(() => {
    const host = mountRef.current!
    const scene = new THREE.Scene()
    scene.background = skyTexture()
    scene.fog = new THREE.Fog(0xdcecea, 48, 92)

    // ---- renderer ----
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.appendChild(renderer.domElement)

    // ---- orthographic three-quarter camera ----
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 300)
    const FIT = 11.6 // world radius kept comfortably in frame
    // Match the canvas aspect exactly (no stretch) but slide the frustum vertically so the island
    // sits centred with calm negative space, rather than sinking to the bottom on tall screens.
    const frustum = (w: number, h: number) => {
      const a = w / h
      const halfW = a >= 1 ? FIT * a : FIT
      const halfH = a >= 1 ? FIT : FIT / a
      const yShift = halfH * (a >= 1 ? 0.05 : 0.36)
      camera.left = -halfW; camera.right = halfW; camera.top = halfH - yShift; camera.bottom = -halfH - yShift
      camera.updateProjectionMatrix()
    }
    camera.position.set(17, 18, 17); camera.lookAt(0, 2, 0)

    // ---- soft studio lighting ----
    scene.add(new THREE.HemisphereLight(0xeaf5f3, 0x6f7f58, 0.95))
    scene.add(new THREE.AmbientLight(0xffffff, 0.22))
    const key = new THREE.DirectionalLight(0xfff0dc, 1.15)
    key.position.set(-14, 22, 12); key.castShadow = true
    key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.radius = 5
    const sc = key.shadow.camera as THREE.OrthographicCamera
    sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 70
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xd6ecff, 0.3); fill.position.set(12, 10, -10); scene.add(fill)

    // ---- matte clay material factory ----
    const clay = (color: number, rough = 0.95) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 })

    // ---- ocean ----
    const seaGeo = new THREE.PlaneGeometry(150, 150, 48, 48); seaGeo.rotateX(-Math.PI / 2)
    const sea = new THREE.Mesh(seaGeo, clay(PAL.ocean, 0.65)); sea.position.y = -0.18; sea.receiveShadow = true; scene.add(sea)
    const seaPos = seaGeo.attributes.position as THREE.BufferAttribute
    const seaBase = Float32Array.from({ length: seaPos.count }, (_, i) => seaPos.getY(i))
    // shallow-water ring: a slightly lighter disc hugging the shore
    const shallow = new THREE.Mesh(new THREE.CircleGeometry(12.5, 64), clay(0x97cfcb, 0.7)); shallow.rotation.x = -Math.PI / 2; shallow.position.y = -0.12; scene.add(shallow)

    // ---- terrain: smooth rolling land with a sand beach ----
    const G = 140
    const geo = new THREE.PlaneGeometry(S + 6, S + 6, G, G); geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const col: number[] = []
    const cSand = new THREE.Color(PAL.sand), cG = new THREE.Color(PAL.grass), cGL = new THREE.Color(PAL.foliageLight), cGD = new THREE.Color(PAL.foliageDark)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = heightAt(x, z); pos.setY(i, y)
      const c = new THREE.Color()
      if (y < 0.42) c.copy(cSand)
      else if (y < 0.82) c.lerpColors(cSand, cG, THREE.MathUtils.smoothstep(y, 0.42, 0.82))
      else { c.copy(cG); c.lerp(cGL, THREE.MathUtils.clamp((y - 0.9) / 1.1, 0, 1)); c.lerp(cGD, Math.max(0, 0.18 * Math.sin(x * 0.7) * Math.cos(z * 0.6))) }
      col.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals()
    const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }))
    land.receiveShadow = true; scene.add(land)

    // ---- decor helpers ----
    const decor = new THREE.Group(); scene.add(decor)
    // Soft contact shadow: a radial-gradient disc laid on the ground under each object, so every
    // clay piece feels planted. Cheaper and softer than relying on shadow maps alone.
    const shadowTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128
      const g = c.getContext('2d')!; const rg = g.createRadialGradient(64, 64, 4, 64, 64, 62)
      rg.addColorStop(0, 'rgba(32,46,52,0.42)'); rg.addColorStop(0.6, 'rgba(32,46,52,0.22)'); rg.addColorStop(1, 'rgba(32,46,52,0)')
      g.fillStyle = rg; g.fillRect(0, 0, 128, 128)
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
    })()
    const blobGeo = new THREE.PlaneGeometry(2, 2)
    const blobMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    const contactShadow = (px: number, py: number, radius: number) => {
      const b = new THREE.Mesh(blobGeo, blobMat); b.scale.setScalar(radius)
      b.rotation.x = -Math.PI / 2; b.position.set(wx(px), heightAt(wx(px), wz(py)) + 0.03, wz(py)); b.renderOrder = 1
      decor.add(b)
    }
    const place = (obj: THREE.Object3D, px: number, py: number, rotY = 0, sink = 0) => {
      obj.position.set(wx(px), heightAt(wx(px), wz(py)) - sink, wz(py)); obj.rotation.y = rotY
      obj.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } }); decor.add(obj)
      const box = new THREE.Box3().setFromObject(obj); const sz = new THREE.Vector3(); box.getSize(sz)
      contactShadow(px, py, Math.max(sz.x, sz.z) * 0.5 + 0.1)
    }

    // Rounded gable roof: a triangle extruded with a bevel so every edge is soft.
    function gableRoof(w: number, d: number, hr: number, color: number) {
      const sh = new THREE.Shape()
      sh.moveTo(-w, 0); sh.lineTo(w, 0); sh.lineTo(0, hr); sh.lineTo(-w, 0)
      const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 3, steps: 1 })
      g.translate(0, 0, -d / 2); g.computeVertexNormals()
      return new THREE.Mesh(g, clay(color))
    }
    // Cozy rounded cottage.
    function cottage(wallC: number, roofC: number, w = 1.7, h = 1.25, d = 1.5) {
      const g = new THREE.Group()
      const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.16), clay(wallC)); body.position.y = h / 2; g.add(body)
      const roof = gableRoof(w * 0.62, d * 1.04, h * 0.72, roofC); roof.position.y = h; g.add(roof)
      const door = new THREE.Mesh(new RoundedBoxGeometry(w * 0.3, h * 0.52, 0.12, 3, 0.05), clay(PAL.door)); door.position.set(0, h * 0.26, d / 2 + 0.02); g.add(door)
      for (const sx of [-1, 1]) { const win = new THREE.Mesh(new RoundedBoxGeometry(w * 0.24, h * 0.26, 0.1, 3, 0.05), clay(0xdff0ea)); win.position.set(sx * w * 0.28, h * 0.62, d / 2 + 0.02); g.add(win) }
      const chim = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.5, 0.26, 3, 0.07), clay(roofC)); chim.position.set(w * 0.26, h + h * 0.55, -d * 0.1); g.add(chim)
      return g
    }
    // Smooth lathe lighthouse with soft bands.
    function lighthouse() {
      const g = new THREE.Group()
      const prof = [[1.25, 0], [1.2, 0.15], [1.08, 0.9], [0.92, 2.0], [0.82, 2.9], [0.96, 3.05], [0.99, 3.4], [0.74, 3.5], [0.74, 4.0], [0.5, 4.2], [0.0, 4.6]]
        .map(([r, y]) => new THREE.Vector2(r, y))
      const tower = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), clay(PAL.white, 0.85)); tower.geometry.computeVertexNormals(); g.add(tower)
      for (const y of [0.9, 2.0]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.55, 40), clay(PAL.roof, 0.85)); band.position.y = y; g.add(band) }
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshStandardMaterial({ color: PAL.lamp, emissive: 0xffcf6a, emissiveIntensity: 0.8, roughness: 0.6 })); lamp.position.y = 3.72; g.add(lamp)
      g.scale.setScalar(0.92); return g
    }
    // Inflated clay tree — a trunk and a cluster of smooth foliage balls.
    function tree(s = 1) {
      const g = new THREE.Group()
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.17 * s, 0.75 * s, 14), clay(PAL.trunk)); trunk.position.y = 0.36 * s; g.add(trunk)
      const greens = [0x5fa468, 0x6fb173, 0x82bd84]
      const ball = (r: number, y: number, dx = 0, dz = 0) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 2), clay(greens[Math.floor(Math.random() * 3)])); m.geometry.computeVertexNormals(); m.position.set(dx * s, y * s, dz * s); m.scale.y = 1.08; return m }
      g.add(ball(0.66, 1.18)); g.add(ball(0.46, 1.62, 0.22, 0.12)); g.add(ball(0.42, 1.5, -0.26, -0.1))
      return g
    }
    function bush(s = 1) {
      const g = new THREE.Group()
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 * s, 2), clay(0x7fb67e)); b.geometry.computeVertexNormals(); b.position.y = 0.34 * s; b.scale.set(1.2, 0.85, 1.2); g.add(b)
      return g
    }
    // Rounded clay boulder.
    function rock(s = 1) {
      const g = new THREE.Group()
      const greys = [0xb9b3a6, 0xa9a699, 0xc4bdad]
      const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 * s, 1), clay(greys[Math.floor(Math.random() * 3)], 0.9)); r.geometry.computeVertexNormals()
      r.position.y = 0.24 * s; r.scale.set(1.3, 0.72, 1.0); r.rotation.y = Math.random() * Math.PI; g.add(r)
      return g
    }

    // ---- deliberate composition ----
    place(lighthouse(), 26, 24, 0.35)
    place(cottage(PAL.wall, 0x4f6f8c, 2.0, 1.5, 1.8), 62, 22, -0.4)       // the manor
    place(cottage(0xf0e3d0, PAL.roof, 1.7, 1.25, 1.5), 18, 52, 0.5)
    place(cottage(0xefe7d6, 0xc9755f, 1.6, 1.2, 1.45), 47, 62, -0.25)
    place(cottage(0xf4ead6, 0xcf6a5f, 1.7, 1.25, 1.55), 63, 54, 0.25)
    place(cottage(0xece0c8, 0x7f9a6a, 1.4, 1.05, 1.3), 38, 40, 0.1)
    // soft bushes clustered near the cottages, with negative space kept open in the centre
    for (const [px, py, s] of [[55, 58, 1.1], [24, 58, 1.0], [43, 70, 0.9], [60, 46, 1.0], [30, 46, 0.9], [70, 48, 1.0], [50, 30, 0.8]] as [number, number, number][])
      place(bush(s), px, py, Math.random() * Math.PI)
    // tree clusters framing the island edges (grouped, not scattered)
    const groves: [number, number, number][] = [
      [10, 40, 1.1], [13, 34, 0.9], [8, 48, 1.0], [15, 60, 0.85], [7, 54, 0.9],
      [88, 36, 1.1], [90, 46, 0.9], [84, 30, 0.85], [86, 54, 1.0], [92, 42, 0.8],
      [34, 15, 0.9], [44, 13, 0.8], [54, 16, 0.8], [68, 28, 0.85], [28, 20, 0.8],
      [26, 72, 0.85], [66, 72, 0.9], [74, 66, 0.85], [40, 78, 0.8], [58, 74, 0.85],
    ]
    groves.forEach(([px, py, s]) => { const r = Math.hypot(wx(px), wz(py)); if (r < coastAt(Math.atan2(wz(py), wx(px))) - 0.6) place(tree(s), px, py, Math.random() * Math.PI * 2) })

    // a few clay boulders near the shore for tactile detail
    for (const [px, py, s] of [[80, 62, 1.2], [16, 66, 1.0], [52, 82, 0.9], [34, 78, 0.8], [74, 34, 1.0]] as [number, number, number][])
      place(rock(s), px, py)

    // soft shoreline foam — a pale ring hugging the coast at water level
    const foam = new THREE.Mesh(new THREE.RingGeometry(9.1, 9.9, 96), new THREE.MeshBasicMaterial({ color: 0xeaf4f1, transparent: true, opacity: 0.32, depthWrite: false }))
    foam.rotation.x = -Math.PI / 2; foam.position.y = -0.08; scene.add(foam)

    // gentle sand paths linking the buildings (flattened clay ribbons on the ground)
    const pathMat = clay(0xe4d4ad, 1)
    const ribbon = (pts: [number, number][]) => {
      const v = pts.map(([px, py]) => new THREE.Vector3(wx(px), heightAt(wx(px), wz(py)) + 0.04, wz(py)))
      const curve = new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.5)
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.34, 8, false), pathMat)
      m.scale.y = 0.14; m.receiveShadow = true; scene.add(m)
    }
    ribbon([[38, 40], [47, 50], [47, 62]])
    ribbon([[47, 50], [62, 30], [62, 22]])
    ribbon([[47, 50], [26, 50], [26, 26]])

    // ---- Vestibu (existing character) stands on the terrain near the village ----
    let vestibu: THREE.Sprite | null = null
    const vPos = new THREE.Vector3(wx(47), heightAt(wx(47), wz(50)), wz(50))
    contactShadow(47, 50, 0.95)
    new THREE.TextureLoader().load(vestibuUrl, t => {
      t.colorSpace = THREE.SRGBColorSpace
      vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))
      vestibu.scale.set(2.5, 2.5, 1); vestibu.position.set(vPos.x, vPos.y + 2.2, vPos.z); scene.add(vestibu)
    })

    // ---- controls: locked angle, zoom + clamped pan only ----
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true; controls.dampingFactor = 0.08
    controls.enableRotate = false
    controls.enableZoom = true; controls.minZoom = 0.7; controls.maxZoom = 2.2
    controls.enablePan = true; controls.screenSpacePanning = true; controls.panSpeed = 0.8
    controls.target.set(0, 2, 0)
    const PAN = S / 2
    controls.addEventListener('change', () => {
      const t = controls.target
      const cx = THREE.MathUtils.clamp(t.x, -PAN, PAN), cz = THREE.MathUtils.clamp(t.z, -PAN, PAN)
      camera.position.x += cx - t.x; camera.position.z += cz - t.z
      t.x = cx; t.z = cz
    })

    // ---- resize ----
    const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); frustum(w, h) }
    resize(); const ro = new ResizeObserver(resize); ro.observe(host)

    // ---- render loop ----
    let raf = 0, running = true
    const tick = () => {
      if (!running) return
      raf = requestAnimationFrame(tick); controls.update()
      const t = performance.now() / 1000
      if (!reducedMotion) {
        for (let i = 0; i < seaPos.count; i++) { const x = seaPos.getX(i), z = seaPos.getZ(i); seaPos.setY(i, seaBase[i] + Math.sin(x * 0.28 + t) * 0.09 + Math.cos(z * 0.32 + t * 0.8) * 0.09) }
        seaPos.needsUpdate = true
        if (vestibu) vestibu.position.y = vPos.y + 2.2 + Math.sin(t * 1.5) * 0.1
      }
      // day pins are hidden while the map is being built — keep the DOM number labels off-screen
      projRef.current(stops.map(() => ({ x: 0, y: 0, scale: 1, visible: false })))
      renderer.render(scene, camera)
    }
    tick()
    const onVis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf) } else if (!running) { running = true; tick() } }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      running = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis)
      ro.disconnect(); controls.dispose()
      scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; if (Array.isArray(mm)) mm.forEach(x => x.dispose()); else mm?.dispose() })
      renderer.dispose(); host.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
