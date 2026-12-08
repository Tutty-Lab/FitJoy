import * as THREE from 'three'
import type { Stop } from './WorldConfig'
import { BUSHES, COTTAGES, GROVES, LIGHTHOUSE, ROCKS, VESTIBU } from './WorldConfig'
import { createRenderer } from '../core/Renderer'
import { createCamera, createControls, fitFrustum } from '../core/Camera'
import { addLighting } from '../core/Lighting'
import { applyAtmosphere } from '../core/PostProcessing'
import { clay, contactShadowTexture } from '../materials/ClayMaterial'
import { createWater } from '../materials/WaterMaterial'
import { coastAt, createTerrain, heightAt, wx, wz } from '../generators/IslandGenerator'
import { cottage } from '../generators/HouseGenerator'
import { lighthouse } from '../generators/LighthouseGenerator'
import { tree } from '../generators/TreeGenerator'
import { bush, rock } from '../generators/VegetationGenerator'
import { createPaths } from '../generators/PathGenerator'

export type BuildOpts = {
  stops: Stop[]
  vestibuUrl: string
  reducedMotion: boolean
  onProject: (screen: { x: number; y: number; scale: number; visible: boolean }[]) => void
}

const onLand = (px: number, py: number, margin = 0.6) =>
  Math.hypot(wx(px), wz(py)) < coastAt(Math.atan2(wz(py), wx(px))) - margin

// Assemble the whole Soft Clay world into `host` and run its render loop. Returns a dispose function.
export function buildWorld(host: HTMLElement, opts: BuildOpts) {
  const scene = new THREE.Scene()
  applyAtmosphere(scene)
  const renderer = createRenderer(host)
  const camera = createCamera()
  addLighting(scene)
  const updateWater = createWater(scene, opts.reducedMotion)
  createTerrain(scene)

  // ---- decor: place generated objects on the terrain, each with a soft contact shadow ----
  const decor = new THREE.Group(); scene.add(decor)
  const shadowTex = contactShadowTexture()
  const blobGeo = new THREE.PlaneGeometry(2, 2)
  const blobMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  const contactShadow = (px: number, py: number, radius: number) => {
    const b = new THREE.Mesh(blobGeo, blobMat); b.scale.setScalar(radius)
    b.rotation.x = -Math.PI / 2; b.position.set(wx(px), heightAt(wx(px), wz(py)) + 0.03, wz(py)); b.renderOrder = 1
    decor.add(b)
  }
  const place = (obj: THREE.Object3D, px: number, py: number, rotY = 0) => {
    obj.position.set(wx(px), heightAt(wx(px), wz(py)), wz(py)); obj.rotation.y = rotY
    obj.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } }); decor.add(obj)
    const box = new THREE.Box3().setFromObject(obj); const sz = new THREE.Vector3(); box.getSize(sz)
    contactShadow(px, py, Math.max(sz.x, sz.z) * 0.5 + 0.1)
  }

  // deliberate composition, driven by WorldConfig
  place(lighthouse(), LIGHTHOUSE.px, LIGHTHOUSE.py, LIGHTHOUSE.rot)
  for (const c of COTTAGES) place(cottage(c.wall, c.roof, c.w, c.h, c.d), c.px, c.py, c.rot)
  for (const [px, py, s] of BUSHES) place(bush(s), px, py, Math.random() * Math.PI)
  for (const [px, py, s] of GROVES) if (onLand(px, py)) place(tree(s), px, py, Math.random() * Math.PI * 2)
  for (const [px, py, s] of ROCKS) place(rock(s), px, py)
  createPaths(scene)

  // ---- Vestibu (existing character) stands on the terrain near the village ----
  let vestibu: THREE.Sprite | null = null
  const vPos = new THREE.Vector3(wx(VESTIBU.px), heightAt(wx(VESTIBU.px), wz(VESTIBU.py)), wz(VESTIBU.py))
  contactShadow(VESTIBU.px, VESTIBU.py, 0.95)
  new THREE.TextureLoader().load(opts.vestibuUrl, t => {
    t.colorSpace = THREE.SRGBColorSpace
    vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))
    vestibu.scale.set(2.5, 2.5, 1); vestibu.position.set(vPos.x, vPos.y + 2.2, vPos.z); scene.add(vestibu)
  })

  // ---- controls, resize, loop ----
  const controls = createControls(camera, renderer.domElement)
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); fitFrustum(camera, w, h) }
  resize(); const ro = new ResizeObserver(resize); ro.observe(host)

  let raf = 0, running = true
  const tick = () => {
    if (!running) return
    raf = requestAnimationFrame(tick); controls.update()
    const t = performance.now() / 1000
    updateWater(t)
    if (!opts.reducedMotion && vestibu) vestibu.position.y = vPos.y + 2.2 + Math.sin(t * 1.5) * 0.1
    // day pins are hidden while the map is being built — keep the DOM number labels off-screen
    opts.onProject(opts.stops.map(() => ({ x: 0, y: 0, scale: 1, visible: false })))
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
}
