import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { coastAt } from '../world/WorldConfig'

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
      float noise(vec2 uv) {
        vec2 i = floor(uv), f = fract(uv);
        f = f*f*(3.-2.*f);
        vec4 n = vec4(i.x,i.x+1.,i.x,i.x+1.)*17.23 + vec4(i.yy,i.yy+1.)*43.71;
        vec4 v = fract(sin(n)*1983.42);
        return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
      }
      void main() {
        float swell = sin(p.x*.82 + p.y*.42 + time*.7) + sin(p.y*.94 - time*.5);
        float d = depthFromShore + .12*swell;
        vec3 c = mix(vec3(.34,.84,.71),vec3(.062,.53,.58),smoothstep(.0,5.,d));
        c = mix(c,vec3(.025,.275,.46),smoothstep(3.,22.,d));
        float foam = 1.-smoothstep(.07,.23,abs(d-.26));
        float crest = abs(d-1.3-.35*sin(time+p.x*.34));
        foam += (1.-smoothstep(.02,.12,crest))*smoothstep(-.5,1.5,swell);
        float glint = noise(p*vec2(.56,3.2) + vec2(time*.34,swell*.32));
        float drift = noise(p*.29 - vec2(.08*time,0.));
        float shoal = noise(p*.76 + drift);
        c += vec3(.05,.16,.105)*smoothstep(.45,.85,shoal)*(1.-smoothstep(1.,8.,d));
        c *= .72+.28*smoothstep(.0,1.25,d);
        c += .004*swell + .036*(drift-.5) + .18*smoothstep(.845,.99,glint);
        gl_FragColor = vec4(mix(c,vec3(.87,1.,.94),foam*.78),1.);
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
  part(new THREE.SphereGeometry(1,16,10).scale(.62,.14,.32),0xff9050)
  part(new THREE.ConeGeometry(.34,.52,8).rotateZ(-Math.PI/2).scale(1,.38,1).translate(-.68,0,0),0xff733f)
  for (const x of [-.26,.14]) part(new THREE.SphereGeometry(1,12,8).scale(.086,.151,.324).translate(x,0,0),0xfff4d5)
  for (const z of [-.15,.15]) part(new THREE.SphereGeometry(.061,8,6).translate(.38,.09,z),0x173f56)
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
