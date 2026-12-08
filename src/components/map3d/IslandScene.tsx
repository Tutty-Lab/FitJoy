import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export type Stop = { day: number; status: 'completed' | 'current' | 'locked' }

type Props = {
  stops: Stop[]
  trail: [number, number][]
  current: number
  vestibuUrl: string
  reducedMotion: boolean
  onPick: (day: number) => void
  // Projects every stop to screen px each frame so the DOM number labels track the 3D pins.
  onProject: (screen: { x: number; y: number; scale: number; visible: boolean }[]) => void
}

const S = 20 // island world size (square side)
const COLORS = {
  done: 0x4bb073,
  locked: 0xd9c79a,
  current: 0x1a7d86,
  milestone: 0xe9b839,
}

// Analytic island surface — a rounded, slightly irregular landmass with gentle hills.
// Used both to build the terrain mesh and to sit objects/path/pins on the ground.
function coastAt(theta: number) {
  return 0.8 + 0.055 * Math.sin(3 * theta + 1) + 0.035 * Math.cos(5 * theta - 0.6)
}
function heightAt(x: number, z: number) {
  const u = x / (S / 2), v = z / (S / 2)
  const r = Math.hypot(u, v)
  const coast = coastAt(Math.atan2(v, u))
  if (r >= coast) return -0.8 // underwater
  const inland = Math.min(1, (coast - r) / coast)
  const plateau = THREE.MathUtils.smoothstep(coast - r, 0, 0.16) * 1.25
  const hills = (0.55 * Math.sin(2.1 * u + 0.4) * Math.cos(1.9 * v) + 0.3 * Math.sin(3.6 * u) * Math.sin(3.1 * v - 0.5)) * inland
  return plateau + Math.max(0, hills) * 0.8
}

// % of the island square (same frame as the 2D map) -> world x/z.
const wx = (px: number) => (px - 50) / 100 * S
const wz = (py: number) => (py - 50) / 100 * S

