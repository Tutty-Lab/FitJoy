// Draws the client's Vestibu as vector art and saves every pose the app uses: four loops, one spiral, cream shirt and
// dungarees as in the client's drawing, with the chubby build and golden skin of the mockups (Onboarding V8, Prototype V3.1).
// The clothes keep the coordinates of the drawing (377 × 560); `plump` below rounds them out.
//   node scripts/vestibu-line-art.mjs [output folder]
//   node scripts/vestibu-line-art.mjs motion          only the moving parts for the intro story (public/vestibu/motion)
import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const DAYS_ONLY = ['days', 'sheet', 'moods'].includes(process.argv[2]), MOTION_ONLY = DAYS_ONLY || process.argv[2] === 'motion'
const OUT = (!MOTION_ONLY && process.argv[2]) || 'public/vestibu/line/'
await mkdir(OUT, { recursive: true })

const INK = '#50230f', SKIN = '#fdb15c', LIGHT = '#ffd391', DARK = '#f28f38', DEEP = '#e57c2b', BLUSH = '#f9813f'
const SHIRT = '#fee5bc', SHIRT_LOW = '#eec489', TEAL = '#1f5668', TEAL_LIGHT = '#2f6c7d', TEAL_LOW = '#153f4d', TEAL_INK = '#0f2a34', BUTTON = '#f3b92b'

// ---------- geometry ----------
const n = v => +v.toFixed(2)
/** Linear table lookup. */
const table = rows => v => {
  const i = Math.max(1, rows.findIndex(r => r[0] >= v)), j = rows[rows.length - 1][0] < v ? rows.length - 1 : i, [a, b] = [rows[j - 1], rows[j]]
  return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])))
}
/** Rounds the drawn body out: wide belly, short sturdy legs. Only active while the clothes and feet are drawn. */
const axis = table([[300, 214], [400, 211], [470, 198], [540, 196]]), wide = table([[270, 1.14], [300, 1.22], [335, 1.37], [360, 1.44], [385, 1.44], [410, 1.38], [440, 1.31], [470, 1.28], [500, 1.2], [540, 1.16]]), tall = table([[270, 271], [300, 298], [400, 388], [470, 438], [490, 453], [540, 494]])
let kick = 0 // how far the leg on the left is lifted to the side while he stands on the other one
const plump = ([x, y]) => {
  const c = axis(y), d = x - c, legs = Math.min(1, Math.max(0, (y - 405) / 40)), up = x < 209 - (y - 417) * .2 ? kick * Math.min(1, Math.max(0, (y - 402) / 46)) : 0
  return [c + d * wide(y) - legs * Math.sign(d) * 11 * (1 - Math.exp(-Math.abs(d) / 14)) - 40 * up, tall(y) - 20 * up]
}
let warp = null
const plumped = draw => { warp = plump; const out = draw(); warp = null; return out }
/** Smooth line through the points (centripetal enough for hand-measured points). */
const smooth = (p, closed = false, start = 'M') => {
  if (warp) p = p.map(warp)
  const at = i => closed ? p[(i + p.length) % p.length] : p[Math.min(p.length - 1, Math.max(0, i))]
  let d = `${start}${n(p[0][0])} ${n(p[0][1])}`
  for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`
  }
  return d + (closed ? 'Z' : '')
}
/** Several smooth runs joined at corners into one closed shape. */
const shape = (...runs) => runs.map((r, i) => smooth(r, false, i ? 'L' : 'M')).join('') + 'Z'
const sample = (p, per = 10) => {
  if (warp) p = p.map(warp)
  const at = i => p[Math.min(p.length - 1, Math.max(0, i))], out = []
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t)))
  }
  return [...out, p[p.length - 1]]
}
/** Ink line that runs out to a point at one or both ends, like a brush. */
const brush = (p, w, from = 0, to = 0, fill = INK) => {
  const s = sample(p), L = [], R = []
  s.forEach((q, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (s.length - 1)
    const k = w / 2 * Math.min(1, from ? Math.sqrt(t / from) : 1, to ? Math.sqrt((1 - t) / to) : 1), nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k
    L.push([q[0] + nx, q[1] + ny]); R.push([q[0] - nx, q[1] - ny])
  })
  return `<path d="M${[...L, ...R.reverse()].map(q => q.map(n).join(' ')).join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width=".5" stroke-linejoin="round"/>`
}
const line = (d, w = 2.6, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const fill = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`
let ids = 0
/** Shading: soft bands that stay inside a shape. */
const inside = (d, content, blur = .9) => { const id = 'c' + ids++; return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})"><g filter="url(#b${blur === .9 ? 1 : 2})">${content}</g></g>` }
const band = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" opacity="${o}"/>`

// ---------- head ----------
/** Points on a tilted ellipse, from angle a to angle b (degrees, 0 = right, 90 = down). */
const oval = ([cx, cy, rx, ry, tilt = 0], a = 0, b = 360, grow = 0) => {
  const t = tilt * Math.PI / 180, steps = Math.max(8, Math.round(Math.abs(b - a) / 12))
  return Array.from({ length: steps + (b - a === 360 ? 0 : 1) }, (_, i) => {
    const v = (a + (b - a) * i / steps) * Math.PI / 180, x = (rx + grow) * Math.cos(v), y = (ry + grow) * Math.sin(v)
    return [cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t)]
  })
}
// Thick, round loops: centre line and width of each tube.
const LOOPS = {
  right: { at: [300, 128, 41, 45, 24], w: 34 },
  big: { at: [190, 90, 57, 66, -6], w: 35 },
  left: { at: [110, 148, 48, 50, -18], w: 38 },
  mid: { at: [190, 130, 18, 50, -5], w: 20 },
}
const BALL = [295, 204, 56, 54, 0], FACE = [186, 225, 91, 68, -9]
const ring = ({ at }) => smooth(oval(at), true), face = smooth(oval(FACE), true), ball = smooth(oval(BALL), true)
const spiral = p => p.map(([x, y]) => [BALL[0] + (x - 279) * 1.06, BALL[1] + (y - 201) * 1.06])
const SPIRAL_A = spiral([[242, 196], [247, 183.4], [256, 173.4], [268, 167], [281, 165.4], [293, 169], [303, 178], [309, 188], [310.6, 198], [307.4, 208], [300, 215.6], [290.6, 218.4], [282.4, 215.4], [278.8, 209], [279.6, 203.4]])
const SPIRAL_B = spiral([[279.6, 203.4], [282.6, 207], [287.4, 208.2], [293, 205], [295.6, 198], [293.4, 191.4], [287.4, 187.8], [279, 187.6], [270, 191.2], [264, 199], [261.4, 209.4], [264, 220], [271, 229.6], [281, 235.6], [291, 237], [301, 234], [311.4, 226.4]])

const eye = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="6.4" ry="10.6" fill="#33130a"/><ellipse cx="-.4" cy="-5" rx="2.4" ry="3.6" fill="#fff"/></g>`
const faces = {
  smile: () => eye(164, 222, -13) + eye(217.2, 205.6, -15) + line(smooth([[184, 237], [189, 239.6], [195.4, 240.4], [203.8, 237.6], [209.8, 232.4], [212.6, 227.4]]), 2.1),
  laugh: () => {
    const m = shape([[181.6, 232.4], [191, 233.4], [202, 230.6], [213.4, 224]], [[213.4, 224], [214, 234], [209.4, 244], [201, 249.6], [191.6, 247.4], [184.6, 240.6], [181.6, 232.4]])
    return eye(164, 220, -13) + eye(217.2, 203.8, -15) + fill(m, '#8c2a1c') + inside(m, `<ellipse cx="201" cy="249" rx="11" ry="7.4" fill="#f47c69" transform="rotate(-14 201 249)"/>`, 0) + line(m, 2.2)
  },
  joy: () => {
    const m = shape([[180.6, 231.4], [191, 233], [203, 230], [214.4, 223]], [[214.4, 223], [215, 235], [210, 246], [201, 251.6], [191, 249], [183.6, 241], [180.6, 231.4]])
    return line('M153.6 224.6C156 211.6 167.6 209.4 173 218.6M206.6 209C208.6 195.4 220 192.6 225.6 201.6', 2.8) + fill(m, '#8c2a1c') + inside(m, `<ellipse cx="201" cy="250.6" rx="12" ry="8" fill="#f47c69" transform="rotate(-14 201 250)"/>`, 0) + line(m, 2.2)
  },
  // curious: eyes on something on the table, a small round mouth
  curious: () => eye(160.4, 226.6, -13) + eye(213.4, 210.6, -15) + `<ellipse cx="196" cy="242" rx="5.8" ry="7" fill="#8c2a1c" stroke="${INK}" stroke-width="2.2" transform="rotate(-14 196 242)"/>`,
  // concentrating, the tip of the tongue out
  steady: () => eye(164, 222, -13) + eye(217.2, 205.6, -15) + `<path d="M198.6 239.8C198.800 247 203 250.600 207.200 248.600C211.400 246.600 211.600 240.600 209 234.400Z" fill="#f47c69" stroke="${INK}" stroke-width="2"/>` + line(smooth([[184, 237], [189, 239.6], [195.4, 240.4], [203.8, 237.6], [209.8, 232.4], [212.6, 227.4]]), 2.2),
  // a small round mouth: "oh" and "shh"
  oh: () => eye(164, 221, -13) + eye(217.2, 204.6, -15) + `<ellipse cx="200" cy="240" rx="5.4" ry="6.4" fill="#8c2a1c" stroke="${INK}" stroke-width="2.2" transform="rotate(-14 200 240)"/>`,
  // big shining eyes straight at you, a small hopeful smile
  plead: () => [[164, 220.6, -13], [217.2, 204.2, -15]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="8" ry="12.4" fill="#33130a"/><ellipse cx="-1.4" cy="-5" rx="3.5" ry="4.6" fill="#fff"/><ellipse cx="2.4" cy="5.2" rx="1.9" ry="2.3" fill="#fff" opacity=".9"/></g>`).join('') + line(smooth([[188.6, 237.6], [193.4, 240.8], [199.4, 240.6], [204.6, 237.4], [207.6, 232.6]]), 2.3),
  // thinking: eyes up to the right, the mouth pushed to one side
  ponder: () => eye(167.4, 217, -6) + eye(220.6, 200.4, -8) + line(smooth([[190, 240.6], [195.6, 237], [202, 237.6], [207.6, 234.4], [212.6, 228.4]]), 2.3) + line('M210.6 225.8Q214.6 226.2 215.4 230', 1.9),
  // looking at something on his right, the mouth a little open
  glance: () => eye(169, 224, -13) + eye(222.4, 207.4, -15) + `<ellipse cx="203" cy="239" rx="6.4" ry="5" fill="#8c2a1c" stroke="${INK}" stroke-width="2.2" transform="rotate(-16 203 239)"/>`,
  // at ease with closed eyes
  dreamy: () => line('M153.4 220.4C156.6 229.4 170.4 227.6 174 216M206.4 204.6C210 213 222.6 210.8 226.4 199.4', 2.8) + line(smooth([[180.6, 234.6], [187, 239.6], [195.4, 241.4], [204.6, 238.6], [211.4, 232.6], [214.6, 225.6]]), 2.3),
  // breathing out with closed eyes, the lips pursed
  sigh: () => line('M153.4 220.4C156.6 229.4 170.4 227.6 174 216M206.4 204.6C210 213 222.6 210.8 226.4 199.4', 2.8) + `<ellipse cx="200" cy="239" rx="4.6" ry="5.2" fill="#8c2a1c" stroke="${INK}" stroke-width="2.2" transform="rotate(-14 200 239)"/>`,
  // dizzy: spirals for eyes, a wavy mouth
  dizzy: () => [[164, 221, 1], [217.2, 204.6, -1]].map(([x, y, k]) => line(smooth(Array.from({ length: 19 }, (_, i) => { const a = i * Math.PI / 4, r = 1 + i * .58; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * 1.1] })), 2.3)).join('') + line(smooth([[182.6, 240], [187.6, 236], [192.6, 240.4], [198, 235], [203.4, 237.8], [208, 231.4], [213.6, 232.6]]), 2.4),
  // one eye opens to see you
  peep: () => eye(164, 221, -13) + line('M206.4 204.6C210 213 222.6 210.8 226.4 199.4', 2.8) + (() => { const m = shape([[182, 233.6], [191, 235], [202, 232], [213.4, 225]], [[213.4, 225], [212.6, 234.6], [206, 242.6], [198, 245], [189, 242], [182, 233.6]]); return fill(m, '#8c2a1c') + inside(m, `<ellipse cx="200" cy="246" rx="10" ry="5.6" fill="#f47c69" transform="rotate(-14 200 246)"/>`, 0) + line(m, 2.2) })(),
  // joy with the mouth wide open
  hurray: () => {
    const m = shape([[177.6, 230.4], [190, 233], [204, 229.4], [217.4, 220.6]], [[217.4, 220.6], [219, 237], [213.4, 252], [202, 259.6], [189.4, 256.4], [180.4, 244.6], [177.6, 230.4]])
    return line('M152.6 225.6C155 210.6 168 208.4 174 218.6M205.6 209C207.600 193.4 220.6 190.6 226.6 201', 3) + fill(m, '#8c2a1c') + inside(m, `<ellipse cx="202" cy="257" rx="14.5" ry="9.6" fill="#f47c69" transform="rotate(-14 202 257)"/>`, 0) + line(m, 2.2)
  },
  effort: () => eye(164, 222, -13) + eye(217.2, 205.6, -15) + line(smooth([[185, 239.4], [190, 235.6], [195.4, 237.6], [200.6, 234.4], [206.4, 231.2], [211.4, 232]]), 2.1)
    + `<path d="M140 196C146 205 147 210 143.4 213.4C139.6 216.6 133.6 214.4 133.4 208.8C133.2 204.6 137 201.4 140 196Z" fill="#a9dcea" stroke="#3b8296" stroke-width="1.5"/>`,
}
const brows = {
  calm: line('M149 208Q150 198.6 158.8 198.2M204.4 185.2Q210.4 179.4 217 185.8', 2.1),
  up: line('M147.6 204.4Q148.8 194.6 158 194M203.4 181.2Q209.6 175 216.6 181.6', 2.1),
  puzzled: line('M145.8 202.6Q148 190.6 158.6 190.8M204 188.2Q210.6 184.6 217.6 190.4', 2.1),
  quiz: line('M147.4 207.6Q152.6 201.4 160.6 203.8M204.6 178.6Q210.6 170.4 219 177.4', 2.2),
  plead: line('M146.6 203Q154.6 200.4 158.6 192.4M202.600 178.400Q209.600 182.400 217.600 179.600', 2.1),
  worry: line('M147.4 205.4Q155.6 204 159.4 196.4M204 181.6Q210 187 217.8 185.4', 2.1),
}
/** One loop: skin, a darker inner side and the light that runs along the outside. */
const loop = l => {
  const { at, w } = l, d = ring(l), id = 'c' + ids++
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-80" y="-60" width="560" height="460"><path d="${d}" fill="none" stroke="#fff" stroke-width="${w}"/></mask>` + band(d, SKIN, w)
    + `<g mask="url(#${id})"><g filter="url(#b2)">${band(smooth(oval(at, 0, 360, -w * .46), true), DARK, w * .4, .8)}${band(smooth(oval(at, 150, 330, w * .25)), LIGHT, w * .2, .95)}${band(smooth(oval(at, 330, 400, w * .5)), DARK, w * .2, .45)}</g></g>`
}
const features = inner => `<g transform="translate(190 226) scale(1.13) translate(-190 -224)">${inner}</g>`
function head(mood = 'smile', brow = 'calm') {
  const { right, big, left, mid } = LOOPS, edge = (l, a, b, from = 0, to = 0) => brush(oval(l.at, a, b, l.w / 2 + 1.5), 3, from, to)
  const cut = 'c' + ids++, under = l => band(ring(l), INK, l.w + 6)
  // nothing of the big loop shows through the hole of the left one
  return `<mask id="${cut}" maskUnits="userSpaceOnUse" x="-80" y="-60" width="560" height="460"><path d="M-80 -60H480V400H-80Z" fill="#fff"/><path d="${smooth(oval(left.at, 0, 360, -left.w / 2), true)}" fill="#000"/></mask>`
    + under(right) + `<g mask="url(#${cut})">${under(big)}</g>` + under(left) + under(mid) + [smooth(oval(FACE, -12, 212)) + 'Z', ball].map(d => fill(d, INK, `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`)).join('')
    + loop(right) + `<g mask="url(#${cut})">${loop(big) + edge(big, -60, 62, .1, .5)}</g>`
    + loop(left) + edge(left, -112, 30, .1, .3)
    + loop(mid) + edge(mid, 112, 428, .22, .22)
    // the face melts into the loops, only its chin has an outline
    + `<g filter="url(#b3)">${fill(smooth(oval(FACE, 0, 360, -7), true), SKIN)}</g>` + `<clipPath id="chin${ids}"><path d="M0 214L400 190V400H0Z"/></clipPath><g clip-path="url(#chin${ids++})">${fill(face, SKIN)}</g>`
    + inside(face, band(smooth(oval(FACE, 20, 175, 2)), DARK, 15, .75) + `<ellipse cx="180" cy="186" rx="40" ry="14" fill="${LIGHT}" opacity=".75" transform="rotate(-12 180 186)"/>`, 2)
    + fill(ball, SKIN)
    + inside(ball, [
      band(smooth(oval(BALL, -10, 130, 1)), DARK, 14, .8), band(smooth(oval(BALL, 185, 340, -9)), LIGHT, 7, .95),
      band(smooth(SPIRAL_A.map(([x, y]) => [x + 4, y + 5])), DARK, 8, .75), band(smooth(SPIRAL_B.slice(5, 14).map(([x, y]) => [x + 5, y + 3])), LIGHT, 5, .8),
    ].join(''))
    + `<g filter="url(#b2)"><ellipse cx="146" cy="250" rx="13" ry="8.6" fill="${BLUSH}" opacity=".62" transform="rotate(-10 146 250)"/><ellipse cx="234" cy="229" rx="9" ry="8" fill="${BLUSH}" opacity=".6" transform="rotate(-14 234 229)"/></g>`
    + brush(oval(BALL, 172, 392, 1.5), 3, .12) + brush(SPIRAL_A, 3, .28) + brush(SPIRAL_B, 3, 0, .28)
    + features(brows[brow] + faces[mood]())
}

