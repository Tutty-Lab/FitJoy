import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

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

// Real 3D island — all geometry built in code (no image planes), art-directed to look soft and
// warm: gradient sky, hemisphere + warm sun, filmic tone mapping, rounded low-poly houses/trees,
// a lighthouse, rippling sea, a path and floating day pins. Geography follows the approved art.
const S = 22
const COLORS = { done: 0x47b06e, locked: 0xe3d3a6, current: 0x16808c, milestone: 0xf0b924 }

function coastAt(theta: number) {
  return 0.82 + 0.05 * Math.sin(3 * theta + 1) + 0.03 * Math.cos(5 * theta - 0.6)
}
function heightAt(x: number, z: number) {
  const u = x / (S / 2), v = z / (S / 2)
  const r = Math.hypot(u, v)
  const coast = coastAt(Math.atan2(v, u))
  if (r >= coast) return -1.0
  const inland = Math.min(1, (coast - r) / coast)
  const plateau = THREE.MathUtils.smoothstep(coast - r, 0, 0.18) * 1.1
  const hills = (0.5 * Math.sin(2.0 * u + 0.4) * Math.cos(1.8 * v) + 0.28 * Math.sin(3.4 * u) * Math.sin(2.9 * v - 0.5)) * inland
  return plateau + Math.max(0, hills)
}
const wx = (px: number) => (px - 50) / 100 * S
const wz = (py: number) => (py - 50) / 100 * S

