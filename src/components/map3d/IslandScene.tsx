import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export type Stop = { day: number; status: 'completed' | 'current' | 'locked' }

type Props = {
  stops: Stop[]
  trail: [number, number][]
  current: number
  islandUrl: string
  vestibuUrl: string
  reducedMotion: boolean
  onPick: (day: number) => void
  onProject: (screen: { x: number; y: number; scale: number; visible: boolean }[]) => void
}

// 2.5D diorama: the approved top-down island artwork sits on a solid tile with thickness, gently
// tilted, with the day pins floating above the painted roads and casting soft shadows. This keeps
// the original art (no invented geometry) while giving real depth — a tabletop-map feel.
const S = 22          // tile side (world units), matches the square island image
const T = 2.2         // tile thickness
const TOP = T / 2
const COLORS = { done: 0x4bb073, locked: 0xeadcb4, current: 0x1a7d86, milestone: 0xe9b839 }

// % of the island square -> world x/z on the tile top (z flipped so image row 0 is at the back).
const wx = (px: number) => (px - 50) / 100 * S
const wz = (py: number) => (py - 50) / 100 * S

export default function IslandScene({ stops, trail, current, islandUrl, vestibuUrl, reducedMotion, onPick, onProject }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const pickRef = useRef(onPick); pickRef.current = onPick
  const projRef = useRef(onProject); projRef.current = onProject

  useEffect(() => {
    const host = mountRef.current!
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x76c3c9)
    scene.fog = new THREE.Fog(0x76c3c9, 46, 85)

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const sun = new THREE.DirectionalLight(0xfff3d6, 0.95)
    sun.position.set(-10, 20, 8)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    const sc = sun.shadow.camera as THREE.OrthographicCamera
    sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60
    sun.shadow.bias = -0.0005
    scene.add(sun)

    // ---- sea ----
    const sea = new THREE.Mesh(
      new THREE.CircleGeometry(90, 48),
      new THREE.MeshStandardMaterial({ color: 0x4fa9b3, roughness: 0.9 }),
    )
    sea.rotation.x = -Math.PI / 2
    sea.position.y = -0.2
    sea.receiveShadow = true
    scene.add(sea)

    // ---- island tile (approved art on top, solid sides) ----
    const loader = new THREE.TextureLoader()
    const tex = loader.load(islandUrl)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    const side = new THREE.MeshStandardMaterial({ color: 0x9a8c6b, roughness: 1 })
    const bottom = new THREE.MeshStandardMaterial({ color: 0x6f6247, roughness: 1 })
    const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })
    // BoxGeometry material order: +x,-x,+y(top),-y(bottom),+z,-z
    const tile = new THREE.Mesh(new THREE.BoxGeometry(S, T, S, 1, 1, 1), [side, side, top, bottom, side, side])
    tile.receiveShadow = true
    tile.castShadow = true
    scene.add(tile)

    // ---- day pins floating over the painted roads ----
    const pinGroup = new THREE.Group(); scene.add(pinGroup)
    const pinMeshes: THREE.Mesh[] = []
    const stopWorld = stops.map(s => {
      const [px, py] = trail.length ? trailPoint(trail, (s.day - 1) / (stops.length - 1)) : [50, 50]
      return new THREE.Vector3(wx(px), TOP, wz(py))
    })
    stops.forEach((s, i) => {
      const p = stopWorld[i]
      const isCur = s.status === 'current', isMile = s.day % 10 === 0
      const c = s.status === 'completed' ? COLORS.done : isCur ? COLORS.current : isMile ? COLORS.milestone : COLORS.locked
      const rad = isCur ? 0.55 : isMile ? 0.42 : 0.3
      const float = isCur ? 1.0 : 0.65
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(rad, 16, 12),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: isCur ? COLORS.current : 0x000000, emissiveIntensity: isCur ? 0.4 : 0 }),
      )
      m.position.set(p.x, p.y + float + rad, p.z)
      m.castShadow = true
      m.userData.day = s.day
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, float, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }))
      post.position.set(p.x, p.y + float / 2, p.z)
      post.castShadow = true
      pinGroup.add(post); pinGroup.add(m)
      pinMeshes.push(m)
    })

    // ---- Vestibu billboard at the current stop ----
    let vestibu: THREE.Sprite | null = null
    const curIdx = Math.max(0, Math.min(stops.length - 1, current - 1))
    loader.load(vestibuUrl, t => {
      t.colorSpace = THREE.SRGBColorSpace
      vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))
      vestibu.scale.set(2.6, 2.6, 1)
      const p = stopWorld[curIdx]
      vestibu.position.set(p.x, p.y + 3.0, p.z)
      scene.add(vestibu)
    })

    // ---- controls: gentle tilt, limited orbit ----
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, TOP, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 16
    controls.maxDistance = 46
    controls.minPolarAngle = 0.5
    controls.maxPolarAngle = 1.12   // never flatten to "standing paper"
    controls.enablePan = false
    controls.autoRotate = !reducedMotion
    controls.autoRotateSpeed = 0.45
    controls.addEventListener('start', () => { controls.autoRotate = false })
    camera.position.set(0, 20, 22)

    // ---- interaction ----
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let downXY: { x: number; y: number } | null = null
    const onDown = (e: PointerEvent) => { downXY = { x: e.clientX, y: e.clientY } }
    const onUp = (e: PointerEvent) => {
      if (!downXY) return
      const moved = Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y); downXY = null
      if (moved > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(pinMeshes, false)[0]
      if (hit) pickRef.current((hit.object as THREE.Mesh).userData.day as number)
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(host)

    const v = new THREE.Vector3()
    let raf = 0, running = true
    const tick = () => {
      if (!running) return
      raf = requestAnimationFrame(tick)
      controls.update()
      if (vestibu) { const p = stopWorld[curIdx]; vestibu.position.y = p.y + 3.0 + (reducedMotion ? 0 : Math.sin(performance.now() / 600) * 0.12) }
      const w = host.clientWidth, h = host.clientHeight
      const screen = stopWorld.map((p, i) => {
        v.set(p.x, p.y + (stops[i].status === 'current' ? 1.9 : 1.1), p.z).project(camera)
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, scale: THREE.MathUtils.clamp(1.5 - v.z * 0.5, 0.5, 1.3), visible: v.z < 1 }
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
      tex.dispose(); renderer.dispose(); host.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={mountRef} className="absolute inset-0 touch-none" />
}

// Catmull-Rom sample of the trail at parameter t in [0,1], returning [px,py] in island %.
function trailPoint(pts: [number, number][], t: number): [number, number] {
  const span = pts.length - 1
  const f = t * span
  const i = Math.min(span - 1, Math.floor(f))
  const lt = f - i
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(span, i + 2)]
  const cr = (a: number, b: number, c: number, d: number) => {
    const t2 = lt * lt, t3 = t2 * lt
    return 0.5 * ((2 * b) + (-a + c) * lt + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
  }
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]
}
