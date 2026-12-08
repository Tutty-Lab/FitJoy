import { LAND_WIDTH_SCALE, LAND_LENGTH_SCALE } from '../world/WorldConfig'
import * as THREE from 'three'
import { roundedBox } from '../geometry/RoundedGeometry'
import { clay } from '../materials/ClayMaterial'

export function createHarbor(scene:THREE.Scene) {
  const group=new THREE.Group();scene.add(group)
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{
    const mesh=new THREE.Mesh(roundedBox(w,h,d,Math.min(.09,h/3)),clay(color))
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh
  }
  group.position.z = 2.8 + 15 * (LAND_LENGTH_SCALE - 1)
  box(8.1,.12,1.25,0,.58,10.4,0xe7d9bd)
  // Three piers with distinct berths; warm planks contrast with turquoise water.
  for(const x of [-2.5,0,2.5]){
    box(.95,.18,4.1,x,.37,12.5,0xb98a61)
    for(let z=10.9;z<14.5;z+=.3)box(.98,.035,.055,x,.48,z,0xe4be8b)
    for(const z of [11.1,12.9,14.3])for(const side of [-1,1])box(.12,.9,.12,x+side*.46,.12,z,0x956b4b)
  }
  // Small rounded boats, cabin, mast and triangular sail.
  for(const [x,z,color] of [[-1.55,12.6,0xe8836d],[1.1,13.3,0x78a9ad],[3.5,11.9,0xe8b25e]]){
    const boat=new THREE.Group();boat.position.set(x,0,z);boat.rotation.y=.12
    const hull=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),clay(color));hull.scale.set(.42,.23,1);boat.add(hull)
    const deck=new THREE.Mesh(roundedBox(.65,.09,1.5,.06),clay(0xffefd1));deck.position.y=.15;boat.add(deck)
    const mast=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.65,8),clay(0x936c4b));mast.position.y=.98;boat.add(mast)
    const shape=new THREE.Shape();shape.moveTo(.04,.3);shape.lineTo(.04,1.7);shape.lineTo(.65,.3);shape.closePath()
    const sail=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:0xfff5db,side:THREE.DoubleSide,roughness:1}));boat.add(sail)
    group.add(boat)
  }
  // Benches, street lamps and striped shop awnings make the waterfront inhabited.
  for(const x of [-3.8,3.8]){
    box(1,.12,.42,x,.96,9.55,0xb8855c);box(1,.4,.08,x,1.15,9.33,0xd3a978)
    for(const dx of [-.35,.35])box(.08,.4,.3,x+dx,.72,9.55,0x5e827e)
  }
}
