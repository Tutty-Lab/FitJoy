import { coastAt } from './IslandGenerator'
import * as THREE from 'three'
import { sameRoundedBox as roundedBox } from '../geometry/RoundedGeometry'
import { clay } from '../materials/ClayMaterial'

export function createHarbor(scene:THREE.Scene) {
  const group=new THREE.Group();scene.add(group)
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:number)=>{
    const mesh=new THREE.Mesh(roundedBox(w,h,d,Math.min(.09,h/3)),clay(color))
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh
  }
  group.position.z = coastAt(Math.PI / 2) - 11.2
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
  // Fish boxes and a loading crane at the end of the quay.
  for (const x of [-3.25,-2.7]) {
    box(.5,.36,.55,x,.85,10.36,0xc78550)
    box(.42,.05,.46,x,1.04,10.36,0x83aaa5)
  }
  box(.22,2.4,.22,3.15,1.84,10.3,0x367f83)
  box(1.55,.17,.2,2.5,3.02,10.3,0xe9ac49)
  box(.035,.89,.035,1.86,2.52,10.3,0x485351)

  // Sample the actual shoreline. A short inland spur meets the harbour end of the day trail.
  const shorePoint = (angle:number, offset:number) => {
    const radius = coastAt(angle) + offset
    return new THREE.Vector3(Math.cos(angle)*radius,0,Math.sin(angle)*radius)
  }
  const shore = Array.from({length:81},(_,i) => shorePoint(.22 + i/80*(Math.PI/2-.22),-1.65))
  for (let i=8;i<74;i+=10) {
    const {x,z}=shore[i]
    const bollard=new THREE.Mesh(new THREE.CylinderGeometry(.095,.13,.62,8),clay(0xc38d5c))
    bollard.position.set(x+.55,.86,z);scene.add(bollard)
  }

  // Closed offshore lanes keep fishing boats moving around coves and clear of moored boats.
  const fleet = [0xc95642,0x237f93,0xe8ad4d].map((color,i) => {
    const boat=new THREE.Group()
    const hull=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),clay(color))
    hull.scale.set(.48,.32,1.15);boat.add(hull)
    const cabin=new THREE.Mesh(roundedBox(.62,.55,.7,.08),clay(0xffefd1))
    cabin.position.set(0,.42,.2);boat.add(cabin)
    const window=new THREE.Mesh(new THREE.BoxGeometry(.45,.19,.04),clay(0x446977))
    window.position.set(0,.49,.56);boat.add(window)
    const net=new THREE.Mesh(new THREE.ConeGeometry(.32,.55,7),new THREE.MeshBasicMaterial({color:0x705943,wireframe:true}))
    net.position.set(.14,.47,-.68);boat.add(net)
    scene.add(boat)
    const lane=new THREE.CatmullRomCurve3(Array.from({length:160},(_,k)=>shorePoint(k*2*Math.PI/160,6+i*1.5)),true)
    return {boat,lane,length:lane.getLength(),point:new THREE.Vector3(),tangent:new THREE.Vector3()}
  })
  const update = (seconds:number) => {
    fleet.forEach(({boat,lane,length,point,tangent},i)=>{
      const u=(i/3 + seconds*(.8+i*.1)/length)%1
      lane.getPointAt(u,point);lane.getTangentAt(u,tangent)
      boat.position.set(point.x,.06 + .045*Math.sin(seconds*1.6+i),point.z)
      boat.rotation.y=Math.atan2(tangent.x,tangent.z)
    })
  }
  update(0)
  return { update, moving: fleet.map(f => f.boat as THREE.Object3D) }

}
