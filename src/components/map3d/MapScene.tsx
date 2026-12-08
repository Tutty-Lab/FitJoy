import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export type MapNode = { day: number; status: 'completed' | 'current' | 'locked'; label: string }

type Props = {
  textureUrl: string
  nodes: MapNode[]
  // Index (0-based) of the node the camera should centre on at start.
  focusIndex: number
  flip?: boolean
  reducedMotion?: boolean
  onPick: (day: number, status: string) => void
  // Called every frame with projected screen positions (px) for the DOM node overlay.
  onProject: (positions: { x: number; y: number; scale: number; day: number }[]) => void
}

// Plane is W wide (X) by H long (Z), lying flat; the camera looks at it from a tilted
// tabletop angle so near stops read larger than far ones — real depth from the approved 2D art.
const W = 6
const H = 18
const TILT = THREE.MathUtils.degToRad(52)

// Serpentine path of day stops laid on the island, from the far (first) end to the near (last).
function nodeLayout(count: number, flip: boolean) {
  const top = -H / 2 + 1.4, bottom = H / 2 - 1.4
  return Array.from({ length: count }, (_, i) => {
    const t = count > 1 ? i / (count - 1) : 0
    const z = top + (bottom - top) * t
    const x = Math.sin(i * 0.9) * (W * 0.26) * (flip ? -1 : 1)
    return new THREE.Vector3(x, 0.02, z)
  })
}

export default function MapScene({ textureUrl, nodes, focusIndex, flip = false, reducedMotion = false, onPick, onProject }: Props) {
  const mount = useRef<HTMLDivElement>(null)
  const onPickRef = useRef(onPick)
  const onProjectRef = useRef(onProject)
  onPickRef.current = onPick
  onProjectRef.current = onProject

  useEffect(() => {
    const host = mount.current
    if (!host) return
    let disposed = false

    const scene = new THREE.Scene()
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // cap DPR for low-end phones / battery
    host.appendChild(renderer.domElement)
    renderer.domElement.style.touchAction = 'none'

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)

    // Island terrain: the approved region artwork as the ground texture.
    const loader = new THREE.TextureLoader()
    const tex = loader.load(textureUrl, t => { t.colorSpace = THREE.SRGBColorSpace; if (!disposed) render() })
    tex.colorSpace = THREE.SRGBColorSpace
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      new THREE.MeshBasicMaterial({ map: tex }),
    )
    plane.rotation.x = -Math.PI / 2
    if (flip) plane.scale.x = -1
    scene.add(plane)

    // Soft contact shadow under the water edge to seat the island in 3D.
    const clouds: THREE.Sprite[] = []
    if (!reducedMotion) {
      const cloudTex = loader.load(`${import.meta.env.BASE_URL}map/cloud.webp`, () => { if (!disposed) render() })
      cloudTex.colorSpace = THREE.SRGBColorSpace
      for (let i = 0; i < 3; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, depthTest: false }))
        s.scale.set(2.4, 1.2, 1)
        s.position.set((i - 1) * 2.2, 1.6, -H / 2 + i * 5)
        scene.add(s); clouds.push(s)
      }
    }

    // Vestibu stands on the current (or focused) stop as a camera-facing billboard.
    const vestibu = new THREE.Sprite()
    vestibu.scale.set(1.1, 1.1, 1)
    loader.load(`${import.meta.env.BASE_URL}vestibu/sticker-ready.webp`, t => {
      t.colorSpace = THREE.SRGBColorSpace
      vestibu.material = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })
      if (!disposed) render()
    })
    scene.add(vestibu)

    const path = nodeLayout(nodes.length, flip)
    const focus = path[Math.max(0, Math.min(path.length - 1, focusIndex))] ?? new THREE.Vector3()
    vestibu.position.set(focus.x, 0.55, focus.z)

    // Camera framing: look at targetZ along the island from a tilted height; pan moves targetZ.
    let targetZ = focus.z
    let dist = 7 // zoom distance
    const minZ = path[0]?.z ?? -H / 2, maxZ = path[path.length - 1]?.z ?? H / 2
    function placeCamera() {
      targetZ = THREE.MathUtils.clamp(targetZ, minZ, maxZ)
      dist = THREE.MathUtils.clamp(dist, 4.5, 11)
      const target = new THREE.Vector3(0, 0, targetZ)
      camera.position.set(0, Math.sin(TILT) * dist, targetZ + Math.cos(TILT) * dist)
      camera.lookAt(target)
    }

    function resize() {
      const w = host!.clientWidth, h = host!.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    const v = new THREE.Vector3()
    function project() {
      const w = host!.clientWidth, h = host!.clientHeight
      const out = path.map((p, i) => {
        v.copy(p); v.project(camera)
        const depth = camera.position.distanceTo(p)
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, scale: THREE.MathUtils.clamp(7 / depth, 0.55, 1.5), day: nodes[i].day }
      })
      onProjectRef.current(out)
    }

    let raf = 0
    const clock = new THREE.Clock()
    function render() {
      renderer.render(scene, camera)
      project()
    }
    function loop() {
      raf = requestAnimationFrame(loop)
      const t = clock.getElapsedTime()
      if (!reducedMotion) {
        vestibu.position.y = 0.55 + Math.sin(t * 2) * 0.05
        clouds.forEach((c, i) => { c.position.x += 0.003 * (i + 1); if (c.position.x > 4) c.position.x = -4 })
      }
      render()
    }

    // Pointer drag to pan, wheel / pinch to zoom.
    let dragging = false, lastY = 0, lastX = 0
    const pointers = new Map<number, { x: number; y: number }>()
    let pinchStart = 0, pinchDist0 = 0
    const down = (e: PointerEvent) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); dragging = true; lastY = e.clientY; lastX = e.clientX; if (pointers.size === 2) { const p = [...pointers.values()]; pinchDist0 = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); pinchStart = dist } }
    const move = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pointers.size === 2) {
        const p = [...pointers.values()]; const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)
        if (pinchDist0) { dist = pinchStart * (pinchDist0 / d); placeCamera(); if (reducedMotion) render() }
        return
      }
      if (!dragging) return
      const dy = e.clientY - lastY, dx = e.clientX - lastX
      lastY = e.clientY; lastX = e.clientX
      targetZ -= dy * 0.012 * (dist / 7)
      // tiny horizontal nudge of the whole scene for a map-like feel
      plane.position.x = THREE.MathUtils.clamp(plane.position.x + dx * 0.004, -1.2, 1.2)
      placeCamera()
      if (reducedMotion) render()
    }
    const up = (e: PointerEvent) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinchDist0 = 0; if (pointers.size === 0) dragging = false }
    const wheel = (e: WheelEvent) => { e.preventDefault(); dist += e.deltaY * 0.01; placeCamera(); if (reducedMotion) render() }
    const el = renderer.domElement
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('wheel', wheel, { passive: false })
    const ro = new ResizeObserver(() => { resize(); placeCamera(); render() })
    ro.observe(host)

    resize(); placeCamera()
    if (reducedMotion) render()
    else loop()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('wheel', wheel)
      renderer.dispose()
      plane.geometry.dispose(); (plane.material as THREE.Material).dispose(); tex.dispose()
      if (el.parentNode) el.parentNode.removeChild(el)
    }
  }, [textureUrl, flip, reducedMotion, focusIndex, nodes])

  return <div ref={mount} className="absolute inset-0" />
}
