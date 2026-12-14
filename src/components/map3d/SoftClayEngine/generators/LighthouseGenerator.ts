import * as THREE from 'three'
import { clay } from '../materials/ClayMaterial'

export function lighthouse() {
  const tower = new THREE.Group()
  const iron = 0x245d6b, coral = 0xf24935
  const drum = (top:number, base:number, h:number, y:number, color:number) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top,base,h,32), clay(color))
    mesh.position.y = y
    tower.add(mesh)
    return mesh
  }
  drum(.86,.94,.24,.12,iron)
  for (let i=0; i<5; i++) drum(.78-i*.06,.84-i*.06,.52,.5+i*.52,i%2 ? coral : 0xfffae5)
  drum(.88,.69,.16,2.92,iron)
  drum(.5,.5,.73,3.38,0xffcc54).material.emissive.setHex(0xff9f2c)
  for (let i=0; i<10; i++) {
    const angle = i*Math.PI/5
    const radius = i%2 ? .8 : .5
    const post = drum(.032,.032,i%2 ? .36 : .8,i%2 ? 3.18 : 3.38,iron)
    post.position.x = Math.cos(angle)*radius
    post.position.z = Math.sin(angle)*radius
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(.81,.035,6,32),clay(iron))
  rail.rotation.x = Math.PI/2
  rail.position.y = 3.35
  tower.add(rail)
  drum(.75,.75,.09,3.75,iron)
  drum(.075,.76,.42,4,coral)
  const door = new THREE.Mesh(new THREE.BoxGeometry(.36,.63,.16),clay(iron))
  door.position.set(0,.39,.8)
  tower.add(door)
  for (const y of [1.52,2.56]) {
    const window = drum(.115,.115,.07,y,iron)
    window.rotation.x = Math.PI/2
    window.position.z = .86-y*.116
  }
  return tower
}
