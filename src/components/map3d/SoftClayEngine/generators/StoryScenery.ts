import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ROOM, stops, type Point } from '../../../../data/mapPlaces'
import { roundedBox } from '../geometry/RoundedGeometry'
import { clay } from '../materials/ClayMaterial'
import { heightAt } from './IslandGenerator'
import { buildForest } from './TreeGenerator'

type Reserve = (x: number, z: number, radius: number) => void

// Fixed story props go in first. Later Kenney scenery fills only unoccupied parcels. Returns the water, for what moves on it.
export function storyScenery(scene: THREE.Scene, reserve: Reserve) {
  const batches = new Map<number, THREE.BufferGeometry[]>()
  const wood = 0xae6843, honey = 0xedb766, teal = 0x2c5470, cream = 0xfff0cc
  const red = 0xe4613f, slate = 0x9a8d7c, water = 0x7cc4c6, leaf = 0x86ad55
  const add = (geo: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
    geo.translate(x, heightAt(x,z) + y, z)
    if (!batches.has(color)) batches.set(color, [])
    batches.get(color)!.push(geo)
  }
  const box = (c: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) =>
    add(roundedBox(w,h,d,Math.min(.09,h/3),1).rotateY(angle), c,x,y,z)
  const oval = (c: number, x: number, y: number, z: number, w: number, h: number, d: number) =>
    add(new THREE.SphereGeometry(1,12,8).scale(w,h,d), c,x,y,z)
  const bench = (x: number, z: number) => {
    for (const dx of [-.72,.72]) box(teal,x+dx,.38,z,.14,.76,.55)
    for (const y of [.83,1.13]) box(wood,x,y,z-.32,2.1,.24,.1)
    box(honey,x,.56,z,2.2,.16,.74)
  }
  const flowers = (x: number, z: number) => {
    box(wood,x,.26,z,1.12,.52,.65)
    for (let i=-1;i<=1;i++) {
      oval(leaf,x+.32*i,.56,z,.26,.23,.24)
      oval(i ? red : honey,x+.32*i,.77,z,.16,.16,.16)
    }
  }
  for (const [x,z] of Object.values(stops)) reserve(x,z,1.6)
  const [hx,hz] = stops.home
  reserve(hx,hz-3.1,3.3)
  for (const side of [-1,1]) flowers(hx+side*1.95,hz-.75)
  const [gx,gardenZ] = stops.garden
  const gz = gardenZ+2.65
  reserve(gx,gz-1.5,2.3)
  box(wood,gx,.98,gz-1,.2,2,.2)
  for (const side of [-1,1]) {
    const y = 1.55 + side*.28
    box(side>0 ? teal : red,gx,y,gz-1,1.5,.42,.14)
    add(new THREE.ConeGeometry(.34,.4,4).rotateZ(-side*Math.PI/2),side>0 ? teal : red,gx+side*.85,y,gz-1)
    flowers(gx+side*1.55,gz-1.4)
  }
  const [px,pz] = stops.harbor
  flowers(px-1.45,pz+.15)
  for (let x=-4;x<=4;x+=2) reserve(px+x,pz+.6,1.4)

  // Paved street, puddle, parked bicycle and a sheltered waiting bench.
  const [sx,sz] = stops.street
  for (let i=-2;i<=2;i++) box(cream,sx+i*.67,.087,sz-i*.67, .91,.06,2.8,Math.PI/4)
  oval(water,sx-.8,.12,sz-.85,.68,.04,.42)
  const bx=sx+1.6, bz=sz+.6
  reserve(bx,bz,1.5)
  for (const side of [-1,1]) {
    add(new THREE.TorusGeometry(.41,.067,6,20),slate,bx+side*.63,.47,bz)
    add(new THREE.BoxGeometry(.09,.94,.09).rotateZ(side*.56),red,bx+side*.4,.8,bz)
  }
  box(red,bx,.93,bz,1,.08,.09)
  box(slate,bx-.22,1.22,bz,.4,.13,.17)
  box(teal,bx+.32,1.25,bz,.11,.11,.6)
  const [ux,uz] = stops.bus
  reserve(ux,uz-1.65,2.3)
  bench(ux,uz-1.5)
  box(0xd9bd90,ux,1.16,uz-2,3,2.32,.12)
  for (const side of [-1,1]) box(teal,ux+side*1.48,1.2,uz-1.6,.15,2.4,.96)
  box(teal,ux,2.42,uz-1.55,3.7,.26,1.95)
  box(honey,ux,2.56,uz-1.55,3.4,.08,1.65)
  box(slate,ux+2,1,uz-.6,.12,2,.12)
  add(new THREE.CylinderGeometry(.48,.48,.16,24).rotateX(Math.PI/2),honey,ux+2,2.1,uz-.6)
  for (const dx of [1.84,2.16]) box(teal,ux+dx,2.1,uz-.49,.1,.54,.08)
  box(teal,ux+2,2.1,uz-.49,.4,.1,.08)
  const [ax,az] = stops.park
  reserve(ax,az-1.4,2)
  bench(ax,az-1.3)
  for (const side of [-1,1]) flowers(ax+side*1.7,az-.85)

  // A continuous stream from the spring to the west shore, above the sand paths.
  const [mx,mz] = stops.bridge, [kx,kz] = stops.stones, [rx,rz] = stops.brook
  const course: Point[] = [[rx+.4,rz-2.6],[rx-2,rz],stops.stones,[-10*ROOM,-4*ROOM],[-13*ROOM,-1*ROOM],[-17.95*ROOM,1*ROOM]]
  const river = new THREE.CatmullRomCurve3(course.map(([x,z]) => new THREE.Vector3(x,0,z)))
  for (const [width,y,c] of [[1.25,.11,0xf6dfa8],[1.04,.15,water]]) {
    add(new THREE.TubeGeometry(river,72,width,12,false).scale(1,.035,1),c,0,y,0)
  }
  river.getSpacedPoints(Math.round(40*ROOM)).forEach(({x,z},i) => {
    reserve(x,z,1.32)
    if (i%4 === 1) oval(slate,x-1,.13,z-.4,.34,.27,.3)
  })
  oval(water,rx+.4,.13,rz-2.6,1.28,.09,1.1)
  const creek = new THREE.CatmullRomCurve3([[mx+1,mz-3],[mx,mz],[mx-1,mz+3],[-12.4*ROOM,24*ROOM]].map(([x,z]) => new THREE.Vector3(x,0,z)))
  for (const [width,y,c] of [[1.18,.11,0xf6dfa8],[.94,.15,water]]) {
    add(new THREE.TubeGeometry(creek,42,width,12,false).scale(1,.035,1),c,0,y,0)
  }
  creek.getSpacedPoints(Math.round(16*ROOM)).forEach(({x,z}) => reserve(x,z,1.25))
  oval(water,mx+1,.13,mz-3,1.32,.09,1.1)
  for (let i=-6;i<=6;i++) box(i%2 ? wood : honey,mx+i*.31,.24,mz,.3,.18,1.82)
  for (const side of [-1,1]) {
    for (const dx of [-1.8,0,1.8]) box(wood,mx+dx,.64,mz+side*.87,.17,1.1,.17)
    box(honey,mx,1.06,mz+side*.87,4.1,.14,.17)
  }
  for (let i=-2;i<=2;i++) oval(i%2 ? slate : 0xa5aca2,kx+i*.87,.18,kz+.18*Math.sin(i),.45,.18,.51)
  oval(slate,rx+1.77,.24,rz-.25,.69,.46,.56)
  // The fawn and bowl beside the resting stone (day 53).
  const fx = rx+1.85, fz = rz-1.9
  reserve(fx,fz,1.35)
  reserve(fx+.7,fz+2.4,1.8)
  for (const side of [-1,1]) {
    for (const dx of [-.43,.43]) box(wood,fx+dx,.4,fz+side*.2,.12,.8,.13)
    oval(honey,fx-.54+side*.28,1.63,fz,.12,.26,.11)
    oval(slate,fx-.54+side*.17,1.36,fz+.33,.055,.065,.055)
  }
  oval(wood,fx,.85,fz,.74,.43,.37)
  for (const dx of [-.1,.13,.36]) oval(cream,fx+dx,1,fz+.33,.07,.065,.045)
  oval(honey,fx-.54,1.32,fz+.05,.4,.4,.35)
  oval(cream,fx-.54,1.17,fz+.35,.2,.15,.12)
  oval(slate,fx-.54,1.23,fz+.45,.09,.06,.07)
  add(new THREE.CylinderGeometry(.35,.19,.26,14),teal,fx-.7,.15,fz+.8)
  oval(water,fx-.7,.29,fz+.8,.29,.02,.29)
  reserve(kx+.4,kz+2,1.6)
  const trees = [[ax-2.6,az-2],[ax+2.6,az-2],...[[-6,-2],[-8,0],[-12.7,-12.2],[-9,-12],[-8,-14],[-5,-15.1],[1,-14],[-.5,-6]].map(([x,z]) => [x*ROOM,z*ROOM])]
  scene.add(buildForest(trees.map(([x,z],i) => {
    reserve(x,z,1.35)
    return { x,z,y:heightAt(x,z),s:1.05+(i%3)*.13,rot:i }
  })))

  // Timber rail, viewing telescope and the pennant from day 88.
  for (const [x,z] of [stops.lookout,stops.coast]) {
    for (let i=-2;i<=2;i++) {
      box(wood,x-.95,.55,z+i,.16,1.1,.16)
      box(honey,x,.105,z+i,1.96,.06,.95)
      reserve(x,z+i,1.1)
    }
    for (const y of [.45,.98]) box(honey,x-.95,y,z,.13,.14,4.45)
  }
  // Open doorway facing the sea at the end of the boardwalk (day 70).
  const [cx,cz] = stops.coast
  for (const side of [-1,1]) box(wood,cx+side*.84,1.35,cz-1.8,.18,2.7,.24)
  box(wood,cx,2.66,cz-1.8,2,.22,.3)
  box(teal,cx+1.48,1.35,cz-1.38,1.56,2.45,.16,-.6)
  oval(honey,cx+1.94,1.23,cz-.93,.12,.12,.12)
  reserve(cx+1.55,cz-1.4,1.4)
  const [lx,lz] = stops.lookout
  box(teal,lx+.8, .86,lz-1.45,.17,1.6,.17)
  add(new THREE.CylinderGeometry(.28,.15,1.45,12).rotateX(-1.25).rotateY(-.78),honey,lx+.8,1.65,lz-1.45)
  const [tx,tz] = stops.tower
  reserve(tx,tz-1.6,1.45)
  box(slate,tx,4.6,tz-1.6,.08,1.6,.08)
  box(red,tx+.68,5.04,tz-1.6,1.35,.7,.09)
  for (const [color,parts] of batches) {
    const geometry = mergeGeometries(parts.map(p => p.index ? p.toNonIndexed() : p))
    const mesh = new THREE.Mesh(geometry,clay(color))
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  return { streams: [river, creek] as THREE.Curve<THREE.Vector3>[], ponds: [[mx+1,mz-3],[rx+.4,rz-2.6]] as [number, number][] }
}
