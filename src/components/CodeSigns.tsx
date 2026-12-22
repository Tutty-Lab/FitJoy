import type { CSSProperties } from 'react'
import { chapterFor } from '../data/story'
import { lang, L } from '../lib/i18n'
import './code-signs.css'

// The nine signs of the balance code, one on each chapter's postcard: anchor, key, leaf, tree house, bridge, firefly,
// shell, letter, lighthouse. Kept as plain paths, so the app draws them as icons and paperPicture.ts paints them too.
const INK = '#50200a', HONEY = '#ffc53d', RUST = '#e4613f', DENIM = '#2c5470', PAPER = '#fffaf0', WOOD = '#c67c3d', GREEN = '#a9c98f'
type Shape = { d: string; fill?: string; line?: string; w?: number }
const round = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
/** A coloured line with an ink edge. */
const tube = (d: string, line: string, w = 4): Shape[] => [{ d, w: w + 5 }, { d, line, w }]

export const CODE_SIGNS: Shape[][] = [
  tube(`${round(24, 9.5, 4)}M24 14V40M16.500 20H31.500M9 27.500Q10.500 39.500 24 40.500Q37.500 39.500 39 27.500`, DENIM),
  tube(`${round(15.5, 15.5, 7.5)}M21.500 21.500L39.500 39.500M33.500 33.500L38 29M39.500 39.500L43 36`, HONEY),
  [{ d: 'M11 38C6 20 17 7.500 40.500 7.500C42 30 29 42 11 38Z', fill: GREEN }, { d: 'M7 42.500L30 18M19.500 29V19M24 24.500V15.500M19.500 29.500H29.500', w: 2.4 }],
  [{ d: 'M20 31H28L29 43.500H19Z', fill: WOOD }, { d: 'M12 20H36V33H12Z', fill: PAPER }, { d: 'M6.500 21L24 5L41.500 21Z', fill: RUST }, { d: 'M21 33V27Q21 24.500 24 24.500T27 27V33Z', fill: HONEY, w: 2.2 }],
  [{ d: 'M5 25Q24 5 43 25M12 19V28M24 14.500V22M36 19V28', w: 2.6 }, { d: 'M4 35Q24 9 44 35V40H36.500Q24 23.500 11.500 40H4Z', fill: WOOD }, { d: 'M17 41.500Q20.500 38.500 24 41.500T31 41.500', line: DENIM, w: 3 }],
  [{ d: 'M24 21C15 8 5 10 7 18C8.500 24 16 25 24 22ZM24 21C33 8 43 10 41 18C39.500 24 32 25 24 22Z', fill: '#dcecec' }, { d: 'M17 28Q17 43 24 43Q31 43 31 28Z', fill: HONEY }, { d: 'M17 29V22Q17 15 24 15Q31 15 31 22V29Z', fill: DENIM }, { d: 'M21 15L18 9M27 15L30 9M12 34L8 36M36 34L40 36M13 41L10.500 44M35 41L37.500 44', w: 2.4 }],
  [{ d: 'M24 40.500 12.500 35Q4.500 22 13 12.500Q24 3.500 35 12.500Q43.500 22 35.500 35Z', fill: HONEY }, { d: 'M24 39 14.500 15M24 39 19 9.500M24 39 24 8M24 39 29 9.500M24 39 33.500 15', w: 2.2 }, { d: 'M19.500 40.500H28.500V44H19.500Z', fill: '#f29c22', w: 2.2 }],
  [{ d: 'M7 14.500Q7 12 9.500 12H38.500Q41 12 41 14.500V34.500Q41 37 38.500 37H9.500Q7 37 7 34.500Z', fill: PAPER }, { d: 'M8.500 13.500 24 26 39.500 13.500' }, { d: round(24, 26, 4.8), fill: RUST, w: 2.4 }],
  [{ d: 'M29 14L43 9V21ZM19 14L5 9V21Z', fill: HONEY, w: 2.2 }, { d: 'M16 43L20 19H28L32 43Z', fill: PAPER }, { d: 'M18.700 27H29.300L30.300 33H17.700Z', fill: RUST, w: 2.2 }, { d: 'M20 10.500H28V19H20Z', fill: HONEY }, { d: 'M18 11L24 4L30 11Z', fill: RUST }, { d: 'M12 43.500H36' }],
]

export const CodeSign = ({ n, className }: { n: number; className?: string }) => <svg className={className} viewBox="2 2 44 44" fill="none" aria-hidden="true">
  {CODE_SIGNS[n].map(({ d, fill, line, w }, i) => <path key={i} d={d} fill={fill ?? 'none'} stroke={line ?? INK} strokeWidth={w ?? 2.8} strokeLinejoin="round" strokeLinecap="round" />)}
</svg>

/** Paints a sign on a canvas, its 48-unit square at x y with the side `size`. */
export function paintSign(c: CanvasRenderingContext2D, n: number, x: number, y: number, size: number) {
  c.save(); c.translate(x, y); c.scale(size / 48, size / 48); c.lineJoin = c.lineCap = 'round'
  for (const { d, fill, line, w } of CODE_SIGNS[n]) {
    const p = new Path2D(d)
    if (fill) { c.fillStyle = fill; c.fill(p) }
    c.strokeStyle = line ?? INK; c.lineWidth = w ?? 2.8; c.stroke(p)
  }
  c.restore()
}

/** The code in a row: signs found so far, empty places for the rest. `fresh`: the chapter whose sign just came. */
export function CodeRow({ found, fresh, className = '' }: { found: number[]; fresh?: number; className?: string }) {
  return <ol className={`code-row ${className}`} aria-label={L(`Dein Code: ${found.length} von 9 Zeichen`, `Mật mã của bạn: ${found.length}/9 ký hiệu`, `Your code: ${found.length} of 9 signs`)}>
    {CODE_SIGNS.map((_, i) => <li key={i} className={`${found.includes(i) ? 'is-found' : ''} ${fresh === i ? 'is-fresh' : ''}`} style={{ '--i': i } as CSSProperties} title={chapterFor(i * 10 + 1).title[lang]}>
      {found.includes(i) ? <CodeSign n={i} /> : null}</li>)}
  </ol>
}
