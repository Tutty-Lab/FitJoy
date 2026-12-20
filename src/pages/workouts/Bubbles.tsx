import type { CSSProperties } from 'react'
import { ink } from '../../components/storyProps'
import { Sign } from './Wheel'

// Soap bubbles: they come out of the three rings of his ears, you touch one. Look and timing are in bubbles.css.
// Middle of each in % of the picture, its size, and the ring it comes from (drawing units of the place).
const BUBBLES = [[15, 18, 1, 95, 136], [85, 17, .95, 307, 118], [14, 50, .86, 95, 136], [86, 52, 1, 307, 118], [49, 13, .7, 184, 75]]
export const BUBBLE_COUNT = BUBBLES.length
const SPLASH = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 + .2, p = (r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; return `M${p(43)}L${p(i % 2 ? 49 : 53)}` }).join('')

/** `hit`: the one you touched; the others burst. */
export function Bubbles({ hit, label, onPick }: { hit: number | null; label: string; onPick: (i: number) => void }) {
  let gone = 0
  return <>{BUBBLES.map(([x, y, k, ex, ey], i) => <button type="button" key={i} disabled={hit !== null} aria-label={`${label} ${i + 1}`} onClick={() => onPick(i)}
    className={`bb${hit === null ? '' : hit === i ? ' is-picked' : ' is-gone'}`} style={{ '--x': x, '--y': y, '--k': k, '--ex': ex, '--ey': ey, '--i': i, '--gone': hit === null || hit === i ? 0 : gone++ } as CSSProperties}>
    <span><svg viewBox="-52 -52 104 104" aria-hidden="true">
      <g className="bb-skin"><circle r="46" fill="#ffffff73" {...ink} strokeWidth={undefined} /><path d="M-30 24A39 39 0 0 0 24 30" fill="none" stroke="#e4613f" strokeWidth="5" strokeLinecap="round" opacity=".45" /><path d="M36 -13A39 39 0 0 1 36 14" fill="none" stroke="#ffc53d" strokeWidth="5" strokeLinecap="round" opacity=".7" /><path d="M-37 -9A39 39 0 0 1 -16 -35" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" /><circle cx="-3" cy="-38" r="4" fill="#fff" /></g>
      <g className="bb-sign"><Sign n={i} /></g><path className="bb-splash" d={SPLASH} fill="none" {...ink} strokeWidth={3} />
    </svg></span>
  </button>)}</>
}
