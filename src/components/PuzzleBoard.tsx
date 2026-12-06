import { line, curveBasis } from 'd3-shape'

// A phase picture assembled from a 3x3 jigsaw. Each chapter in the phase unlocks
// one row of three interlocking pieces; three chapters complete the picture.
// Piece outlines are drawn with d3-shape's curveBasis spline through the classic
// jigsaw control points, so tabs have the familiar narrow-neck / round-bulb shape.
const PHASE_DAY = [30, 60, 90] // representative scene for each phase
const COLS = 3, ROWS = 3, CELL = 100

export const phaseOf = (chapter: number) => Math.floor(chapter / 3)
export const pieceOf = (chapter: number) => chapter % 3
export const PIECES_PER_PHASE = 3
export function piecesGot(phase: number, treasures: number[] = []): Set<number> {
  return new Set(treasures.filter(c => phaseOf(c) === phase).map(pieceOf))
}

type Pt = [number, number]
const spline = line().curve(curveBasis)
// Classic jigsaw tab control points along a unit edge: u = distance along the
// edge (0..1), v = perpendicular bulge. The non-monotonic u values form the neck.
const TAB: Pt[] = [[0, 0], [0.565, -0.05], [0.25, 0.32], [0.75, 0.32], [0.435, -0.05], [1, 0]]

// Absolute points for a seam from A to B with perpendicular unit `perp`, bulge `sign`.
function seamPoints(ax: number, ay: number, bx: number, by: number, perp: Pt, sign: number): Pt[] {
  const dx = bx - ax, dy = by - ay
  return TAB.map(([u, v]) => [ax + dx * u + perp[0] * v * CELL * sign, ay + dy * u + perp[1] * v * CELL * sign] as Pt)
}
// curveBasis does not pass through its endpoints; repeating them clamps the
// spline to the exact corners so adjacent edges meet cleanly.
const clamp = (p: Pt[]): Pt[] => [p[0], p[0], ...p, p[p.length - 1], p[p.length - 1]]

function buildSeams() {
  // Interior seam bulge signs, alternating for a natural interlocking look.
  const sv = (r: number, c: number) => ((r + c) % 2 ? 1 : -1)
  const sh = (r: number, c: number) => ((r + c) % 2 ? -1 : 1)
  // Horizontal seams hSeam[r][c]: between row r and r+1, left->right, perp +y.
  const hSeam: Pt[][][] = []
  for (let r = 0; r < ROWS - 1; r++) { hSeam[r] = []; for (let c = 0; c < COLS; c++) hSeam[r][c] = seamPoints(c * CELL, (r + 1) * CELL, (c + 1) * CELL, (r + 1) * CELL, [0, 1], sh(r, c)) }
  // Vertical seams vSeam[c][r]: between col c and c+1, top->bottom, perp +x.
  const vSeam: Pt[][][] = []
  for (let c = 0; c < COLS - 1; c++) { vSeam[c] = []; for (let r = 0; r < ROWS; r++) vSeam[c][r] = seamPoints((c + 1) * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL, [1, 0], sv(r, c)) }
  return { hSeam, vSeam }
}

function edgeD(pts: Pt[], first: boolean) {
  const d = spline(pts.length > 2 ? clamp(pts) : pts) ?? ''
  return first ? d : d.replace(/^M[-\d.,\se]+/, '')
}
function piecePath(r: number, c: number, s: ReturnType<typeof buildSeams>) {
  const x = c * CELL, y = r * CELL
  const corners: Record<string, Pt> = { tl: [x, y], tr: [x + CELL, y], br: [x + CELL, y + CELL], bl: [x, y + CELL] }
  const top: Pt[] = r > 0 ? s.hSeam[r - 1][c] : [corners.tl, corners.tr]
  const right: Pt[] = c < COLS - 1 ? s.vSeam[c][r] : [corners.tr, corners.br]
  const bottom: Pt[] = r < ROWS - 1 ? [...s.hSeam[r][c]].reverse() : [corners.br, corners.bl]
  const left: Pt[] = c > 0 ? [...s.vSeam[c - 1][r]].reverse() : [corners.bl, corners.tl]
  return edgeD(top, true) + edgeD(right, false) + edgeD(bottom, false) + edgeD(left, false) + 'Z'
}

export default function PuzzleBoard({ phase, treasures, justPlaced = null }: { phase: number; treasures: number[]; justPlaced?: number | null }) {
  const img = `${import.meta.env.BASE_URL}story/day${PHASE_DAY[phase]}.webp`
  const got = piecesGot(phase, treasures)
  const s = buildSeams()
  const pieces = []
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    pieces.push({ r, c, d: piecePath(r, c, s), id: `jig-${phase}-${r}-${c}`, have: got.has(r), placed: justPlaced === r })
  }
  return <div className="puzzle-board">
    <svg viewBox="0 0 300 300" className="jig-svg">
      <defs>{pieces.map(p => <clipPath key={p.id} id={p.id}><path d={p.d} /></clipPath>)}</defs>
      {pieces.map(p => p.have
        ? <g key={`${p.r}-${p.c}`} className={`jig-piece ${p.placed ? 'just-placed' : ''}`} style={p.placed ? { animationDelay: `${p.c * 0.12}s` } : undefined}>
            <image href={img} x="0" y="0" width="300" height="300" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${p.id})`} />
            <path d={p.d} className="jig-seam" />
          </g>
        : <path key={`${p.r}-${p.c}`} d={p.d} className="jig-empty" />)}
    </svg>
  </div>
}
