import PuzzleBoard, { piecesGot, PIECES_PER_PHASE } from '../components/PuzzleBoard'
import { regions } from '../data/story'
import { loadProfile } from '../lib/profile'
import { lang, L } from '../lib/i18n'

export default function Collection() {
  const treasures = loadProfile()?.treasures ?? []
  const totalDone = [0, 1, 2].filter(p => piecesGot(p, treasures).size >= PIECES_PER_PHASE).length
  return <div className="collection">
    <h1 className="collection-title">{L('Meine Bildersammlung', 'Bộ sưu tập tranh')}</h1>
    <p className="collection-intro">{L('Jedes abgeschlossene Kapitel schenkt dir ein Puzzleteil. Drei Teile ergeben ein Bild.', 'Mỗi chương hoàn thành tặng bạn một mảnh ghép. Đủ ba mảnh là một bức tranh.')}</p>
    <p className="collection-count">{L(`${totalDone} von 3 Bildern vollständig`, `${totalDone}/3 bức tranh đã hoàn chỉnh`)}</p>

    {[0, 1, 2].map(phase => {
      const region = regions[phase]
      const got = piecesGot(phase, treasures).size
      const done = got >= PIECES_PER_PHASE
      return <div key={phase} className={`collection-card ${done ? 'is-done' : ''}`}>
        <div className="collection-head">
          <div>
            <p className="collection-phase">{L(`Phase ${phase + 1}`, `Chặng ${phase + 1}`)}</p>
            <b className="collection-region">{region.name[lang]}</b>
          </div>
          {done
            ? <span className="collection-badge">✓ {L('Fertig', 'Hoàn thành')}</span>
            : <span className="collection-prog">{got}/{PIECES_PER_PHASE}</span>}
        </div>
        <PuzzleBoard phase={phase} treasures={treasures} />
      </div>
    })}
    <div className="h-6" />
  </div>
}
