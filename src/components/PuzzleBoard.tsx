// A phase picture assembled from a 3x3 jigsaw. Each chapter in the phase unlocks
// one row of three interlocking pieces; three chapters complete the picture.
const PHASE_DAY = [30, 60, 90] // representative scene for each phase
const COLS = 3, ROWS = 3, CELL = 100, R = 16

export const phaseOf = (chapter: number) => Math.floor(chapter / 3)
export const pieceOf = (chapter: number) => chapter % 3
export const PIECES_PER_PHASE = 3
export function piecesGot(phase: number, treasures: number[] = []): Set<number> {
  return new Set(treasures.filter(c => phaseOf(c) === phase).map(pieceOf))
}

// Fixed, interlocking tab signs for every interior seam (alternating for a natural look).
function seams() {
  const v = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS - 1 }, (_, c) => ((r + c) % 2 ? 1 : -1)))
  const h = Array.from({ length: ROWS - 1 }, (_, r) => Array.from({ length: COLS }, (_, c) => ((r + c) % 2 ? 1 : -1)))
  return { v, h }
}
// One edge from (x0,y0) to (x1,y1): a straight line on the border, or a semicircular
// knob in the middle on an interior seam. Adjacent pieces trace the same seam in
// opposite directions, so one gets a tab and the other a matching socket.
// `rev` flips the arc sweep when the edge is traced against its canonical
// direction (bottom edge runs right->left, left edge runs bottom->top), so the
// two pieces sharing a seam draw the identical arc — one tab, one socket.
function edge(x0: number, y0: number, x1: number, y1: number, bulge: number, rev: boolean) {
  if (!bulge) return `L${x1} ${y1} `
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len
  const m1x = x0 + ux * (len / 2 - R), m1y = y0 + uy * (len / 2 - R)
  const m2x = x0 + ux * (len / 2 + R), m2y = y0 + uy * (len / 2 + R)
  const sweep = (bulge > 0) !== rev ? 1 : 0
  return `L${m1x} ${m1y} A${R} ${R} 0 0 ${sweep} ${m2x} ${m2y} L${x1} ${y1} `
}
function piecePath(r: number, c: number, s: ReturnType<typeof seams>) {
  const x = c * CELL, y = r * CELL
  let p = `M${x} ${y} `
  p += edge(x, y, x + CELL, y, r > 0 ? s.h[r - 1][c] : 0, false)                   // top (L->R)
  p += edge(x + CELL, y, x + CELL, y + CELL, c < COLS - 1 ? s.v[r][c] : 0, false)  // right (T->B)
  p += edge(x + CELL, y + CELL, x, y + CELL, r < ROWS - 1 ? s.h[r][c] : 0, true)   // bottom (R->L)
  p += edge(x, y + CELL, x, y, c > 0 ? s.v[r][c - 1] : 0, true)                    // left (B->T)
  return p + 'Z'
}

export default function PuzzleBoard({ phase, treasures, justPlaced = null }: { phase: number; treasures: number[]; justPlaced?: number | null }) {
  const img = `${import.meta.env.BASE_URL}story/day${PHASE_DAY[phase]}.webp`
  const got = piecesGot(phase, treasures)
  const s = seams()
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
