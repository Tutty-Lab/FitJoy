import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { dayPoints, ROOM } from '../../../../data/mapPlaces'
import { ink, wind } from '../materials/InkMaterial'
import { coastAt, heightAt } from './IslandGenerator'
import type { FreeSpot } from './PathGenerator'

// What lives on the island: sheep, ducks, butterflies, gulls, smoke over the chimneys, clouds, a windmill and the running stream.
type Part = [shape: THREE.BufferGeometry, color: number]
const ball = (x: number, y: number, z: number, w: number, h = w, d = w) => new THREE.SphereGeometry(1, 12, 9).scale(w, h, d).translate(x, y, z)
function join(parts: Part[]) {
  const c = new THREE.Color()
  return mergeGeometries(parts.map(([shape, color]) => {
    const g = shape.index ? shape.toNonIndexed() : shape, n = g.attributes.position.count
    c.set(color); g.deleteAttribute('uv')
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3))
    return g
  }))
}

const WOOL = 0xfffaf0, FACE = 0x7a4a2c, SHADE = 0x6f9148, GOLD = 0xffc53d
const sheep = () => join([
  [new THREE.CircleGeometry(.5, 20).rotateX(-Math.PI / 2).scale(1.15, 1, .85).translate(0, .03, 0), SHADE],
  [ball(0, .5, 0, .42, .34, .34), WOOL], [ball(-.24, .56, .14, .24), WOOL], [ball(.2, .6, .13, .25), WOOL], [ball(-.2, .58, -.14, .25), WOOL], [ball(.2, .58, -.14, .23), WOOL], [ball(0, .74, 0, .25, .18, .23), WOOL],
  [ball(.52, .62, 0, .19, .2, .16), FACE], [ball(.46, .8, 0, .15, .1, .14), WOOL], [ball(.5, .7, .19, .06, .04, .11), FACE], [ball(.5, .7, -.19, .06, .04, .11), FACE],
  ...[[-.22, .15], [.22, .15], [-.22, -.15], [.22, -.15]].map(([x, z]): Part => [new THREE.CylinderGeometry(.055, .055, .3, 6).translate(x, .15, z), FACE]),
])
const duck = () => join([
  [ball(0, .1, 0, .3, .17, .2), 0xfffaf0], [new THREE.ConeGeometry(.12, .24, 8).rotateZ(.9).translate(-.3, .19, 0), 0xfffaf0],
  [ball(.22, .34, 0, .14), 0xfffaf0], [new THREE.ConeGeometry(.06, .16, 8).rotateZ(-Math.PI / 2).translate(.41, .32, 0), 0xf08a35],
])

