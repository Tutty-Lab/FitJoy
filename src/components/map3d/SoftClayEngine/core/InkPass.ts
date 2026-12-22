import * as THREE from 'three'
import { wind } from '../materials/InkMaterial'

// Draws the island into a picture first, then puts it on the screen with a brown line wherever something stands
// in front of something else, and with the shadows of passing clouds.
export function createInkPass(renderer: THREE.WebGLRenderer) {
  const depth = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType)
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, depthTexture: depth, colorSpace: THREE.SRGBColorSpace })
  const back = new THREE.Matrix4()
  const material = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: {
      picture: { value: target.texture }, depth: { value: depth }, texel: { value: new THREE.Vector2() },
      range: { value: 1 }, size: { value: 1 }, line: { value: 1 }, wide: { value: 1.4 }, back: { value: back }, wind,
    },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D picture; uniform highp sampler2D depth;
      uniform vec2 texel; uniform float range, size, line, wide, wind; uniform mat4 back;
      varying vec2 at;
      float far(vec2 step) { return texture2D(depth, at + step*texel).r * range; }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        vec4 v = fract(sin(vec4(i.x,i.x+1.,i.x,i.x+1.)*17.23 + vec4(i.yy,i.yy+1.)*43.71)*1983.42);
        return mix(mix(v.x,v.y,f.x), mix(v.z,v.w,f.x), f.y);
      }
      void main() {
        vec3 c = texture2D(picture, at).rgb;
        float here = far(vec2(0.));
        // An even slope has no bend, so only edges are left.
        float px = size*wide, edge = 0., fold = 0.;
        for (int i=0; i<4; i++) {
          vec2 d = i==0 ? vec2(1.,0.) : i==1 ? vec2(0.,1.) : i==2 ? vec2(.7,.7) : vec2(.7,-.7);
          float bend = abs(far(d*wide) + far(-d*wide) - 2.*here);
          edge += smoothstep(.13+px*1.6, .3+px*3.2, bend);
          fold += smoothstep(px*1.1, px*2.4, bend);
        }
        vec4 world = back * vec4(at*2.-1., here/range*2.-1., 1.);
        vec2 sky = world.xz/world.w;
        float cloud = smoothstep(.54,.66, .72*noise(sky*.075 + wind*vec2(.022,.009)) + .28*noise(sky*.21 + wind*vec2(.03,.012)));
        c *= mix(vec3(1.), vec3(.87,.91,.96), cloud);
        c = mix(c, vec3(.13,.035,.012), line * max(smoothstep(.2,1.7,edge), .34*smoothstep(.6,2.6,fold)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material); quad.frustumCulled = false
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), page = new THREE.Scene(); page.add(quad)
  const buffer = new THREE.Vector2()
  renderer.autoClear = true
  return {
    target,
    resize() {
      renderer.getDrawingBufferSize(buffer)
      target.setSize(Math.max(1, buffer.x), Math.max(1, buffer.y))
      material.uniforms.texel.value.set(1 / target.width, 1 / target.height)
    },
    /** `front` holds what is drawn on top without a line of its own: Vestibu brings his. */
    render(scene: THREE.Scene, camera: THREE.OrthographicCamera, front: THREE.Scene, overview: number) {
      const u = material.uniforms
      u.range.value = camera.far - camera.near
      u.size.value = (camera.right - camera.left) / camera.zoom / target.width
      u.wide.value = Math.max(1, renderer.getPixelRatio() * .8)
      u.line.value = THREE.MathUtils.lerp(.92, .5, overview)
      back.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
      renderer.setRenderTarget(target); renderer.render(scene, camera)
      renderer.setRenderTarget(null); renderer.render(page, flat)
      renderer.autoClear = false; renderer.render(front, camera); renderer.autoClear = true
    },
    dispose() { target.dispose(); depth.dispose(); material.dispose(); quad.geometry.dispose() },
  }
}
