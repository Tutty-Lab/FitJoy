import { useId, type CSSProperties } from 'react'
import { curveCatmullRom, curveCatmullRomClosed, curveBasis, line } from 'd3-shape'
import { coastAt } from './map3d/SoftClayEngine/world/WorldConfig'
import { dayPoints, stops, type Point } from '../data/mapPlaces'
import { L } from '../lib/i18n'
import { pose } from './Adventure'
import './treasure-map.css'

/* Vestibu's treasure map: the island of the 3D map drawn in ink on old paper, the dotted way of the 90 days and,
   at its end by the lighthouse, the X. It is the one game of the app: a jigsaw of 90 pieces (9 × 10). The whole
   map shows faintly from the start; every practice day brings the piece where that day lies on the way, and
   the X is always the last one. */

export const MAP_COLS = 9, MAP_ROWS = 10, MAP_PIECES = MAP_COLS * MAP_ROWS
const CELL = 100, W = MAP_COLS * CELL, H = MAP_ROWS * CELL
const INK = '#50200a', LAND = '#fbf1d9', SEA_LINE = '#b98d4f', RUST = '#e4613f', HONEY = '#ffc53d', HONEY_LOW = '#f29c22', DENIM = '#2c5470', SAGE = '#cfdcb4', SAGE_DARK = '#a9bf8c'

// World (x, z) of the island to the paper; stretched sideways a little, as old maps do.
const X = (x: number) => 437 + x * 18, Y = (z: number) => 478 + z * 10.9
const at = ([x, z]: Point): [number, number] => [X(x), Y(z)]

// ---- the jigsaw: classic tab outlines through d3's basis spline (as in the old picture puzzles) ----
type Pt = [number, number]
const spline = line().curve(curveBasis)
const TAB: Pt[] = [[0, 0], [0.565, -0.05], [0.25, 0.32], [0.75, 0.32], [0.435, -0.05], [1, 0]]
const seam = (ax: number, ay: number, bx: number, by: number, perp: Pt, sign: number): Pt[] =>
  TAB.map(([u, v]) => [ax + (bx - ax) * u + perp[0] * v * CELL * sign, ay + (by - ay) * u + perp[1] * v * CELL * sign] as Pt)
const clamp = (p: Pt[]): Pt[] => [p[0], p[0], ...p, p[p.length - 1], p[p.length - 1]]
const hSeam = Array.from({ length: MAP_ROWS - 1 }, (_, r) => Array.from({ length: MAP_COLS }, (_, c) => seam(c * CELL, (r + 1) * CELL, (c + 1) * CELL, (r + 1) * CELL, [0, 1], (r + c) % 2 ? -1 : 1)))
const vSeam = Array.from({ length: MAP_COLS - 1 }, (_, c) => Array.from({ length: MAP_ROWS }, (_, r) => seam((c + 1) * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL, [1, 0], (r + c) % 2 ? 1 : -1)))
const edge = (pts: Pt[], first: boolean) => { const d = spline(pts.length > 2 ? clamp(pts) : pts) ?? ''; return first ? d : d.replace(/^M[-\d.,\se]+/, '') }
const shapes = Array.from({ length: MAP_PIECES }, (_, i) => {
  const r = Math.floor(i / MAP_COLS), c = i % MAP_COLS, x = c * CELL, y = r * CELL
  const top: Pt[] = r > 0 ? hSeam[r - 1][c] : [[x, y], [x + CELL, y]]
  const right: Pt[] = c < MAP_COLS - 1 ? vSeam[c][r] : [[x + CELL, y], [x + CELL, y + CELL]]
  const bottom: Pt[] = r < MAP_ROWS - 1 ? [...hSeam[r][c]].reverse() : [[x + CELL, y + CELL], [x, y + CELL]]
  const left: Pt[] = c > 0 ? [...vSeam[c - 1][r]].reverse() : [[x, y + CELL], [x, y]]
  return edge(top, true) + edge(right, false) + edge(bottom, false) + edge(left, false) + 'Z'
})