// ---------- arms ----------
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
// Hands measured on the drawing's raised right hand; the wrist is the origin and the arm comes along the x axis.
const WRIST = [316.5, 296], TILT = 29.4 * Math.PI / 180
const local = p => p.map(([x, y]) => rot([x - WRIST[0], y - WRIST[1]], TILT))
const hands = {
  open: { out: [local([[312, 288], [313, 282.6], [317.6, 274.8], [322.4, 265.8], [327.6, 262.2], [332, 265.8], [331.2, 272.4], [328, 277.8]]), local([[328, 277.8], [337.6, 276.8], [348.6, 272.4], [355.4, 273.2], [356.6, 277.4]]), local([[356.6, 277.4], [362, 278.4], [363.6, 283.2], [360.6, 285.8]]), local([[360.6, 285.8], [362.4, 291], [355.6, 298.6], [340, 303.8], [321, 304]])], in: [local([[341, 283], [349, 281], [356.6, 277.4]]), local([[344, 290.2], [352.6, 288.2], [360.6, 285.8]])] },
  point: { out: [[[0, -9.2], [5, -14.5], [14, -15.5], [20, -12.4]], [[20, -12.4], [33, -13.6], [44, -13.2], [47.6, -9.4], [44, -5.6], [31, -5]], [[31, -5], [34.6, -1], [32, 3.4]], [[32, 3.4], [33.4, 8], [28.6, 11]], [[28.6, 11], [27, 15], [18, 16.4], [8, 13.6], [0, 9.2]]], in: [[[31, -5], [24, -5.4], [17, -3.6]], [[32, 3.4], [25, 4], [19, 3.6]], [[28.6, 11], [23, 11], [18.4, 9.6]], [[8, -5], [13, -2], [18, -3.6]]] },
  rest: { out: [[[0, -9.2], [6, -12], [14, -13], [21, -11]], [[21, -11], [28, -9], [29.6, -3.6], [26.6, -1.6]], [[26.6, -1.6], [30.6, 1], [29.6, 7], [24.6, 7.6]], [[24.6, 7.6], [25, 12], [18, 14], [8, 12], [0, 9.2]]], in: [[[26.6, -1.6], [20, -2.6]], [[24.6, 7.6], [18, 5.8]]] },
  fist: { out: [[[0, -9.2], [4, -15], [12, -18], [20, -16.6]], [[20, -16.6], [26, -16], [29, -11], [27.6, -7]], [[27.6, -7], [32, -5], [32.6, 1], [29, 3.6]], [[29, 3.6], [32, 7], [30, 12.6], [25.6, 13.4]], [[25.6, 13.4], [22, 17.4], [13, 17], [0, 9.2]]], in: [[[27.6, -7], [21, -7.4], [16, -6]], [[29, 3.6], [22, 3], [17, 3]], [[25.6, 13.4], [20, 11], [16, 11]], [[9, -7], [15, -10], [19, -4], [13, 2], [8, 1]]] },
}
hands.stub = { out: [[[0, -9.2], [5, -9.8], [9.4, -5], [10, 0]], [[10, 0], [9.4, 5], [5, 9.8], [0, 9.2]]], in: [] }
const ARM = 19.5 // half the width of the upper arm
/** Arm along a curve from the sleeve to the wrist, ending in a hand. flip puts the thumb on the other side. */
function arm(path, hand, { flip = false, turn = 0, size = 1, shade: cast = true, thick = ARM } = {}) {
  const s = sample(path, 8), W = s[s.length - 1], P = s[s.length - 3], a = Math.atan2(W[1] - P[1], W[0] - P[0]) + turn * Math.PI / 180
  const side = k => s.slice(0, -1).filter((_, i) => i % 4 === 0).map((q, i, all) => {
    const j = s.indexOf(q), e = s[Math.min(s.length - 1, j + 1)], b = s[Math.max(0, j - 1)], l = Math.hypot(e[0] - b[0], e[1] - b[1]), w = thick - (thick - 9.2 * size) * (i + 1) / all.length
    return [q[0] - (e[1] - b[1]) / l * w * k, q[1] + (e[0] - b[0]) / l * w * k]
  })
  const put = run => run.map(([x, y]) => { const r = rot([x * size, y * size * (flip ? -1 : 1)], a); return [W[0] + r[0], W[1] + r[1]] })
  const up = side(flip ? 1 : -1), low = side(flip ? -1 : 1), h = hands[hand], out = h.out.map(put) // the wrist of the hand meets the two sides of the arm
  const runs = [[...up, ...out[0]], ...out.slice(1, -1), [...out[out.length - 1], ...low.reverse()]]
  const body = shape(...runs), open = runs.map((r, i) => smooth(r, false, i ? 'L' : 'M')).join('')
  const down = side(1), shade = [...down, W]
  return fill(body, SKIN) + inside(body, band(smooth(shade), DARK, 12, .7) + (cast ? band(smooth(path.slice(0, 2)), DEEP, 30, .5) : ''), 2) + line(open, 2.6) + h.in.map(r => line(smooth(put(r)), 1.9)).join('')
}
/** Sleeve for arms that are not in the drawing: from the strap to a hem across the arm. */
function sleeve(from, to, at, dir, k = 1) {
  const a = dir * Math.PI / 180, d = [Math.cos(a), Math.sin(a)], nrm = [-d[1] * k, d[0] * k], w = 24
  const top = [at[0] - nrm[0] * w, at[1] - nrm[1] * w], low = [at[0] + nrm[0] * w, at[1] + nrm[1] * w], hem = [top, [at[0] + d[0] * 4, at[1] + d[1] * 4], low]
  const mid = (p, q, b) => [(p[0] + q[0]) / 2 + b[0], (p[1] + q[1]) / 2 + b[1]]
  const runs = [[from, mid(from, top, [-nrm[0] * 2.5, -nrm[1] * 2.5]), top], hem, [low, mid(low, to, [-d[0] * 2, -d[1] * 2]), to]]
  const s = shape(...runs)
  return fill(s, SHIRT) + inside(s, band(smooth(runs[2]), SHIRT_LOW, 16, .8) + band(smooth(hem.map(([x, y]) => [x - d[0] * 5, y - d[1] * 5])), SHIRT_LOW, 1.4, .9)) + line(runs.map((r, i) => smooth(r, false, i ? 'L' : 'M')).join(''), 2.5)
}
const R1 = [250, 278], R2 = [286, 336], L1 = [178, 283], L2 = [170, 340] // where the sleeves meet the straps
const arms = {
  leftOut: () => arm([[150, 318], [120, 332], [94, 342], [68, 342]], 'open', { flip: true, size: 1.5, turn: 4 }) + sleeve(L1, L2, [134, 325], 154, -1),
  rightOut: () => arm([[280, 316], [308, 324], [334, 318], [356, 300]], 'open', { size: 1.5, turn: -4 }) + sleeve(R1, R2, [298, 320], 12),
  rightWave: () => arm([[280, 316], [314, 322], [346, 308], [366, 280]], 'open', { size: 1.6, turn: -8 }) + sleeve(R1, R2, [297, 319], 8),
  rightPoint: () => arm([[280, 316], [314, 324], [346, 310], [366, 284]], 'point', { size: 1.55, turn: -14 }) + sleeve(R1, R2, [297, 319], 10),
  rightUp: () => arm([[278, 314], [314, 316], [348, 300], [370, 268]], 'fist', { size: 1.65, turn: -6 }) + sleeve(R1, R2, [296, 316], 2),
  leftUp: () => arm([[152, 316], [116, 318], [82, 302], [60, 270]], 'fist', { flip: true, size: 1.65, turn: 6 }) + sleeve(L1, L2, [134, 318], 178, -1),
  // arms that rest on a table or on the edge of a card
  leftRest: () => arm([[150, 320], [112, 342], [108, 372], [142, 388], [172, 388]], 'rest', { size: 1.62, turn: -2 }) + sleeve(L1, L2, [130, 330], 144, -1),
  rightRest: () => arm([[280, 318], [318, 342], [322, 372], [288, 388], [258, 388]], 'rest', { flip: true, size: 1.62, turn: 2 }) + sleeve(R1, R2, [301, 329], 34),
  leftDown: () => arm([[152, 320], [122, 340], [104, 364], [102, 390]], 'open', { size: 1.4, turn: -4 }) + sleeve(L1, L2, [132, 331], 138, -1),
  rightDown: () => arm([[280, 320], [312, 340], [330, 364], [332, 390]], 'open', { flip: true, size: 1.4, turn: 4 }) + sleeve(R1, R2, [301, 330], 42),
}

