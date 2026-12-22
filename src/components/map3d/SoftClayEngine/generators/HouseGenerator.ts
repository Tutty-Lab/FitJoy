import * as THREE from 'three'
import { sameRoundedBox as roundedBox } from '../geometry/RoundedGeometry'
import { gableRoofGeometry } from '../geometry/BeveledGeometry'
import { clay } from '../materials/ClayMaterial'
import { PAL } from '../world/WorldConfig'

const built = new Map<string, THREE.Group>()
// A cozy rounded cottage: soft-cornered walls, a bevelled gable roof, door, two windows and a chimney.
// The village repeats its houses, so each kind is made once and copied.
export function cottage(wallC: number, roofC: number, w = 1.7, h = 1.25, d = 1.5) {
  const key = [wallC, roofC, w, h, d].join()
  if (!built.has(key)) built.set(key, makeCottage(wallC, roofC, w, h, d))
  return built.get(key)!.clone()
}

function makeCottage(wallC: number, roofC: number, w: number, h: number, d: number) {
  const g = new THREE.Group()
  const body = new THREE.Mesh(roundedBox(w, h, d, 0.16), clay(wallC)); body.position.y = h / 2; g.add(body)

  const roof = new THREE.Mesh(gableRoofGeometry(w * 0.62, d * 1.04, h * 0.72), clay(roofC)); roof.position.y = h; g.add(roof)

  // Soft arched openings, recessed in a warm stone surround.
  const arch = (width:number,height:number,depth:number) => {
    const sh=new THREE.Shape(), r=width/2
    sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,height-r)
    sh.absarc(0,height-r,r,0,Math.PI,false);sh.lineTo(-r,0)
    return new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3,steps:1})
  }
  const surround=new THREE.Mesh(arch(w*.34,h*.65,.06),clay(0xe4d0a8))
  surround.position.set(0,.02,d/2+.015);g.add(surround)
  const door=new THREE.Mesh(arch(w*.27,h*.59,.045),clay(0x84482c))
  door.position.set(0,.025,d/2+.085);g.add(door)
  for(const sx of [-1,1]){
    const frame=new THREE.Mesh(arch(w*.25,h*.34,.06),clay(0xfbf0d2))
    frame.position.set(sx*w*.3,h*.44,d/2+.025);g.add(frame)
    const glass=new THREE.Mesh(arch(w*.19,h*.28,.025),new THREE.MeshStandardMaterial({color:0xffd485,emissive:0xffaa39,emissiveIntensity:.3,roughness:.65}))
    glass.position.set(sx*w*.3,h*.47,d/2+.1);g.add(glass)
  }
  // Each roof repeats one tile shape; upload it once and vary only the transforms.
  const half = w * .62, rise = h * .72, slope = Math.atan2(rise, half)
  const rows = 5, columns = Math.ceil(d / .23)
  const tile = roundedBox(Math.hypot(half, rise) / rows + .07, .075, d / columns + .025, .035, 1)
  const tiles = new THREE.InstancedMesh(tile, clay(roofC), 2 * rows * columns)
  const transform = new THREE.Matrix4()
  let index = 0
  for (const side of [-1, 1]) {
    for (let row = 0; row < rows; row++) {
      const t = (row + .45) / rows
      transform.makeRotationZ(-side * slope)
      for (let column = 0; column < columns; column++) {
        transform.setPosition(side * half * t, h + rise * (1 - t) + .085, -d / 2 + (column + .5) * d / columns)
        const shade = .78 + .06*((row*7+column*3)%5)
        tiles.setColorAt(index, new THREE.Color(shade,shade,shade))
        tiles.setMatrixAt(index++, transform)
      }
    }
  }
  tiles.instanceMatrix.needsUpdate = true
  g.add(tiles)

  const chim = new THREE.Mesh(roundedBox(0.26, 0.5, 0.26, 0.07, 3), clay(roofC))
  chim.position.set(w * 0.26, h + h * 0.55, -d * 0.1); g.add(chim)
  const smoke = new THREE.Object3D(); smoke.name = 'smoke'; smoke.position.copy(chim.position).y += .3; g.add(smoke) // where the smoke rises, see LifeGenerator
  const detail=(ww:number,hh:number,dd:number,x:number,y:number,z:number,c:number)=>{
    const m=new THREE.Mesh(roundedBox(ww,hh,dd,.02,2),clay(c));m.position.set(x,y,z);g.add(m)
  }
  // Doorstep, tiny brass knob, window frames and crossbars.
  detail(w*.45,.08,.32,0,.04,d/2+.13,0xe1ccaa)
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),clay(0xf3c979));knob.position.set(w*.09,h*.28,d/2+.1);g.add(knob)
  for(const sx of [-1,1]){
    const x=sx*w*.28,y=h*.62,z=d/2+.08
    detail(.025,h*.27,.035,x,y,z,0xfff5db)
    detail(w*.25,.025,.035,x,y,z,0xfff5db)
    detail(w*.31,.05,.18,x,y-h*.16,z,0xc7946c)
    for(const side of [-1,1])detail(.06,h*.3,.055,x+side*w*.15,y,z,0xb37c4b)
    for(let i=0;i<3;i++){
      const flower=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),clay(i%2?0xffd576:0xf1a18d));flower.position.set(x+(i-1)*w*.085,y-h*.1,z+.04);g.add(flower)
    }
  }
  // Side-facing windows keep the isometric view from showing blank walls.
  for(const sx of [-1,1])for(const z of [-d*.23,d*.23]){
    detail(.08,h*.28,w*.24,sx*(w/2+.025),h*.58,z,0xd4e9df)
    detail(.1,.025,w*.25,sx*(w/2+.035),h*.58,z,0xfff3da)
  }
  g.traverse(o => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  return g
}

// Distinct silhouettes for the village school and hilltop chapel.
export function civicHouse(chapel: boolean) {
  const roof = chapel ? 0x2c5470 : 0xc25a34
  const wall = chapel ? 0xfff3d2 : 0xffcc68
  const house = cottage(wall,roof,2.35,1.52,2)
  const tower = new THREE.Mesh(roundedBox(.82,1.6,.82,.06,2),clay(wall))
  tower.position.set(0,2.28,.38)
  house.add(tower)
  const spire = new THREE.Mesh(new THREE.ConeGeometry(.78,chapel ? 1.5 : .65,4),clay(roof))
  spire.rotation.y = Math.PI/4
  spire.position.set(0,3.07+(chapel ? .75 : .325),.38)
  house.add(spire)
  const bronze = clay(0x385263)
  if (chapel) {
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,.28,10),clay(0xf6ac37))
    bell.position.set(0,2.79,.83)
    house.add(bell)
    const finial = new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),clay(0xffbd48))
    finial.position.set(0,4.53,.38)
    house.add(finial)
  } else {
    for (const [radius,z,mat] of [[.32,.81,bronze],[.263,.854,clay(0xfffaf1)]] as const) {
      const clock = new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.06,24),mat)
      clock.rotation.x = Math.PI/2
      clock.position.set(0,2.7,z)
      house.add(clock)
    }
    for (const angle of [.7,-1.1]) {
      const hand = new THREE.Mesh(new THREE.BoxGeometry(.045,.2,.03),bronze)
      hand.position.set(-.08*Math.sin(angle),2.7+.08*Math.cos(angle),.9)
      hand.rotation.z = angle
      house.add(hand)
    }
  }
  return house
}
