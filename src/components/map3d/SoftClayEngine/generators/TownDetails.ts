import { LAND_LENGTH_SCALE } from '../world/WorldConfig'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { roundedBox } from '../geometry/RoundedGeometry'
import { clay } from '../materials/ClayMaterial'

/** Batch static street furniture by colour instead of one draw call per detail. */
export function townDetails(scene:THREE.Scene) {
  const batches=new Map<number,THREE.BufferGeometry[]>()
  const add=(geo:THREE.BufferGeometry,x:number,y:number,z:number,c:number,rotation=0)=>{
    geo.rotateY(rotation);geo.translate(x,y,z + 7.2 * (LAND_LENGTH_SCALE - 1))
    if(!batches.has(c))batches.set(c,[])
    batches.get(c)!.push(geo)
  }
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>add(roundedBox(w,h,d,Math.min(.045,h/3),2),x,y,z,c)
  const ball=(r:number,x:number,y:number,z:number,c:number)=>add(new THREE.SphereGeometry(r,8,6),x,y,z,c)
  const barrel=(x:number,z:number)=>{
    add(new THREE.CylinderGeometry(.21,.23,.55,12),x,.85,z,0xba895e)
    for(const y of [.68,1.02])add(new THREE.TorusGeometry(.22,.025,5,12).rotateX(Math.PI/2),x,y,z,0x648780)
  }
  const planter=(x:number,z:number)=>{
    box(.65,.23,.52,x,.69,z,0xd39574)
    box(.55,.035,.43,x,.82,z,0x836e50)
    for(let i=0;i<3;i++){
      const xx=x+(i-1)*.18
      box(.025,.22,.025,xx,.91,z,0x639274)
      ball(.09,xx,1.03,z,i%2?0xffe9a8:0xec9e9b)
    }
  }
  // Two market stalls face the square; striped canvas, produce trays, wooden legs.
  for(const [x,z,c] of [[-2.3,6.9,0xe5a47e],[.1,7.15,0x72b5b0],[2.3,7.5,0xefbd59]]){
    for(const dx of [-.52,.52])for(const dz of [-.28,.28])box(.065,1.3,.065,x+dx,1.2,z+dz,0xaf835d)
    box(1.2,.14,.75,x,1,z,0xd4ac7a)
    for(let i=0;i<6;i++)box(.23,.09,.95,x+(i-2.5)*.23,1.87,z,i%2?0xfff2d5:c)
    for(let i=0;i<3;i++){
      box(.3,.1,.42,x+(i-1)*.36,1.12,z,0xb3865b)
      for(let j=0;j<3;j++)ball(.075,x+(i-1)*.36+(j-1)*.08,1.22,z,i%2?0xf6c464:0xe89870)
    }
  }
  // Deliberate flower beds, not random decoration over paths.
  for(const [x,z] of [[-3.4,6.75],[1,7.3],[3.45,7.8],[-.7,3.4]])planter(x,z)
  for(const [x,z] of [[-3.85,11.2],[2.55,11.7]])barrel(x,z)
  // A paved apron ties the stalls into one waterfront market.
  box(6.4,.04,1.6,0,.575,7.16,0xe8cda7)
  for(const x of [-3.2,1.45,3.25]){
    box(.085,1.4,.085,x,1.26,7.92,0x736952)
    box(.24,.3,.24,x,2.02,7.92,0xffdc89)
    box(.32,.075,.32,x,2.2,7.92,0x4b8e88)
  }
  for(const [color,geos] of batches){
    const merged=mergeGeometries(geos.map(geo=>geo.index ? geo.toNonIndexed() : geo))
    geos.forEach(geo=>geo.dispose())
    const mesh=new THREE.Mesh(merged,clay(color));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
  }
}
