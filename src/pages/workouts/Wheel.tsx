import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { FAIR, ink, starPath } from '../../components/storyProps'
import { playGameSound } from '../../lib/gameAudio'

// The lucky wheel on the fair: 12 fields, every exercise of the day twice. Its look is in wheel.css.
export const WHEEL_FIELDS = 12
const STEP = 360 / WHEEL_FIELDS, [CX, CY] = [206, 660], R = 300
const at = (r: number, deg: number) => `${(Math.sin(deg * Math.PI / 180) * r).toFixed(1)} ${(-Math.cos(deg * Math.PI / 180) * r).toFixed(1)}`
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: `${(x - FAIR[0]) / FAIR[2] * 100}%`, top: `${(y - FAIR[1]) / FAIR[3] * 100}%`, width: `${w / FAIR[2] * 100}%`, height: `${h / FAIR[3] * 100}%` })

/** Six signs, one for each exercise; the winning ticket carries the same one. Drawn around 0 0, about 50 units wide. */
export function Sign({ n }: { n: number }) {
  const line = { ...ink, strokeWidth: 3 }
  return [
    <path d={starPath(26)} fill="#ffc53d" {...line} />,
    <path d="M0 22C-16 11 -24 3 -24 -7C-24 -23 -5 -24 0 -11C5 -24 24 -23 24 -7C24 3 16 11 0 22Z" fill="#e4613f" {...line} />,
    <g><path d="M-4 24C-14 24 -14 12 -11 4C-9 -2 -15 -10 -8 -14C0 -18 12 -12 12 -2C12 8 6 24 -4 24Z" fill="#f4ab52" {...line} /><g fill="#f4ab52" {...line} strokeWidth={2.400}><circle cx="-11" cy="-20" r="5" /><circle cx="0" cy="-23" r="4" /><circle cx="9" cy="-19" r="3.500" /><circle cx="15" cy="-12" r="3" /></g></g>,
    <path d="M8 -24A25 25 0 1 0 22 14A20 20 0 0 1 8 -24Z" fill="#ffc53d" {...line} />,
    <g><path d="M-9 24L0 4L9 24Z" fill="#ffc53d" {...line} /><path d="M-26 10L25 -3" {...line} strokeWidth={6} /><circle cx="14" cy="-13" r="10" fill="#e4613f" {...line} /></g>,
    <g><circle r="25" fill="#f4ab52" {...line} /><path d="M19 8C10 20 -16 18 -17 -1C-18 -17 8 -19 10 -3C11 9 -8 10 -7 0" fill="none" {...line} strokeWidth={3.600} /></g>,
  ][n % 6]
}

/** Where the wheel stands after t seconds: pulled back, let go, slower and slower, almost over one more peg, and back. */
const FLY = 3.5, LET_GO = .42
function angle(t: number, end: number) {
  if (t < LET_GO) return -11 * Math.sin(Math.PI / 2 * t / LET_GO)
  const u = (t - LET_GO) / FLY
  if (u < 1) return -11 + (end + 11) * (1 - (1 - u) ** 3.1)
  const s = t - LET_GO - FLY
  return end - 10 * (1 - Math.exp(-5 * s) * Math.cos(9 * s))
}
/** A peg pushes the pointer aside and lets it snap back. */
const bend = (a: number) => { const peg = ((a + STEP) % STEP + STEP) % STEP - STEP / 2; return peg > -4.5 && peg < 4 ? -(peg + 4.5) / 8.5 * 21 : 0 }

