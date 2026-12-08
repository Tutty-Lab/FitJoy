import * as THREE from 'three'
import { clay } from '../materials/ClayMaterial'

export function lighthouse(){
 const g=new THREE.Group()
 const cylinder=(rt:number,rb:number,h:number,y:number,c:number)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,32),clay(c));m.position.y=y;g.add(m);return m}
 cylinder(.5,.75,2.8,1.4,0xfff1d7)
 cylinder(.62,.66,.42,.8,0xe88471)
 cylinder(.53,.57,.42,1.9,0xe88471)
 cylinder(.72,.72,.13,2.83,0x4f8b91)
 cylinder(.48,.48,.7,3.2,0xffda89)
 for(let i=0;i<6;i++){const a=i*Math.PI/3;const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.8,6),clay(0x437e86));m.position.set(Math.cos(a)*.46,3.2,Math.sin(a)*.46);g.add(m)}
 const roof=new THREE.Mesh(new THREE.ConeGeometry(.76,.55,32),clay(0x4b949b));roof.position.y=3.83;g.add(roof)
 const door=new THREE.Mesh(new THREE.BoxGeometry(.3,.58,.08),clay(0x50858a));door.position.set(0,.3,.72);g.add(door)
 return g
}
