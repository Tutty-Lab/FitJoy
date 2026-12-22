import { Capacitor } from '@capacitor/core'
import { pose } from '../components/Adventure'
import { paintSign } from '../components/CodeSigns'
import type { BalanceCode } from './balanceCode'
import { appName, L, locale } from './i18n'
import { loadPicture } from './pictures'

// The paper from the chest, painted as one picture: the app shows exactly what is saved and sent. Works offline.
const W = 1080, PAD = 92, INK = '#50200a', PAPER = '#fffaf0', HONEY = '#ffc53d', SOFT = '#7a4d2b'
const hand = (size: number, weight = 800) => `${weight} ${size}px Grandstander, Nunito, sans-serif`

/** Text broken into lines that fit; one long word may shrink the size a little. */
function lines(c: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = []
  for (const word of text.split(' ')) {
    const more = out.length ? `${out[out.length - 1]} ${word}` : word
    if (out.length && c.measureText(more).width <= width) out[out.length - 1] = more
    else out.push(word)
  }
  return out
}
function fit(c: CanvasRenderingContext2D, text: string, width: number, size: number, weight = 800) {
  c.font = hand(size, weight)
  const w = c.measureText(text).width
  if (w > width) c.font = hand(Math.floor(size * width / w), weight)
}
/** A frame with uneven corners, like the cards of the app. */
function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, dashed = false) {
  c.beginPath()
  if (c.roundRect) c.roundRect(x, y, w, h, [r, r * .78, r * 1.1, r * .72])
  else c.rect(x, y, w, h) // iPhones before iOS 16
  c.fillStyle = fill; c.fill()
  c.strokeStyle = dashed ? '#d9b27a' : INK; c.lineWidth = dashed ? 5 : 7; c.setLineDash(dashed ? [16, 13] : []); c.stroke(); c.setLineDash([])
}

/** Everything that is written on the paper, for people who have the screen read out. */
export const paperWords = (code: BalanceCode) => [appName, code.name, L(`${code.days} Tage, ${code.minutes} Minuten geübt`, `${code.days} ngày, ${code.minutes} phút tập`, `${code.days} days, ${code.minutes} minutes practised`),
  ...rowsOf(code).map(r => `${r.title}: ${r.from} → ${r.to} ${r.unit}`)].filter(Boolean).join('. ')

const rowsOf = ({ gains, steady }: BalanceCode) => {
  const n = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 1 })
  return [...gains, ...(steady ? [{ title: L('So sicher fühlt es sich an', 'Cảm thấy vững', 'How steady it feels'), unit: L('von 10', '/ 10', 'of 10'), from: n(steady[0]), to: n(steady[1]) }] : [])]
}