const COLORS = ['#e4613f', '#fffaf0', '#ffc53d', '#fffaf0']
/** `hit`: the winning field, as soon as he has turned it. `won`: it stands still. */
export function FairWheel({ hit, won }: { hit: number | null; won: boolean }) {
  const wheel = useRef<SVGSVGElement>(null), pointer = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    if (hit === null) return
    const end = 360 * 5 - hit * STEP + 13.3, length = 4.8, count = Math.round(length * 60)
    const angles = Array.from({ length: count + 1 }, (_, i) => angle(i / 60, end))
    const run = { duration: length * 1000, fill: 'forwards' as const }
    const moves = [wheel.current?.animate(angles.map(a => ({ transform: `rotate(${a.toFixed(2)}deg)` })), run), pointer.current?.animate(angles.map(a => ({ transform: `rotate(${bend(a).toFixed(1)}deg)` })), run)]
    // It clacks at every peg; while it is fast, not at every one.
    const clacks: number[] = []
    for (let i = 1; i < count; i++) if (Math.floor((angles[i] + 11) / STEP) > Math.floor((angles[i - 1] + 11) / STEP) && i / 60 - (clacks[clacks.length - 1] ?? -1) >= .085) clacks.push(i / 60)
    const timers = clacks.map(t => setTimeout(() => playGameSound('tick'), t * 1000))
    return () => { timers.forEach(clearTimeout); moves.forEach(m => m?.cancel()) }
  }, [hit])
  const bulbs = Array.from({ length: 24 }, (_, i) => i * 15)
  return <>
    <svg className={`adv-room fw-frame${hit !== null && !won ? ' is-spin' : won ? ' is-won' : ''}`} viewBox={FAIR.join(' ')} aria-hidden="true">
      <circle cx={CX} cy={CY} r={R + 41} fill="#c67c3d" {...ink} /><circle cx={CX} cy={CY} r={R + 31} fill="none" stroke="#a9602c" strokeWidth="3" /><circle cx={CX} cy={CY} r={R + 4} fill="#50200a" />
      <g transform={`translate(${CX} ${CY})`}>{bulbs.map((a, i) => a > 7 && <circle key={a} className={i % 2 ? 'fw-bulb' : 'fw-bulb fw-even'} cx={at(R + 21, a - 7.5).split(' ')[0]} cy={at(R + 21, a - 7.5).split(' ')[1]} r="8.500" {...ink} strokeWidth={2.600} />)}</g>
    </svg>
    <svg ref={wheel} className="fw-wheel" viewBox={`${-R - 2} ${-R - 2} ${2 * R + 4} ${2 * R + 4}`} style={box(CX - R - 2, CY - R - 2, 2 * R + 4, 2 * R + 4)} aria-hidden="true">
      {Array.from({ length: WHEEL_FIELDS }, (_, i) => <g key={i} transform={`rotate(${i * STEP})`}><path d={`M0 0L${at(R, -STEP / 2)}A${R} ${R} 0 0 1 ${at(R, STEP / 2)}Z`} fill={COLORS[i % 4]} {...ink} /><circle cy={-R + 84} r="41" fill="#fffaf0" {...ink} strokeWidth={2.800} /><g transform={`translate(0 ${-R + 84})`}><Sign n={i} /></g></g>)}
      <circle r={R - 2} fill="none" stroke="#50200a" strokeWidth="8" /><circle r={R - 2} fill="none" stroke="#ffc53d" strokeWidth="3" />
      {Array.from({ length: WHEEL_FIELDS }, (_, i) => <circle key={i} cx={at(R - 13, i * STEP + STEP / 2).split(' ')[0]} cy={at(R - 13, i * STEP + STEP / 2).split(' ')[1]} r="8" fill="#fffaf0" {...ink} strokeWidth={2.800} />)}
    </svg>
    <svg ref={pointer} className="fw-pointer" viewBox="-30 -24 60 92" style={box(CX - 30, CY - R - 45, 60, 92)} aria-hidden="true">
      <path d="M0 62C-5 52 -24 24 -24 2A24 22 0 0 1 24 2C24 24 5 52 0 62Z" fill="#2c5470" {...ink} /><path d="M-15 0A15 14 0 0 1 2 -12" fill="none" stroke="#8fb0bf" strokeWidth="5" strokeLinecap="round" /><circle cy="3" r="7.500" fill="#ffc53d" {...ink} strokeWidth={2.800} />
    </svg>
  </>
}
