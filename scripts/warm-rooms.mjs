// Turns the teal walls of the two room pictures into a soft ivory; wood, plants and window stay as they are.
//   node scripts/warm-rooms.mjs <picture> <output> [floor] [x,y,width,height …]
// The boxes mark wall shadows that the lamp light has turned grey-brown, so colour alone does not find them.
import sharp from 'sharp'
const [, , from, to, floor = 1, ...spots] = process.argv // floor: nothing below this part of the height changes (0…1)
const { data, info } = await sharp(from).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const step = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const ramp = [[0, [112, 84, 48]], [.12, [190, 162, 116]], [.22, [235, 219, 182]], [.34, [247, 237, 211]], [.5, [252, 246, 230]], [1, [255, 252, 244]]]
const boxes = spots.map(b => b.split(',').map(Number))
const W = info.width, H = info.height, C = info.channels, mask = Buffer.alloc(W * H)
for (let p = 0, i = 0; p < W * H; p++, i += C) {
  const [r, g, b] = [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255], max = Math.max(r, g, b), d = max - Math.min(r, g, b)
  if (!d || p / W > H * +floor) continue
  const hue = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4), sat = d / max
  const shadow = boxes.some(([x, y, w, h]) => p % W >= x && p % W < x + w && p / W >= y && p / W < y + h)
  if (shadow && hue > 24 && hue < 200 && sat < .5) { mask[p] = 255; continue }
  // leaves have a strong yellow-green, the wall a greyish or bluish one
  mask[p] = 255 * step(66, 84, hue) * (1 - step(206, 226, hue)) * step(.03, .08, sat) * (1 - step(.27, .36, sat) * (1 - step(96, 116, hue)))
}
const soft = await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).median(5).blur(1.6).extractChannel(0).raw().toBuffer()
for (let p = 0, i = 0; p < W * H; p++, i += C) {
  const k = soft[p] / 255
  if (!k) continue
  const l = (.3 * data[i] + .59 * data[i + 1] + .11 * data[i + 2]) / 255, n = Math.max(1, ramp.findIndex(s => s[0] >= l)), [a, c] = [ramp[n - 1], ramp[n]], t = (l - a[0]) / (c[0] - a[0])
  for (let j = 0; j < 3; j++) data[i + j] = data[i + j] * (1 - k) + (a[1][j] + (c[1][j] - a[1][j]) * t) * k
}
await sharp(data, { raw: info }).webp({ quality: 90 }).toFile(to)
