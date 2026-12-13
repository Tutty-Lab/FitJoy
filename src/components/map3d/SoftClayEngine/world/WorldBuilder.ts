import * as THREE from 'three'
import { LAND_WIDTH_SCALE, LAND_LENGTH_SCALE, BUSHES, COTTAGES, GROVES, LIGHTHOUSE, ROCKS, DAY_ROUTE } from './WorldConfig'
import { createRenderer } from '../core/Renderer'
import { createCamera, createControls, fitFrustum } from '../core/Camera'
import { addLighting } from '../core/Lighting'
import { applyAtmosphere } from '../core/PostProcessing'
import { contactShadowTexture } from '../materials/ClayMaterial'
import { coastAt, createIsland, heightAt, wx, wz } from '../generators/IslandGenerator'
import { cottage } from '../generators/HouseGenerator'
import { lighthouse } from '../generators/LighthouseGenerator'
import { createHarbor } from '../generators/HarborGenerator'
import { townDetails } from '../generators/TownDetails'
import { addKenneyScenery } from '../generators/KenneyScenery'
import { addKenneyExtra } from '../generators/KenneyExtra'

import { buildForest } from '../generators/TreeGenerator'
import { bush, rock } from '../generators/VegetationGenerator'
import { createPaths, createParcelPlacer } from '../generators/PathGenerator'

