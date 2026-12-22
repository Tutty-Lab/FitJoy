import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { coastAt } from '../world/WorldConfig'
import { noise } from './GrassMaterial'

// One continuous surface. Each radial strip carries its distance from the island's flared base.
export function createWater(scene: THREE.Scene) {
  const positions: number[] = [], depths: number[] = [], indices: number[] = []
  const bands = [-2, 0, 1, 3, 8, 20, 160]
  for (let i=0; i<=440; i++) {
    const a = i*Math.PI/220
    for (const [j,depth] of bands.entries()) {
      const radius = coastAt(a)*1.055 + depth
      const k = depths.length
      positions.push(Math.cos(a)*radius, -.28, Math.sin(a)*radius)
      depths.push(depth)
      if (i && j) {
        const prev = k-bands.length
        indices.push(prev-1,k-1,prev, prev,k-1,k)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('shore', new THREE.Float32BufferAttribute(depths,1))
  geo.setIndex(indices)
  const time = { value: 0 }
  const surface = new THREE.ShaderMaterial({
    uniforms: { time },
    vertexShader: `
      attribute float shore;
      varying float depthFromShore;
      varying vec2 p;
      void main() {
        p = position.xz;
        depthFromShore = shore;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float time;
      varying float depthFromShore;
      varying vec2 p;
      ${noise}
      void main() {
        float soft = fwidth(p.x) + fwidth(p.y);
        float wobble = .5*sin(p.x*.5 + time*.5) + .5*sin(p.y*.42 - time*.4) + 1.2*(noise(p*.4 + time*.05)-.5);
        float d = depthFromShore + .35*wobble;
        vec3 c = vec3(.09,.42,.50);
        c = mix(c, vec3(.15,.53,.59), 1.-smoothstep(9.,9.+soft, d + .6*wobble));
        c = mix(c, vec3(.29,.69,.69), 1.-smoothstep(4.2,4.2+soft, d));
        c = mix(c, vec3(.56,.82,.76), 1.-smoothstep(1.6,1.6+soft, d));
        c = mix(c, vec3(.80,.90,.76), 1.-smoothstep(-.05,-.05+soft, d));
        // the edge of the water, and waves that run ashore and fade
        float foam = 1.-smoothstep(.13,.13+soft, abs(d-.08));
        for (int i=0; i<2; i++) {
          float run = fract(time*.075 + float(i)*.5), at = 4.4*(1.-run);
          float broken = smoothstep(.36,.5, noise(vec2(p.x+p.y, p.x-p.y)*.32 + float(i)*13.));
          float band = .13*sin(3.1416*run)*broken;
          foam = max(foam, band <= .01 ? 0. : 1.-smoothstep(band, band+soft, abs(d-at)));
        }
        // small drawn waves on the open sea: each comes, swells and goes
        vec2 cell = floor(p/vec2(3.4,2.3)), luck = chance(cell), q = p - (cell + .3 + .4*luck)*vec2(3.4,2.3);
        float life = sin(time*(.5+.4*luck.x) + luck.y*40.);
        if (life > 0. && d > 3. && fract(luck.x*7.) > .55) {
          float w = .62*life, arc = abs(q.y + .16*cos(q.x*6.)*life);
          foam = max(foam, .75*(1.-.45*smoothstep(.12,.3,soft))*(1.-smoothstep(.045,.045+soft, arc))*(1.-smoothstep(w,w+soft, abs(q.x))));
        }
        gl_FragColor = vec4(mix(c, vec3(1.,.985,.91), foam), 1.);
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new THREE.Mesh(geo,surface))
  const swim = createSchools(scene)
  swim(0)
  return (seconds: number) => { time.value = seconds; swim(seconds) }
}

// All fish share a single draw call. Local +X points towards the nose.
function createSchools(scene: THREE.Scene) {
  const parts: THREE.BufferGeometry[] = []
  const part = (geometry: THREE.BufferGeometry, color: number) => {
    const g = geometry.toNonIndexed()
    const tint = new THREE.Color(color)
    const colors = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
    for (let i=0; i<colors.count; i++) colors.setXYZ(i,tint.r,tint.g,tint.b)
    g.setAttribute('color',colors)
    parts.push(g)
  }
  part(new THREE.SphereGeometry(1,16,10).scale(.62,.14,.32),0xffa04a)
  part(new THREE.ConeGeometry(.34,.52,8).rotateZ(-Math.PI/2).scale(1,.38,1).translate(-.68,0,0),0xe4613f)
  for (const x of [-.26,.14]) part(new THREE.SphereGeometry(1,12,8).scale(.086,.151,.324).translate(x,0,0),0xfff4d5)
  for (const z of [-.15,.15]) part(new THREE.SphereGeometry(.061,8,6).translate(.38,.09,z),0x50200a)
  const fish = new THREE.InstancedMesh(mergeGeometries(parts),new THREE.MeshBasicMaterial({vertexColors:true}),36)
  fish.frustumCulled = false
  fish.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  scene.add(fish)
  const pose = new THREE.Object3D()
  const lanes = [3.5,4.7,5.7].map(offset => new THREE.CatmullRomCurve3(
    Array.from({length:240},(_,i) => {
      const a = i*Math.PI/120, r = coastAt(a)*1.055 + offset
      return new THREE.Vector3(r*Math.cos(a),-.16,r*Math.sin(a))
    }),true))
  const heading = new THREE.Vector3()
  return (t: number) => {
    for (let i=0; i<fish.count; i++) {
      const school = Math.floor(i/3), lane = i%3
      const dir = school%2 ? 1 : -1
      const u = THREE.MathUtils.euclideanModulo(school/12 + .018*Math.cos(school*7) + dir*(t*.005-lane*.006 + .002*Math.sin(school+lane*2)),1)
      lanes[lane].getPointAt(u,pose.position)
      lanes[lane].getTangentAt(u,heading)
      pose.rotation.y = Math.atan2(-heading.z*dir,heading.x*dir) + .15*Math.sin(t*5+i)
      pose.scale.setScalar(1.06-lane*.14)
      pose.updateMatrix()
      fish.setMatrixAt(i,pose.matrix)
    }
    fish.instanceMatrix.needsUpdate = true
  }
}
