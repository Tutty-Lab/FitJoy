import { ink } from './InkMaterial'

// The ground is painted in the shader, so it stays sharp close up: meadows in soft greens, small strokes of grass,
// scattered flowers, a sandy shore and the cliff. `inland` is the distance to the coast; the cliff has it below zero.
export const noise = `
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    vec4 v = fract(sin(vec4(i.x,i.x+1.,i.x,i.x+1.)*17.23 + vec4(i.yy,i.yy+1.)*43.71)*1983.42);
    return mix(mix(v.x,v.y,f.x), mix(v.z,v.w,f.x), f.y);
  }
  vec2 chance(vec2 i) { return fract(sin(vec2(dot(i,vec2(127.1,311.7)), dot(i,vec2(269.5,183.3))))*4375.85); }`

export const groundMaterial = () => ink({ color: 0xffffff }, 'ground', shader => {
  shader.vertexShader = 'attribute float inland; varying float vInland; varying vec3 vSpot;\n' + shader.vertexShader
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n vInland = inland; vSpot = position;')
  shader.fragmentShader = `varying float vInland; varying vec3 vSpot;\n${noise}
    float stroke(vec2 p, vec2 a, vec2 b) { vec2 d = b-a; return length(p - a - d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
    vec2 p = vSpot.xz;
    float soft = fwidth(p.x) + fwidth(p.y);
    float broad = noise(p*.13), fine = noise(p*.45 + 9.);
    vec3 meadow = vec3(.45,.64,.24), light = vec3(.60,.75,.30), deep = vec3(.33,.53,.18), sun = vec3(.84,.74,.27);
    vec3 c = mix(meadow, light, smoothstep(.0,.035+soft*.13, broad + .12*fine - .56));
    c = mix(c, deep, .8*smoothstep(.0,.035+soft*.13, .36 - broad + .12*fine));
    c = mix(c, sun, .5*smoothstep(.0,.04+soft*.2, noise(p*.21 + 31.) + .1*fine - .78));
    // tufts of three strokes, and flowers in the light places
    vec2 cell = floor(p/1.25), luck = chance(cell), q = p - (cell + .22 + .56*luck)*1.25;
    float near = 1. - smoothstep(.02,.09,soft);
    if (luck.x + luck.y > .8) {
      float blade = min(stroke(q, vec2(0.,.1), vec2(0.,-.17)), min(stroke(q, vec2(-.05,.1), vec2(-.15,-.08)), stroke(q, vec2(.05,.1), vec2(.15,-.08))));
      c = mix(c, c*vec3(.66,.76,.62), near*(1. - smoothstep(.022,.022+soft, blade)));
    }
    vec2 bed = floor(p/.62), seed = chance(bed + 57.), f = p - (bed + .25 + .5*seed)*.62;
    if (noise(p*.3 + 77.) > .6 && seed.x > .45) {
      float a = atan(f.y,f.x), leaf = .062*(1. + .28*cos(5.*a + seed.y*6.));
      vec3 petal = seed.y > .62 ? vec3(1.,.96,.86) : seed.y > .28 ? vec3(1.,.62,.09) : vec3(.93,.36,.22);
      c = mix(c, petal, near*(1. - smoothstep(leaf, leaf+soft*.7, length(f))));
      c = mix(c, vec3(.62,.27,.05), near*(1. - smoothstep(.02,.02+soft*.7, length(f))));
    }
    // shore
    float shore = vInland + .42*sin(p.x*.55 + p.y*.38) + .3*(fine-.5);
    vec3 sand = mix(vec3(.93,.79,.52), vec3(1.,.90,.66), smoothstep(.35,.35+soft, shore));
    c = mix(sand, mix(c*vec3(.74,.8,.66), c, smoothstep(.09,.09+soft, shore-1.75)), smoothstep(0.,soft, shore-1.75));
    if (vInland < 0.) c = mix(vec3(.50,.24,.12), mix(vec3(.72,.42,.22), vec3(.93,.72,.42), step(.33,vSpot.y)), smoothstep(-.02,.0, vSpot.y + .05*sin(p.x*2.+p.y*2.)));
    diffuseColor.rgb *= c;`)
})