export default function IslandScene({ stops, trail, current, vestibuUrl, reducedMotion, onPick, onProject }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const pickRef = useRef(onPick); pickRef.current = onPick
  const projRef = useRef(onProject); projRef.current = onProject

  useEffect(() => {
    const host = mountRef.current!
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x76c3c9)
    scene.fog = new THREE.Fog(0x76c3c9, 38, 70)

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
    camera.position.set(0, 20, 24)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.appendChild(renderer.domElement)

    // ---- lights ----
    scene.add(new THREE.AmbientLight(0xffffff, 0.75))
    scene.add(new THREE.HemisphereLight(0xcdeafe, 0x6b8f5a, 0.55))
    const sun = new THREE.DirectionalLight(0xfff3d6, 1.15)
    sun.position.set(-14, 22, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    const sc = sun.shadow.camera as THREE.OrthographicCamera
    sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60
    scene.add(sun)

    // ---- sea ----
    const sea = new THREE.Mesh(
      new THREE.CircleGeometry(80, 48),
      new THREE.MeshStandardMaterial({ color: 0x4fa9b3, roughness: 0.85, metalness: 0 }),
    )
    sea.rotation.x = -Math.PI / 2
    sea.position.y = -0.35
    sea.receiveShadow = true
    scene.add(sea)

    // ---- terrain ----
    const G = 72
    const geo = new THREE.PlaneGeometry(S, S, G, G)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position as THREE.BufferAttribute
    const col: number[] = []
    const cSand = new THREE.Color(0xe9d9a9), cGrass = new THREE.Color(0x7cbf63), cGrassHi = new THREE.Color(0x9ad07a), cDark = new THREE.Color(0x5aa64f)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const y = heightAt(x, z)
      pos.setY(i, y)
      const r = Math.hypot(x / (S / 2), z / (S / 2))
      const coast = coastAt(Math.atan2(z, x))
      const c = new THREE.Color()
      if (y < 0.05) c.copy(cSand)
      else if (r > coast - 0.1) c.lerpColors(cSand, cGrass, THREE.MathUtils.smoothstep(y, 0.05, 0.9))
      else c.lerpColors(cGrass, y > 1.4 ? cGrassHi : cDark, Math.min(1, Math.abs(Math.sin(x * 1.3 + z))))
      col.push(c.r, c.g, c.b)
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    geo.computeVertexNormals()
    const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }))
    land.receiveShadow = true
    land.castShadow = true
    scene.add(land)

    // ---- decor helpers ----
    const decor = new THREE.Group(); scene.add(decor)
    const place = (obj: THREE.Object3D, px: number, py: number, yOff = 0) => {
      obj.position.set(wx(px), heightAt(wx(px), wz(py)) + yOff, wz(py))
      obj.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } })
      decor.add(obj)
    }
    const mat = (c: number, rough = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: true })
    const box = (w: number, h: number, d: number, c: number) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c))

    function house(bodyC: number, roofC: number, w = 1.8, h = 1.4, d = 1.6) {
      const g = new THREE.Group()
      const body = box(w, h, d, bodyC); body.position.y = h / 2; g.add(body)
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, h * 0.9, 4), mat(roofC))
      roof.position.y = h + h * 0.45; roof.rotation.y = Math.PI / 4; g.add(roof)
      return g
    }
    function tree(s = 1) {
      const g = new THREE.Group()
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 0.7 * s, 6), mat(0x8a5a33)); trunk.position.y = 0.35 * s; g.add(trunk)
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.6 * s, 1.1 * s, 7), mat(0x4e9d52)); f1.position.y = 1.0 * s; g.add(f1)
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.46 * s, 0.9 * s, 7), mat(0x5fb061)); f2.position.y = 1.5 * s; g.add(f2)
      return g
    }
    function lighthouse() {
      const g = new THREE.Group()
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.72, 3.4, 14), mat(0xf4f1ea)); tower.position.y = 1.7; g.add(tower)
      for (let i = 0; i < 2; i++) { const band = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 0.42, 14), mat(0xd9544e)); band.position.y = 1.0 + i * 1.2; g.add(band) }
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.5, 12), mat(0x3a4a66)); top.position.y = 3.6; g.add(top)
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: 0xffcf5a, emissiveIntensity: 0.7, flatShading: true })); light.position.y = 3.95; g.add(light)
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.5, 12), mat(0xc34b45)); cap.position.y = 4.3; g.add(cap)
      return g
    }
    function mansion() {
      const g = house(0xf3efe6, 0x4a5a74, 2.6, 1.7, 2.1)
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3f4f6b))
      dome.position.y = 2.6; dome.position.x = 0.6; g.add(dome)
      return g
    }

    // Geography per the approved island art (lighthouse top-left, mansion top-right, cottages, forests).
    place(lighthouse(), 27, 22)
    place(mansion(), 62, 18)
    place(house(0xf0dcd0, 0xcf6a5f, 2.1, 1.3, 1.7), 16, 50)   // pink cottage, left
    place(house(0xeef0f4, 0x3f4f6b, 1.8, 1.2, 1.5, ), 47, 63)  // solar/blue-roof, centre
    place(house(0xfbece6, 0xcf6a5f, 1.9, 1.3, 1.6), 66, 55)   // red-roof, right
    place(house(0xeadfca, 0x7b9a52, 1.3, 1.0, 1.2), 40, 36)   // little garden hut
    place(house(0xd7c4a6, 0x8a6b45, 1.0, 0.8, 1.0), 36, 75)   // dock cabin, bottom

    const forest: [number, number, number][] = [
      [9, 40, 1.1], [13, 33, 0.9], [8, 55, 1.0], [15, 62, 0.85], [20, 46, 0.8], [11, 48, 0.7],
      [86, 34, 1.1], [90, 45, 0.9], [82, 28, 0.85], [88, 56, 1.0], [80, 50, 0.8], [84, 40, 0.75],
      [34, 14, 0.85], [44, 13, 0.8], [52, 16, 0.75], [70, 30, 0.8], [58, 40, 0.7],
      [24, 70, 0.8], [66, 72, 0.85], [74, 66, 0.8], [30, 55, 0.7], [55, 50, 0.65], [20, 28, 0.8],
    ]
    for (const [px, py, s] of forest) { const r = Math.hypot(wx(px) / (S / 2), wz(py) / (S / 2)); if (r < coastAt(Math.atan2(wz(py), wx(px))) - 0.05) place(tree(s), px, py) }

    // ---- path ribbon along the trail ----
    const curvePts = trail.map(([px, py]) => new THREE.Vector3(wx(px), heightAt(wx(px), wz(py)) + 0.08, wz(py)))
    const curve = new THREE.CatmullRomCurve3(curvePts, false, 'catmullrom', 0.5)
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.34, 8, false), mat(0xeaddb4, 1))
    tube.receiveShadow = true
    scene.add(tube)

    // ---- day pins ----
    const stopPts = curve.getSpacedPoints(stops.length - 1)
    const pinGroup = new THREE.Group(); scene.add(pinGroup)
    const pinMeshes: THREE.Mesh[] = []
    stops.forEach((s, i) => {
      const p = stopPts[i]
      const isCur = s.status === 'current', isMile = s.day % 10 === 0
      const c = s.status === 'completed' ? COLORS.done : isCur ? COLORS.current : isMile ? COLORS.milestone : COLORS.locked
      const rad = isCur ? 0.52 : isMile ? 0.42 : 0.34
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(rad, 14, 12),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, flatShading: false, emissive: isCur ? COLORS.current : 0x000000, emissiveIntensity: isCur ? 0.45 : 0 }),
      )
      m.position.set(p.x, p.y + rad + 0.35, p.z)
      m.castShadow = true
      m.userData.day = s.day
      // thin post
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6), mat(0xffffff, 0.6))
      post.position.set(p.x, p.y + 0.2, p.z)
      pinGroup.add(post)
      pinGroup.add(m)
      pinMeshes.push(m)
    })

    // ---- Vestibu billboard at the current stop ----
    let vestibu: THREE.Sprite | null = null
    const curIdx = Math.max(0, Math.min(stops.length - 1, current - 1))
    new THREE.TextureLoader().load(vestibuUrl, tex => {
      tex.colorSpace = THREE.SRGBColorSpace
      vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
      vestibu.scale.set(2.4, 2.4, 1)
      const p = stopPts[curIdx]
      vestibu.position.set(p.x, p.y + 2.0, p.z)
      scene.add(vestibu)
    })

    // ---- controls ----
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 1.2, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 12
    controls.maxDistance = 40
    controls.minPolarAngle = 0.5
    controls.maxPolarAngle = 1.28
    controls.enablePan = false
    controls.autoRotate = !reducedMotion
    controls.autoRotateSpeed = 0.5
    controls.addEventListener('start', () => { controls.autoRotate = false })

    // frame the current pin on load
    { const p = stopPts[curIdx]; controls.target.set(p.x, p.y + 0.5, p.z); camera.position.set(p.x + 6, 14, p.z + 16) }

    // ---- interaction: raycast pins ----
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let downXY: { x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => { downXY = { x: e.clientX, y: e.clientY } }
    const onUp = (e: PointerEvent) => {
      if (!downXY) return
      const moved = Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y)
      downXY = null
      if (moved > 6) return // was a drag/orbit
      const rect = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(pinMeshes, false)[0]
      if (hit) pickRef.current((hit.object as THREE.Mesh).userData.day as number)
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    // ---- resize ----
    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(host)

    // ---- render loop (project pins to DOM, pause when hidden) ----
    const v = new THREE.Vector3()
    let raf = 0, running = true
    const tick = () => {
      if (!running) return
      raf = requestAnimationFrame(tick)
      controls.update()
      if (vestibu) { const p = stopPts[curIdx]; vestibu.position.y = p.y + 2.0 + (reducedMotion ? 0 : Math.sin(performance.now() / 600) * 0.12) }
      const w = host.clientWidth, h = host.clientHeight
      const screen = stopPts.map((p, i) => {
        v.set(p.x, p.y + (stops[i].status === 'current' ? 1.5 : 1.1), p.z).project(camera)
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, scale: THREE.MathUtils.clamp(1.4 - v.z * 0.4, 0.5, 1.3), visible: v.z < 1 }
      })
      projRef.current(screen)
      renderer.render(scene, camera)
    }
    tick()
    const onVis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf) } else if (!running) { running = true; tick() } }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      running = false; cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      ro.disconnect(); controls.dispose()
      scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; if (Array.isArray(mm)) mm.forEach(x => x.dispose()); else mm?.dispose() })
      renderer.dispose()
      host.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}