/** Both wings in one shape; `wing` says how far a point is from the body, so the shader can flap them. */
function wings(outlines: [number, number][][], body: THREE.BufferGeometry) {
  const spots: number[] = [], far: number[] = []
  for (const side of [-1, 1]) for (const o of outlines) for (let i = 1; i < o.length - 1; i++) for (const [x, z] of [o[0], o[i], o[i + 1]]) { spots.push(x, 0, z * side); far.push(z * side) }
  const flat = body.toNonIndexed(), n = flat.attributes.position.count
  spots.push(...flat.attributes.position.array); far.push(...new Array(n).fill(0))
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); g.setAttribute('wing', new THREE.Float32BufferAttribute(far, 1))
  g.computeVertexNormals()
  return g
}
const oval = (x: number, z: number, w: number, d: number, turn: number) => Array.from({ length: 14 }, (_, i): [number, number] => { const a = i / 7 * Math.PI, c = Math.cos(a) * w, s = Math.sin(a) * d; return [x + c * Math.cos(turn) - s * Math.sin(turn), z + c * Math.sin(turn) + s * Math.cos(turn)] })
/** `path` moves the whole animal: it may use `t` (seconds plus its own start) and changes `go` and `turn`. */
function flyers(shape: THREE.BufferGeometry, spots: THREE.Vector3[], colors: number[], size: number, beat: number, flap: number, path: string, name: string) {
  const all = new THREE.InstancedMesh(shape, ink({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0x554f45 }, name, shader => {
    shader.vertexShader = 'attribute float wing; uniform float wind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float own = instanceMatrix[3].x*1.7 + instanceMatrix[3].z*2.3, t = wind + own;
      transformed.y += abs(wing) * ${flap.toFixed(1)}*sin(t*${beat.toFixed(1)}); transformed.z *= .75 + .25*cos(t*${beat.toFixed(1)});
      vec3 go = vec3(0.); float turn = 0.;
      ${path}
      transformed.xz = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * transformed.xz;
      transformed += go;`)
  }), spots.length)
  const m = new THREE.Matrix4(), c = new THREE.Color()
  spots.forEach((p, i) => { all.setMatrixAt(i, m.makeScale(size, size, size).setPosition(p)); all.setColorAt(i, c.set(colors[i % colors.length])) })
  all.frustumCulled = false
  return all
}

function windmill() {
  const mill = new THREE.Group()
  const part = (shape: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0, to: THREE.Object3D = mill) => {
    const mesh = new THREE.Mesh(shape, ink({ color })); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; to.add(mesh); return mesh
  }
  part(new THREE.CylinderGeometry(1.2, 1.32, .5, 20), 0xc9a277, 0, .25)
  part(new THREE.CylinderGeometry(.78, 1.12, 3.1, 20), 0xfff4dc, 0, 1.9)
  part(new THREE.ConeGeometry(1.02, 1.15, 20), 0x2c5470, 0, 4)
  part(new THREE.BoxGeometry(.62, 1, .16), 0x8d4b2c, 0, .95, 1.03).rotation.x = -.1
  for (const y of [2.15, 2.85]) part(new THREE.CylinderGeometry(.17, .17, .1, 14).rotateX(Math.PI / 2), 0xffd35e, 0, y, 1.08 - (y - 2.15) * .12)
  const sails = new THREE.Group(); sails.position.set(0, 3.45, 1.12); sails.rotation.x = -.12; mill.add(sails)
  part(new THREE.SphereGeometry(.2, 12, 10), 0x8d4b2c, 0, 0, .06, sails)
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2 + .4; sails.add(arm)
    part(new THREE.BoxGeometry(.1, 2.2, .08), 0x8d4b2c, 0, 1.1, 0, arm)
    part(new THREE.BoxGeometry(.58, 1.55, .05), i % 2 ? 0xfffaf0 : 0xffd35e, .3, 1.35, 0, arm)
  }
  return { mill, sails }
}

export type Life = { update: (seconds: number) => void }

/** Asks for the places first, before flowers and small things fill them. */
export function findPastures(freeSpot: FreeSpot) {
  const beside = (day: number, side: number, away: number, radius: number) => {
    const [x, z] = dayPoints[day - 1], [nx, nz] = dayPoints[Math.min(89, day)], l = Math.hypot(nx - x, nz - z) || 1
    return freeSpot(x - (nz - z) / l * side * away, z + (nx - x) / l * side * away, radius)
  }
  const mill = freeSpot(1.5 * ROOM, 5 * ROOM, 2.1) ?? freeSpot(-6 * ROOM, 9 * ROOM, 2.1)
  const mill2 = beside(74, 1, 5, 2)
  const flocks = [3, 9, 17, 23, 29, 36, 43, 51, 58, 66, 72, 79, 87].flatMap((day, i) => { const p = beside(day, i % 2 ? 1 : -1, 3.4, 1.15); return p ? [p] : [] })
  return { mills: [mill, mill2].filter(p => !!p), flocks }
}

export function addLife(scene: THREE.Scene, { mills, flocks }: ReturnType<typeof findPastures>, chimneys: THREE.Vector3[], streams: THREE.Curve<THREE.Vector3>[], ponds: [number, number][]): Life {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), size = new THREE.Vector3()
  const many = (shape: THREE.BufferGeometry, count: number, material: THREE.Material) => {
    const all = new THREE.InstancedMesh(shape, material, count)
    all.frustumCulled = false; all.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(all); return all
  }
  const sails = mills.map((p, i) => {
    const { mill, sails } = windmill()
    mill.position.set(p.x, heightAt(p.x, p.z), p.z); mill.rotation.y = i ? .1 : .3; mill.scale.setScalar(i ? .9 : 1.05); scene.add(mill)
    return sails
  })

  // Two or three sheep per meadow. They graze, look around and now and then hop a little further.
  const herd = flocks.flatMap((p, i) => Array.from({ length: 2 + i % 2 }, (_, k) => ({ x: p.x, z: p.z, turn: i * 1.3 + k * 2.2, r: .62, start: i * 3.1 + k * 4.7, s: k === 2 ? .68 : 1 })))
  const sheepMesh = many(sheep(), herd.length, ink({ color: 0xffffff, vertexColors: true }))
  const ducks = ponds.flatMap(([x, z], i) => [0, 1, 2].map(k => ({ x, z, start: i * 2 + k * 2.1, r: .4 + .22 * k })))
  const duckMesh = many(duck(), ducks.length, ink({ color: 0xffffff, vertexColors: true }))

  // Light strokes run down the streams.
  const flow = streams.flatMap((curve, i) => { const n = Math.round(curve.getLength() / 1.5); return Array.from({ length: n }, (_, k) => ({ points: i, u: k / n, side: ((k * 37) % 9 - 4) * .13 })) })
  const lanes = streams.map(curve => curve.getSpacedPoints(400))
  const foam = many(new THREE.SphereGeometry(1, 8, 6).scale(.34, .03, .05), flow.length, new THREE.MeshBasicMaterial({ color: 0xf2fffa }))

  // Butterflies near the way and gulls over the coast.
  const spots = dayPoints.flatMap(([x, z], i) => i % 3 ? [] : [new THREE.Vector3(x + Math.sin(i * 5) * 2.2, heightAt(x, z) + .9, z + Math.cos(i * 3) * 1.8)])
  scene.add(flyers(wings([oval(.15, .25, .2, .16, .7), oval(-.13, .2, .14, .13, -.6)], new THREE.CapsuleGeometry(.035, .3, 3, 6).rotateZ(Math.PI / 2)),
    spots, [0xfffaf0, GOLD, 0xf07a52, 0xfffaf0, 0x7fb4cc], 1.15, 11, .7, 'go = vec3(1.3*sin(t*.37)+.5*sin(t*.9), .35*sin(t*1.7), 1.1*cos(t*.31)+.4*sin(t*1.1)); turn = t*.5 + sin(t*.7);', 'butterfly'))
  const coast = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + .3, r = coastAt(a) + 1; return new THREE.Vector3(Math.cos(a) * r, 6 + i % 3, Math.sin(a) * r) })
  scene.add(flyers(wings([[[.16, 0], [.2, .2], [.02, .62], [-.22, 1.05], [-.12, .5], [-.16, 0]]], new THREE.CapsuleGeometry(.11, .5, 4, 8).rotateZ(Math.PI / 2)),
    coast, [0xfffdf6], 1.05, 4.2, .7, 'go = vec3(5.*cos(t*.3), .5*sin(t*.8), 5.*sin(t*.3)); turn = t*.3 + 1.5708;', 'gull'))

  // Round puffs rise from the chimneys and dissolve.
  chimneys = chimneys.filter((_, i) => i % 5 < 3)
  if (chimneys.length) {
    const smoke = many(new THREE.SphereGeometry(1, 12, 9), chimneys.length * 4, ink({ color: 0xfffaf0, emissive: 0x4a453d }, 'smoke', shader => {
      shader.vertexShader = 'uniform float wind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        float own = instanceMatrix[3].x*.37 + instanceMatrix[3].z*.21, rise = fract(wind*.13 + own + float(gl_InstanceID % 4)*.25);
        transformed *= (.12 + .3*rise) * smoothstep(0.,.12,rise) * (1.-smoothstep(.62,1.,rise));
        transformed += vec3(1.1*rise*rise + .1*sin(rise*9.+own), 2.3*rise, -.25*rise);`)
    }))
    chimneys.forEach((p, i) => { for (let k = 0; k < 4; k++) smoke.setMatrixAt(i * 4 + k, m.makeTranslation(p)) })
  }

  // Clouds drift over the sea on both sides, never over the days.
  const cloud = mergeGeometries([[0, 0, 0, 1.5, 1], [-1.6, -.12, .2, 1.1, .74], [1.7, -.1, .1, 1.2, .8], [.7, .62, -.1, 1.1, .9], [-.8, .45, 0, .95, .8]].map(([x, y, z, w, h]) => ball(x, y, z, w, h, w * .8)))
  const clouds = many(cloud, 8, ink({ color: 0xfffdf6, emissive: 0x3c4247 }))

  const pose = (mesh: THREE.InstancedMesh, i: number, turn: number, lean: number, scale: number) => mesh.setMatrixAt(i, m.compose(at, q.setFromEuler(e.set(0, turn, lean)), size.setScalar(scale)))
  const update = (t: number) => {
    wind.value = t
    sails.forEach((s, i) => { s.rotation.z = t * (.55 + i * .1) })
    herd.forEach((s, i) => {
      // One hop of a second every few seconds, the rest is grazing.
      const beat = (t + s.start) / 5, step = Math.floor(beat), hop = Math.min(1, (beat - step) * 5), a = s.turn + (step + hop) * .8
      at.set(s.x + Math.cos(a) * s.r, heightAt(s.x, s.z) + (hop < 1 ? .32 * Math.abs(Math.sin(hop * Math.PI * 2)) : 0), s.z + Math.sin(a) * s.r)
      pose(sheepMesh, i, -a - Math.PI / 2, hop < 1 ? 0 : -.13 * Math.max(0, Math.sin((beat - step) * 9)), s.s)
    })
    ducks.forEach((d, i) => {
      const a = d.start + t * .22
      at.set(d.x + Math.cos(a) * d.r * 1.25, heightAt(d.x, d.z) + .2 + .02 * Math.sin(t * 2 + i), d.z + Math.sin(a) * d.r)
      pose(duckMesh, i, -a - Math.PI / 2, .06 * Math.sin(t * 2.3 + i), .8)
    })
    flow.forEach((f, i) => {
      const lane = lanes[f.points], u = (f.u + t * .55 / (lane.length * .1)) % 1, k = Math.min(lane.length - 2, Math.floor(u * (lane.length - 1))), p = lane[k], n = lane[k + 1]
      const dx = n.x - p.x, dz = n.z - p.z, l = Math.hypot(dx, dz) || 1, end = Math.min(1, u * 12, (1 - u) * 12)
      at.set(p.x - dz / l * f.side, heightAt(p.x, p.z) + .2, p.z + dx / l * f.side)
      pose(foam, i, Math.atan2(-dz, dx), 0, end)
    })
    for (let i = 0; i < clouds.count; i++) {
      const side = i % 2 ? 1 : -1, z = ((i * 17 + t * .5 * (1 + i % 3 * .3)) % 130) - 65
      at.set(side * (Math.max(0, coastAt(Math.atan2(z, side * 30)) * Math.abs(Math.cos(Math.atan2(z, side * 30)))) + 7 + i % 3 * 3), 5, z)
      pose(clouds, i, 0, 0, .9 + i % 3 * .3)
    }
    for (const mesh of [sheepMesh, duckMesh, foam, clouds]) mesh.instanceMatrix.needsUpdate = true
  }
  update(0)
  return { update }
}
