// Makes the login backdrop: the island in its own colours on a warm, sandy sea instead of a teal one.
// The map itself keeps public/map/island.webp. Run: node scripts/warm-island.mjs
import sharp from 'sharp'

const { data, info } = await sharp('public/map/island.webp').removeAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h } = info
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const mask = Buffer.alloc(w * h)
for (let i = 0; i < w * h; i++) {
  const [r, g, b] = data.subarray(i * 3, i * 3 + 3), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min || 1
  if (max !== b && max !== g) continue
  const hue = max === b ? 240 + 60 * (r - g) / d : 120 + 60 * (b - r) / d
  // Sea: blue-green and bright. Trees of a similar hue are darker.
  mask[i] = 255 * smooth(168, 178, hue) * (1 - smooth(205, 218, hue)) * smooth(.1, .24, d / max) * smooth(118, 152, max)
}
const soft = await sharp(mask, { raw: { width: w, height: h, channels: 1 } }).blur(1.2).extractChannel(0).raw().toBuffer()
for (let i = 0; i < w * h; i++) {
  const m = soft[i] / 255, p = i * 3
  if (!m) continue
  const l = smooth(90, 235, .3 * data[p] + .59 * data[p + 1] + .11 * data[p + 2])
  for (const [c, dark, light] of [[0, 250, 255], [1, 230, 250], [2, 186, 236]]) data[p + c] = data[p + c] * (1 - m) + (dark + (light - dark) * l) * m
}
await sharp(data, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 86 }).toFile('public/map/island-warm.webp')
