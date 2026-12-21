import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { GoldButton } from './Adventure'
import { InkLetter, InkShell } from './inkIcons'
import { VestibuMotion } from './VestibuMotion'
import { chapterFor } from '../data/story'
import { dayArt } from '../data/dayArt'
import { phaseOf, filledForPhase, picture, puzzleTitle, PIECES_PER_PHASE } from './PuzzleBoard'
import { readPuzzle } from '../lib/puzzle'
import { useCompleted } from '../lib/progress'
import { loadProfile, saveProfile } from '../lib/profile'
import { playGameSound } from '../lib/gameAudio'
import { lang, L } from '../lib/i18n'
import '../pages/settings.css'
import '../pages/collection.css'
import './chapter-postcard.css'

/** The envelope drawn in ink; its flap folds up when the postcard comes out. The seal is the shell stamp of the story. */
function Envelope({ opening }: { opening: boolean }) {
  const ink = { stroke: '#50200a', strokeWidth: 3.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
  return <svg className={`ct-env ${opening ? 'is-opening' : ''}`} viewBox="0 0 260 180" aria-hidden="true">
    <path d="M14 30Q14 20 24 20H236Q246 20 246 30V160Q246 170 236 170H24Q14 170 14 160Z" fill="#fff0cb" {...ink} />
    <path d="M17 166 112 96M243 166 148 96" {...ink} strokeWidth={3} />
    <g className="ct-flap">
      <path d="M19 22H241L138 103Q130 109 122 103Z" fill="#fffaf0" {...ink} />
      <g transform="translate(104 78) scale(1.08)"><InkShell width="48" height="48" /></g>
    </g>
  </svg>
}

/** When every day of a chapter is done, the mailbox holds a postcard, as in the story: the client's picture of the
    chapter's last day, its closing words and the shell stamp. Below it, how far the puzzle of this part has come. */
export default function ChapterTreasure({ chapter, onClose }: { chapter: number; onClose: () => void }) {
  const navigate = useNavigate()
  const origin = useLocation().pathname
  const { completed } = useCompleted()
  const info = chapterFor(chapter * 10 + 1)
  const already = (loadProfile()?.treasures ?? []).includes(chapter)
  const [opening, setOpening] = useState(already)
  const [open, setOpen] = useState(already)
  const [closing, setClosing] = useState(false)
  const phase = phaseOf(chapter), filled = filledForPhase(phase, completed), { placed } = readPuzzle(phase)
  useEffect(() => {
    const els = [document.documentElement, document.body], o = els.map(e => e.style.overflow)
    els.forEach(e => { e.style.overflow = 'hidden' })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', key)
    return () => { els.forEach((e, i) => { e.style.overflow = o[i] }); window.removeEventListener('keydown', key) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => { setClosing(true); setTimeout(onClose, 260) }
  const reveal = () => {
    if (opening) return
    setOpening(true)
    if (loadProfile()?.chime ?? true) { playGameSound('success'); playGameSound('sparkle') }
    const p = loadProfile()
    saveProfile({ treasures: [...new Set([...(p?.treasures ?? []), chapter])] })
    setTimeout(() => setOpen(true), 520)
  }
  const toPuzzle = () => { setClosing(true); setTimeout(() => navigate('/collection', { state: { from: origin } }), 240) }

  return createPortal(<div className={`adv-page is-flow is-ink ct ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Postkarte', 'Thiệp', 'Postcard')}>
    <div className="adv-col">
      <header className="ct-top">
        <button type="button" className="adv-sq ct-x" aria-label={L('Schließen', 'Đóng', 'Close')} onClick={close}><X size={24} strokeWidth={3} /></button>
        <p className="ct-tag">{L(`Kapitel ${chapter + 1} geschafft!`, `Xong chương ${chapter + 1}!`, `Chapter ${chapter + 1} done!`)}</p>
        <i className="ct-gap" />
      </header>
      <h1>{info.title[lang]}</h1>

      {!open ? <>
        <button type="button" className="ct-stage" onClick={reveal} aria-label={L('Postkarte öffnen', 'Mở thiệp', 'Open the postcard')}>
          <Envelope opening={opening} />
          <span className="ct-vestibu"><VestibuMotion act="show" /></span>
        </button>
        <p className="ct-say">{L('Zehn Tage geschafft! Im Briefkasten liegt *eine Postkarte* für dich.', 'Bạn đã tập đủ 10 ngày! Trong hộp thư có *một tấm thiệp* gửi bạn.', 'Ten days done! There’s *a postcard* for you in the mailbox.').split('*').map((t, i) => i % 2 ? <mark key={i}>{t}</mark> : t)}</p>
        <footer className="ct-foot"><GoldButton art={<InkLetter />} onClick={reveal} disabled={opening}>{L('Postkarte öffnen', 'Mở thiệp', 'Open the postcard')}</GoldButton></footer>
      </> : <>
        <article className={`ct-card ${already ? '' : 'is-new'}`}>
          <figure><img src={dayArt(Math.min(90, chapter * 10 + 10))} alt="" /></figure>
          <span className="ct-stamp" aria-hidden="true"><InkShell /></span>
          <p className="ct-note">{info.ending[lang]}</p>
        </article>
        <button type="button" className="ct-puzzle" onClick={toPuzzle}>
          <span className="gm-pic"><img src={picture(phase)} alt="" /></span>
          <b>{L('Puzzle', 'Tranh ghép', 'Puzzle')} · {puzzleTitle(phase)}
            <span className="gm-count">{placed.length === PIECES_PER_PHASE ? L('Bild vollständig!', 'Đã ghép xong!', 'Complete!')
              : <><span className="gm-bar" aria-hidden="true"><i style={{ width: `${placed.length / PIECES_PER_PHASE * 100}%` }} /><em style={{ width: `${Math.max(0, filled - placed.length) / PIECES_PER_PHASE * 100}%` }} /></span>{L(`${filled}/${PIECES_PER_PHASE} offen`, `Đã mở ${filled}/${PIECES_PER_PHASE}`, `${filled}/${PIECES_PER_PHASE} open`)}</>}</span>
          </b>
          <i className="st-go" aria-hidden="true" />
        </button>
        <footer className="ct-foot"><GoldButton next onClick={close}>{L('Weiter', 'Tiếp tục', 'Continue')}</GoldButton></footer>
      </>}
    </div>
  </div>, document.body)
}