// ---- which piece each day brings: cells are ordered by the day of the way that passes nearest to them, so the
// map opens along the way (the sea and corners come with the part of the way they lie beside); the X comes last ----
const center = (i: number): Pt => [(i % MAP_COLS + .5) * CELL, (Math.floor(i / MAP_COLS) + .5) * CELL]
const cellAt = ([x, y]: Pt) => Math.min(MAP_ROWS - 1, Math.max(0, Math.floor(y / CELL))) * MAP_COLS + Math.min(MAP_COLS - 1, Math.max(0, Math.floor(x / CELL)))
export const PIECE_OF_DAY: number[] = (() => {
  const way = dayPoints.map(at), treasure = cellAt(way[89])
  const near = Array.from({ length: MAP_PIECES }, (_, i) => {
    const [cx, cy] = center(i)
    let day = 0, far = Infinity
    way.slice(0, 89).forEach(([x, y], d) => { const dist = (cx - x) ** 2 + (cy - y) ** 2; if (dist < far) { far = dist; day = d } })
    return { i, day, far }
  }).filter(c => c.i !== treasure)
  near.sort((a, b) => a.day - b.day || a.far - b.far)
  return [...near.map(c => c.i), treasure]
})()

// ---- the drawing ----
const outline = (k = 1): Pt[] => Array.from({ length: 96 }, (_, i) => {
  const th = i / 96 * Math.PI * 2, r = coastAt(th) * k
  return at([Math.cos(th) * r, Math.sin(th) * r])
})
const closed = line().curve(curveCatmullRomClosed.alpha(.5)), open = line().curve(curveCatmullRom.alpha(.5))
const COAST = closed(outline()) ?? '', SHALLOW = closed(outline(1.06)) ?? '', DEEP = closed(outline(1.13)) ?? '', SAND = closed(outline(.955)) ?? ''
const WAY = open(dayPoints.map(at)) ?? ''
const ink = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const thin = { ...ink, strokeWidth: 3.5 } as const