function skyTexture() {
  const c = document.createElement('canvas'); c.width = 2; c.height = 256
  const g = c.getContext('2d')!; const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#bfe9f0'); grad.addColorStop(0.5, '#9bd7e0'); grad.addColorStop(1, '#eaf6e9')
  g.fillStyle = grad; g.fillRect(0, 0, 2, 256)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

export default function IslandScene({ stops, trail, current, vestibuUrl, reducedMotion, onPick, onProject }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const pickRef = useRef(onPick); pickRef.current = onPick
  const projRef = useRef(onProject); projRef.current = onProject

  useEffect(() => {
    const host = mountRef.current!
    const scene = new THREE.Scene()
    scene.background = skyTexture()
    scene.fog = new THREE.Fog(0xc9ecef, 42, 78)

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.appendChild(renderer.domElement)

    // ---- lights ----
    scene.add(new THREE.HemisphereLight(0xdff1ff, 0x7a8f5c, 0.9))
    scene.add(new THREE.AmbientLight(0xffffff, 0.25))
    const sun = new THREE.DirectionalLight(0xfff1d0, 1.35)
    sun.position.set(-13, 20, 9); sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004
    const sc = sun.shadow.camera as THREE.OrthographicCamera
    sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60
    scene.add(sun)

    const mat = (c: number, rough = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: true })
    const smooth = (c: number, rough = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: rough })

    // ---- sea (gentle ripple) ----
    const seaGeo = new THREE.PlaneGeometry(130, 130, 40, 40); seaGeo.rotateX(-Math.PI / 2)
    const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: 0x45a6b2, roughness: 0.55, metalness: 0.1, flatShading: true }))
    sea.position.y = -0.4; sea.receiveShadow = true; scene.add(sea)
    const seaPos = seaGeo.attributes.position as THREE.BufferAttribute
    const seaBase = Float32Array.from({ length: seaPos.count }, (_, i) => seaPos.getY(i))

    // ---- terrain ----
    const G = 80
    const geo = new THREE.PlaneGeometry(S, S, G, G); geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const col: number[] = []
    const cSand = new THREE.Color(0xeadba6), cLow = new THREE.Color(0x6fb85c), cMid = new THREE.Color(0x86c968), cHi = new THREE.Color(0xa6d884)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), y = heightAt(x, z); pos.setY(i, y)
      const r = Math.hypot(x / (S / 2), z / (S / 2)); const coast = coastAt(Math.atan2(z, x))
      const c = new THREE.Color()
      if (y < 0.12) c.copy(cSand)
      else if (r > coast - 0.09) c.lerpColors(cSand, cLow, THREE.MathUtils.smoothstep(y, 0.12, 0.7))
      else c.lerpColors(cLow, y > 1.3 ? cHi : cMid, THREE.MathUtils.clamp((y - 0.6) / 1.0, 0, 1))
      col.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals()
    const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }))
    land.receiveShadow = true; land.castShadow = true; scene.add(land)

    // ---- decor ----
    const decor = new THREE.Group(); scene.add(decor)
    const place = (obj: THREE.Object3D, px: number, py: number, rotY = 0) => {
      obj.position.set(wx(px), heightAt(wx(px), wz(py)), wz(py)); obj.rotation.y = rotY
      obj.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } }); decor.add(obj)
    }
    // Low-poly models are free CC0 assets (poly.pizza — "Homely House Set" by Isa Lousberg and a
    // CC0 lighthouse), shipped in public/map/models. They carry a baked texture atlas; we re-shade
    // them with MeshToonMaterial + a 3-step ramp for a soft cel look that matches the cartoon UI.
    const MODELS = `${import.meta.env.BASE_URL}map/models/`
    const ramp = document.createElement('canvas'); ramp.width = 4; ramp.height = 1
    { const g = ramp.getContext('2d')!; const steps = [104, 158, 208, 255]; for (let i = 0; i < 4; i++) { g.fillStyle = `rgb(${steps[i]},${steps[i]},${steps[i]})`; g.fillRect(i, 0, 1, 1) } }
    const gradientMap = new THREE.CanvasTexture(ramp); gradientMap.minFilter = THREE.NearestFilter; gradientMap.magFilter = THREE.NearestFilter; gradientMap.generateMipmaps = false

    const toToon = (root: THREE.Object3D) => {
      root.traverse(o => {
        const m = o as THREE.Mesh; if (!m.isMesh) return
        const conv = (s: THREE.MeshStandardMaterial) => new THREE.MeshToonMaterial({ color: s.color ? s.color.clone() : new THREE.Color(0xffffff), map: s.map ?? null, gradientMap })
        m.material = Array.isArray(m.material) ? (m.material as THREE.MeshStandardMaterial[]).map(conv) : conv(m.material as THREE.MeshStandardMaterial)
      })
    }
    // Load a model, re-shade it, and wrap it so its base sits at y=0 and its footprint is centred,
    // scaled to a target height — then it can be cloned and dropped anywhere on the terrain.
    const loader = new GLTFLoader()
    const load = (file: string, targetH: number) => new Promise<THREE.Group>((res, rej) => {
      loader.load(`${MODELS}${file}`, g => {
        const model = g.scene; toToon(model)
        const box = new THREE.Box3().setFromObject(model); const size = new THREE.Vector3(); box.getSize(size); const c = new THREE.Vector3(); box.getCenter(c)
        model.position.set(-c.x, -box.min.y, -c.z)
        const wrap = new THREE.Group(); wrap.add(model); wrap.scale.setScalar(targetH / (size.y || 1))
        res(wrap)
      }, undefined, rej)
    })

    let disposed = false
    Promise.all([
      load('lighthouse.glb', 4.3), load('house.glb', 1.5), load('tree.glb', 1.7),
      load('tree-large.glb', 2.3), load('foliage-a.glb', 0.7), load('foliage-b.glb', 0.8),
    ]).then(([lighthouse, house, tree, treeL, folA, folB]) => {
      if (disposed) return
      const inst = (tpl: THREE.Group, s = 1) => { const o = tpl.clone(true); o.scale.multiplyScalar(s); return o }
      place(inst(lighthouse), 27, 22, 0.3)
      const mansion = inst(house, 1.7); place(mansion, 62, 18, -0.4)
      place(inst(house, 1.15), 16, 50, 0.6)
      place(inst(house, 1.05), 47, 63, -0.3)
      place(inst(house, 1.1), 66, 55, 0.3)
      place(inst(house, 0.85), 40, 36, 0.15)
      place(inst(house, 0.8), 36, 75, -0.5)
      const forest: [number, number, number][] = [
        [9, 40, 1.1], [13, 33, 0.9], [8, 55, 1.0], [15, 62, 0.85], [20, 46, 0.8], [11, 48, 0.7],
        [86, 34, 1.1], [90, 45, 0.9], [82, 28, 0.85], [88, 56, 1.0], [80, 50, 0.8], [84, 40, 0.75],
        [34, 14, 0.85], [44, 13, 0.8], [52, 16, 0.75], [70, 30, 0.8], [58, 41, 0.7], [20, 28, 0.8],
        [24, 70, 0.8], [66, 72, 0.85], [74, 66, 0.8], [30, 56, 0.7], [55, 50, 0.65], [50, 28, 0.7],
      ]
      forest.forEach(([px, py, s], i) => {
        const r = Math.hypot(wx(px) / (S / 2), wz(py) / (S / 2)); if (r >= coastAt(Math.atan2(wz(py), wx(px))) - 0.05) return
        const tpl = i % 3 === 0 ? treeL : tree
        place(inst(tpl, s), px, py, Math.random() * Math.PI * 2)
      })
      // a few low shrubs to fill the ground near the village
      for (const [px, py, s, f] of [[33, 44, 1.1, folA], [52, 58, 1.0, folB], [22, 58, 0.9, folA], [70, 48, 1.0, folB], [44, 70, 0.9, folA]] as [number, number, number, THREE.Group][]) {
        const r = Math.hypot(wx(px) / (S / 2), wz(py) / (S / 2)); if (r < coastAt(Math.atan2(wz(py), wx(px))) - 0.05) place(inst(f, s), px, py, Math.random() * Math.PI * 2)
      }
    }).catch(() => { /* models optional; scene still renders terrain + path + pins */ })

    // ---- path + pins ----
    const curvePts = trail.map(([px, py]) => new THREE.Vector3(wx(px), heightAt(wx(px), wz(py)) + 0.07, wz(py)))
    const curve = new THREE.CatmullRomCurve3(curvePts, false, 'catmullrom', 0.5)
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.32, 8, false), mat(0xe9dcb2, 1)); tube.receiveShadow = true; scene.add(tube)
    const stopPts = curve.getSpacedPoints(stops.length - 1)
    const pinGroup = new THREE.Group(); scene.add(pinGroup)
    const pinMeshes: THREE.Mesh[] = []
    let curPin: THREE.Mesh | null = null
    stops.forEach((s, i) => {
      const p = stopPts[i]; const isCur = s.status === 'current', isMile = s.day % 10 === 0
      const c = s.status === 'completed' ? COLORS.done : isCur ? COLORS.current : isMile ? COLORS.milestone : COLORS.locked
      const rad = isCur ? 0.5 : isMile ? 0.4 : 0.3, float = isCur ? 0.95 : 0.6
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.75, rad * 0.9, 0.12, 14), smooth(0xffffff, 0.5)); ring.position.set(p.x, p.y + 0.06, p.z); pinGroup.add(ring)
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, float, 6), smooth(0xffffff, 0.6)); post.position.set(p.x, p.y + float / 2, p.z); post.castShadow = true; pinGroup.add(post)
      const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 14), new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, emissive: isCur ? COLORS.current : 0x000000, emissiveIntensity: isCur ? 0.4 : 0 }))
      m.position.set(p.x, p.y + float + rad, p.z); m.castShadow = true; m.userData.day = s.day; pinGroup.add(m); pinMeshes.push(m)
      if (isCur) curPin = m
    })

    // ---- Vestibu billboard ----
    let vestibu: THREE.Sprite | null = null
    const curIdx = Math.max(0, Math.min(stops.length - 1, current - 1))
    new THREE.TextureLoader().load(vestibuUrl, t => {
      t.colorSpace = THREE.SRGBColorSpace
      vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))
      vestibu.scale.set(2.6, 2.6, 1); const p = stopPts[curIdx]; vestibu.position.set(p.x, p.y + 2.7, p.z); scene.add(vestibu)
    })

    // ---- controls ----
    // Fixed reference angle: no rotation. Only zoom (dolly) and screen-plane pan, clamped to the island.
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true; controls.dampingFactor = 0.08
    controls.enableRotate = false
    controls.enableZoom = true; controls.minDistance = 11; controls.maxDistance = 34
    controls.enablePan = true; controls.screenSpacePanning = true; controls.panSpeed = 0.8
    { const p = stopPts[curIdx]; controls.target.set(p.x, p.y + 0.6, p.z); camera.position.set(p.x, p.y + 15, p.z + 19) }
    // keep the pan target over the island so it can't drift onto empty sea
    const PAN = S / 2
    controls.addEventListener('change', () => {
      const t = controls.target
      const cx = THREE.MathUtils.clamp(t.x, -PAN, PAN), cz = THREE.MathUtils.clamp(t.z, -PAN, PAN)
      camera.position.x += cx - t.x; camera.position.z += cz - t.z
      t.x = cx; t.z = cz
    })

    // ---- interaction ----
    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let downXY: { x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => { downXY = { x: e.clientX, y: e.clientY } }
    const onUp = (e: PointerEvent) => {
      if (!downXY) return; const moved = Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y); downXY = null; if (moved > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1; ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pinMeshes, false)[0]
      if (hit) pickRef.current((hit.object as THREE.Mesh).userData.day as number)
    }
    renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp)

    const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix() }
    resize(); const ro = new ResizeObserver(resize); ro.observe(host)

    const v = new THREE.Vector3(); let raf = 0, running = true
    const tick = () => {
      if (!running) return
      raf = requestAnimationFrame(tick); controls.update()
      const t = performance.now() / 1000
      if (!reducedMotion) {
        for (let i = 0; i < seaPos.count; i++) { const x = seaPos.getX(i), z = seaPos.getZ(i); seaPos.setY(i, seaBase[i] + Math.sin(x * 0.3 + t) * 0.12 + Math.cos(z * 0.35 + t * 0.8) * 0.12) }
        seaPos.needsUpdate = true
        if (curPin) curPin.position.y = stopPts[curIdx].y + 0.95 + 0.5 + Math.sin(t * 2) * 0.08
        if (vestibu) vestibu.position.y = stopPts[curIdx].y + 2.7 + Math.sin(t * 1.6) * 0.12
      }
      const w = host.clientWidth, h = host.clientHeight
      const screen = stopPts.map((p, i) => { v.set(p.x, p.y + (stops[i].status === 'current' ? 1.6 : 1.0), p.z).project(camera); return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, scale: THREE.MathUtils.clamp(1.4 - v.z * 0.4, 0.5, 1.3), visible: v.z < 1 } })
      projRef.current(screen); renderer.render(scene, camera)
    }
    tick()
    const onVis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf) } else if (!running) { running = true; tick() } }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      disposed = true; running = false; cancelAnimationFrame(raf); gradientMap.dispose(); document.removeEventListener('visibilitychange', onVis)
      renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp)
      ro.disconnect(); controls.dispose()
      scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; if (Array.isArray(mm)) mm.forEach(x => x.dispose()); else mm?.dispose() })
      renderer.dispose(); host.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
