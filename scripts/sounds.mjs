// The sounds of the app, all calculated here (no samples, no licences): wooden bars with soft mallets, a singing bowl, a small warm room.
// Everything is in F major pentatonic, so sounds that meet always fit together.
// The app has no background music, the client wants it that way.
//   node scripts/sounds.mjs [folder]   writes wav files; public/audio has them as mp3, tap and tick as mono wav
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.argv[2] ?? 'sounds'
mkdirSync(out, { recursive: true })
const SR = 44100, TAU = Math.PI * 2
const F3 = 174.61, C4 = 261.63, F4 = 349.23, G4 = 392, A4 = 440, C5 = 523.25, D5 = 587.33, F5 = 698.46, G5 = 783.99, A5 = 880, C6 = 1046.5
const canvas = seconds => ({ l: new Float64Array(Math.round(seconds * SR)), r: new Float64Array(Math.round(seconds * SR)) })

/** One partial: a sine that fades out. */
function partial(c, at, f, amp, fade, { attack = .004, pan = 0, length = fade * 7, phase = 0 } = {}) {
  const n = Math.round(length * SR), start = Math.round(at * SR), size = c.l.length, w = TAU * f / SR
  const gl = amp * Math.cos((pan + 1) * Math.PI / 4), gr = amp * Math.sin((pan + 1) * Math.PI / 4), a = attack * SR
  for (let i = 0; i < n; i++) {
    const k = start + i
    if (k >= size) break
    const v = Math.sin(w * i + phase) * Math.exp(-i / SR / fade) * (i < a ? .5 - .5 * Math.cos(Math.PI * i / a) : 1) * Math.min(1, (n - i) / 400)
    c.l[k] += v * gl; c.r[k] += v * gr
  }
}
/** A wooden bar struck with a felt mallet. Deep notes ring longer; the high partials are only a breath at the start. */
function bar(c, at, f, amp, { ring = 1, soft = 1, pan = 0 } = {}) {
  const fade = ring * .42 * Math.pow(349 / f, .55)
  partial(c, at, f, amp, fade, { attack: .005 * soft, pan })
  partial(c, at, f * 1.0015, amp * .35, fade * 1.25, { attack: .012, pan: -pan * .6 })
  partial(c, at, f * 2, amp * .10, fade * .5, { attack: .005, pan })
  partial(c, at, f * 3.98, amp * .13 / soft, fade * .16, { attack: .003, pan })
  partial(c, at, f * 9.1, amp * .025 / soft, .012, { attack: .002, pan })
}
/** A singing bowl: nearly pure, with a slow beat between two close notes. */
function bowl(c, at, f, amp, fade = 1.5, pan = 0) {
  for (const [m, g, d] of [[1, 1, 1], [1.0035, .55, 1.1], [2.72, .22, .55], [2.729, .12, .5], [5.1, .06, .22]]) partial(c, at, f * m, amp * g, fade * d, { attack: .010, pan, length: fade * d * 6 })
}
/** A small, dark room (eight delays feeding each other). */
function room(c, wet, { decay = .78, dark = .42 } = {}) {
  const lens = [1423, 1637, 1871, 2053, 2281, 2473, 2689, 2917], lines = lens.map(n => new Float64Array(n)), pos = lens.map(() => 0), low = lens.map(() => 0), n = c.l.length
  const dryL = c.l, dryR = c.r
  c.l = new Float64Array(n); c.r = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const o = lines.map((b, k) => b[pos[k]]), sum = o.reduce((a, b) => a + b, 0) / 4
    c.l[i] = dryL[i] + wet * (o[0] - o[2] + o[4] - o[6]) * .5; c.r[i] = dryR[i] + wet * (o[1] - o[3] + o[5] - o[7]) * .5
    for (let k = 0; k < 8; k++) { low[k] += (o[k] - sum - low[k]) * (1 - dark); lines[k][pos[k]] = (k % 2 ? dryR[i] : dryL[i]) * .5 + low[k] * decay; pos[k] = (pos[k] + 1) % lens[k] }
  }
}
/** Takes off what is sharp or rumbling, sets the loudest point and fades the end. */
function finish(c, peak, { top = 5200, end = .12 } = {}) {
  for (const key of ['l', 'r']) {
    const x = c[key], a = 1 - Math.exp(-TAU * top / SR), h = 1 - Math.exp(-TAU * 60 / SR); let y = 0, z = 0, b = 0
    for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); z += a * (y - z); b += h * (z - b); x[i] = z - b }
  }
  let m = 0; for (let i = 0; i < c.l.length; i++) m = Math.max(m, Math.abs(c.l[i]), Math.abs(c.r[i]))
  const g = Math.pow(10, peak / 20) / m, tail = end * SR, n = c.l.length
  for (let i = 0; i < n; i++) { const e = g * Math.min(1, (n - i) / tail); c.l[i] *= e; c.r[i] *= e }
}
function wav(name, c) {
  const n = c.l.length, b = Buffer.alloc(44 + n * 4)
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40)
  for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, c.l[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, c.r[i])) * 32767), 46 + i * 4) }
  writeFileSync(`${out}/${name}.wav`, b)
}

const sounds = {
  // a fingertip on wood: every button, so it must almost disappear
  tap: [.22, -25, c => { bar(c, 0, F4, 1, { ring: .13, soft: 1.5 }); partial(c, 0, 175, .5, .022, { attack: .004 }) }, .05],
  // the last three seconds
  tick: [.5, -21, c => bar(c, 0, C5, 1, { ring: .5, soft: 1.2 }), .16],
  // well done: three steps up, the last one stays
  success: [1.9, -15, c => { bar(c, 0, F4, .75, { pan: -.25, ring: 1.1 }); bar(c, .13, A4, .8, { pan: .1, ring: 1.1 }); bar(c, .26, C5, .95, { pan: .25, ring: 1.6 }); partial(c, .2, F3, .22, .7, { attack: .12 }) }, .3],
  // something big is finished: a little phrase that comes to rest
  streak: [3.4, -14, c => { [[0, F4, -.3], [.16, A4, .1], [.32, C5, -.1], [.48, F5, .3], [.86, D5, -.15], [1.1, C5, .15], [1.34, F5, 0]].forEach(([t, f, p], i) => bar(c, t, f, i === 6 ? 1 : .78, { pan: p, ring: i === 6 ? 2 : 1.2 })); for (const [f, g] of [[F3, .3], [C4, .18], [A4, .08]]) partial(c, .05, f, g, 1.3, { attack: .35 }) }, .34],
  // a find, a wish: a few drops
  sparkle: [1.7, -20, c => [[0, A5, -.4], [.09, C6, .3], [.2, G5, -.1], [.34, C6, .4]].forEach(([t, f, p]) => { bar(c, t, f, .8, { pan: p, ring: 1.5, soft: 2 }) }), .5],
  // time is up, also for closed eyes: a singing bowl
  bell: [4.2, -12, c => { bowl(c, 0, F4, 1, 1.15); bar(c, 0, F4, .25, { ring: 1 }) }, .26],
  // the reminder: friendly, twice the same question
  reminder: [2.6, -14, c => [[0, C5, -.2], [.2, A4, .2], [.75, C5, -.2], [.95, F5, .2]].forEach(([t, f, p]) => bar(c, t, f, .85, { pan: p, ring: 1.5 })), .34],
}
for (const [name, [seconds, peak, play, wet]] of Object.entries(sounds)) { const c = canvas(seconds); play(c); room(c, wet); finish(c, peak, { end: Math.min(.4, seconds * .3) }); wav(name, c); console.log(name, seconds + ' s') }
