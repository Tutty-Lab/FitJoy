// A phase picture (a 16:9 story scene) assembled from 3 column pieces — one per
// chapter in the phase. A piece is earned when that chapter's treasure is opened.
const PHASE_DAY = [30, 60, 90] // representative scene for each phase

export const phaseOf = (chapter: number) => Math.floor(chapter / 3)
export const pieceOf = (chapter: number) => chapter % 3
export const PIECES_PER_PHASE = 3
export function piecesGot(phase: number, treasures: number[] = []): Set<number> {
  return new Set(treasures.filter(c => phaseOf(c) === phase).map(pieceOf))
}

export default function PuzzleBoard({ phase, treasures, justPlaced = null }: { phase: number; treasures: number[]; justPlaced?: number | null }) {
  const img = `${import.meta.env.BASE_URL}story/day${PHASE_DAY[phase]}.webp`
  const got = piecesGot(phase, treasures)
  return <div className="puzzle-board">
    {[0, 1, 2].map(i => {
      const have = got.has(i)
      return <div key={i}
        className={`puzzle-cell ${have ? 'filled' : 'empty'} ${justPlaced === i ? 'just-placed' : ''}`}
        style={have ? { backgroundImage: `url(${img})`, backgroundSize: '300% 100%', backgroundPosition: `${i * 50}% 50%` } : undefined}>
        {!have && <span className="puzzle-q" aria-hidden>🧩</span>}
      </div>
    })}
  </div>
}
