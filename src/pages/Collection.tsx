import PuzzleBoard, { piecesGot, PIECES_PER_PHASE } from '../components/PuzzleBoard'
import { regions } from '../data/story'
import { loadProfile } from '../lib/profile'
import { lang, L } from '../lib/i18n'

export default function Collection() {
  const treasures = loadProfile()?.treasures ?? []
  const totalDone = [0, 1, 2].filter(p => piecesGot(p, treasures).size >= PIECES_PER_PHASE).length
  return <div className="collection">
    <div className="collection-top">
      <h1 className="collection-title">{L('Bildersammlung', 'Bộ sưu tập tranh')}</h1>
      <span className="collection-count">{totalDone}/3</span>
    </div>

    {[0, 1, 2].map(phase => {
      const region = regions[phase]
      const got = piecesGot(phase, treasures).size
      const done = got >= PIECES_PER_PHASE
      return <div key={phase} className="collection-card">
        <div className="collection-head">
          <b className="collection-region">{region.name[lang]}</b>
          {done
            ? <span className="collection-badge">✓</span>
            : <span className="collection-prog">{got}/{PIECES_PER_PHASE}</span>}
        </div>
        <PuzzleBoard phase={phase} treasures={treasures} />
      </div>
    })}
    <div className="h-6" />
  </div>
}
