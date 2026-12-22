import * as THREE from 'three'
import { LAND_WIDTH_SCALE, LAND_LENGTH_SCALE, BUSHES, COTTAGES, GROVES, percent, ROCKS } from './WorldConfig'
import { createRenderer } from '../core/Renderer'
import { createCamera, createControls, fitFrustum } from '../core/Camera'
import { addLighting } from '../core/Lighting'
import { createInkPass } from '../core/InkPass'
import { createWater } from '../materials/WaterMaterial'
import { contactShadowTexture } from '../materials/ClayMaterial'
import { drawAll } from '../materials/InkMaterial'
import { addLife, findPastures } from '../generators/LifeGenerator'
import { coastAt, createIsland, heightAt, wx, wz } from '../generators/IslandGenerator'
import { cottage } from '../generators/HouseGenerator'
import { dayPoints, stops, stopForDay, type Stop } from '../../../../data/mapPlaces'
import { storyScenery } from '../generators/StoryScenery'
import { lighthouse } from '../generators/LighthouseGenerator'
import { createHarbor } from '../generators/HarborGenerator'
import { townDetails } from '../generators/TownDetails'
import { addKenneyScenery, sceneryModels } from '../generators/KenneyScenery'
import { addKenneyExtra, extraModels } from '../generators/KenneyExtra'
import { loadModel } from '../core/Models'
import { batchStatic } from '../core/StaticBatch'
import type { Steps } from '../core/Steps'

import { landscape } from '../generators/DetailGenerator'
import { buildForest } from '../generators/TreeGenerator'
import { bush, rock } from '../generators/VegetationGenerator'
import { createPaths, createParcelPlacer } from '../generators/PathGenerator'

export type BuildOpts = {
  current: number
  vestibuUrl: string
  reducedMotion: boolean
  completed?: number[]
  onPick?: (day: number) => void
  places?: { text: string; main?: boolean; stop: Stop; img?: string; seen?: boolean }[]
  onPlace?: (index: number) => void
  dayWord?: string
}

/** Close up, one unit of the land is this many pixels wide: a house fills a good part of a phone. */
const CLOSE = 48

const onLand = (px: number, py: number, margin = 0.6) =>
  Math.hypot(wx(px), wz(py)) < coastAt(Math.atan2(wz(py), wx(px))) - margin

export type World = { dispose: () => void; pause: () => void; resume: () => void; show: (day: number) => void }

/** Assembles the whole Soft Clay world into `host`, in small steps (see core/Steps.ts). It stands still until `resume()`. */
export function* buildWorld(host: HTMLElement, opts: BuildOpts): Steps<World> {
  for (const file of [...extraModels, ...sceneryModels]) void loadModel(file)
  let portrait: THREE.Texture | undefined
  const vestibuLoaded = new THREE.TextureLoader().loadAsync(opts.vestibuUrl).then(t => { portrait = t }, () => {})
  const renderer = createRenderer(host)
  let finished = false
  try {
    const world = yield* assemble(host, opts, renderer, vestibuLoaded, () => portrait)
    finished = true
    return world
  } finally { if (!finished) renderer.dispose() } // left before it was built
}

