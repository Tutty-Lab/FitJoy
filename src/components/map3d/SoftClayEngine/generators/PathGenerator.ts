import * as THREE from 'three'
import { PAL, PATHS } from '../world/WorldConfig'
import { clay } from '../materials/ClayMaterial'
import { coastAt, heightAt, wx, wz } from './IslandGenerator'

// Gentle sand paths linking the buildings — flattened clay ribbons laid on the terrain, following
// the curves defined in WorldConfig.
/** The way up to `today` is golden. */
export function createPaths(scene: THREE.Scene, today: number) {
  const trail = clay(PAL.trail, 1), lane = clay(PAL.lane, 1), edge = clay(PAL.edge, 1), walked = clay(PAL.walked, 1)
  const ribbon = (curve: THREE.Curve<THREE.Vector3>, pieces: number, width: number, thick: number, up: number, color: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, pieces, width, 10, false), color)
    m.scale.y = thick; m.position.y = heightAt(0,0) + up; m.receiveShadow = true; scene.add(m)
  }
  for (const [index, pts] of PATHS.entries()) {
    const primary = index === 0
    const v = pts.map(([px, py]) => new THREE.Vector3(wx(px), 0, wz(py)))
    const curve = new THREE.CatmullRomCurve3(v, false, 'catmullrom', 0.5)
    const pieces = Math.max(90, pts.length * 6), width = primary ? .9 : .46
    ribbon(curve, pieces, width + .09, .05, primary ? .012 : 0, edge)
    ribbon(curve, pieces, width, .1, primary ? .035 : .015, primary ? trail : lane)
    if (primary && today > 1) {
      const done = new THREE.CatmullRomCurve3(Array.from({ length: (today - 1) * 6 + 1 }, (_, i) => curve.getPoint(i / 6 / (pts.length - 1))))
      ribbon(done, (today - 1) * 6, .62, .1, .075, walked)
    }
  }
}

// Use the same centre lines as the visible road mesh when laying out parcels.
export function createParcelPlacer(scene: THREE.Scene) {
  const road = PATHS.flatMap(points => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x,z]) => new THREE.Vector3(wx(x),0,wz(z))), false, 'catmullrom', .5)
    return curve.getSpacedPoints(Math.ceil(curve.getLength() * 3))
  })
  const occupied: {x:number; z:number; radius:number}[] = []
  const gravel = clay(PAL.lane, 1), rim = clay(PAL.edge, 1)
  const placeHouse = (house: THREE.Object3D, x: number, z: number) => {
    const size = new THREE.Box3().setFromObject(house).getSize(new THREE.Vector3())
    const radius = Math.hypot(size.x,size.z) / 2
    for (let ring = 0; ring <= 12; ring++) {
      const count = Math.max(1,ring * 8)
      for (let i = 0; i < count; i++) {
        const angle = i * 2 * Math.PI / count
        const px = x + ring * .6 * Math.cos(angle), pz = z + ring * .6 * Math.sin(angle)
        if (Math.hypot(px,pz) + radius > coastAt(Math.atan2(pz,px))) continue
        const center = new THREE.Vector3(px,0,pz)
        const join = road.reduce((a,b) => a.distanceToSquared(center) < b.distanceToSquared(center) ? a : b)
        const length = join.distanceTo(center)
        if (length < radius + 1.6) continue
        const drive = new THREE.Line3(center,join)
        if (occupied.some(p => {
          const point = new THREE.Vector3(p.x,0,p.z)
          return point.distanceTo(center) < p.radius + radius + .2 ||
            drive.closestPointToPoint(point,true,new THREE.Vector3()).distanceTo(point) < p.radius + .3
        })) continue
        const y = heightAt(px,pz)
        house.position.set(px,y,pz)
        house.rotation.y = Math.atan2(join.x-px,join.z-pz)
        for (const [width,up,color] of [[.7,.012,rim],[.52,.035,gravel]] as const) {
          const path = new THREE.Mesh(new THREE.BoxGeometry(width,.04,length),color)
          path.position.set((px+join.x)/2,y+up,(pz+join.z)/2)
          path.rotation.y = house.rotation.y
          path.receiveShadow = true
          scene.add(path)
        }
        occupied.push({x:px,z:pz,radius})
        // Reserve the entrance for every parcel placed after this one.
        for (let d = radius; d < length; d += .45) {
          const t = d / length
          occupied.push({x:px+(join.x-px)*t,z:pz+(join.z-pz)*t,radius:.32})
        }
        return true
      }
    }
    return false
  }
  function freeSpot(x:number, z:number, radius:number) {
    for (let ring=0; ring<=14; ring++) {
      const count = Math.max(1,ring*8)
      for (let i=0;i<count;i++) {
        const angle=2*Math.PI*i/count
        const px=x+.55*ring*Math.cos(angle), pz=z+.55*ring*Math.sin(angle)
        if (Math.hypot(px,pz)+radius+.25 >= coastAt(Math.atan2(pz,px))) continue
        if (road.some(p => (p.x-px)**2+(p.z-pz)**2 < (radius+1.35)**2)) continue
        if (occupied.some(p => (p.x-px)**2+(p.z-pz)**2 < (p.radius+radius+.1)**2)) continue
        occupied.push({x:px,z:pz,radius})
        return {x:px,z:pz}
      }
    }
  }
  const reserve = (x:number, z:number, radius:number) => occupied.push({x,z,radius})
  const clear = (x:number,z:number) =>
    !road.some(p => (p.x-x)**2+(p.z-z)**2 < 1.45) &&
    !occupied.some(p => (p.x-x)**2+(p.z-z)**2 < (p.radius+.36)**2)
  return {placeHouse,freeSpot,reserve,clear}

}

export type FreeSpot = ReturnType<typeof createParcelPlacer>["freeSpot"]