export async function paintPaper(code: BalanceCode): Promise<Blob> {
  const face = new Image()
  await Promise.all([document.fonts.load(hand(60)), document.fonts.load(hand(60, 700)), loadPicture(pose('cheer')),
    new Promise(done => { face.onload = face.onerror = done; face.src = pose('cheer') })])
  const rows = rowsOf(code), canvas = document.createElement('canvas'), c = canvas.getContext('2d')!
  // twice: first to find out how long the paper gets, then for real
  const paint = (H: number) => {
    canvas.width = W; canvas.height = H
    c.textBaseline = 'alphabetic'
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H)
    c.strokeStyle = '#f1d9a5'; c.lineWidth = 26; c.strokeRect(13, 13, W - 26, H - 26)
    box(c, 40, 40, W - 80, H - 80, 46, PAPER)
    c.textAlign = 'center'; c.fillStyle = INK
    let y = 172
    fit(c, appName, W - 2 * PAD, 104); c.fillText(appName, W / 2, y)
    if (code.name) {
      const text = L(`für ${code.name}`, `của ${code.name}`, `for ${code.name}`)
      y += 92; fit(c, text, W - 2 * PAD - 40, 66)
      const w = c.measureText(text).width
      c.fillStyle = '#ffd979'; c.fillRect(W / 2 - w / 2 - 14, y - 20, w + 28, 28)
      c.fillStyle = INK; c.fillText(text, W / 2, y)
    }
    // the nine signs
    y += 50
    const side = (W - 2 * PAD - 8 * 10) / 9
    for (let i = 0; i < 9; i++) { const x = PAD + i * (side + 10); box(c, x, y, side, side * 1.1, 20, '#fff0cb'); paintSign(c, i, x + side * .07, y + side * .12, side * .86) }
    y += side * 1.1 + 34
    // days and minutes
    const half = (W - 2 * PAD - 26) / 2
    ;[[code.days, L('Tage', 'ngày', 'days')], [code.minutes, L('Minuten', 'phút tập', 'minutes')]].forEach(([n, word], i) => {
      const x = PAD + i * (half + 26); box(c, x, y, half, 142, 34, HONEY)
      c.fillStyle = INK; c.textAlign = 'left'; c.font = hand(92); const a = c.measureText(String(n)).width; c.font = hand(52); const b = c.measureText(String(word)).width, left = x + (half - a - b - 18) / 2
      c.font = hand(92); c.fillText(String(n), left, y + 106); c.font = hand(52); c.fillText(String(word), left + a + 18, y + 104)
    })
    y += 142
    // what grew since day 1
    if (rows.length) {
      y += 84; c.textAlign = 'left'; c.fillStyle = SOFT; c.font = hand(48, 700)
      c.fillText(L('Tag 1 → heute', 'Ngày 1 → hôm nay', 'Day 1 → today'), PAD + 4, y)
      y += 24
      for (const r of rows) {
        c.font = hand(62); const to = c.measureText(r.to).width, arrow = 74
        c.font = hand(52, 700); const from = c.measureText(r.from).width; c.font = hand(42, 700); const unit = c.measureText(r.unit).width
        const right = to + arrow + from + unit + 14
        const room = W - 2 * PAD - right - 26; c.font = hand(47, 700); if (c.measureText(r.title).width > room) c.font = hand(42, 700)
        const words = lines(c, r.title, room), h = Math.max(104, words.length * 52 + 38)
        c.fillStyle = INK; words.forEach((t, i) => c.fillText(t, PAD + 4, y + h / 2 + 17 + (i - (words.length - 1) / 2) * 52))
        let x = W - PAD - right; const base = y + h / 2 + 19
        c.fillStyle = SOFT; c.font = hand(52, 700); c.fillText(r.from, x, base); x += from + 14
        c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, base - 17); c.lineTo(x + 42, base - 17); c.moveTo(x + 28, base - 31); c.lineTo(x + 43, base - 17); c.lineTo(x + 28, base - 3); c.stroke(); x += arrow - 14
        c.fillStyle = '#ffd979'; c.fillRect(x - 6, base - 18, to + 12, 26)
        c.fillStyle = INK; c.font = hand(62); c.fillText(r.to, x, base); x += to + 14
        c.font = hand(42, 700); c.fillText(r.unit, x, base)
        y += h
        c.strokeStyle = '#ecd6ae'; c.lineWidth = 4; c.beginPath(); c.moveTo(PAD, y); c.lineTo(W - PAD, y); c.stroke()
      }
    }
    // the client's words, then his signature
    y += rows.length ? 74 : 96
    c.textAlign = 'left'; c.fillStyle = INK
    const size = rows.length ? 46 : 56, step = size * 1.26, wide = W - 2 * PAD - 8
    c.font = hand(size, 700)
    const say = [...(rows.length ? [] : [...lines(c, L('Das Wichtigste ist: Du hast drei Monate lang das Fundament gelegt.', 'Điều quan trọng nhất: bạn đã xây nền móng suốt ba tháng.', 'What matters most: for three months you have laid the foundation.'), wide), '']),
      ...lines(c, L('„Gras wächst nicht schneller, wenn man daran zieht – ich vertraue meinem eigenen Tempo.“', '“Cỏ không mọc nhanh hơn khi ta kéo nó – tôi tin vào nhịp độ của chính mình.”', '“Grass doesn’t grow faster when you pull it – I trust my own pace.”'), wide)]
    for (const t of say) { c.fillText(t, PAD + 4, y); y += t ? step : step * .5 }
    const tall = 300, broad = tall * (face.naturalWidth || 805) / (face.naturalHeight || 1000)
    y += 10
    if (face.naturalWidth) c.drawImage(face, W - PAD - broad + 10, y, broad, tall)
    c.font = hand(76); c.fillText('Vestibu', PAD + 4, y + 168)
    c.fillStyle = SOFT; c.font = hand(44, 700)
    c.fillText(code.sample ? L('Beispiel', 'Ví dụ', 'Example') : code.date ? new Date(`${code.date}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '', PAD + 4, y + 234)
    return Math.ceil(y + tall + 66)
  }
  paint(paint(1600))
  return new Promise((done, fail) => canvas.toBlob(b => b ? done(b) : fail(new Error('no picture')), 'image/png'))
}

/** Hands the picture to the phone: its share sheet saves it to the photos or sends it on; a browser downloads it.
    'no': they closed the share sheet; 'hold': neither is possible here, so the page explains how to keep the picture. */
export async function keepPicture(blob: Blob): Promise<'done' | 'hold' | 'no'> {
  const file = new File([blob], `${appName}.png`, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }) } catch (e) { return (e as Error).name === 'AbortError' ? 'no' : 'hold' }
    return 'done'
  }
  if (Capacitor.isNativePlatform()) return 'hold'
  const a = document.createElement('a'), url = URL.createObjectURL(blob)
  a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'done'
}
