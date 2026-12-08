import * as THREE from 'three'
import { clay } from '../materials/ClayMaterial'
import { roundedBox } from '../geometry/RoundedGeometry'

export function createPark(scene:THREE.Scene){
 const g=new THREE.Group();scene.add(g)
 const box=(w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{const m=new THREE.Mesh(roundedBox(w,h,d,.06,2),clay(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 // A planted west-side park with a pond, gazebo, picnic tables and flower borders.
 const pond=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.5,.09,32),clay(0x72bec8));pond.scale.z=.7;pond.position.set(-7,.63,3.8);g.add(pond)
 const edge=new THREE.Mesh(new THREE.TorusGeometry(1.48,.09,8,32),clay(0xe9d8b5));edge.rotation.x=Math.PI/2;edge.scale.y=.7;edge.position.set(-7,.63,3.8);g.add(edge)
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.2,.14,6),clay(0xe6d4b1));base.position.set(-6,.65,7);g.add(base)
 for(let i=0;i<6;i++){const a=i*Math.PI/3;box(.08,1.4,.08,-6+Math.cos(a),1.4,7+Math.sin(a),0xffeed0)}
 const roof=new THREE.Mesh(new THREE.ConeGeometry(1.45,.9,6),clay(0x7bada3));roof.position.set(-6,2.5,7);g.add(roof)
 for(const [x,z] of [[-9,0],[-8,7.7],[6.8,-7.3]]){
  box(1.1,.12,.6,x,1.1,z,0xd6ab7d)
  for(const dz of [-.55,.55]){box(1.2,.1,.24,x,.88,z+dz,0xd6ab7d);for(const dx of [-.4,.4])box(.07,.35,.07,x+dx,.7,z+dz,0x7e9b83)}
 }
 // Harbour warehouse on the extended eastern shore.
 box(2.6,1.45,1.8,8.5,1.28,2.3,0xe2cfad)
 const warehouseRoof=new THREE.Mesh(new THREE.ConeGeometry(1.85,.8,4),clay(0x779b9b));warehouseRoof.rotation.y=Math.PI/4;warehouseRoof.position.set(8.5,2.4,2.3);g.add(warehouseRoof)
 for(const x of [7.85,9.15])box(.8,1,.09,x,1.05,3.25,0x72999b)
 for(let i=0;i<4;i++)box(.45,.4,.45,7+i*.52,.8,4,0xd4a97b)
 // Garden patches around the new residential quarter.
 for(const [x,z] of [[-8,-6.6],[-3,-10],[1,-10],[5,-9]]){
  box(1.3,.15,.6,x,.64,z,0xc39d78)
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),clay(i%2?0xf2c76c:0xe9a49a));m.position.set(x+(i-1.5)*.27,.84,z);g.add(m)}
 }
}
