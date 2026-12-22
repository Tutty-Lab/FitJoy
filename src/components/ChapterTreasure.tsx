import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { GoldButton } from './Adventure'
import { InkLetter, InkShell } from './inkIcons'
import { VestibuMotion } from './VestibuMotion'
import { chapterFor } from '../data/story'
import { DayPicture } from './DayPicture'
import { MAP_PIECES, TreasureMap } from './TreasureMap'
import { CodeRow, CodeSign } from './CodeSigns'
import { signsFound } from '../lib/balanceCode'
import { mapPlaced, mapWaiting } from '../lib/treasureMap'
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
    chapter's last day, its closing words and, as its stamp, one sign of the balance code. Below it, the signs so far
    (they open the chest at the end, pages/Treasure.tsx) and how far the treasure map has come. */
/** The drawn day whose scene fits the card of each chapter: boat, leaf, forest, tree house, brook, small lights, coast, lantern, lighthouse. */
const SCENES = [25, 46, 14, 49, 42, 56, 70, 74, 88]

export default function ChapterTreasure({ chapter, onClose }: { chapter: number; onClose: () => void }) {
  const navigate = useNavigate()
  const origin = useLocation().pathname
  const { completed } = useCompleted()
  const info = chapterFor(chapter * 10 + 1)
  const [already] = useState(() => (loadProfile()?.treasures ?? []).includes(chapter)) // as it was when the page came up: opening the envelope saves it
  const [opening, setOpening] = useState(already)
  const [open, setOpen] = useState(already)
  const [closing, setClosing] = useState(false)
  const signs = [...new Set([...signsFound(completed), chapter])]
  const placed = mapPlaced(), waiting = mapWaiting(completed, placed).length
  useEffect(() => {
    const els = [document.documentElement, document.body], o = els.map(e => e.style.overflow)
    els.forEach(e => { e.style.overflow = 'hidden' })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', key)
    return () => { els.forEach((e, i) => { e.style.overflow = o[i] }); window.removeEventListener('keydown', key) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => { // the new sign flies from the stamp into its place in the code
    if (!open || already || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return
    let sign: SVGElement | undefined
    const t = setTimeout(() => {
      const stamp = page.current?.querySelector<SVGElement>('.ct-stamp svg'), slot = page.current?.querySelector('.code-row .is-fresh')
      if (!stamp || !slot) return
      const a = stamp.getBoundingClientRect(), b = slot.getBoundingClientRect(), x = b.x + b.width / 2 - a.x - a.width / 2, y = b.y + b.height / 2 - a.y - a.height / 2, size = b.width / a.width
      sign = stamp.cloneNode(true) as SVGElement
      Object.assign(sign.style, { position: 'fixed', left: `${a.x}px`, top: `${a.y}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: '90', pointerEvents: 'none' })
      document.body.append(sign)
      sign.animate([{ transform: 'none' }, { transform: `translate(${x * .3}px,${y * .3 - 46}px) scale(1.7) rotate(-14deg)`, offset: .4 }, { transform: `translate(${x}px,${y}px) scale(${size})` }], { duration: 760, easing: 'cubic-bezier(.45,0,.4,1)' }).onfinish = () => sign?.remove()
    }, 820)
    return () => { clearTimeout(t); sign?.remove() }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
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

  return createPortal(<div ref={page} className={`adv-page is-flow is-ink ct ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={L('Postkarte', 'Thiệp', 'Postcard')}>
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
          <figure><DayPicture day={SCENES[chapter]} crop="wide" /></figure>
          <span className="ct-stamp" aria-hidden="true"><CodeSign n={chapter} /></span>
          <p className="ct-note">{info.ending[lang]}</p>
        </article>
        <section className="ct-code"><b>{L('Dein Code', 'Mật mã của bạn', 'Your code')}<small>{signs.length === 9 ? L('alle 9 Zeichen gefunden', 'đủ cả 9 ký hiệu', 'all 9 signs found') : L(`${signs.length} von 9 Zeichen`, `${signs.length}/9 ký hiệu`, `${signs.length} of 9 signs`)}</small></b>
          <CodeRow found={signs} fresh={already ? undefined : chapter} /></section>
        <button type="button" className="ct-puzzle" onClick={toPuzzle}>
          <span className="gm-pic is-map" aria-hidden="true"><TreasureMap days={placed} /></span>
          <b>{L('Schatzkarte', 'Bản đồ kho báu', 'Treasure map')}
            <span className="gm-count">{placed.length === MAP_PIECES ? L('Die Karte ist ganz!', 'Đủ 90 mảnh rồi!', 'The map is whole!')
              : <><span className="gm-bar" aria-hidden="true"><i style={{ width: `${placed.length / MAP_PIECES * 100}%` }} /><em style={{ width: `${waiting / MAP_PIECES * 100}%` }} /></span>{placed.length}/{MAP_PIECES}{waiting > 0 && L(` · ${waiting} warten`, ` · ${waiting} mảnh chờ`, ` · ${waiting} waiting`)}</>}</span>
          </b>
          <i className="st-go" aria-hidden="true" />
        </button>
        <footer className="ct-foot"><GoldButton next onClick={close}>{L('Weiter', 'Tiếp tục', 'Continue')}</GoldButton></footer>
      </>}
    </div>
  </div>, document.body)
}
