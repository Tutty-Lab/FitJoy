import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { clay } from '../materials/ClayMaterial'
import { coastAt, heightAt } from './IslandGenerator'
import { ROOM } from '../../../../data/mapPlaces'
import type { FreeSpot } from './PathGenerator'
import type { Steps } from '../core/Steps'

// Instanced scenery. Keep the same outcrops and flower beds on every journal return.
export function* landscape(scene: THREE.Scene, freeSpot: FreeSpot, clear: (x:number,z:number) => boolean): Steps {
  let seed = 512
  const rand = () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed / 4294967296
  }
  const pose = new THREE.Object3D(), tint = new THREE.Color()
  function batch(geometry: THREE.BufferGeometry, capacity: number, shadows = false) {
    const mesh = new THREE.InstancedMesh(geometry,clay(0xffffff),capacity)
    mesh.count = 0
    mesh.receiveShadow = true
    mesh.castShadow = shadows
    scene.add(mesh)
    return (x:number,y:number,z:number,w:number,h:number,d:number,color:number) => {
      pose.position.set(x,y,z)
      pose.scale.set(w,h,d)
      pose.rotation.y = rand()*Math.PI
      pose.updateMatrix()
      mesh.setMatrixAt(mesh.count,pose.matrix)
      mesh.setColorAt(mesh.count++,tint.setHex(color))
    }
  }

  const bluff = batch(new THREE.DodecahedronGeometry(1,0),160,true)
  const slate = [0x987259,0xbf9c79,0xd2b797,0x80604a]
  for (let i=0;i<17;i++) {
    const angle = i*2.39996 + .32
    if (Math.abs(angle%(Math.PI*2)-Math.PI/2)<.24) continue // keep the port open
    for (let j=0;j<5;j++) {
      const a = angle + (j-2)*.028
      const r = coastAt(a)*1.055 + .25 + rand()*.94
      const size = (.28+rand()*.59)*(j===2 ? 1.32 : .7)
      bluff(Math.cos(a)*r,-.3,Math.sin(a)*r,size,size*(.5+rand()*.65),size*.84,slate[i%4])
    }
  }

  yield
  const hill = batch(new THREE.SphereGeometry(1,18,10),10,true)
  const fir = batch(mergeGeometries([0,1,2].map(i =>
    new THREE.ConeGeometry(.84-i*.14,1.55,9).translate(0,1.06+i*.67,0))),60,true)
  const trunk = batch(new THREE.CylinderGeometry(.12,.19,.84,7),60,true)
  const pine = (x:number,y:number,z:number,s:number) => {
    trunk(x,y+.42*s,z,s,s,s,0x875a43)
    fir(x,y,z,s,s,s,rand()>.5 ? 0x96522e : 0xb77a32)
  }
  for (const [x,z] of [[1,3],[14,4],[8,-8],[3,-24],[-10,5]]) {
    const pt = freeSpot(x*ROOM,z*ROOM,2.15)
    if (!pt) continue
    const y = heightAt(pt.x,pt.z), h = .95+rand()*.68
    hill(pt.x,y-.16,pt.z,2.08,h,2.08,0xe6ac46)
    pine(pt.x-.6,y+h-.34,pt.z,.86)
    pine(pt.x+.7,y+h-.35,pt.z-.42,.58)
  }
  for (let i=0; i<28; i++) {
    if (i%7 === 0) yield
    const x = (i%2 ? -1 : 1)*(4+rand()*10)*ROOM, z = (rand()*25-24)*ROOM
    const pt = freeSpot(x,z,.74)
    if (pt) pine(pt.x,heightAt(pt.x,pt.z),pt.z,.65+rand()*.48)
  }

  const tuft = batch(mergeGeometries([-.6,0,.6].map(a =>
    new THREE.SphereGeometry(1,6,4).scale(.055,.18,.067).translate(0,.134,0).rotateZ(a))),2700)
  const bloom = batch(new THREE.IcosahedronGeometry(1,0),2700)
  const petals = [0xffc329,0xfff6d9,0xff896f,0xfff6d9]
  for (let i=0;i<900;i++) {
    if (i%60 === 0) yield
    const x = (rand()*36-18)*ROOM, z = (rand()*68-34)*ROOM
    if (Math.hypot(x,z)+1.6 > coastAt(Math.atan2(z,x)) || !clear(x,z)) continue
    const color = petals[i%4]
    for (let j=0;j<3;j++) {
      const px=x+rand()*.68-.34, pz=z+rand()*.68-.34
      const y=heightAt(px,pz), s=.68+rand()*.57
      tuft(px,y,pz,s,s,s,j===0 ? 0xac7029 : 0xe39220)
      if (i%3 === 0) bloom(px,y+.26*s,pz,.1*s,.086*s,.1*s,color)
    }
  }
}