// ---------- trunk and legs ----------
const NECK = shape([[196, 272], [197.6, 281.6], [205, 289.4], [214.6, 291.8], [222.8, 288.6], [225.4, 282.4], [222.4, 278.6], [221.6, 268]])
const trunk = () => plumped(clothes)
const feet = () => plumped(bareFeet)
function clothes() {
  const shirt = shape([[176, 283], [196, 276], [222, 276], [240, 278], [262, 320], [250, 340], [166, 358], [161.6, 347], [174, 330]])
  const bib = shape([[203, 311.6], [220, 310.6], [241, 307.6]], [[241, 307.6], [236, 297], [231, 286], [224.6, 277.4]], [[224.6, 277.4], [235, 275], [244.4, 278.6]], [[244.4, 278.6], [252.4, 292], [258, 306], [265, 327], [270.4, 344], [273.8, 362], [275.8, 380], [275.6, 400], [272, 427], [268, 444], [264.6, 463]], [[264.6, 463], [238, 474], [212.4, 470]], [[212.4, 470], [210, 453], [210.4, 437], [208.8, 417.6]], [[208.8, 417.6], [200, 432], [190, 450], [180, 470]], [[180, 470], [152, 471], [130, 459]], [[130, 459], [132, 443], [137.4, 430], [143.4, 415], [147, 401], [148.4, 386], [154, 368], [161.4, 350.4]], [[161.4, 350.4], [164.6, 354], [170, 355.6], [176, 354.4]], [[176, 354.4], [182, 345], [185.8, 333], [186, 323], [183.6, 308], [179.4, 295.4], [173.4, 283.6]], [[173.4, 283.6], [180, 279.2], [189, 279]], [[189, 279], [195.4, 290.4], [200.6, 303], [203, 311.6]])
  const hollow = shape([[161.4, 350.4], [164.6, 354], [170, 355.6], [176, 354.4]], [[176, 354.4], [172, 365], [167.4, 374], [159, 380.6], [149.6, 382.4]], [[149.6, 382.4], [154, 368], [161.4, 350.4]])
  const trim = shape([[172.4, 365], [180, 368.4]], [[180, 368.4], [175, 378], [165, 387], [156, 391], [148, 392]], [[148, 392], [149.6, 382.4]], [[149.6, 382.4], [159, 380.6], [167.4, 374], [172.4, 365]])
  const pocket = shape([[203, 333], [220, 331.4], [236, 329.6], [251, 327.6]], [[251, 327.6], [253.8, 342], [253, 358], [246.4, 366.4], [231, 371], [217.4, 370.4], [206.4, 365], [201.6, 356], [201.2, 345], [203, 333]])
  const cuffL = shape([[130, 456.4], [124.4, 459], [121, 466.4], [120, 472.4], [123.4, 478.4], [131.6, 484], [143.4, 488.4], [156.6, 491.2], [168.4, 491.2], [177, 488], [181.4, 482], [183, 475.6], [180.4, 469.8]], [[180.4, 469.8], [175, 473], [166.6, 473.2], [153.4, 471.2], [140, 466.8], [130, 460]])
  const cuffR = shape([[212.4, 469.8], [209, 472.8], [208, 478.4], [211, 487.4], [218.4, 491.2], [232, 492.6], [248.4, 490], [263, 483.4], [268.6, 478], [269.8, 470], [268, 464], [264.2, 461.4]], [[264.2, 461.4], [263.4, 464.6], [253, 469.8], [236.6, 473.4], [223.4, 473.6], [212.4, 469.8]])
  const button = (bx, by) => { const [x, y] = plump([bx, by]); return `<circle cx="${x}" cy="${y}" r="8.6" fill="${BUTTON}" stroke="${INK}" stroke-width="2.3"/><ellipse cx="${x - 2.4}" cy="${y - 3}" rx="3.6" ry="2.6" fill="#ffe08a" opacity=".9"/>` }
  return fill(shirt, SHIRT) + inside(shirt, band(smooth([[182, 330], [175, 342], [163, 354]]), SHIRT_LOW, 7, .55) + band(smooth([[226, 284], [232, 292], [238, 306]]), SHIRT_LOW, 3, .5))
    + fill(NECK, SKIN) + inside(NECK, band(smooth([[196, 276], [208, 279], [222, 273]]), DEEP, 11, .8))
    + line(smooth([[195.8, 275], [196.4, 278.6], [197.6, 281.6], [205, 289.4], [214.6, 291.8], [222.8, 288.6], [225.4, 282.4], [222, 277.6], [221.6, 269.4]]), 2.4) + line(smooth([[199.4, 296], [207.6, 299.4], [217.6, 300], [227, 296.4], [232, 287.6]]), 1.6, '#a87443')
    + line(smooth([[173.6, 337], [165.6, 348], [164.6, 354], [170, 355.6], [176, 354.4]]), 2.2)
    + fill(bib, TEAL) + inside(bib, [
      band(smooth([[153, 372], [152, 400], [143, 428], [134, 456]]), TEAL_LOW, 12, .7), band(smooth([[270, 344], [273.6, 380], [272, 420], [264, 460]]), TEAL_LOW, 9, .6),
      fill(shape([[209, 417], [217, 406], [224, 392]], [[224, 392], [225, 412], [223, 440], [223, 474]], [[223, 474], [211, 474]]), TEAL_LOW, 'opacity=".85"'), band(smooth([[180, 470], [193, 446], [206, 422]]), TEAL_LOW, 8, .55),
      band(smooth([[181, 286], [188, 300], [192, 312]]), TEAL_LIGHT, 4, .7), band(smooth([[236, 281], [243, 294], [248, 306]]), TEAL_LIGHT, 4, .7), band(smooth([[178, 400], [168, 428], [158, 454]]), TEAL_LIGHT, 13, .28), band(smooth([[246, 396], [247, 428], [243, 458]]), TEAL_LIGHT, 13, .28), band(smooth([[206, 317], [226, 316], [240, 313]]), TEAL_LIGHT, 2.4, .7),
    ].join(''), 2)
    + brush([[152, 436], [163, 430], [172, 421], [177.6, 411]], 2.6, .5, .5, TEAL_LOW) + brush([[150, 468], [160, 462], [168, 454]], 2.4, .5, .5, TEAL_LOW) + brush([[238, 471], [247, 459], [253, 446], [256.6, 437]], 2.4, .4, .5, TEAL_LOW)
    + fill(hollow, TEAL_LOW) + fill(trim, TEAL_LIGHT) + line(trim, 2.1, TEAL_INK)
    + line(smooth([[272, 364], [267.4, 366.4], [265.6, 373], [266, 381], [268.6, 389], [274, 396.4]]), 2, TEAL_INK)
    + fill(pocket, TEAL) + inside(pocket, band(smooth([[204, 352], [208, 363], [220, 368], [236, 367.6], [248, 361]]), TEAL_LOW, 5, .6)) + line(pocket, 2, TEAL_INK)
    + `<path d="${smooth([[205.4, 338], [220, 337.2], [236, 335.2], [250.4, 333]])}${smooth([[208, 334.6], [206.6, 344], [206.8, 354.6], [212, 362.4], [224, 366], [238, 364.6], [247, 359.6], [249.4, 350], [248.8, 341], [247.6, 331]])}" fill="none" stroke="#f3e3b8" stroke-width="1.7" stroke-dasharray="5.6 3.6" stroke-linecap="round"/>`
    + line(bib, 2.5, '#221c1a') + brush([[208.8, 417.6], [216, 406], [223.6, 392.6]], 2.4, 0, .8, TEAL_INK)
    + [cuffL, cuffR].map((c, i) => fill(c, '#265f70') + inside(c, i ? band(smooth([[213, 477], [236, 479], [264, 469]]), TEAL_LIGHT, 5, .9) + band(smooth([[212, 489], [236, 491.6], [264, 482]]), TEAL_LOW, 6, .7) : band(smooth([[130, 465], [152, 476], [181, 477]]), TEAL_LIGHT, 5, .9) + band(smooth([[124, 479], [150, 489], [180, 486]]), TEAL_LOW, 6, .7)) + line(c, 2.5, '#221c1a')).join('')
    + button(196.6, 318) + button(250, 312.4)
}
function bareFeet(only) {
  const L = shape([[131.6, 482], [129.4, 494], [124.8, 503], [113.4, 512], [102, 519.6], [97, 526.6], [96.4, 532.4], [99.4, 536], [103.4, 536.8]], [[103.4, 536.8], [106.6, 539.4], [113, 539.2]], [[113, 539.2], [117.6, 541], [123.4, 540.2]], [[123.4, 540.2], [131, 541], [138, 537.4], [144, 533.8], [150.4, 530.8], [154, 525.6], [153.4, 515], [152.4, 507], [154, 499], [157.8, 490]])
  const R = shape([[224.6, 490], [225.2, 503], [222, 513], [219.6, 521.4], [223, 528.8], [232, 532.4], [247, 534.8], [262.6, 538.6], [271.4, 538]], [[271.4, 538], [275.6, 538.8], [280, 537]], [[280, 537], [284, 536.6], [287, 533]], [[287, 533], [289.4, 528], [285.4, 520.2], [273.6, 514.8], [258.6, 507.6], [252, 501], [251.2, 486]])
  const foot = (d, ankle, low) => fill(d, SKIN) + inside(d, band(smooth(ankle), DEEP, 14, .7) + band(smooth(low), DARK, 8, .75)) + line(d, 2.5)
  const left = foot(L, [[128, 487], [143, 492], [160, 493]], [[99, 537], [116, 541], [133, 541], [148, 533], [155, 522]]) + [[[108, 526.6], [103.4, 530.4], [103.4, 536.8]], [[116.8, 528.4], [112, 533], [113, 539.2]], [[128, 529], [122.4, 534], [123.4, 540.2]]].map(t => brush(t, 2.2, .5)).join('')
  const right = foot(R, [[222, 494], [238, 495], [254, 490]], [[221, 525], [233, 533], [250, 536], [270, 539], [284, 537]]) + [[[264, 527.2], [270.6, 531], [271.4, 538]], [[273.8, 525], [279.8, 530.4], [280, 537]], [[281, 523], [286, 527], [287, 533]]].map(t => brush(t, 2.2, .5)).join('')
  return only === 'left' ? left : only === 'right' ? right : left + right
}
const chair = () => {
  const wood = '#d59a5c', hi = '#ecbd83', low = '#b47840', c = (d, f = wood) => fill(d, f) + line(d, 2.5)
  return c('M22 462L22 538Q22 542 27 542L33 542Q37 542 37 538L37 462Z', low) + c('M92 462L92 538Q92 542 97 542L103 542Q107 542 107 538L107 462Z', low)
    + c('M28 372L34 446L46 446L41 372Z') + c('M90 372L86 446L98 446L103 372Z') + c('M31 408Q66 400 99 408L98 420Q66 412 33 420Z', hi)
    + c('M16 362Q66 350 114 362Q119 364 118 370L117 378Q116 384 109 382Q66 373 22 382Q15 384 14 377L12 370Q11 364 16 362Z', hi)
    + c('M10 448Q10 442 18 442L112 442Q120 442 120 448L118 460Q117 466 110 466L20 466Q13 466 12 460Z', hi)
}
const spark = (x, y, r, c = '#f6c445') => `<path d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="${c}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`

const figure = ({ left, right, mood, brow, behind = '', extra = '' }) => feet() + behind + arms[left]() + arms[right]() + trunk() + head(mood, brow) + extra