const Pine = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M0 -30Q-6 -16 -17 4Q0 10 17 4Q6 -16 0 -30Z" fill={SAGE} {...thin} /><path d="M0 6V15" {...thin} />
</g>
const Round = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M0 6V16" {...thin} /><circle cy="-6" r="15" fill={SAGE_DARK} {...thin} />
</g>
const House = ({ x, y, s = 1, roof = HONEY_LOW }: { x: number; y: number; s?: number; roof?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M-22 -4V22H22V-4" fill={LAND} {...thin} /><path d="M-28 -2 0 -26 28 -2Z" fill={roof} {...thin} /><path d="M-5 22V9H5V22" fill={DENIM} {...thin} />
</g>
const Wave = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 22} ${y}q11 -12 22 0t22 0`} fill="none" stroke={SEA_LINE} strokeWidth="4" strokeLinecap="round" />

function MapArt() {
  const [hx, hy] = at(stops.home), [bx, by] = at(stops.harbor), [gx, gy] = at(stops.garden), [sx, sy] = at(stops.street), [ux, uy] = at(stops.bus)
  const [px, py] = at(stops.park), [brx, bry] = at(stops.bridge), [stx, sty] = at(stops.stones), [lx, ly] = at(stops.lookout), [cx, cy] = at(stops.coast)
  const [tx, ty] = at(stops.tower), [xx, xy] = at(dayPoints[89])
  const river = open([at([-2.5, -11]), at([-5, -12.5]), at([-8, -9]), at([-11.5, -8]), at([-15, -5.5]), at([-19, -5])]) ?? ''
  const creek = open([at([-4, 15.5]), at([-7, 18]), at([-8, 20]), at([-11, 23]), at([-16, 24.5])]) ?? ''
  return <g>
    <defs><radialGradient id="tm-age" cx="50%" cy="48%" r="72%"><stop offset=".62" stopColor="#f3dfb3" stopOpacity="0" /><stop offset="1" stopColor="#d9b679" /></radialGradient></defs>
    <rect width={W} height={H} fill="#f3dfb3" />
    <rect width={W} height={H} fill="url(#tm-age)" />
    {/* the sea: two ripple rings round the coast and a few waves */}
    <path d={DEEP} fill="none" stroke={SEA_LINE} strokeWidth="3" strokeDasharray="10 14" strokeLinecap="round" opacity=".7" />
    <path d={SHALLOW} fill="none" stroke={SEA_LINE} strokeWidth="3.5" opacity=".8" />
    {[[120, 330], [90, 560], [150, 720], [820, 380], [790, 610], [840, 800], [640, 960], [250, 970], [700, 70], [170, 140]].map(([x, y], i) => <Wave key={i} x={x} y={y} />)}
    {/* the island */}
    <path d={COAST} fill={LAND} {...ink} strokeWidth={6} />
    <path d={SAND} fill="none" stroke={SEA_LINE} strokeWidth="3" strokeDasharray="3 11" strokeLinecap="round" />
    <path d={river} fill="none" stroke={DENIM} strokeWidth="9" strokeLinecap="round" opacity=".55" />
    <path d={creek} fill="none" stroke={DENIM} strokeWidth="7" strokeLinecap="round" opacity=".55" />
    {/* forest in the west and north, a few trees in the east */}
    {[[-14, -14], [-11, -16], [-13, -11], [-15, -18], [-9, -13], [-12, -21], [-6, -17], [-3, -20], [-8, -23], [-15, -2], [-12, 0], [-14, 3], [6, -14], [8, -19], [10, -12], [5, -24], [12, -4]].map(([x, z], i) => <Pine key={i} x={X(x)} y={Y(z)} s={i % 3 ? 1 : 1.2} />)}
    {[[-10, 6], [-6, 9], [5, 15], [14, 16], [8, 25], [-12, 12], [3, -5]].map(([x, z], i) => <Round key={i} x={X(x)} y={Y(z)} s={i % 2 ? .9 : 1.1} />)}
    {/* the way of the 90 days */}
    <path d={WAY} fill="none" stroke={RUST} strokeWidth="6" strokeDasharray="15 12" strokeLinecap="round" />
    {/* places along the way */}
    <House x={hx} y={hy - 4} s={1.35} />
    <g transform={`translate(${bx} ${by + 22})`}><path d="M-46 0H40M-46 0V16M-18 0V16M12 0V16M40 0V16" {...thin} /><path d="M-46 -8H40V0H-46Z" fill="#d9a766" {...thin} /></g>
    <g transform={`translate(${bx + 92} ${by + 46})`}><path d="M-30 0H30Q24 16 0 16Q-24 16 -30 0Z" fill="#c67c3d" {...thin} /><path d="M0 0V-44" {...thin} /><path d="M3 -42Q26 -24 4 -6Z" fill={LAND} {...thin} /></g>
    <g transform={`translate(${gx} ${gy})`}><path d="M0 18V-24" {...thin} /><path d="M-2 -22H26L34 -15L26 -8H-2Z" fill={HONEY} {...thin} /></g>
    <House x={sx - 6} y={sy} s={.95} roof="#c67c3d" /><House x={ux + 30} y={uy + 14} s={.85} />
    <Round x={px} y={py} s={1.3} /><g transform={`translate(${px + 34} ${py + 10})`}><path d="M-16 0H16M-12 0V10M12 0V10M-16 -8H16" {...thin} /></g>
    <g transform={`translate(${brx} ${bry})`}><path d="M-26 8Q0 -16 26 8" fill="none" {...ink} /><path d="M-20 3V12M-7 -3V9M7 -3V9M20 3V12" {...thin} /></g>
    {[[-14, -6], [0, 2], [14, -4]].map(([dx, dy], i) => <ellipse key={i} cx={stx + dx} cy={sty + dy} rx="9" ry="6" fill="#d8c3a0" {...thin} />)}
    <g transform={`translate(${lx} ${ly})`}><path d="M-24 14Q0 -10 24 14Z" fill={SAGE} {...thin} /><path d="M0 4V-28" {...thin} /><path d="M2 -27 24 -20 2 -13Z" fill={RUST} {...thin} /></g>
    <g transform={`translate(${cx - 30} ${cy + 6})`}><path d="M-14 10Q-16 -8 0 -12Q16 -8 14 10Z" fill={HONEY} {...thin} /><path d="M-6 8 -3 -8M0 9V-10M6 8 3 -8" {...thin} strokeWidth={2.5} /></g>
    <g transform={`translate(${tx + 6} ${ty - 6})`}>
      <path d="M-40 -46-14 -52M40 -46 14 -52M-44 -30-16 -40M44 -30 16 -40" stroke={HONEY_LOW} strokeWidth="5" strokeLinecap="round" />
      <path d="M-14 26 -9 -38H9L14 26Z" fill={LAND} {...thin} /><path d="M-12 4H12L13 15H-13ZM-10 -22H10L11 -10H-11Z" fill={RUST} {...thin} strokeWidth={2.5} />
      <path d="M-11 -38H11V-50H-11Z" fill={HONEY} {...thin} /><path d="M-14 -50 0 -62 14 -50Z" fill={INK} />
    </g>
    {/* day stones every ten days */}
    {[10, 20, 30, 40, 50, 60, 70, 80].map(d => { const [x, y] = at(dayPoints[d - 1]); return <g key={d}><circle cx={x} cy={y} r="21" fill={LAND} {...thin} /><text x={x} y={y + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={INK} fontFamily="Grandstander, Nunito, sans-serif">{d}</text></g> })}
    {/* the X */}
    <g transform={`translate(${xx} ${xy})`}><path d="M-24 -24 24 24M24 -24 -24 24" stroke={INK} strokeWidth="17" strokeLinecap="round" /><path d="M-24 -24 24 24M24 -24 -24 24" stroke={RUST} strokeWidth="9" strokeLinecap="round" /></g>
    {/* compass and title */}
    <g transform="translate(790 150)">
      <circle r="52" fill="none" stroke={SEA_LINE} strokeWidth="3" strokeDasharray="4 9" />
      <path d="M0 -64 13 -13 64 0 13 13 0 64 -13 13 -64 0 -13 -13Z" fill={LAND} {...thin} /><path d="M0 -64 13 -13 0 0 -13 -13Z" fill={RUST} {...thin} />
      <circle r="7" fill={HONEY} {...thin} /><text y="-74" textAnchor="middle" fontSize="28" fontWeight="800" fill={INK} fontFamily="Grandstander, Nunito, sans-serif">N</text>
    </g>
    <g transform="translate(150 900) rotate(-4)">
      <path d="M-120 -30H120L106 0 120 30H-120L-106 0Z" fill={LAND} {...ink} />
      <text y="11" textAnchor="middle" fontSize="31" fontWeight="800" fill={INK} fontFamily="Grandstander, Nunito, sans-serif">{L('Schatzkarte', 'Bản đồ kho báu', 'Treasure map')}</text>
    </g>
    <rect x="14" y="14" width={W - 28} height={H - 28} rx="22" fill="none" {...ink} strokeWidth={4} />
  </g>
}

/** The corner of the finished map with the lighthouse and the X, for the postcard. */
export function TreasureCrop() {
  const [x, y] = at(dayPoints[89]), w = 560, h = 315
  const left = Math.min(W - w, Math.max(0, x - w / 2)), top = Math.min(H - h, Math.max(0, y - h * .42))
  return <svg viewBox={`${left} ${top} ${w} ${h}`} aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}><MapArt /></svg>
}

const box = (i: number) => ({ x: i % MAP_COLS * CELL - 32, y: Math.floor(i / MAP_COLS) * CELL - 32 })

/** One piece on its own, in full colour, as it is handed over. */
export function MapPiece({ day, className = '' }: { day: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, ''), i = PIECE_OF_DAY[day - 1], { x, y } = box(i)
  return <svg className={className} viewBox={`${x} ${y} 164 164`} aria-hidden="true">
    <defs><clipPath id={`${id}-one`}><path d={shapes[i]} /></clipPath></defs>
    <g clipPath={`url(#${id}-one)`}><MapArt /></g>
    <path d={shapes[i]} fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
  </svg>
}

/** The board: the faint map, the pieces brought so far in full colour, and seams round the ones still missing.
    `coming`: the day whose piece is flying in right now (from below the board to its place); `onLanded` follows.
    `landed`: the day whose piece just arrived, for a short glow round it. */
export function TreasureMap({ days, coming, onLanded, landed, here, className = '' }: { days: number[]; coming?: number; onLanded?: (day: number) => void; landed?: number; here?: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const have = new Set(days.filter(d => d >= 1 && d <= MAP_PIECES).map(d => PIECE_OF_DAY[d - 1]))
  const done = have.size === MAP_PIECES
  const piece = coming ? PIECE_OF_DAY[coming - 1] : undefined
  const glow = landed ? PIECE_OF_DAY[landed - 1] : undefined
  const place = (i: number) => ({ left: `${box(i).x / W * 100}%`, top: `${box(i).y / H * 100}%`, width: `${164 / W * 100}%` })
  return <div className={`tm ${done ? 'is-done' : ''} ${className}`}>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={L(`Schatzkarte, ${have.size} von ${MAP_PIECES} Teilen`, `Bản đồ kho báu, ${have.size}/${MAP_PIECES} mảnh`, `Treasure map, ${have.size} of ${MAP_PIECES} pieces`)}>
      <defs>
        <filter id={`${id}-pale`}><feColorMatrix type="saturate" values=".15" /></filter>
        <g id={`${id}-art`}><MapArt /></g>
        <clipPath id={`${id}-have`}>{[...have].map(i => <path key={i} d={shapes[i]} />)}</clipPath>
      </defs>
      {!done && <rect width={W} height={H} fill="#f6e8c8" />}
      <use href={`#${id}-art`} opacity={done ? 1 : .34} filter={done ? undefined : `url(#${id}-pale)`} />
      {!done && <>
        <use href={`#${id}-art`} clipPath={`url(#${id}-have)`} />
        {shapes.map((d, i) => have.has(i) ? null : <path key={i} d={d} className="tm-seam" />)}
      </>}
    </svg>
    {here && here <= MAP_PIECES && <img className="tm-here" src={pose('face')} alt="" style={{ left: `${at(dayPoints[here - 1])[0] / W * 100}%`, top: `${at(dayPoints[here - 1])[1] / H * 100}%` }} />}
    {glow !== undefined && <svg key={`g${landed}`} className="tm-glow" viewBox={`${box(glow).x} ${box(glow).y} 164 164`} style={place(glow)} aria-hidden="true">
      <path d={shapes[glow]} fill="none" stroke={HONEY} strokeWidth="14" strokeLinejoin="round" />
      <path d={shapes[glow]} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </svg>}
    {piece !== undefined && <svg key={coming} className="tm-fly" viewBox={`${box(piece).x} ${box(piece).y} 164 164`} aria-hidden="true"
      style={{ ...place(piece), '--fx': `${(W / 2 - center(piece)[0]) / 164 * 100}%`, '--fy': `${(H + 70 - center(piece)[1]) / 164 * 100}%` } as CSSProperties}
      onAnimationEnd={() => onLanded?.(coming!)}>
      <defs><clipPath id={`${id}-one`}><path d={shapes[piece]} /></clipPath></defs>
      <use href={`#${id}-art`} clipPath={`url(#${id}-one)`} />
      <path d={shapes[piece]} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </svg>}
  </div>
}