export type BuildOpts = {
  current: number
  vestibuUrl: string
  reducedMotion: boolean
  onReady?: () => void
  completed?: number[]
  onPick?: (day: number) => void
  places?: { text: string; main?: boolean; day?: number; at?: [number, number]; img?: string; seen?: boolean }[]
  onPlace?: (index: number) => void
  focusDay?: number // day to show close up once the island is ready
  dayWord?: string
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
  createIsland(scene)

  // ---- decor: place generated objects on the terrain, each with a soft contact shadow ----
  const decor = new THREE.Group(); scene.add(decor)
  // Contact shadows are collected and drawn as a single InstancedMesh (one draw call for all).
  const shadowTf: { x: number; y: number; z: number; r: number }[] = []
  const contactShadow = (px: number, py: number, radius: number) =>
    shadowTf.push({ x: wx(px), y: heightAt(wx(px), wz(py)) + 0.03, z: wz(py), r: radius })
  const place = (obj: THREE.Object3D, px: number, py: number, rotY = 0) => {
    obj.position.set(wx(px), heightAt(wx(px), wz(py)), wz(py)); obj.rotation.y = rotY
    obj.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } }); decor.add(obj)
    const box = new THREE.Box3().setFromObject(obj); const sz = new THREE.Vector3(); box.getSize(sz)
    contactShadow(px, py, Math.max(sz.x, sz.z) * 0.5 + 0.1)
  }

  // deliberate composition, driven by WorldConfig
  place(lighthouse(), LIGHTHOUSE.px, LIGHTHOUSE.py, LIGHTHOUSE.rot)
  const updateHarbor = createHarbor(scene)
  const {placeHouse:placeParcel, freeSpot} = createParcelPlacer(scene)
  townDetails(scene)
  // Waterfront, market street, and the two cottages at the forest edge.
  const homes = [
    [-2.7, 8.1, .45], [3.65, 5.1, -.65], [-4.1, 5.45, .8],
    [-.9, 5.05, .25], [4.5, 8.4, -.75], [.9, 9.45, -.2],
    [-4.5, 2.85, .9], [-1.85, 2.6, .35], [3.45, 2.65, -.85],
    [4.5, -4.2, -.7], [-3.35, -7.05, .65], [-1.1, -11.3, .35],
  ]
  homes.forEach(([x, z], index) => {
    const c = COTTAGES[index]
    const house = cottage(c.wall, c.roof, c.w, c.h, c.d)
    house.scale.setScalar(index < 3 ? 1 : .84)
    if (placeParcel(house, x * LAND_WIDTH_SCALE, z * LAND_LENGTH_SCALE)) decor.add(house)
  })
  const releaseExtra = addKenneyExtra(scene, placeParcel, freeSpot)
  const releaseScenery = addKenneyScenery(scene, freeSpot)
  for (const [px, py, s] of BUSHES) { const pt=freeSpot(wx(px),wz(py),s); if(pt) { const obj=bush(s);obj.position.set(pt.x,heightAt(pt.x,pt.z),pt.z);decor.add(obj) } }
  for (const [px, py, s] of ROCKS) { const pt=freeSpot(wx(px),wz(py),s); if(pt) { const obj=rock(s);obj.position.set(pt.x,heightAt(pt.x,pt.z),pt.z);decor.add(obj) } }
  // forest as two instanced draw calls (trunks + canopies) — chunky cube trees, a touch larger
  const treeTf = GROVES.filter(([px, py]) => onLand(px, py) && homes.every(([x,z]) => Math.hypot(wx(px)-x*LAND_WIDTH_SCALE,wz(py)-z*LAND_LENGTH_SCALE) > 1.8)).flatMap(([px,py,s]) => { const pt=freeSpot(wx(px),wz(py),s); return pt ? [{...pt,y:heightAt(pt.x,pt.z),s:s*.9,rot:Math.random()*Math.PI*2}] : [] })
  decor.add(buildForest(treeTf))
  for (const t of treeTf) shadowTf.push({ x: t.x, y: t.y + 0.03, z: t.z, r: t.s })

  createPaths(scene)
  // flowers + pebbles scattered on the grass (two instanced draw calls)
  // Keep the town streets and square clear of random scatter.

  // ---- Vestibu (existing character) stands on the terrain near the village ----
  let vestibu: THREE.Sprite | null = null
  const day = opts.current
  const routes = DAY_ROUTE.map(r => new THREE.CatmullRomCurve3(r.map(([x, z]) => new THREE.Vector3(wx(x), 0, wz(z))), false, 'catmullrom', 0.5))
  const dayPoint = (d: number) => {
    const leg = Math.min(2, Math.floor((d - 1) / 30)), n = d - 1 - leg * 30
    // the first leg includes both ends; later legs start one step after the previous one
    const p = routes[leg].getPointAt(leg ? (n + 1) / 30 : n / 29); p.y = heightAt(p.x, p.z) + .04; return p
  }
  const vPos = dayPoint(day)
  shadowTf.push({x:vPos.x, y:vPos.y+.03, z:vPos.z, r:.65})
  // ---- one dot per day, real 3D discs on the ground (so Vestibu and scenery can stand in front) ----
  const done = new Set(opts.completed ?? [])
  const dots = new THREE.InstancedMesh(new THREE.CylinderGeometry(.36, .36, .1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }), 90)
  // a soft dark rim under each dot so white dots read on the pale paths
  const rims = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .5, .05, 24), new THREE.MeshBasicMaterial({ color: 0x3c3c3c, transparent: true, opacity: .55, depthWrite: false }), 90)
  const dm = new THREE.Matrix4(), dc = new THREE.Color()
  for (let d = 1; d <= 90; d++) {
    const p = dayPoint(d), k = d === day ? 1.6 : d % 10 === 0 ? 1.3 : 1
    dm.makeScale(k, 1, k); dm.setPosition(p.x, p.y + .12, p.z); dots.setMatrixAt(d - 1, dm)
    dm.setPosition(p.x, p.y + .08, p.z); rims.setMatrixAt(d - 1, dm)
    dots.setColorAt(d - 1, dc.set(d === day ? 0xffc800 : done.has(d) ? 0x58cc02 : 0xffffff))
  }
  dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true
  rims.instanceMatrix.needsUpdate = true; decor.add(rims, dots)
  dots.frustumCulled = rims.frustumCulled = false
  // a tap (not a drag) near a dot picks that day; generous screen radius so tiny dots are easy to hit
  const hitPts = Array.from({ length: 90 }, (_, i) => dayPoint(i + 1))
  let downAt: { x: number; y: number } | null = null
  const onDown = (e: PointerEvent) => { downAt = { x: e.clientX, y: e.clientY } }
  const onUp = (e: PointerEvent) => {
    const start = downAt; downAt = null
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) return
    // Signs ignore the pointer so the map can be dragged across them; a tap is matched here instead.
    const inside = (el: HTMLElement) => { const b = el.getBoundingClientRect(); return e.clientX >= b.left - 4 && e.clientX <= b.right + 4 && e.clientY >= b.top - 6 && e.clientY <= b.bottom + 6 }
    const tag = tags.find(t => t.shown && inside(t.el))
    if (tag?.place !== undefined) { opts.onPlace?.(tag.place); return }
    if (tag?.day) { opts.onPick?.(tag.day); return }
    const r = renderer.domElement.getBoundingClientRect(), v = new THREE.Vector3()
    let best = 0, bestD = 22
    hitPts.forEach((p, i) => { v.copy(p).project(camera); const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height
      const dd = Math.hypot(sx - e.clientX, sy - e.clientY); if (dd < bestD) { bestD = dd; best = i + 1 } })
    if (best) opts.onPick?.(best)
  }
  renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp)
  new THREE.TextureLoader().load(opts.vestibuUrl, t => {
    t.colorSpace = THREE.SRGBColorSpace
    vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }))
    vestibu.scale.set(2.5, 2.5, 1); vestibu.position.set(vPos.x, vPos.y + 1.1, vPos.z); vestibu.renderOrder = 2; scene.add(vestibu)
    markReady()
  }, undefined, () => markReady())

  // all contact shadows as one InstancedMesh (single draw call)
  const shadowGeo = new THREE.PlaneGeometry(2, 2)
  const shadowMat = new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false })
  const shadows = new THREE.InstancedMesh(shadowGeo, shadowMat, shadowTf.length); shadows.renderOrder = 1
  const sm = new THREE.Matrix4(), sq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), sv = new THREE.Vector3(), ss = new THREE.Vector3()
  shadowTf.forEach((s, i) => { sm.compose(sv.set(s.x, s.y, s.z), sq, ss.set(s.r, s.r, s.r)); shadows.setMatrixAt(i, sm) })
  shadows.instanceMatrix.needsUpdate = true; decor.add(shadows)

  // ---- ring around the chosen day ----
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.85, .13, 10, 40), new THREE.MeshBasicMaterial({ color: 0xff9600 }))
  ring.rotation.x = Math.PI / 2; ring.visible = false; scene.add(ring)

  // ---- signs: HTML tags that follow their spot. Earlier tags win when two would overlap. ----
  type Tag = { el: HTMLElement; p: THREE.Vector3; minZoom: number; dy: number; w: number; h: number; shown: boolean; place?: number; day?: number }
  const tags: Tag[] = []
  const addTag = (cls: string, text: string, p: THREE.Vector3, more: Partial<Tag>, img?: string) => {
    const el = document.createElement('span'); el.className = cls
    if (img) { const pic = document.createElement('img'); pic.src = img; pic.alt = ''; el.appendChild(pic) }
    el.appendChild(document.createTextNode(text)); host.appendChild(el)
    const tag = { el, p, minZoom: 0, dy: 10, w: el.offsetWidth, h: el.offsetHeight, shown: false, ...more }
    tags.push(tag); return tag
  }
  const word = opts.dayWord ?? ''
  const selectedTag = addTag('map-day is-picked', `${word} 90`, dayPoint(day), { dy: -34 })
  selectedTag.minZoom = Infinity
  addTag('map-day is-today', `${word} ${day}`, vPos, { dy: 10, day })
  const placeTags = (main: boolean) => (opts.places ?? []).forEach((place, i) => {
    if (!!place.main !== main) return
    const p = place.at ? new THREE.Vector3(wx(place.at[0]), heightAt(wx(place.at[0]), wz(place.at[1])), wz(place.at[1])) : dayPoint(place.day ?? 1)
    addTag(`map-place${main ? ' is-main' : ''}${place.seen ? '' : ' is-ahead'}`, place.text, p, { place: i, minZoom: main ? 0 : 1.6, dy: place.day === day ? 36 : 10 }, place.img)
  })
  const dayTag = (d: number, minZoom: number) => { if (d !== day) addTag(`map-day${done.has(d) ? ' is-done' : ''}`, String(d), dayPoint(d), { day: d, minZoom, dy: -11 }) }
  placeTags(true)
  for (let d = 10; d <= 90; d += 10) dayTag(d, 0)
  placeTags(false)
  for (let d = 1; d <= 90; d++) if (d % 10) dayTag(d, d % 5 ? 2.2 : 1.5)
  // Web fonts can change the widths after the first measurement.
  document.fonts?.ready.then(() => { for (const t of tags) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight } })

  function select(d: number) {
    const p = dayPoint(d); ring.position.set(p.x, p.y + .14, p.z); ring.visible = true
    selectedTag.p = p; selectedTag.minZoom = d === day ? Infinity : 0; selectedTag.el.textContent = `${word} ${d}`
    selectedTag.w = selectedTag.el.offsetWidth
  }
  if (opts.focusDay) select(opts.focusDay)
  const lv = new THREE.Vector3()
  const updateTags = () => {
    const w = host.clientWidth, h = host.clientHeight
    const taken: number[][] = []
    for (const t of tags) {
      lv.copy(t.p).project(camera)
      let x = (lv.x + 1) / 2 * w - t.w / 2
      const y = (1 - lv.y) / 2 * h + t.dy
      const near = x + t.w > -t.w / 2 && x < w + t.w / 2 - t.w && y > 112 && y < h // below the title
      if (t.place !== undefined) x = Math.max(6, Math.min(w - t.w - 6, x))
      const box = [x, y, x + t.w, y + t.h]
      t.shown = near && camera.zoom >= t.minZoom && !taken.some(b => box[0] < b[2] + 2 && box[2] > b[0] - 2 && box[1] < b[3] + 2 && box[3] > b[1] - 2)
      if (t.shown) { taken.push(box); t.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }
      t.el.classList.toggle('is-shown', t.shown)
    }
  }

  // ---- controls, resize, loop ----
  const controls = createControls(camera, renderer.domElement)
  // Frame the whole island (centred on the landmass), not the current day — the manual
  // zoom/recentre controls were removed, so the default view shows everything.
  const focusZ = 0
  const focus = () => { controls.target.set(0,0,focusZ); camera.position.set(4,20,25+focusZ); controls.update() }
  focus()
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h); fitFrustum(camera, w, h) }
  // Smooth camera moves: tween target, position and zoom instead of jumping.
  type Pose = { p: THREE.Vector3; t: THREE.Vector3; z: number }
  const pose = (): Pose => ({ p: camera.position.clone(), t: controls.target.clone(), z: camera.zoom })
  const home = (): Pose => ({ p: new THREE.Vector3(4, 20, 25 + focusZ), t: new THREE.Vector3(0, 0, focusZ), z: 1 })
  const closeUp = (d: number): Pose => {
    const t = dayPoint(d); t.y = 0
    return { p: new THREE.Vector3(t.x + 4, 20, t.z + 25), t, z: 2.6 }
  }
  let tween: { from: Pose; to: Pose; t0: number; dur: number } | null = null
  const flyTo = (to: Pose, dur = 750) => {
    if (opts.reducedMotion) { camera.position.copy(to.p); controls.target.copy(to.t); camera.zoom = to.z; camera.updateProjectionMatrix(); controls.update(); return }
    tween = { from: pose(), to, t0: performance.now(), dur }
  }
  const stepTween = (now: number) => {
    if (!tween) return
    const k = Math.min(1, (now - tween.t0) / tween.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
    camera.position.lerpVectors(tween.from.p, tween.to.p, e); controls.target.lerpVectors(tween.from.t, tween.to.t, e)
    camera.zoom = THREE.MathUtils.lerp(tween.from.z, tween.to.z, e); camera.updateProjectionMatrix()
    if (k >= 1) tween = null
  }
  const onCamera=(event:Event)=>{
    const action=(event as CustomEvent<string>).detail
    if(action==='reset'){flyTo(home());return}
    const picked=/^(day|select):(\d+)$/.exec(action)
    if(picked){const d=Number(picked[2]);select(d);if(picked[1]==='day')flyTo(closeUp(d));return}
    const cur=pose();flyTo({...cur,z:THREE.MathUtils.clamp(camera.zoom*(action==='in'?1.3:1/1.3),controls.minZoom,controls.maxZoom)},350)
  }
  // Ready = first frame drawn and Vestibu loaded. Then a short intro: glide out from a close view to the whole island.
  let readyDone = false
  function markReady() {
    if (readyDone) return; readyDone = true
    opts.onReady?.()
    if (opts.focusDay) { flyTo(closeUp(opts.focusDay), 1400); return }
    if (!opts.reducedMotion) { const h = home(); camera.position.copy(h.p); controls.target.copy(h.t); camera.zoom = 1.9; camera.updateProjectionMatrix(); flyTo(h, 1400) }
  }
  const readyFallback = window.setTimeout(markReady, 5000)
  window.addEventListener('fitjoy:map-camera',onCamera)
  resize(); const ro = new ResizeObserver(resize); ro.observe(host)

  let raf = 0, running = true
  const tick = () => {
    if (!running) return
    raf = requestAnimationFrame(tick); stepTween(performance.now()); controls.update()
    const t = performance.now() / 1000
    if (!opts.reducedMotion) updateHarbor(t)
    if (!opts.reducedMotion && vestibu) vestibu.position.y = vPos.y + 1.1 + Math.sin(t * 1.5) * 0.1
    renderer.render(scene, camera)
    if (ring.visible && !opts.reducedMotion) ring.scale.setScalar(1 + .14 * Math.sin(t * 3))
    updateTags()
  }
  tick()
  const onVis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf) } else if (!running) { running = true; tick() } }
  document.addEventListener('visibilitychange', onVis)

  return () => {
    running = false; cancelAnimationFrame(raf); window.clearTimeout(readyFallback); document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('fitjoy:map-camera',onCamera)
    renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp)
    tags.forEach(l => l.el.remove())
    releaseScenery()
    releaseExtra()
    ro.disconnect(); controls.dispose()
    scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; if (Array.isArray(mm)) mm.forEach(x => x.dispose()); else mm?.dispose() })
    renderer.dispose(); host.removeChild(renderer.domElement)
  }
}