const poses = {
  arms: { left: 'leftOut', right: 'rightOut', mood: 'smile' },
  wave: { left: 'leftDown', right: 'rightWave', mood: 'laugh', brow: 'up' },
  point: { left: 'leftDown', right: 'rightPoint', mood: 'smile', brow: 'up' },
  cheer: { left: 'leftUp', right: 'rightUp', mood: 'joy', brow: 'up' },
  chair: { left: 'leftOut', right: 'rightDown', mood: 'smile', behind: `<g transform="translate(-38 14) scale(.886)">${chair()}</g>` },
  same: { left: 'leftDown', right: 'rightDown', mood: 'smile' },
  easier: { left: 'leftUp', right: 'rightUp', mood: 'laugh', brow: 'up', extra: spark(46, 196, 9) + spark(366, 176, 10) + spark(360, 318, 6) },
  harder: { left: 'leftDown', right: 'rightDown', mood: 'effort', brow: 'worry' },
}
/** Seated or leaning: the body ends at the edge (y), the resting arms lie in front of it. */
const seated = ({ left, right, mood, brow, edge = 395, over = [] }) => {
  const bodyId = 'c' + ids++, armId = 'c' + ids++
  return `<clipPath id="${bodyId}"><rect x="-50" y="0" width="500" height="${edge}"/></clipPath><clipPath id="${armId}"><rect x="-50" y="346" width="500" height="200"/></clipPath>`
    + `<g clip-path="url(#${bodyId})">${left === 'leftRest' ? '' : arms[left]()}${right === 'rightRest' ? '' : arms[right]()}</g>${over.map(a => arms[a]()).join('')}<g clip-path="url(#${bodyId})">${trunk()}</g>`
    + `<g clip-path="url(#${armId})">${over.map(a => arms[a]()).join('')}</g>` + head(mood, brow)
}
const doc = (inner, [x, y, w, h], k) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.round(w * k)}" height="${Math.round(h * k)}"><defs><filter id="b1" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation=".8"/></filter><filter id="b2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="b3" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5"/></filter><filter id="black"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter></defs>${inner}</svg>`)
const save = async (name, inner, box = [-60, -30, 540, 600]) => {
  const art = await sharp(doc(inner, box, 3)).png().toBuffer()
  const cut = await sharp(art).trim({ threshold: 1 }).extend({ top: 4, bottom: 4, left: 4, right: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
  const { width, height } = await sharp(cut).metadata()
  await sharp(cut).resize({ height: name === 'face' ? 480 : 1000 }).webp({ quality: 92, alphaQuality: 100 }).toFile(OUT + name + '.webp')
  console.log(name, width, height, (width / height).toFixed(3))
}
const lid = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="7.8" ry="12" fill="${SKIN}"/><path d="M-6 1.6Q0 6.4 6 1.6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>`
const shadow = `<g filter="url(#b2)" opacity=".38"><ellipse cx="170" cy="403" rx="44" ry="5" fill="#4a2010"/><ellipse cx="262" cy="403" rx="44" ry="5" fill="#4a2010"/></g>`
if (!MOTION_ONLY) {
  for (const [name, p] of Object.entries(poses)) await save(name, figure(p))
  await save('face', head('smile'))
  await save('lean', seated({ left: 'leftRest', right: 'rightOut', mood: 'laugh', brow: 'up', over: ['leftRest'] }), [-60, -30, 540, 442])
  await save('cheer-half', seated({ left: 'leftUp', right: 'rightUp', mood: 'joy', brow: 'up' }), [-60, -30, 540, 425])
  // Home: Vestibu at the table of the study, on the same canvas as public/home/study.webp so both always line up.
  const place = inner => `<g transform="translate(${440 - 205 * 1.84} ${1420 - 395 * 1.84}) scale(1.84)">${inner}</g>`
  const room = async (name, inner) => { await sharp(doc(place(inner), [0, 0, 941, 1672], 1)).webp({ quality: 90, alphaQuality: 100 }).toFile(OUT + name + '.webp'); console.log(name) }
  for (const [name, mood, brow] of [['desk', 'smile', 'calm'], ['desk-happy', 'joy', 'up']]) await room(name, shadow + seated({ left: 'leftRest', right: 'rightRest', mood, brow, over: ['leftRest', 'rightRest'] }))
  await room('desk-blink', features(lid(164, 222, -13) + lid(217.2, 205.6, -15)))
  // The island map needs a square picture with the feet in the middle of the bottom edge.
  await sharp(OUT + 'wave.webp').resize({ width: 512, height: 512, fit: 'contain', position: 'bottom', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(OUT + 'map.webp')
}

// ---------- moving parts for the intro story, put together by src/components/VestibuMotion.tsx ----------
// Boxes are [x, y, width, height] in drawing units; the component uses the same numbers.
const MOVE = 'public/vestibu/motion/'
await mkdir(MOVE, { recursive: true })
// `node scripts/vestibu-line-art.mjs motion bell-arm,rest-body` draws only these
const ONLY = DAYS_ONLY ? [] : process.argv[3]?.split(','), skip = name => ONLY && !ONLY.includes(name)
const part = async (name, inner, box, k) => { if (skip(name)) return; const { size } = await sharp(doc(inner, box, k)).webp({ quality: 90, alphaQuality: 100 }).toFile(`${MOVE}${name}.webp`); console.log(name, Math.round(size / 1024) + ' KB') }
/** Frames below each other; `draw` gets 0 … 1. */
const frames = async (name, count, draw, box, k) => {
  if (skip(name)) return
  const w = Math.round(box[2] * k), h = Math.round(box[3] * k), all = []
  for (let i = 0; i < count; i++) all.push({ input: await sharp(doc(draw(i / (count - 1)), box, k)).png().toBuffer(), left: 0, top: i * h })
  const { size } = await sharp({ create: { width: w, height: h * count, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(all).webp({ quality: 88, alphaQuality: 100 }).toFile(`${MOVE}${name}.webp`)
  console.log(name, count, 'frames', Math.round(size / 1024) + ' KB')
}
const ease = t => (1 - Math.cos(Math.PI * t)) / 2
const mix = (a, b, t) => a.map((p, i) => p.map((v, j) => v + (b[i][j] - v) * t))
const clip = (inner, y, h) => { const id = 'c' + ids++; return `<clipPath id="${id}"><rect x="-50" y="${y}" width="500" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>` }
const HEAD = [20, -16, 350, 320]
await part('lids', features(lid(164, 221, -13) + lid(217.2, 204.7, -15)), HEAD, 2)
// 1 waving at the door: a bright hello with a wink
await part('head-hello', head('laugh', 'up'), HEAD, 2)
await part('wink', features(`<ellipse cx="217.2" cy="204.4" rx="8" ry="12.4" fill="${SKIN}" transform="rotate(-15 217.2 204.4)"/>` + line('M207.4 208.6C209.6 198 219.6 195.4 225.4 203', 2.8)), HEAD, 2)
/** Trunk behind an edge, with one arm resting on it. */
const leaning = rest => arms[rest]() + clip(trunk(), 0, 395) + clip(arms[rest](), 346, 200)
await part('wave-body', leaning('leftRest'), [60, 260, 250, 160], 2)
await frames('wave-arm', 10, t => arm(mix([[280, 316], [318, 326], [356, 308], [388, 272]], [[280, 316], [317, 325], [356, 302], [378, 258]], ease(t)), 'open', { size: 1.6, turn: -2 - 20 * ease(t) }) + sleeve(R1, R2, [297, 320], 10), [240, 170, 220, 190], 1.8)
// 1b on one leg with the arms out, trying to keep the balance
await part('head-steady', head('steady', 'up'), HEAD, 2)
await part('head-oh', head('oh', 'puzzled'), HEAD, 2)
await frames('balance-body', 8, t => {
  const k = ease(t) * 2 - 1, L = [[150, 318], [118, 328 - 5 * k], [88, 330 - 15 * k], [62, 324 - 30 * k]], R = [[280, 316], [312, 324 + 5 * k], [342, 324 + 15 * k], [368, 316 + 30 * k]]
  kick = 1 + .12 * k
  const out = feet() + arm(L, 'open', { flip: true, size: 1.5, turn: 4 }) + sleeve(L1, L2, [134, 323 - 3 * k], 162 + 5 * k, -1) + arm(R, 'open', { size: 1.5, turn: -4 }) + sleeve(R1, R2, [298, 320 + 3 * k], 12 + 5 * k) + trunk()
  kick = 0
  return out
}, [-24, 212, 480, 300], 1.5)
// 1c peeping round the door frame, a finger on the lips
const upper = [[280, 320], [304, 336], [318, 356], [316, 374]]
await part('hush-body', feet() + line(smooth(upper), 43.2) + line(smooth(upper), 38, SKIN) + sleeve(R1, R2, [300, 330], 44) + arms.leftDown() + trunk(), [60, 256, 300, 256], 1.6)
await part('hush-hand', clip(line(smooth(upper), 43.2) + line(smooth(upper), 38, SKIN), 356, 100) + arm([[314, 372], [288, 358], [258, 330], [237, 297]], 'point', { flip: true, size: 1.45, turn: -6, shade: false }), [180, 206, 170, 194], 2)
// 2a a finger up for your attention, then down on the bell; the other arm rests on the desk
const besideTrunk = (inner, low = 346) => { const id = 'c' + ids++; return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-90" y="0" width="560" height="600"><rect x="-90" y="0" width="560" height="600" fill="#fff"/>${clip(`<g filter="url(#black)">${trunk()}</g>`, 0, low)}</mask><g mask="url(#${id})">${inner}</g>` }
await part('head-plead', head('plead', 'plead'), HEAD, 2)
await part('desk-body', shadow + leaning('rightRest'), [100, 260, 260, 160], 2)
await frames('bell-arm', 10, t => { const k = ease(t); return besideTrunk(arm(mix([[150, 318], [116, 336], [80, 330], [56, 294]], [[150, 317], [120, 312], [86, 308], [62, 334]], k), 'point', { flip: true, size: 1.5, turn: 12 - 30 * k }) + sleeve(L1, L2, [133, 326 - 3 * k], 158 + 4 * k, -1)) }, [-50, 200, 250, 220], 1.8)
// 2b thinking, a finger taps on the chin; he looks at the test and has it
await part('head-ponder', head('ponder', 'quiz'), HEAD, 2)
await part('head-glance', head('glance', 'up'), HEAD, 2)
const prop = [[150, 320], [124, 338], [108, 360], [106, 382]]
await part('think-body', shadow + leaning('rightRest') + line(smooth(prop), 43.2) + line(smooth(prop), 38, SKIN) + sleeve(L1, L2, [130, 330], 138, -1), [70, 260, 290, 160], 2)
await part('think-hand', clip(line(smooth(prop), 43.2) + line(smooth(prop), 38, SKIN), 362, 100) + arm([[106, 380], [122, 360], [140, 336], [152, 312]], 'point', { size: 1.45, turn: 8, shade: false }), [70, 220, 170, 190], 2)
// 2c leaning back, the hands behind the head; one eye opens for a moment
await part('head-dreamy', head('dreamy', 'up'), HEAD, 2)
await part('head-peep', head('peep', 'up'), HEAD, 2)
await part('rest-body', arm([[152, 316], [104, 318], [58, 300], [62, 262], [112, 232]], 'rest', { size: 1.5 }) + sleeve(L1, L2, [132, 322], 172, -1) + arm([[280, 314], [330, 316], [380, 298], [378, 262], [330, 226]], 'rest', { flip: true, size: 1.5 }) + sleeve(R1, R2, [298, 320], 8) + shadow + fill('M176 372H236V395H176Z', TEAL) + clip(trunk(), 0, 395), [20, 190, 400, 230], 1.8)
// 3 jumping for joy: laughing with closed eyes, the mouth wide open in the air
await part('head-joy', head('joy', 'up'), HEAD, 2)
await part('head-hurray', head('hurray', 'up'), HEAD, 2)
await part('jump-body', feet() + trunk(), [80, 260, 240, 250], 1.6)
await frames('jump-arms', 8, t => { const k = ease(t), up = mix([[280, 318], [318, 334], [354, 330], [380, 300]], [[278, 313], [314, 312], [352, 290], [380, 250]], k); return arm(up, 'fist', { size: 1.65, turn: -6 }) + sleeve(R1, R2, [296, 318 - 3 * k], 14 - 14 * k) + arm(up.map(([x, y]) => [430 - x, y]), 'fist', { flip: true, size: 1.65, turn: 6 }) + sleeve(L1, L2, [134, 320 - 3 * k], 166 + 14 * k, -1) }, [0, 190, 430, 175], 1.3)
// 3a showing the first gift, 3b amazed at the second one (body and faces from above)
await frames('show-arm', 8, t => { const k = ease(t); return arm(mix([[150, 318], [112, 326], [82, 316], [60, 290]], [[152, 314], [114, 312], [80, 288], [62, 250]], k), 'open', { flip: true, size: 1.6, turn: 6 + 10 * k }) + sleeve(L1, L2, [133, 322 - 4 * k], 164 + 10 * k, -1) }, [0, 170, 190, 190], 1.5)
await part('show-rest', arms.rightDown(), [240, 264, 120, 190], 1.5)
await frames('wow-arms', 8, t => { const k = ease(t), up = mix([[280, 316], [316, 326], [350, 312], [372, 280]], [[278, 312], [314, 308], [348, 284], [368, 244]], k), opt = { size: 1.55, turn: -10 - 8 * k }; return arm(up, 'open', opt) + sleeve(R1, R2, [297, 319 - 4 * k], 10 - 12 * k) + arm(up.map(([x, y]) => [430 - x, y]), 'open', { flip: true, size: 1.55, turn: 10 + 8 * k }) + sleeve(L1, L2, [133, 321 - 4 * k], 170 + 12 * k, -1) }, [0, 160, 430, 205], 1.3)
// 4 getting ready: leaning over the huge watch, arms wide on the tape, both hands pressing on the chair
await part('peek-body', line(smooth(upper), 43.2) + line(smooth(upper), 38, SKIN) + sleeve(R1, R2, [300, 330], 44) + leaning('leftRest'), [60, 256, 300, 160], 2)
await part('press-body', feet() + arms.leftRest() + arms.rightRest() + trunk() + clip(arms.leftRest() + arms.rightRest(), 346, 200), [80, 256, 270, 256], 2)
await frames('wide-arms', 8, t => {
  const k = ease(t), side = mix([[280, 318], [318, 336], [326, 364], [284, 372]], [[280, 316], [320, 322], [360, 316], [396, 302]], k), opt = { size: 1.5 }
  return besideTrunk(arm(side, 'open', opt) + sleeve(R1, R2, [299, 327 - 8 * k], 36 - 28 * k) + arm(side.map(([x, y]) => [430 - x, y]), 'open', { ...opt, flip: true }) + sleeve(L1, L2, [131, 328 - 8 * k], 144 + 28 * k, -1), 600)
}, [-60, 190, 550, 220], 1.2)
// 5 sitting on the chair, one hand on the belly, breathing slowly; the feet dangle
await part('head-calm', head('smile', 'up'), HEAD, 2)
await part('head-sigh', head('sigh', 'up'), HEAD, 2)
const KNEE = { left: 162, right: 262 }
const knee = c => { const d = shape([[c - 30, 446], [c - 43, 428], [c - 47, 404], [c - 34, 384], [c, 377], [c + 34, 384], [c + 47, 404], [c + 43, 428], [c + 30, 446]], [[c + 30, 446], [c, 452], [c - 30, 446]]); return fill(d, TEAL) + inside(d, band(smooth([[c - 32, 400], [c - 12, 389], [c + 14, 389]]), TEAL_LIGHT, 11, .6) + band(smooth([[c + 44, 396], [c + 40, 428], [c + 26, 446], [c - 26, 446]]), TEAL_LOW, 11, .65), 2) + line(d, 2.5, '#221c1a') }
const shin = side => {
  const c = KNEE[side], leg = shape([[c - 38, 420], [c - 36, 446], [c - 33, 468]], [[c - 33, 468], [c, 473], [c + 33, 468]], [[c + 33, 468], [c + 36, 446], [c + 38, 420]]), cuff = shape([[c - 38, 464], [c - 41, 474], [c - 36, 486], [c, 492], [c + 36, 486], [c + 41, 474], [c + 38, 464]], [[c + 38, 464], [c, 471], [c - 38, 464]])
  const at = { left: plump([141, 490]), right: plump([238, 490]) }[side]
  return `<g transform="translate(${c - at[0]} ${488 - at[1]})">${plumped(() => bareFeet(side))}</g>` + fill(leg, TEAL) + inside(leg, band(smooth([[c + 34, 420], [c + 30, 466]]), TEAL_LOW, 14, .6) + band(smooth([[c - 34, 446], [c, 454], [c + 34, 446]]), TEAL_LOW, 12, .7), 2) + line(leg, 2.5, '#221c1a')
    + fill(cuff, '#265f70') + inside(cuff, band(smooth([[c - 36, 470], [c, 477], [c + 36, 470]]), TEAL_LIGHT, 5, .9) + band(smooth([[c - 36, 486], [c, 492], [c + 36, 486]]), TEAL_LOW, 6, .7)) + line(cuff, 2.5, '#221c1a')
}
await part('sit-shin-left', shin('left'), [80, 400, 150, 140], 2)
await part('sit-shin-right', shin('right'), [200, 400, 150, 140], 2)
const onBelly = () => arm([[280, 318], [325, 346], [320, 386], [282, 390], [248, 378]], 'rest', { flip: true, size: 1.55, turn: 4 }) + sleeve(R1, R2, [301, 329], 36)
await part('sit-body', arms.leftRest() + onBelly() + clip(trunk(), 0, 420) + knee(KNEE.left) + knee(KNEE.right) + clip(arms.leftRest() + onBelly(), 346, 200), [80, 256, 270, 204], 2)
await part('head-dizzy', head('dizzy', 'worry'), HEAD, 2)
// 6 no hurry: the cheek on the fist (with think-body), the eyes follow a snail
await part('head-curious', head('curious', 'up'), HEAD, 2)
await part('cheek-hand', clip(line(smooth(prop), 43.2) + line(smooth(prop), 38, SKIN), 362, 100) + arm([[106, 380], [104, 352], [108, 326], [118, 304]], 'fist', { size: 1.6, turn: 10, shade: false }), [60, 230, 170, 180], 2)

// ---------- Home: a movement for what Vestibu says on each of the 90 days ----------
// Every movement is two positions, a and b. The film of the arms runs from a to b, the app turns head and body (src/components/DayPose.tsx).
//   node scripts/vestibu-line-art.mjs days                 all parts and src/data/dayPoses.json
//   node scripts/vestibu-line-art.mjs days key,bowl        only the parts of these movements
//   node scripts/vestibu-line-art.mjs sheet key,bowl x.png a look at both positions, nothing is saved in the app
Object.assign(hands, {
  // thumb and index finger with a small gap between them
  pinch: { out: [[[0, -9.2], [6, -16], [16, -23], [27, -28.6], [34, -28]], [[34, -28], [36, -23.4], [29, -19], [20, -13]], [[20, -13], [30, -10.6], [39, -14], [43.6, -21], [49, -21], [50.6, -12], [43, -2], [32, 3.4]], [[32, 3.4], [33.4, 8], [28.6, 11]], [[28.6, 11], [27, 15], [18, 16.4], [8, 13.6], [0, 9.2]]], in: [[[32, 3.4], [25, 4], [19, 3.6]], [[28.6, 11], [23, 11], [18.4, 9.6]]] },
  two: { out: [[[0, -9.2], [5, -14.5], [14, -15.5], [20, -12.4]], [[20, -12.4], [34, -18], [45, -22.6], [50, -19.6], [48, -14], [36, -8.6], [30, -5]], [[30, -5], [42, -3.4], [52, .6], [53.6, 6], [48.6, 8.6], [38, 6], [31, 4.6]], [[31, 4.6], [33, 9], [28.6, 12]], [[28.6, 12], [26, 16], [18, 16.4], [8, 13.6], [0, 9.2]]], in: [[[31, 4.6], [24, 4.4], [18, 3.6]], [[28.6, 12], [23, 11.4], [18.4, 9.6]], [[8, -5], [13, -2], [18, -3.6]]] },
  three: { out: [[[0, -9.2], [5, -14.5], [12, -16], [19, -14]], [[19, -14], [31, -22], [42, -28.6], [47.4, -26], [46, -20.4], [36, -12.6], [30, -8]], [[30, -8], [43, -9], [54, -9.4], [57.4, -5], [54, -.8], [42, 0], [31, .6]], [[31, .6], [42, 4.8], [50, 9], [51, 14], [46, 15.4], [36, 12], [28, 9.6]], [[28, 9.6], [25, 15], [17, 16], [8, 13.6], [0, 9.2]]], in: [[[28, 9.6], [22, 8.6], [17, 7]], [[8, -5], [13, -2], [18, -3.6]]] },
})
const lerp = (a, b, t) => a + (b - a) * t
/** Thumb and index finger, g = how far apart (0 … 1). */
const pinched = g => { const u = 13 * g; hands.pinching = { out: [[[0, -9.2], [6, -16], [15, -23 - u * .4], [25, -29 - u], [32, -29 - u]], [[32, -29 - u], [35, -24 - u], [28, -19 - u * .5], [20, -13]], [[20, -13], [30, -10.6], [39, -13 + u * .3], [44, -20 + u * .5], [49.6, -20 + u * .5], [51, -11 + u * .4], [43, -2], [32, 3.4]], [[32, 3.4], [33.4, 8], [28.6, 11]], [[28.6, 11], [27, 15], [18, 16.4], [8, 13.6], [0, 9.2]]], in: hands.pinch.in }; return 'pinching' }
const mirror = inner => `<g transform="translate(430 0) scale(-1 1)">${inner}</g>`
const at = (x, y, r, inner, s = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${s})">${inner}</g>`
const ink = (d, color, w = 3) => fill(d, color) + line(d, w)
const oval2 = (cx, cy, rx, ry, color, w = 3) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" ${w ? `stroke="${INK}" stroke-width="${w}"` : ''}/>`
const CREAM = '#fffaf0', CORAL = '#e4613f', DENIM = '#2c5470', HONEY = '#ffc53d', WOOD = '#c67c3d', PALE = '#a9cbdc'
/** An arm away from the body (right one in the picture; `mirror` makes the left one). */
const R3 = [252, 344] // the lower end of the sleeve, well behind the trunk: no gap in the armpit, on the mirrored side either
const free = (pts, hand, opt = {}, hem = 10, hemAt = [297, 319]) => arm(pts, hand, { size: 1.5, ...opt }) + sleeve(R1, R3, hemAt, hem)
const beside = inner => besideTrunk(inner, 600)
/** An arm bent in front of the body: the upper arm goes down beside him, the lower arm with the hand lies on top. */
const bent = (elbow, wrist, hand, { via, held = '', over = '', hem = 44, hemAt = [300, 330], tube: wide = 38, ...opt } = {}) => {
  const up = [[280, 320], [(280 + elbow[0]) / 2 + 6, (320 + elbow[1]) / 2 - 4], elbow], tube = line(smooth(up), wide + 5.2) + line(smooth(up), wide, SKIN)
  return { under: tube + sleeve(R1, R3, hemAt, hem), top: held + arm([elbow, via ?? [(elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2 + 4], wrist], hand, { size: 1.5, flip: true, shade: false, ...opt }) + over }
}
const right = b => beside(b.under) + b.top, left = b => beside(mirror(b.under)) + mirror(b.top)
/** A hand that holds the face: fingers together, curling over the cheek (seen from the back). */
const mitt = (x, y, deg, s = 1.9, flip = false) => {
  const k = flip ? -1 : 1, P = pts => pts.map(([a, b]) => [a, b * k])
  // heel, outer edge, four fingertips, inner edge, the thumb that goes under the jaw
  const body = shape(P([[-6, 12], [12, 15.5], [30, 15], [42, 13], [49, 12.5], [52, 9.5], [50.6, 6.4]]), P([[50.6, 6.4], [55.4, 5], [57, 1.6], [54.8, -1]]), P([[54.8, -1], [58, -3.4], [57.6, -7.4], [53.4, -8.6]]), P([[53.4, -8.6], [54.4, -12.4], [50.4, -15.4], [44, -15], [30, -16.4], [20, -16.6]]), P([[20, -16.6], [15, -24], [8, -29], [2, -28], [1, -22], [4, -16]]), P([[4, -16], [-3, -12], [-8, 0], [-6, 12]]))
  const grooves = [[[50.6, 6.4], [44, 5.6], [37, 6]], [[54.8, -1], [46, -1.4], [38, -1]], [[53.4, -8.6], [45, -8.6], [39, -8]], [[4, -16], [10, -17], [16, -19]]].map(r => line(smooth(P(r)), 1.9 / s)).join('')
  return at(x, y, deg, fill(body, SKIN) + inside(body, band(smooth(P([[-4, 13], [20, 16], [42, 14]])), DARK, 8, .85) + band(smooth(P([[10, -9], [28, -10], [46, -11]])), LIGHT, 5, .8) + band(smooth(P([[6, -27], [8, -21]])), DARK, 5, .6), 2) + line(body, 2.6 / s) + grooves, s)
}
// things he holds
const keyArt = `${line('M0 0H46M34 0V13M44 0V11', 8)}${line('M0 0H46M34 0V13M44 0V11', 3.6, HONEY)}<circle cx="-10" cy="0" r="14" fill="${HONEY}" stroke="${INK}" stroke-width="3"/><circle cx="-12" cy="0" r="5" fill="${TEAL}" stroke="${INK}" stroke-width="2.4"/>`
const pencilArt = ink('M0 0L10 -6H62V6H10Z', HONEY) + ink('M0 0L10 -6V6Z', '#f3d9ae') + ink('M62 -6H72V6H62Z', CORAL) + fill('M0 0L4 -2.400V2.400Z', INK)
const cupArt = turn => { // the handle runs round the cup, 0 = right, 90 = in front
  const a = turn * Math.PI / 180, x = Math.cos(a) * 30, w = 9 + 13 * Math.abs(Math.cos(a)), front = Math.sin(a) > .35
  const handle = front ? ink(`M${n(x - 6)} -52H${n(x + 6)}V-12H${n(x - 6)}Z`, CREAM) : line(`M${n(x)} -50C${n(x + w * 1.700)} -54 ${n(x + w * 1.700)} -8 ${n(x)} -14`, 13) + line(`M${n(x)} -50C${n(x + w * 1.700)} -54 ${n(x + w * 1.700)} -8 ${n(x)} -14`, 6.5, CREAM)
  const body = ink('M-32 -64L-27 -4Q0 6 27 -4L32 -64Z', CREAM) + line('M-31 -44Q0 -34 31 -44', 6, '#7fa6b6') + oval2(0, -64, 32, 8, '#8a5a34')
  return front ? body + handle : handle + body
}
const bowlArt = `${oval2(0, 0, 70, 14, '#e8dcc4')}${ink('M-70 0C-68 36 -42 52 0 52S68 36 70 0C52 17 -52 17 -70 0Z', '#8fb5c6')}${line('M-64 16C-46 32 46 32 64 16', 6, CORAL)}${line('M-70 0C-68 36 -42 52 0 52S68 36 70 0C52 17 -52 17 -70 0Z', 3)}`
const glassArt = ink('M-19 -58L-15 0Q0 5 15 0L19 -58Z', '#eef7f6cc') + fill('M-17 -34L-15 -2Q0 3 15 -2L17 -34Z', '#9fd0dc') + line('M-19 -58L-15 0Q0 5 15 0L19 -58Z', 3) + line('M-9 -48L-7 -14', 4, CREAM)
const plateArt = oval2(0, 0, 58, 15, CREAM) + oval2(0, -1, 36, 7.5, '#e9eef0', 2)
const spoonArt = line('M0 0L-44 4', 9) + line('M0 0L-44 4', 4, PALE) + oval2(12, -1, 16, 9, PALE)
const featherArt = ink('M0 0C-16 -22 -20 -62 2 -92C22 -66 20 -24 0 0Z', CREAM) + line('M0 12C2 -20 2 -52 2 -84M1 -24L-11 -36M1 -44L-12 -56M1 -34L12 -46M1 -54L12 -64', 2.4, '#7fa3b8') + line('M0 12V0', 2.6)
const stampArt = ink('M-6 -44H6L9 -16H-9Z', WOOD) + `<circle cx="0" cy="-50" r="12" fill="${WOOD}" stroke="${INK}" stroke-width="3"/>` + ink('M-24 -16H24V0H-24Z', CORAL)
const listArt = ink('M-30 -42H30V40L18 46L6 40L-6 46L-18 40L-30 44Z', CREAM) + line('M-18 -26H16M-18 -12H12M-18 2H18M-18 16H6', 3.6, '#7fa3b8')
const bagArt = line('M-20 -62C-22 -98 22 -98 20 -62', 4) + ink('M-38 -64H38L44 0Q0 10 -44 0Z', '#f6e3bf') + ink('M-12 -70C-18 -92 2 -96 2 -80C8 -94 24 -88 14 -66', '#9cc08a', 2.6) + ink('M-38 -64H38L44 0Q0 10 -44 0Z', '#f6e3bf') + `<g transform="translate(0 -32) scale(.5)">${fill('M0 16C-14 6 -20 -1 -20 -9C-20 -16 -15 -20 -9.500 -20C-5 -20 -1.500 -17.500 0 -13.500C1.500 -17.500 5 -20 9.500 -20C15 -20 20 -16 20 -9C20 -1 14 6 0 16Z', CORAL)}</g>`
const shoeArt = ink('M-20 -40H14L18 -18C34 -16 46 -10 46 0V6H-22Z', WOOD) + ink('M-24 4H48V13H-24Z', '#7a4524') + line('M10 -30L-2 -27M13 -21L2 -17', 3.4, CREAM)
const sheet = (w, h, inner) => ink(`M${-w} ${-h}H${w}V${h}H${-w}Z`, CREAM) + inner
const mapArt = sheet(64, 42, fill('M-64 8C-40 -4 -26 20 0 10S44 12 64 -4V42H-64Z', '#bcd9d5') + line('M-46 -22C-28 -34 -14 -4 6 -18S34 -26 42 -12', 4, CORAL).replace('stroke-linecap', 'stroke-dasharray="9 7" stroke-linecap') + line('M-21 -42V42M21 -42V42', 2, '#e2d3b6') + ink('M38 -14L41 -36H49L52 -14Z', CREAM, 2.4) + fill('M39 -22L40 -29H50L51 -22Z', CORAL) + line('M-64 -42H64V42H-64Z', 3))
const pictureArt = ink('M-70 -50H70V50H-70Z', WOOD) + fill('M-57 -37H57V37H-57Z', '#dcecec') + fill('M-57 10H57V37H-57Z', '#bcd9d5') + ink('M8 12V-26L34 12Z', CREAM, 2.4) + ink('M2 12V-16L-14 12Z', HONEY, 2.4) + ink('M-24 16H40Q34 30 8 30T-24 16Z', CORAL, 2.4) + line('M-57 -37H57V37H-57Z', 2.6)
const flagArt = t => { const w = 7 * Math.sin(t * Math.PI * 2), d = `M0 -58C26 ${-70 + w} 44 ${-44 - w} 78 ${-58 + w}V${-12 + w}C44 ${2 - w} 26 ${-24 + w} 0 -12Z`; return line('M0 26V-66', 9) + line('M0 26V-66', 4, WOOD) + ink(d, CORAL) + line(`M20 ${-58 + w * .6}C36 ${-56 - w} 50 ${-50 - w * .4} 62 ${-53 + w}`, 4, '#f6a58c') }
const jarArt = (turn = 0) => ink('M-36 -60H36Q44 -52 42 -40L38 0Q0 8 -38 0L-42 -40Q-44 -52 -36 -60Z', '#eef7f6') + fill('M-40 -38Q0 -28 40 -38L37 -3Q0 5 -37 -3Z', '#f2a75c') + line('M-36 -60H36Q44 -52 42 -40L38 0Q0 8 -38 0L-42 -40Q-44 -52 -36 -60Z', 3) + ink('M-40 -78H40V-60H-40Z', CORAL) + [-30, -14, 2, 18, 34].map(x => { const k = ((x + turn + 40) % 80 + 80) % 80 - 40; return line(`M${k} -74V-64`, 2.6, '#b8432a') }).join('')

/** Parts of the films: name → drawing at t (0 … 1) and number of frames. Arms lie on the trunk and leave out what is behind it. */
const film = (count, draw) => ({ count, draw }), still = draw => ({ count: 1, draw })
const fingersUp = ['point', 'two', 'three']
const parts = {
  half: still(() => `<g filter="url(#b2)" opacity=".38"><ellipse cx="213" cy="396" rx="98" ry="7" fill="#4a2010"/></g>` + clip(trunk(), 0, 395)),
  stand: still(() => feet() + trunk()),
  restL: still(() => besideTrunk(arms.leftRest(), 359)), restR: still(() => besideTrunk(arms.rightRest(), 359)),
  outL: still(() => beside(arms.leftOut())),
  downL: still(() => beside(arms.leftDown())), downR: still(() => beside(arms.rightDown())),
  hips: still(() => { const a = free([[280, 318], [328, 324], [342, 362], [304, 390], [276, 392]], 'fist', { size: 1.4 }, 16, [298, 320]); return beside(a) + beside(mirror(a)) }),
  // the left leg up and down; for stairs, carpets and steps
  step: film(6, t => { kick = ease(t); const out = feet() + trunk(); kick = 0; return out }),
  cheeks: film(4, t => { const k = ease(t), i = 4 * k; return right(bent([330, 390], [270 - i, 324], 'stub', { size: 1.7 })) + left(bent([332, 390], [322 - i, 324], 'stub', { size: 1.7 })) + mitt(270 - i, 324, -98 - 3 * k, 1.75) + mitt(108 + i, 324, -82 + 3 * k, 1.75, true) }),
  fistsT: film(4, t => { const k = ease(t), F = (x, turn) => bent([306, 392], [x, 318 + 3 * k], 'fist', { size: 2.15, turn, flip: false }); return left(F(262, -50)) + right(F(248, -42)) }),
  fistT: film(4, t => right(bent([302, 390], [248, 300 + 4 * ease(t)], 'rest', { size: 1.7, turn: -45, flip: false, thick: 16, tube: 32 }))), // chin on a curled hand, a slim arm with its elbow on the table
  cheekL: still(() => left(bent([318, 386], [304, 322], 'open', { turn: 26, size: 1.85 }))),
  shrug: film(8, t => { const k = ease(t), a = free(mix([[280, 320], [320, 348], [332, 364], [350, 362]], [[280, 294], [328, 308], [358, 296], [380, 262]], k), 'open', { size: 1.85, turn: lerp(4, -14, k) }, lerp(30, -6, k), [298, lerp(326, 300, k)]); return beside(a) + beside(mirror(a)) }),
  listen: film(8, t => { const k = ease(t); return beside(free(mix([[280, 316], [342, 346], [404, 326], [402, 272]], [[280, 316], [342, 338], [396, 308], [380, 250]], k), 'open', { turn: -22, size: 2 }, 14)) }),
  earth: film(6, t => { const k = ease(t), a = mirror(free([[280, 316], [322, 334], [360, 326], [386, 306]], 'fist', { turn: -6, size: 2.1 - .3 * k })), lump = ink(`M${-18 - 4 * k} 268C${-14} ${240 + 8 * k} ${40} ${238 + 8 * k} ${48 + 4 * k} 266L${52} 306C${46} ${330 - 4 * k} ${-12} ${334 - 4 * k} ${-18} 308Z`, '#8a5a34'); return beside(lump + a) + [[-8, 330, 8], [14, 340, 10], [34, 332, 7]].map(([x, y, r], i) => oval2(x, y + t * (34 + 8 * i), r, r * .86, '#8a5a34', 2.4)).join('') }),
  pocket: film(8, t => { const i = Math.round(t * 7); if (i < 3) return right(bent([338, 352], [268 - 9 * i, 318 + 5 * i], 'rest', { turn: -14, size: 1.9, via: [306, 326] })) + pocketPatch(); const k = ease((i - 3) / 4), W = [lerp(356, 376, k), lerp(330, 290, k)]; return at(W[0] + 18, W[1] - 30, -74, keyArt, 1.6) + beside(free([[280, 316], [322, 338], [W[0] - 14, W[1] + 34], W], 'fist', { size: 1.85, turn: -4 })) }),
  sides: film(8, t => { const k = ease(t), rest = [[280, 318], [318, 342], [322, 372], [288, 388], [258, 388]], out = [[280, 314], [312, 320], [338, 316], [358, 302], [374, 280]]; const one = (q, m) => { const a = arm(mix(rest, out, q), q > .45 ? 'point' : 'rest', { flip: q <= .45, size: q > .45 ? 2 : 1.6, turn: q > .45 ? 14 : 2 }) + sleeve(R1, R3, [300 - 3 * q, 328 - 11 * q], 34 - 28 * q); return besideTrunk(m ? mirror(a) : a) }; return one(1 - k) + one(k, true) }),
  write: film(6, t => { const x = 30 * Math.sin(t * Math.PI), y = 6 * Math.sin(t * Math.PI * 2), W = [356 - x, 350 + y]; return beside(at(430 - W[0] + 12, W[1] + 66, -112, pencilArt, 2) + mirror(arm([[280, 318], [lerp(304, W[0], .3), 337], [lerp(304, W[0], .66), W[1] - 1], W], 'fist', { size: 1.85, turn: 8 }) + sleeve(R1, R3, [299, 323], 24))) }),
  key: film(6, t => { const k = ease(t); return at(372, 284, -8, `<g transform="scale(1.55 ${n(1.55 * lerp(1, -.8, k))})">${keyArt}</g>`) + beside(free([[280, 316], [306, 338], [326, 334], [338, 308]], 'fist', { turn: 4 + 26 * k, size: 1.85 })) }),
  letgo: film(6, t => { const open = t > .4, k = ease(t); return beside(mirror((open ? '' : at(386, 320, 60, keyArt, 1.3)) + free([[280, 316], [318, 338], [346, 338], [362, 320 - 4 * k]], open ? 'open' : 'fist', { size: open ? 2.1 : 2, turn: open ? 20 : -8, flip: !open }))) + (open ? at(40, 298 - 16 * k, -16, keyArt, 1.7) : '') }),
  look: film(6, t => { const k = ease(t); return left(bent([380, 284 - 5 * k], [358, 162 - 4 * k], 'open', { turn: -60, size: 1.85, via: [384, 222], hem: 0, hemAt: [298, 318] })) }),
  jar: film(8, t => { const k = ease(t); return at(214, 402, 0, jarArt(60 * k), 1.3) + left(bent([330, 378], [282, 378], 'open', { turn: 4, size: 1.8 })) + right(bent([344, 346], [290 - 26 * k, 306 + 8 * k], 'rest', { turn: 4 - 22 * k, size: 1.9, via: [320, 318] })) }),
  cup: film(8, t => { const a = lerp(4, 84, ease(t)), c = Math.cos(a * Math.PI / 180), x = 46 + 44 * c; return at(30, 424, 0, cupArt(a), 1.55) + left(bent([334, 366], [430 - x - 34, 378 + 12 * (1 - c)], 'fist', { turn: 6, size: 1.75 })) }),
  cupL: film(8, t => { const i = Math.round(t * 7), grab = i > 2, k = grab ? ease((i - 3) / 4) : 0, far = grab ? 0 : 3 - i; return at(20, 424 - 64 * k, -6 * k, cupArt(4), 1.5) + left(bent([334, 366 - 14 * k], [352 - 14 * far, 386 - 64 * k + 2 * far], grab ? 'fist' : 'open', { turn: 4, size: 1.8 })) }),
  bookR: still(() => at(292, 366, 10, ink('M-34 -44H34V44H-34Z', DENIM) + ink('M-24 -44H34V38H-24Z', '#3d6a88', 2.4), 1.25) + right(bent([340, 366], [306, 374], 'rest', { turn: 4, size: 1.8 }))),
  reach: film(8, t => { const k = ease(t); return beside(free(mix([[280, 318], [326, 346], [358, 326], [344, 284]], [[280, 312], [306, 314], [328, 308], [352, 296]], k), 'open', { turn: lerp(-30, 4, k), size: 1.95 }, lerp(16, 0, k))) }),
  heart: still(() => right(bent([334, 366], [280, 352], 'open', { turn: 12, size: 1.95 }))),
  pinch: film(8, t => { const k = ease(t); return beside(mirror(arm([[280, 318], [322, 344], [364, 342], [384, 312]], pinched(1 - k), { size: 2.2, turn: 2 }) + sleeve(R1, R3, [297, 320], 12))) }),
  feather: film(6, t => { const k = ease(t), a = arm([[280, 318], [322, 342], [358, 336], [374, 308]], pinched(.1), { size: 1.95, turn: 2 }); return beside(at(16, 260, lerp(-38, -8, k), featherArt, 1.5) + mirror(a + sleeve(R1, R3, [297, 320], 12))) }),
  bowl: film(6, t => { const y = 26 * ease(t), b = bent([340, 358 + y * .5], [316, 344 + y], 'open', { turn: 34, size: 1.75 }); return beside(b.under) + beside(mirror(b.under)) + at(214, 310 + y, 0, bowlArt, 1.45) + b.top + mirror(b.top) }),
  stamp: film(8, t => { const k = ease(t), W = [lerp(370, 360, k), lerp(268, 356, k)]; return at(430 - W[0] - 22, lerp(292, 416, k), lerp(-10, 0, k), stampArt, 1.75) + beside(mirror(free([[280, 316], [324, lerp(332, 336, k)], [lerp(362, 360, k), lerp(314, 336, k)], W], 'fist', { size: 1.9, turn: lerp(-10, -60, k) }))) }),
  elbows: film(8, t => { const k = ease(t), a = free(mix([[280, 320], [312, 342], [324, 364], [302, 380], [284, 384]], [[280, 308], [350, 288], [390, 318], [342, 354], [290, 362]], k), 'fist', { size: 1.5, flip: true }, lerp(40, -8, k), [299, lerp(330, 312, k)]); return beside(a) + beside(mirror(a)) }),
  shoe: film(6, t => { kick = 1; const body = feet() + trunk(); kick = 0; const k = ease(t), x = lerp(70, 92, k), y = lerp(486, 478, k); return body + beside(mirror(arm([[280, 320], [320, 350], [340, 392], [346 - 12 * k, 430]], 'fist', { size: 1.4, flip: true }) + sleeve(R1, R3, [301, 330], 48))) + `<g transform="translate(${x} ${y}) scale(-1 1) rotate(-6)">${shoeArt}</g>` }),
  bag: film(8, t => { const k = ease(t), y = lerp(346, 384, k); return beside(at(376, Math.min(y + 134, 514), lerp(-6, 0, k), bagArt, 1.45) + arm([[280, 320], [324, 326 + 6 * k], [364, 326 + 16 * k], [374, y]], k > .9 ? 'open' : 'fist', { size: 1.75, flip: true }) + sleeve(R1, R3, [301, 325], 26)) }),
  clasp: film(4, t => { const b = bent([336, 372], [262, 360], 'rest', { size: 2 }), r = right(b), l = left(b), swap = t > .5, thumb = side => at(214 + side * 15, 336, side * 52, `<rect x="-11" y="-34" width="22" height="52" rx="11" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`); return swap ? r + l + thumb(1) + thumb(-1) : l + r + thumb(-1) + thumb(1) }),
  push: film(8, t => { const k = ease(t), x = lerp(326, 376, k); return at(74, 420, 0, glassArt, 1.6) + left(bent([326, 366], [330, 386], 'fist', { size: 1.75, turn: -70 })) + at(x, 410, 0, plateArt, 1.2) + beside(free(mix([[280, 318], [326, 324], [346, 344], [332, 368]], [[280, 318], [334, 336], [362, 350], [368, 372]], k), 'open', { size: 1.8, turn: lerp(10, -20, k), flip: true }, 26)) }),
  roll: film(8, t => { const k = ease(t), x = lerp(84, 206, k), h = (w, g) => bent([338, 362], [w, 366 - 8 * g], 'rest', { size: 1.8, turn: 4 }); return right(h(lerp(306, 346, k), k)) + left(h(lerp(346, 306, k), 1 - k)) + at(x, 384, 0, pencilArt, 1.9) }),
  pass: film(8, t => { const k = ease(t), x = lerp(58, 372, k), y = 346 - 14 * Math.sin(k * Math.PI), hand = (far, hold) => bent([338, 376], [Math.min(far, 366), hold ? y + 14 : 372], 'open', { size: 1.75, turn: far > 330 ? 60 : 12, flip: far <= 330 }), r = hand(k > .35 ? Math.max(x - 18, 290) : 318, k > .35), l = hand(k < .65 ? Math.max(430 - x - 18, 290) : 318, k < .65); return beside(r.under) + beside(mirror(l.under)) + r.top + mirror(l.top) + at(x, y, 0, plateArt, 1.25) }),
  light: film(6, t => { const k = ease(t), y = 262 - 8 * k; return beside(mirror(free([[280, 316], [318, 340], [342, 340], [362, 326]], 'open', { size: 2, turn: 14 }))) + `<circle cx="28" cy="${y}" r="${n(50 + 12 * k)}" fill="#fff3b0" opacity=".4"/><circle cx="28" cy="${y}" r="${n(32 + 6 * k)}" fill="#fff3b0" opacity=".7"/>` + at(0, 0, 0, spark(28, y, 34 + 4 * k)) }),
  read: film(6, t => { const y = -10 * ease(t); return at(34, 300 + y, -8, listArt, 1.65) + beside(mirror(free([[280, 316], [322, 340], [346, 350 + y], [362, 338 + y]], 'fist', { size: 1.85, turn: 10 }))) }),
  behind: film(8, t => { const k = ease(t), a = arm(mix([[280, 318], [318, 342], [322, 372], [288, 388], [258, 388]], [[280, 314], [336, 322], [350, 350], [306, 372], [270, 374]], k), 'rest', { size: 1.5, flip: true }) + sleeve(R1, R3, [300, lerp(329, 323, k)], lerp(34, 16, k)), put = t < .5 ? besideTrunk : beside; return put(a) + put(mirror(a)) }),
  map: film(8, t => { const k = ease(t), r = lerp(-30, 0, k), b = h => bent([340, 368], [306, 350 + h], 'fist', { size: 1.75, turn: 8 }), a = b(-40 * (1 - k)), c = b(40 * (1 - k)); return beside(a.under) + beside(mirror(c.under)) + at(214, 344, r, mapArt, 1.4) + a.top + mirror(c.top) }),
  picture: film(8, t => { const k = ease(t), r = lerp(20, 0, k), a = bent([340, 372], [310, 352 + 28 * (1 - k)], 'fist', { size: 1.75, turn: 8 }), c = bent([340, 372], [310, 352 - 28 * (1 - k)], 'fist', { size: 1.75, turn: 8 }); return beside(a.under) + beside(mirror(c.under)) + at(214, 346, r, pictureArt, 1.32) + a.top + mirror(c.top) }),
  spiral: film(8, t => { const a = t * Math.PI * 2 * 7 / 8, x = 374 + 20 * Math.cos(a), y = 302 + 20 * Math.sin(a); return beside(mirror(free([[280, 316], [322, 338], [(x + 322) / 2 + 12, 334], [x, y]], 'point', { size: 2, turn: 4 }))) }),
  count: film(3, t => beside(mirror(free([[280, 316], [322, 340], [362, 338], [380, 306]], fingersUp[Math.round(t * 2)], { size: 2.15, turn: 0 })))),
  lamp: film(6, t => { const k = ease(t), W = [410 - 4 * k, 226 - 40 * k]; return beside(arm([[278, 312], [336, 316], [392, 290 - 10 * k], W], 'fist', { size: 1.75 }) + sleeve(R1, R3, [297, 316], -2) + at(W[0] + 10, W[1] + 2, 0, line('M0 0V14', 3) + ink('M-18 22H18L14 62H-14Z', '#fff3c4') + ink('M-22 22Q0 0 22 22Z', CORAL) + ink('M-16 62H16V70H-16Z', CORAL), 1.65)) }),
  swap: film(8, t => { const k = ease(t), one = (q, thing) => { const y = lerp(384, 318, q); return at(400, y + 34, 0, thing, 1.5) + beside(free([[280, 316], [324, 344], [346, lerp(366, 344, q)], [368, y]], 'fist', { size: 1.8, turn: 4 }, 24)) }; return mirror(one(1 - k, glassArt)) + one(k, cupArt(180)) }),
  shoulder: film(6, t => { const k = ease(t); return right(bent([328, 376], [232 - 22 * k, 346 - 8 * k], 'open', { size: 1.85, turn: 14, via: [282, 364] })) }),
  knee: film(6, t => { kick = 1.3; const body = feet() + trunk(); kick = 0; const k = ease(t); return body + right(bent([326, 362], [214 - 40 * k, 404 + 12 * k], 'open', { size: 1.75, turn: 4, via: [276, 398] })) }),
  flag: film(8, t => { const k = .5 - .5 * Math.cos(t * Math.PI * 2 * 7 / 8); return at(382, 268 - 8 * k, 12 + 8 * k, flagArt(t * 7 / 8), 1.45) + beside(free([[280, 314], [314, 320], [346, 316 - 4 * k], [368, 290 - 8 * k]], 'fist', { size: 1.8, turn: -4 }, 8)) }),
  glass: film(4, t => beside(mirror(at(402, 350 + 4 * ease(t), 0, glassArt, 1.7) + free([[280, 316], [322, 336], [352, 334], [374, 318 + 4 * ease(t)]], 'fist', { size: 1.85, turn: 6 })))),
  warm: film(4, t => { const b = bent([336, 372], [290 - 4 * t, 384], 'open', { size: 1.8, turn: 14 }); return at(214, 418, 0, cupArt(270), 1.65) + right(b) + left(b) }),
  rail: still(() => beside(mirror(free([[280, 318], [322, 334], [354, 352], [378, 376]], 'rest', { size: 1.9, turn: 10 }, 28, [299, 326])))),
  railL: still(() => beside(mirror(free([[280, 318], [322, 324], [352, 334], [378, 350]], 'rest', { size: 1.8, turn: 6 }, 20, [299, 323])))),
  feel: film(6, t => { const k = Math.sin(t * Math.PI * 2 * 5 / 6); return at(214, 388, 0, ink('M-64 4C-64 -20 64 -20 64 4L56 16H-56Z', '#8a4f28'), 1.3) + right(bent([346, 344], [266 + 14 * k, 344 + 4 * Math.abs(k)], 'rest', { turn: -58, size: 1.9, via: [314, 334] })) + at(214 + 3 * k, 392, 0, ink('M-70 0H70L78 40Q0 50 -78 40Z', '#b9713d') + line('M-54 12H54', 3, '#f0c48a').replace('stroke-linecap', 'stroke-dasharray="8 6" stroke-linecap') + `<circle cx="0" cy="24" r="8" fill="${HONEY}" stroke="${INK}" stroke-width="3"/>`, 1.3) }),
  wide: film(8, t => { const k = ease(t), a = free(mix([[280, 320], [314, 342], [334, 364], [344, 388]], [[280, 312], [322, 316], [358, 304], [388, 280]], k), 'open', { size: 1.8 }, lerp(40, 2, k), [299, lerp(328, 316, k)]); return beside(a) + beside(mirror(a)) }),
  sit: still(() => clip(trunk(), 0, 420) + knee(KNEE.left) + knee(KNEE.right)),
  shins: still(() => shin('left') + shin('right')),
  lap: still(() => besideTrunk(arms.leftRest()) + besideTrunk(arms.rightRest())),
}
/** The breast pocket again, in front of a hand that is in it. */
const pocketPatch = () => { const d = plumped(() => shape([[203, 333], [220, 331.4], [236, 329.6], [251, 327.6]], [[251, 327.6], [253.8, 342], [253, 358], [246.4, 366.4], [231, 371], [217.4, 370.4], [206.4, 365], [201.6, 356], [201.2, 345], [203, 333]])), id = 'c' + ids++; return `<clipPath id="${id}"><path d="${d}" stroke="#000"/></clipPath><g clip-path="url(#${id})">${trunk()}</g>${line(d, 2, TEAL_INK)}` }

// faces without the head: frame 1 eyes open, frame 2 shut
const openEyes = (dx = 0, dy = 0) => shut => shut ? lid2(164 + dx, 222 + dy) + lid2(217.2 + dx, 205.6 + dy) : eye(164 + dx, 222 + dy, -13) + eye(217.2 + dx, 205.6 + dy, -15)
const lid2 = (x, y) => `<path d="M-7 1.600Q0 7.400 7 1.600" transform="translate(${x} ${y}) rotate(-14)" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/>`
const softEyes = () => line('M153.4 220.4C156.6 229.4 170.4 227.6 174 216M206.4 204.6C210 213 222.6 210.8 226.4 199.4', 2.8), gladEyes = () => line('M153.6 224.6C156 211.6 167.6 209.4 173 218.6M206.6 209C208.6 195.4 220 192.6 225.6 201.6', 2.8)
const MOUTH = {
  smile: line(smooth([[184, 237], [189, 239.6], [195.4, 240.4], [203.8, 237.6], [209.8, 232.4], [212.6, 227.4]]), 2.3),
  wide: line(smooth([[180.6, 234.6], [187, 239.6], [195.4, 241.4], [204.6, 238.6], [211.4, 232.6], [214.6, 225.6]]), 2.4),
  oh: `<ellipse cx="200" cy="240" rx="5.4" ry="6.4" fill="#8c2a1c" stroke="${INK}" stroke-width="2.2" transform="rotate(-14 200 240)"/>`,
  blow: `<ellipse cx="200" cy="239" rx="4.2" ry="4.6" fill="#8c2a1c" stroke="${INK}" stroke-width="2.2"/>`,
  side: line(smooth([[190, 240.6], [195.6, 237], [202, 237.6], [207.6, 234.4], [212.6, 228.4]]), 2.4),
  flat: line(smooth([[185, 239.4], [190, 235.6], [195.4, 237.6], [200.6, 234.4], [206.4, 231.2], [211.4, 232]]), 2.3),
  tongue: `<path d="M198.6 239.8C198.8 247 203 250.6 207.2 248.6C211.4 246.6 211.6 240.6 209 234.4Z" fill="#f47c69" stroke="${INK}" stroke-width="2"/>` + line(smooth([[184, 237], [189, 239.6], [195.4, 240.4], [203.8, 237.6], [209.8, 232.4], [212.6, 227.4]]), 2.3),
}
const laughMouth = () => { const m = shape([[181.6, 232.4], [191, 233.4], [202, 230.6], [213.4, 224]], [[213.4, 224], [214, 234], [209.4, 244], [201, 249.6], [191.6, 247.4], [184.6, 240.6], [181.6, 232.4]]); return fill(m, '#8c2a1c') + inside(m, `<ellipse cx="201" cy="249" rx="11" ry="7.4" fill="#f47c69" transform="rotate(-14 201 249)"/>`, 0) + line(m, 2.2) }
const FACES = { // brow, eyes, mouth, and how far the whole face turns
  calm: ['up', openEyes(), 'smile'], laugh: ['up', openEyes(0, -2), 'laugh'], joy: ['up', gladEyes, 'laugh'], dreamy: ['up', softEyes, 'wide'], sigh: ['up', softEyes, 'blow'], hum: ['up', softEyes, 'oh'],
  right: ['up', openEyes(3), 'smile', 8, -1], rightOh: ['puzzled', openEyes(3), 'oh', 8, -1], left: ['up', openEyes(-3), 'smile', -9, 1], leftOh: ['puzzled', openEyes(-3), 'oh', -9, 1],
  down: ['calm', openEyes(-1, 5), 'smile', -1, 4], downOh: ['puzzled', openEyes(-1, 5), 'oh', -1, 4], tongue: ['up', openEyes(0, 3), 'tongue', 0, 2], up: ['quiz', openEyes(3, -4), 'side', 2, -4], oh: ['puzzled', openEyes(), 'oh'],
  far: ['up', openEyes(3, -2), 'wide', 6, -3], farLeft: ['up', openEyes(-3, -2), 'wide', -8, -3], effort: ['worry', openEyes(), 'flat'], effortLeft: ['worry', openEyes(-3), 'flat', -7, 1],
}
const faceArt = (name, shut) => { const [brow, eyes, mouth, dx = 0, dy = 0] = FACES[name]; return `<g transform="translate(${dx} ${dy})">${features(brows[brow] + eyes(shut) + (mouth === 'laugh' ? laughMouth() : MOUTH[mouth]))}</g>` }
faces.none = () => ''; brows.none = '' // a head without a face

/** whole: he stands (or sits) on the floor. under/top: parts behind and in front of the head. face, head, body: position a and b; head and body as [degrees, x, y, scale x, scale y]. */
const POSES = {
  fists: { rhythm: 'swing', under: ['half'], top: ['fistsT'], face: ['dreamy', 'calm'], head: [[-3, 0, 4], [3, 0, 6]] },
  fist: { rhythm: 'swing', under: ['half', 'restL'], top: ['fistT'], face: ['dreamy', 'calm'], head: [[5, 0, 4], [9, 2, 6]] },
  cheeks: { rhythm: 'swing', under: ['half'], top: ['cheeks'], face: ['dreamy', 'calm'], head: [[-3, 0, 8], [2, 0, 11, .97, 1.01]] },
  shrug: { under: ['half', 'shrug'], face: ['sigh', 'oh'], head: [[2, 0, 0], [-2, 0, 6]] },
  listen: { under: ['half', 'restL', 'listen'], face: ['right', 'rightOh'], head: [[2], [8]] },
  earth: { rhythm: 'beat', under: ['half', 'restR', 'earth'], face: ['down', 'tongue'], head: [[-2], [-6, 0, 3]] },
  pocket: { rhythm: 'beat', under: ['half', 'restL', 'pocket'], face: ['up', 'dreamy'], head: [[4], [-4]] },
  sides: { under: ['half', 'sides'], face: ['right', 'leftOh'], head: [[6], [-7]] },
  write: { rhythm: 'beat', under: ['half', 'restR', 'write'], face: ['down', 'up'], head: [[-5, 0, 4], [5]] },
  key: { under: ['half', 'restL', 'key'], face: ['right', 'tongue'], head: [[5], [8]] },
  letgo: { under: ['half', 'restR', 'letgo'], face: ['effort', 'downOh'], head: [[-2], [-6, 0, 3]] },
  look: { under: ['half', 'restR'], top: ['look'], face: ['far', 'right'], head: [[.5, 2, 2], [6]] },
  jar: { rhythm: 'beat', under: ['half', 'jar'], face: ['tongue', 'down'], head: [[-3], [3, 0, 3]] },
  cup: { under: ['half', 'restR', 'cup'], face: ['down', 'calm'], head: [[3], [-3]] },
  other: { under: ['half', 'bookR', 'cupL'], face: ['effortLeft', 'left'], head: [[-4], [-7]] },
  reach: { under: ['half', 'restL', 'reach'], face: ['calm', 'right'], head: [[-2], [7]], body: [[0], [1, -10]] },
  hum: { under: ['half', 'restR'], top: ['cheekL'], face: ['hum', 'dreamy'], head: [[-5], [4]] },
  pinch: { under: ['half', 'restR', 'pinch'], face: ['left', 'leftOh'], head: [[-3], [-7]] },
  feather: { under: ['half', 'restR', 'feather'], face: ['left', 'leftOh'], head: [[-4], [-8]] },
  bowl: { under: ['half', 'bowl'], face: ['down', 'calm'], head: [[0], [3, 0, 3]] },
  stamp: { under: ['half', 'restR', 'stamp'], face: ['calm', 'down'], head: [[0], [-4, 0, 8]] },
  elbows: { rhythm: 'beat', under: ['half', 'elbows'], face: ['calm', 'tongue'], head: [[0], [-3, 0, -2]] },
  clasp: { under: ['half', 'clasp'], face: ['down', 'calm'], head: [[-4, 0, 3], [4]] },
  push: { under: ['half', 'push'], face: ['down', 'right'], head: [[-4], [5]] },
  roll: { under: ['half', 'roll'], face: ['left', 'right'], head: [[-6], [6]] },
  pass: { under: ['half', 'pass'], face: ['left', 'right'], head: [[-6], [6]] },
  light: { under: ['half', 'restR', 'light'], face: ['down', 'rightOh'], head: [[-4], [7]] },
  read: { under: ['half', 'restR', 'read'], face: ['down', 'far'], head: [[-6, 0, 3], [6]] },
  behind: { under: ['half', 'behind'], face: ['effort', 'dreamy'], head: [[-3], [3]] },
  map: { under: ['half', 'map'], face: ['down', 'farLeft'], head: [[4], [-6]] },
  picture: { under: ['half', 'picture'], face: ['tongue', 'calm'], head: [[6], [0]] },
  spiral: { rhythm: 'loop', under: ['half', 'restR', 'spiral'], face: ['left', 'farLeft'], head: [[-4], [-7]] },
  count: { under: ['half', 'restR', 'count'], face: ['up', 'dreamy'], head: [[4], [2]] },
  swap: { under: ['half', 'swap'], face: ['left', 'right'], head: [[-5], [5]] },
  heart: { rhythm: 'swing', under: ['half', 'restL', 'heart'], face: ['dreamy', 'sigh'], head: [[-3], [2]] },
  warm: { under: ['half', 'warm'], face: ['dreamy', 'right'], head: [[-3, 0, 4], [6]] },
  tilt: { rhythm: 'swing', under: ['half', 'restL', 'restR'], face: ['calm', 'oh'], head: [[-11], [11]] },
  rail: { under: ['half', 'rail', 'restR'], face: ['far', 'dreamy'], head: [[3], [-3]] },
  sway: { whole: 1, rhythm: 'swing', under: ['stand', 'hips'], face: ['calm', 'right'], head: [[3], [-3]], body: [[-3, -8], [3, 8]] },
  step: { whole: 1, under: ['step', 'wide'], face: ['down', 'calm'], head: [[-3], [3]] },
  shoe: { whole: 1, under: ['shoe', 'downR'], face: ['down', 'tongue'], head: [[-5], [-2]] },
  bag: { whole: 1, under: ['stand', 'downL', 'bag'], face: ['effort', 'sigh'], head: [[4], [-2]], body: [[4], [0]] },
  lamp: { whole: 1, under: ['stand', 'downL', 'lamp'], face: ['right', 'joy'], head: [[4], [8]] },
  knee: { whole: 1, rhythm: 'beat', under: ['knee', 'outL'], face: ['down', 'tongue'], head: [[-6], [-9]] },
  flag: { whole: 1, rhythm: 'loop', under: ['step', 'downL', 'flag'], face: ['rightOh', 'laugh'], head: [[-3], [4]], body: [[3], [7]] },
  glass: { whole: 1, under: ['stand', 'downR', 'glass'], face: ['down', 'left'], head: [[3], [-6]] },
  turn: { under: ['half', 'restL', 'restR'], face: ['calm', 'rightOh'], head: [[-3], [10, 5]], body: [[0], [0, 5]] },
  scoot: { under: ['half', 'restL', 'restR'], face: ['down', 'calm'], head: [[-4, 0, 4], [3]], body: [[0, 0, 0, .97, .97], [0, 0, 0, 1.04, 1.04]] },
  press: { under: ['half', 'restL', 'restR'], face: ['tongue', 'calm'], head: [[-2, 0, 5], [2]], body: [[0, 0, 0, 1.02, .97], [0, 0, 0, 1, 1.04]] },
  offer: { under: ['half', 'bowl'], face: ['calm', 'downOh'], head: [[2], [-4, 0, 8]], body: [[0], [0, 0, 6, 1.06, 1.05]] },
  feel: { rhythm: 'beat', under: ['half', 'restL', 'feel'], face: ['dreamy', 'oh'], head: [[-5], [4]] },
  draw: { rhythm: 'beat', under: ['half', 'restR', 'write'], face: ['tongue', 'calm'], head: [[-5, 0, 4], [3]] },
  stance: { whole: 1, under: ['step', 'hips'], face: ['down', 'up'], head: [[-4], [4]] },
  sidestep: { whole: 1, under: ['step', 'wide'], face: ['right', 'calm'], head: [[3], [-3]], body: [[1, 30], [-1, -22]] },
  walk: { whole: 1, rhythm: 'swing', under: ['step', 'downL', 'downR'], face: ['calm', 'dreamy'], head: [[2], [-2]], body: [[-1.6, 8], [1.6, -8]] },
  line: { whole: 1, rhythm: 'swing', under: ['step', 'downL', 'reach'], face: ['right', 'far'], head: [[3], [6]], body: [[-1.5, 8], [1.5, -8]] },
  settle: { whole: 1, rhythm: 'settle', under: ['stand', 'wide'], face: ['oh', 'sigh'], head: [[4], [0]], body: [[5, 10], [0]] },
  twist: { whole: 1, under: ['stand', 'wide'], face: ['left', 'far'], head: [[-7, -8], [7, 8]], body: [[-1, -6, 0, .95], [1, 8, 0, .97]] },
  back: { whole: 1, under: ['step', 'downL', 'downR'], face: ['rightOh', 'calm'], head: [[11, 6], [-2]], body: [[0, 0, 0, 1.03, 1.03], [0, 0, -12, .94, .94]] },
  both: { whole: 1, under: ['step', 'downL', 'downR'], face: ['right', 'left'], head: [[8, 6], [-9, -6]] },
  forward: { whole: 'sit', under: ['shins', 'sit', 'lap'], face: ['down', 'oh'], head: [[-4, 0, 3], [3]], body: [[0, 0, -6, .96, .96], [0, 0, 8, 1.04, 1.04]] },
  middle: { whole: 'sit', under: ['shins', 'sit', 'lap'], face: ['down', 'calm'], head: [[-5], [2]], body: [[-3, -34], [0]] },
  upright: { whole: 'sit', under: ['shins', 'sit', 'lap'], face: ['oh', 'calm'], head: [[5], [0]], body: [[6, 6, 2, 1, .97], [0]] },
  aside: { whole: 'sit', under: ['shins', 'sit', 'lap'], face: ['right', 'calm'], head: [[5], [-2]], body: [[0, 12], [0, -34]] },
  around: { whole: 'sit', under: ['shins', 'sit', 'lap'], face: ['farLeft', 'far'], head: [[-9, -8], [9, 8]], body: [[-1, -5], [1, 5]] },
  rise: { whole: 'sit', under: ['shins', 'sit', 'lap'], then: ['stand', 'downL', 'downR'], face: ['down', 'laugh'], head: [[-3, 0, 4], [2]], body: [[0, 0, 0, 1, .94], [0, 0, 34, 1.03, 1.03]] },
  still: { whole: 1, rhythm: 'swing', under: ['stand', 'downL', 'downR'], face: ['dreamy', 'calm'], head: [[-2], [2]], body: [[-.8], [.8]] },
  stairs: { whole: 1, under: ['step', 'downR', 'railL'], face: ['down', 'farLeft'], head: [[-5], [-3]] },
  sit: { whole: 'sit', under: ['shins', 'sit', 'lap'], face: ['dreamy', 'calm'], head: [[-3], [3]] },
  sitListen: { whole: 'sit', under: ['shins', 'sit', 'restL', 'listen'], face: ['rightOh', 'calm'], head: [[8], [-2]] },
  shoulder: { whole: 'sit', under: ['shins', 'sit', 'restL', 'shoulder'], face: ['dreamy', 'calm'], head: [[-5], [2]] },
}
/** Small arrows that show which way it goes; '<>' in front = both ways. */
const ARROWS = {
  shrug: ['M10 384V330', 'M418 384V330'], turn: ['M338 44Q392 54 408 104'], key: ['M376 240Q412 214 438 248'], cup: ['M-36 444Q8 466 52 446'], reach: ['M344 352H424'], stamp: ['M-22 296V372'], push: ['M336 448H420'],
  press: ['M62 296V352', 'M366 296V352'], sway: ['M62 474H-6', 'M356 474H424'], step: ['M34 510H-50'], bag: ['M462 330V404'], lamp: ['M470 306V226'], sidestep: ['M34 510H-50'], rise: ['M-40 396V296', 'M462 396V296'], aside: ['M30 500H-60'], upright: ['M440 372V276'],
}
for (const [name, p] of Object.entries(POSES)) {
  const more = ([r = 0, x = 0, y = 0, w = 1, h = 1], k) => [n(Math.max(-15, Math.min(15, r * k))), n(x * 1.3), n(y * 1.4), n(1 + (w - 1) * 1.4), n(1 + (h - 1) * 1.4)]
  const lean = !p.whole && !p.body && 'sides reach look listen pinch spiral key count light pocket hum tilt letgo read'.split(' ').includes(name)
  p.body = lean ? p.head.map(([r]) => [n(Math.max(-2, Math.min(2, r * .3)))]) : p.body?.map(v => more(v, 1.5)); p.head = p.head.map(v => more(v, 1.6))
  if (ARROWS[name]) p.arrows = ARROWS[name]
}
if (process.argv[2] === 'sheet') {
  const names = process.argv[3] === 'all' ? Object.keys(POSES) : process.argv[3].split(','), K = Number(process.env.K ?? .5), W = 560 * K, H = 580 * K, cols = Number(process.env.COLS ?? 8), cells = [] // K=1 for a close look
  const tf = ([r = 0, x = 0, y = 0] = [], [ox, oy]) => `translate(${x} ${y}) rotate(${r} ${ox} ${oy})`
  for (const [i, name] of names.entries()) for (const t of [0, 1]) {
    const p = POSES[name], k = i * 2 + t, part = q => parts[q].draw(t)
    const art = `<rect x="-60" y="-40" width="560" height="580" fill="${i % 2 ? '#f7e8da' : '#fbf0d9'}"/><g transform="${tf(p.body?.[t], [205, 510])}">${(t && p.then || p.under).map(part).join('')}<g transform="${tf(p.head[t], [205, 288])}">${head('none', 'none')}${faceArt(p.face[t])}</g>${(p.top ?? []).map(part).join('')}</g><text x="-50" y="530" font-size="30" font-family="sans-serif">${name} ${t ? 'b' : 'a'}</text>`
    cells.push({ input: await sharp(doc(art, [-60, -40, 560, 580], K)).png().toBuffer(), left: (k % cols) * W, top: Math.floor(k / cols) * H })
  }
  await sharp({ create: { width: W * cols, height: H * Math.ceil(names.length * 2 / cols), channels: 3, background: '#888' } }).composite(cells).png().toFile(process.argv[4])
}

if (process.argv[2] === 'days') {
  const only = process.argv[3]?.split(','), file = 'src/data/dayPoses.json', BOX = [-120, -80, 720, 660], K = 1.5
  const sharpness = name => /^(blank|face-|half|stand|sit)/.test(name) ? 2 : K, old = JSON.parse(await readFile(file, 'utf8').catch(() => '{"parts":{},"poses":{}}')), boxes = {}, used = new Set(Object.values(POSES).flatMap(p => [...p.under, ...(p.top ?? []), ...(p.then ?? [])]))
  const faceNames = [...new Set(Object.values(POSES).flatMap(p => p.face))]
  const wanted = [...used, 'blank', ...faceNames.map(f => 'face-' + f)], now = only ? new Set(only.flatMap(nm => POSES[nm] ? [...POSES[nm].under, ...(POSES[nm].top ?? []), ...(POSES[nm].then ?? []), ...POSES[nm].face.map(f => 'face-' + f)] : [nm])) : new Set(wanted)
  const made = {}
  let sum = 0
  const make = async name => {
    const K = sharpness(name)
    const face = name.startsWith('face-') && name.slice(5), { count, draw } = face ? { count: 2, draw: t => faceArt(face, t === 1) } : name === 'blank' ? still(() => head('none', 'none')) : parts[name]
    const shots = [], W = BOX[2] * K, H = BOX[3] * K
    let [l, t, r, b] = [W, H, 0, 0]
    for (let i = 0; i < count; i++) {
      const png = await sharp(doc(draw(count > 1 ? i / (count - 1) : 0), BOX, K)).ensureAlpha().png().toBuffer(), { info } = await sharp(png).trim({ background: '#0000', threshold: 0 }).toBuffer({ resolveWithObject: true })
      const x = -info.trimOffsetLeft, y = -info.trimOffsetTop
      l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + info.width); b = Math.max(b, y + info.height); shots.push(png)
    }
    l = Math.max(0, l - 2); t = Math.max(0, t - 2); r = Math.min(W, r + 2); b = Math.min(H, b + 2)
    const w = r - l, h = b - t, frames = await Promise.all(shots.map(async (png, i) => ({ input: await sharp(png).extract({ left: l, top: t, width: w, height: h }).toBuffer(), left: 0, top: i * h })))
    const { size } = await sharp({ create: { width: w, height: h * count, channels: 4, background: '#0000' } }).composite(frames).webp({ quality: 86, alphaQuality: 95 }).toFile(`public/vestibu/days/${name}.webp`)
    made[name] = [n(l / K + BOX[0]), n(t / K + BOX[1]), n(w / K), n(h / K), count]; sum += size
  }
  const todo = wanted.filter(name => now.has(name))
  await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await make(todo.shift()) }))
  for (const name of wanted) boxes[name] = made[name] ?? old.parts[name]
  await writeFile(file, JSON.stringify({ parts: boxes, poses: POSES }).replaceAll('],"', '],\n"').replaceAll('},"', '},\n"') + '\n')
  console.log(now.size, 'parts', Math.round(sum / 1024) + ' KB')
}

// Five heads for "how do you feel today?" in the journal: public/vestibu/line/mood-*.webp
if (process.argv[2] === 'moods') {
  const frown = line(smooth([[186, 242.4], [192, 236.8], [199, 234.8], [206, 235.4], [211.6, 238.6]]), 2.4)
  const drop = '<path d="M268 150C262 162 258 170 264 176C270 181 279 176 277 166C276 160 271 154 268 150Z" fill="#9fd3ea" stroke="' + INK + '" stroke-width="2.4"/>'
  const moods = {
    uncomfortable: brows.worry + openEyes()(false) + frown + drop,
    tired: brows.worry + openEyes()(true) + MOUTH.flat,
    neutral: brows.calm + openEyes()(false) + MOUTH.side,
    okay: brows.up + openEyes()(false) + MOUTH.wide,
    great: brows.up + gladEyes() + laughMouth(),
  }
  await Promise.all(Object.entries(moods).map(async ([name, face]) => {
    const art = await sharp(doc(head('none', 'none') + features(face), [-60, -40, 440, 380], 2)).png().toBuffer()
    const cut = await sharp(art).trim({ threshold: 1 }).extend({ top: 3, bottom: 3, left: 3, right: 3, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
    await sharp(cut).resize({ height: 200 }).webp({ quality: 90, alphaQuality: 100 }).toFile('public/vestibu/line/mood-' + name + '.webp')
  }))
  console.log('moods done')
}