function* assemble(host: HTMLElement, opts: BuildOpts, renderer: THREE.WebGLRenderer, vestibuLoaded: Promise<void>, portrait: () => THREE.Texture | undefined): Steps<World> {
  yield
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x5a9aa2)
  const front = new THREE.Scene() // Vestibu, on top of the drawn island
  const inkPass = createInkPass(renderer)
  const camera = createCamera()
  addLighting(scene)
  createIsland(scene)
  yield
  const updateWater = createWater(scene)
  yield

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
  place(lighthouse(), ...percent([stops.tower[0], stops.tower[1] - 1.6]), -.1)
  const own = cottage(0xffedcd, 0xad5830, 3.4, 2.1, 2.6); own.scale.setScalar(1.3)
  place(own, ...percent([stops.home[0], stops.home[1] - 3.1]))
  yield
  const harbor = createHarbor(scene)
  yield
  const {placeHouse:placeParcel, freeSpot, reserve, clear} = createParcelPlacer(scene)
  yield
  const { streams, ponds } = storyScenery(scene, reserve)
  yield
  townDetails(scene)
  // Waterfront, market street, and the two cottages at the forest edge.
  const homes = [
    [-2.7, 8.1, .45], [3.65, 5.1, -.65], [-4.1, 5.45, .8],
    [-.9, 5.05, .25], [4.5, 8.4, -.75], [.9, 9.45, -.2],
    [-4.5, 2.85, .9], [-1.85, 2.6, .35], [3.45, 2.65, -.85],
    [4.5, -4.2, -.7], [-3.35, -7.05, .65], [-1.1, -11.3, .35],
  ]
  for (const [index, [x, z]] of homes.entries()) {
    yield
    const c = COTTAGES[index]
    const house = cottage(c.wall, c.roof, c.w, c.h, c.d)
    house.scale.setScalar(index < 3 ? 1.35 : 1.2)
    if (placeParcel(house, x * LAND_WIDTH_SCALE, z * LAND_LENGTH_SCALE)) decor.add(house)
  }
  const extra = yield* addKenneyExtra(scene, placeParcel, freeSpot)
  yield
  for (const [px, py, s] of BUSHES) { const pt=freeSpot(wx(px),wz(py),s); if(pt) { const obj=bush(s);obj.position.set(pt.x,heightAt(pt.x,pt.z),pt.z);decor.add(obj) } }
  for (const [px, py, s] of ROCKS) { const pt=freeSpot(wx(px),wz(py),s); if(pt) { const obj=rock(s);obj.position.set(pt.x,heightAt(pt.x,pt.z),pt.z);decor.add(obj) } }
  yield
  // Keep the tree layout stable across journal returns.
  const treeTf = GROVES.filter(([px, py]) => onLand(px, py) && homes.every(([x,z]) => Math.hypot(wx(px)-x*LAND_WIDTH_SCALE,wz(py)-z*LAND_LENGTH_SCALE) > 1.8)).flatMap(([px,py,s]) => { const pt=freeSpot(wx(px),wz(py),s); return pt ? [{...pt,y:heightAt(pt.x,pt.z),s:s*.9,rot:px*1.6+py}] : [] })
  decor.add(buildForest(treeTf))
  for (const t of treeTf) shadowTf.push({ x: t.x, y: t.y + 0.03, z: t.z, r: t.s })

  yield
  createPaths(scene, opts.current)
  const pastures = findPastures(freeSpot)
  yield* landscape(scene, freeSpot, clear)
  const moving = [...harbor.moving, ...yield* extra.placeModels()]
  yield* addKenneyScenery(scene, freeSpot)
  scene.updateMatrixWorld(true)
  const chimneys: THREE.Vector3[] = []
  scene.traverse(o => { if (o.name === 'smoke') chimneys.push(o.getWorldPosition(new THREE.Vector3())) })
  yield* batchStatic(scene, moving)
  const life = addLife(scene, pastures, chimneys, streams, ponds)
  yield

  // ---- Vestibu (existing character) stands on the terrain near the village ----
  const day = opts.current
  const point = (stop: Stop) => {
    const [x,z] = stops[stop]
    return new THREE.Vector3(x, heightAt(x,z) + (stop === 'bridge' || stop === 'stones' ? .25 : .04), z)
  }
  const dayPoint = (d: number) => {
    const [x,z] = dayPoints[d-1]
    const stop = stopForDay(d)
    const lift = stop === 'bridge' || stop === 'stones' ? .31 : stop === 'coast' || stop === 'lookout' ? .1 : .04
    return new THREE.Vector3(x, heightAt(x,z) + lift, z)
  }
  const markers = dayPoints.map((_,i) => i+1)
  const vPos = dayPoint(day)
  shadowTf.push({x:vPos.x, y:vPos.y+.03, z:vPos.z, r:.65})
  // ---- one dot per day, real 3D discs on the ground (so Vestibu and scenery can stand in front) ----
  const done = new Set(opts.completed ?? [])
  const dots = new THREE.InstancedMesh(new THREE.CylinderGeometry(.78, .78, .1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff }), markers.length)
  // Raised brass bases keep the inlaid day markers distinct from the sand.
  const rims = new THREE.InstancedMesh(new THREE.CylinderGeometry(.92, .96, .10, 32), new THREE.MeshStandardMaterial({ color: 0xa8642f, roughness: .72 }), markers.length)
  const dm = new THREE.Matrix4(), dc = new THREE.Color()
  markers.forEach((d, index) => {
    const p = dayPoint(d), k = d === day ? 1.3 : d % 10 === 0 ? 1.12 : 1
    dm.makeScale(k, 1, k); dm.setPosition(p.x, p.y + .12, p.z); dots.setMatrixAt(index, dm)
    dm.setPosition(p.x, p.y + .08, p.z); rims.setMatrixAt(index, dm)
    dots.setColorAt(index, dc.set(d === day ? 0xffb700 : done.has(d) ? 0xffc53d : 0xfffaf0))
  })
  dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true
  rims.instanceMatrix.needsUpdate = true; decor.add(rims, dots)
  dots.frustumCulled = rims.frustumCulled = false
  // a tap (not a drag) near a dot picks that day; generous screen radius so tiny dots are easy to hit
  const hitPts = markers.map(dayPoint)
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
    let best = 0, bestD = 34
    hitPts.forEach((p, i) => { v.copy(p).project(camera); const sx = r.left + (v.x + 1) / 2 * r.width, sy = r.top + (1 - v.y) / 2 * r.height
      const dd = Math.hypot(sx - e.clientX, sy - e.clientY); if (dd < bestD) { bestD = dd; best = markers[i] } })
    if (best) opts.onPick?.(best)
  }
  renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp)
  yield vestibuLoaded
  let vestibuMoves = (_seconds: number) => {}
  const picture = portrait()
  if (picture) {
    picture.colorSpace = THREE.SRGBColorSpace
    const vestibu = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture, transparent: true, depthWrite: false }))
    // The feet in wave-cut.webp sit at 50% of the width, on the bottom edge.
    vestibu.center.set(.5, 0)
    vestibu.material.depthTest = false // keep the head visible in front of roofs and tree canopies
    vestibu.scale.set(3, 3, 1)
    vestibu.position.copy(vPos)
    vestibu.position.y += .17
    vestibu.renderOrder = 2
    front.add(vestibu)
    // He breathes, rocks a little and jumps for joy now and then.
    vestibuMoves = t => {
      const beat = t % 4.2, jump = beat < .55 ? Math.sin(beat / .55 * Math.PI) : 0, land = beat > .55 && beat < .8 ? Math.sin((beat - .55) / .25 * Math.PI) : 0
      const breath = .022 * Math.sin(t * 2.6)
      vestibu.scale.set(3 * (1 - breath + .08 * land - .04 * jump), 3 * (1 + breath - .1 * land + .05 * jump), 1)
      vestibu.position.y = vPos.y + .17 + .5 * jump
      vestibu.material.rotation = .035 * Math.sin(t * 1.3)
    }
  }

  // all contact shadows as one InstancedMesh (single draw call)
  const shadowGeo = new THREE.PlaneGeometry(2, 2)
  const shadowMat = new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false })
  const shadows = new THREE.InstancedMesh(shadowGeo, shadowMat, shadowTf.length); shadows.renderOrder = 1
  const sm = new THREE.Matrix4(), sq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), sv = new THREE.Vector3(), ss = new THREE.Vector3()
  shadowTf.forEach((s, i) => { sm.compose(sv.set(s.x, s.y, s.z), sq, ss.set(s.r, s.r, s.r)); shadows.setMatrixAt(i, sm) })
  shadows.instanceMatrix.needsUpdate = true; decor.add(shadows)

  // ---- ring around the chosen day ----
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, .12, 10, 48), new THREE.MeshBasicMaterial({ color: 0xe4613f }))
  ring.rotation.x = Math.PI / 2; ring.visible = false; scene.add(ring)

  // ---- signs: HTML tags that follow their spot. Earlier tags win when two would overlap. ----
  type Tag = { el: HTMLElement; p: THREE.Vector3; minZoom: number; dy?: number; w: number; h: number; shown: boolean; place?: number; day?: number }
  const tags: Tag[] = []
  let tagsDirty = true
  const addTag = (cls: string, text: string, p: THREE.Vector3, more: Partial<Tag>, img?: string) => {
    const el = document.createElement('span'); el.className = cls
    if (img) { const pic = document.createElement('img'); pic.src = img; pic.alt = ''; el.appendChild(pic) }
    el.appendChild(document.createTextNode(text)); host.appendChild(el)
    const tag = { el, p, minZoom: 0, dy: 10, w: 0, h: 0, shown: false, ...more }
    tags.push(tag); return tag
  }
  const word = opts.dayWord ?? ''
  const selectedTag = addTag('map-day is-picked', '90', dayPoint(day), { dy: undefined })
  selectedTag.minZoom = Infinity
  addTag('map-day is-today', `${word} ${day}`, vPos, { dy: 6, day })
  const placeTags = (main: boolean) => (opts.places ?? []).forEach((place, i) => {
    if (!!place.main !== main) return
    const p = point(place.stop)
    if (place.stop === 'home') { p.y += 5.6; p.z -= 3.1 } // over the roof
    addTag(`map-place${main ? ' is-main' : ''}${place.seen ? '' : ' is-ahead'}`, place.text, p, { place: i, minZoom: main ? 0 : 9, dy: place.stop === 'home' ? -42 : 26 }, place.img)
  })
  const dayTag = (d: number, minZoom: number) => { if (d !== day) addTag(`map-day${done.has(d) ? ' is-done' : ''}`, String(d), dayPoint(d), { day: d, minZoom, dy: undefined }) }
  for (const d of markers) if (d % 10 === 0) dayTag(d, 0)
  placeTags(true)
  placeTags(false)
  for (const d of markers) if (d % 10 !== 0) dayTag(d, d % 5 === 0 ? 7 : 11)
  yield
  /** How many pixels one step of the land takes right now. */
  const scale = () => camera.zoom * host.clientWidth / (2 * camera.right)
  const measure = () => { tagsDirty = true; for (const t of tags) { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight } }
  measure()
  // Web fonts can change the widths after the first measurement.
  document.fonts?.ready.then(measure)

  let selected = day
  function select(d: number) {
    tagsDirty = true
    selected = d
    const p = dayPoint(d); ring.position.set(p.x, p.y + .14, p.z); ring.visible = true
    selectedTag.p = p; selectedTag.minZoom = d === day ? Infinity : 0; selectedTag.el.textContent = String(d)
    selectedTag.w = selectedTag.el.offsetWidth
  }
  const lv = new THREE.Vector3(), body = new THREE.Vector3()
  let far: boolean | undefined
  const updateTags = () => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return // detached while kept in memory
    // Seen from far away the numbers are smaller, so they all find room.
    const u = scale(), overview = u < 11
    if (overview !== far) { far = overview; host.classList.toggle('is-far', far); measure() }
    const taken: number[][] = []
    for (const t of tags) {
      if (u < t.minZoom && !t.shown) continue
      lv.copy(t.p).project(camera)
      let x = (lv.x + 1) / 2 * w - t.w / 2
      const place = t.place !== undefined ? opts.places?.[t.place] : undefined
      const active = place && (t.p.distanceToSquared(selectedTag.p) < 2 || t.p.distanceToSquared(vPos) < 2)
      let y = (1 - lv.y) / 2 * h + (t.dy ?? -4 - t.h / 2) // numbers lie in the middle of their marker
      if (overview && t.day === 60) x -= 16
      if (overview && place?.stop === 'tower') x += 51
      if (overview && place?.stop === 'coast') { x -= 75; y -= 23 }
      if (overview && place?.stop === 'brook') { x -= 103; y -= 16 }
      if (overview && place?.stop === 'home') { x += 78; y += 44 }
      if (overview && place?.stop === 'harbor') y += 21
      // A number behind Vestibu moves aside, so it never lies on his ears.
      if (t.day && t.day !== day && !overview) {
        body.copy(vPos).project(camera)
        const bx = (body.x + 1) / 2 * w, by = (1 - body.y) / 2 * h, side = x + t.w / 2 >= bx ? 1 : -1
        const clear = side > 0 ? bx + .85 * u - x : x + t.w - (bx - 1.25 * u)
        if (y + t.h > by - 3 * u && y < by - .3 * u && clear > 0 && clear < 1.3 * u) x += side * clear
      }
      const near = lv.x >= -1 && lv.x <= 1 && y > (t.day ? -t.h : 58) && y < h // numbers slide under the title
      if (t.place !== undefined) x = Math.max(6, Math.min(w - t.w - 6, x))
      const overlaps = (left: number, top: number) => taken.some(b =>
        left < b[2]+3 && left+t.w > b[0]-3 && top < b[3]+3 && top+t.h > b[1]-3)
      if (overview && place?.main && near && overlaps(x,y)) {
        const offset = [1,-1].map(n => y+n*(t.h+4))
          .find(top => top > 62 && top+t.h < h-165 && !overlaps(x,top))
        if (offset !== undefined) y = offset
      }
      const duplicate = (selected !== day && t.day === selected) ||
        (place?.main && place.stop === 'brook' && !overview)
      t.shown = !duplicate && near && u >= t.minZoom && !overlaps(x,y)
      if (t.shown) { taken.push([x,y,x+t.w,y+t.h]); t.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }
      t.el.classList.toggle('is-shown', t.shown)
    }
  }

  // ---- controls, resize, loop ----
  const controls = createControls(camera, renderer.domElement)
  controls.addEventListener('change', () => { tagsDirty = true })
  // Start with an overview unless a day was requested.
  const focusZ = 0
  const focus = () => { controls.target.set(0,0,focusZ); camera.position.set(4,20,25+focusZ); controls.update() }
  focus()
  let lastZoom = 0
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    tagsDirty = true
    renderer.setSize(w, h)
    inkPass.resize()
    fitFrustum(camera, w, h)
    lastZoom = camera.zoom
  }
  // Smooth camera moves: tween target, position and zoom instead of jumping.
  type Pose = { p: THREE.Vector3; t: THREE.Vector3; z: number }
  const pose = (): Pose => ({ p: camera.position.clone(), t: controls.target.clone(), z: camera.zoom })
  const home = (): Pose => ({ p: new THREE.Vector3(4, 20, 25 + focusZ), t: new THREE.Vector3(0, 0, focusZ), z: 1 })
  const closeUp = (d: number): Pose => {
    const t = dayPoint(d); t.y = 1.2
    if (stopForDay(d) === 'harbor') t.z += 2 // the boats lie in front of it
    return { p: new THREE.Vector3(t.x + 4, t.y + 20, t.z + 25), t, z: Math.max(CLOSE, host.clientWidth / 13) * 2 * camera.right / Math.max(1, host.clientWidth) }
  }
  let tween: { from: Pose; to: Pose; t0: number; dur: number } | null = null
  const flyTo = (to: Pose, dur = 750) => {
    if (opts.reducedMotion || dur === 0) { camera.position.copy(to.p); controls.target.copy(to.t); camera.zoom = to.z; camera.updateProjectionMatrix(); controls.update(); return }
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
  window.addEventListener('fitjoy:map-camera',onCamera)
  resize(); const ro = new ResizeObserver(resize); ro.observe(host)

  const draw = () => inkPass.render(scene, camera, front, 1 - THREE.MathUtils.smoothstep(scale(), 5, 14))
  let raf = 0, running = false, paused = true
  const tick = () => {
    if (!running) return
    raf = requestAnimationFrame(tick); stepTween(performance.now()); controls.update()
    const t = performance.now() / 1000
    if (!opts.reducedMotion) { harbor.update(t); updateWater(t); extra.update(t); life.update(t); vestibuMoves(t) }
    if (camera.zoom !== lastZoom) {
      fitFrustum(camera, host.clientWidth, host.clientHeight)
      tagsDirty = true
      lastZoom = camera.zoom
    }
    draw()
    if (ring.visible && !opts.reducedMotion) ring.scale.setScalar(1 + .14 * Math.sin(t * 3))
    if (tagsDirty) { updateTags(); tagsDirty = false }
  }
  // The sun and the land stand still, so the shadows are drawn only once.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.domElement.addEventListener('webglcontextrestored', () => { renderer.shadowMap.needsUpdate = true })
  drawAll(scene)
  renderer.setRenderTarget(inkPass.target)
  const compiled = renderer.compileAsync(scene, camera)
  renderer.setRenderTarget(null)
  yield compiled
  draw() // hands everything to the graphics chip, so opening the map is instant
  updateTags()
  yield
  const onVis = () => { if (document.hidden || paused) { running = false; cancelAnimationFrame(raf) } else if (!running) { running = true; tick() } }
  document.addEventListener('visibilitychange', onVis)

  const dispose = () => {
    running = false; paused = true; cancelAnimationFrame(raf); picture?.dispose(); document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('fitjoy:map-camera',onCamera)
    renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp)
    tags.forEach(l => l.el.remove())
    scene.traverse(o => {
      if (o instanceof THREE.DirectionalLight) o.shadow.dispose()
      if (o instanceof THREE.InstancedMesh) o.dispose()
    })
    shadowMat.map?.dispose()
    inkPass.dispose(); front.traverse(o => { if (o instanceof THREE.Sprite) o.material.dispose() })
    ro.disconnect(); controls.dispose()
    scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mm = m.material as THREE.Material | THREE.Material[] | undefined; for (const x of ([] as THREE.Material[]).concat(mm ?? [])) { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose() } })
    renderer.dispose(); host.removeChild(renderer.domElement)
  }
  // Kept in memory between visits: stop drawing while the map is closed, start again when it opens.
  const pause = () => { paused = true; running = false; cancelAnimationFrame(raf) }
  const resume = () => { paused = false; if (!running) { running = true; resize(); tick() } }
  // A deep link or journal return starts at its final pose on the very first frame.
  const show = (d: number) => { select(d); flyTo(closeUp(d), 0) }
  return { dispose, pause, resume, show }
}
