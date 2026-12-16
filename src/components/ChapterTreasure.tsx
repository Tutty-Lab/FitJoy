import { readPuzzle } from '../lib/puzzle'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { chapterFor } from '../data/story'
import PuzzleBoard, { phaseOf, filledForPhase, PIECES_PER_PHASE } from './PuzzleBoard'
import { useCompleted } from '../lib/progress'
import { loadProfile, saveProfile } from '../lib/profile'
import { playGameSound } from '../lib/gameAudio'
import { lang, L } from '../lib/i18n'

// Shown when every day of a chapter is complete: Vestibu's treasure chest reveals
// the chapter's closing scene and the discoveries collected along the way.
export default function ChapterTreasure({ chapter, onClose }: { chapter: number; onClose: () => void }) {
  const navigate = useNavigate()
  const origin = useLocation().pathname
  const { completed } = useCompleted()
  const info = chapterFor(chapter * 10 + 1)
  const already = (loadProfile()?.treasures ?? []).includes(chapter)
  const [open, setOpen] = useState(already)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    const els = [document.documentElement, document.body], o = els.map(e => e.style.overflow)
    els.forEach(e => { e.style.overflow = 'hidden' })
    return () => els.forEach((e, i) => { e.style.overflow = o[i] })
  }, [])
  const close = () => { setClosing(true); setTimeout(onClose, 300) }
  const reveal = () => {
    if (open) return
    setOpen(true)
    if (loadProfile()?.chime ?? true) { playGameSound('success'); playGameSound('sparkle') }
    const p = loadProfile()
    saveProfile({ treasures: [...new Set([...(p?.treasures ?? []), chapter])] })
  }

  return createPortal(<div className={`streak-backdrop treasure-v2 ${closing ? 'closing' : ''}`}>
    <div className="streak-sheet treasure-page" role="dialog" aria-label={L('Schatztruhe', 'Rương kho báu')}>
      <button type="button" className="ladder-x treasure-xbtn" aria-label={L('Schließen', 'Đóng')} onClick={close}><X size={26} strokeWidth={2.6} /></button>

      <div className="treasure-hero">
        <p className="treasure-eyebrow">{L(`Kapitel ${chapter + 1} · abgeschlossen`, `Chương ${chapter + 1} · đã hoàn thành`, `Chapter ${chapter+1} complete`)}</p>
        <h1 className="treasure-heading">{info.title[lang]}</h1>
        <button type="button" className={`treasure-chest2 ${open ? 'is-open' : 'ready'}`} onClick={reveal} disabled={open}
          aria-label={open ? L('Schatz', 'Kho báu') : L('Truhe öffnen', 'Mở rương')}>
          {open && <span className="treasure-rays" aria-hidden />}
          <img src={`${import.meta.env.BASE_URL}rewards/bonus-chest-${open ? 'open' : 'closed'}.webp`} alt="" draggable={false} />
          {!open && <span className="treasure-tap-dot" aria-hidden>?</span>}
        </button>
      </div>

      <div className="treasure-body">
        {!open
          ? <>
            <p className="treasure-hint">{L('Tippe auf die Truhe, um deinen Schatz zu sehen.', 'Chạm vào rương để xem phần thưởng của bạn.')}</p>
            <button type="button" className="treasure-cta" onClick={reveal}>{L('Truhe öffnen', 'Mở rương')}</button>
          </>
          : (() => {
            const phase = phaseOf(chapter)
            const filled = filledForPhase(phase, completed)
            const { placed } = readPuzzle(phase)
            const complete = placed.length === PIECES_PER_PHASE
            return <>
              <p className="treasure-piece-kicker">{complete
                ? L('Bild vollständig!', 'Bức tranh hoàn chỉnh!')
                : L(`${filled}/${PIECES_PER_PHASE} Teile freigeschaltet`, `Đã mở ${filled}/${PIECES_PER_PHASE} mảnh`, `${filled}/${PIECES_PER_PHASE} pieces unlocked`)}</p>
              <div className={`puzzle-frame ${complete ? 'is-complete' : ''}`}>
                <PuzzleBoard phase={phase} placed={placed} />
              </div>
              <p className="treasure-ending">{info.ending[lang]}</p>
              <button type="button" className="treasure-link" onClick={() => { setClosing(true); setTimeout(() => navigate('/collection', { state: { from: origin } }), 260) }}>{L('Zum Puzzle', 'Đến bàn ghép tranh')} →</button>
              <button type="button" className="treasure-cta done" onClick={close}>{L('Weiter', 'Tiếp tục')}</button>
            </>
          })()}
      </div>
    </div>
  </div>, document.body)
}
