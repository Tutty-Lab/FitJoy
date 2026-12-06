import { useEffect, useState } from 'react'
import { chapterFor } from '../data/story'
import { loadProfile, saveProfile } from '../lib/profile'
import { playGameSound } from '../lib/gameAudio'
import { lang, L } from '../lib/i18n'

// Shown when every day of a chapter is complete: Vestibu's treasure chest reveals
// the chapter's closing scene and the discoveries collected along the way.
export default function ChapterTreasure({ chapter, onClose }: { chapter: number; onClose: () => void }) {
  const info = chapterFor(chapter * 10 + 1)
  const already = (loadProfile()?.treasures ?? []).includes(chapter)
  const [open, setOpen] = useState(already)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    const els = [document.documentElement, document.body], o = els.map(e => e.style.overflow)
    els.forEach(e => { e.style.overflow = 'hidden' })
    return () => els.forEach((e, i) => { e.style.overflow = o[i] })
  }, [])
  const close = () => { setClosing(true); setTimeout(onClose, 260) }
  const reveal = () => {
    if (open) return
    setOpen(true)
    if (loadProfile()?.chime ?? true) { playGameSound('success'); playGameSound('sparkle') }
    const p = loadProfile()
    saveProfile({ treasures: [...new Set([...(p?.treasures ?? []), chapter])] })
  }
  return <div className={`treasure-backdrop ${closing ? 'closing' : ''}`} onClick={close}>
    <div className="treasure-sheet" onClick={e => e.stopPropagation()} role="dialog" aria-label={L('Schatztruhe', 'Rương kho báu')}>
      <button type="button" className="treasure-x" aria-label={L('Schließen', 'Đóng')} onClick={close}>✕</button>
      <p className="treasure-ch">{L(`Kapitel ${chapter + 1} · abgeschlossen`, `Chương ${chapter + 1} · đã hoàn thành`)}</p>
      <h2 className="treasure-title">{info.title[lang]}</h2>

      <button type="button" className={`treasure-chest ${open ? 'is-open' : ''}`} onClick={reveal} disabled={open}
        aria-label={open ? L('Schatz', 'Kho báu') : L('Truhe öffnen', 'Mở rương')}>
        <img src={`${import.meta.env.BASE_URL}rewards/chest-${open ? 'open' : 'closed'}.webp`} alt="" draggable={false} />
        {open && <span className="treasure-glow" aria-hidden />}
      </button>

      {!open
        ? <button type="button" className="treasure-btn" onClick={reveal}>{L('Truhe öffnen 🎁', 'Mở rương 🎁')}</button>
        : <>
          <p className="treasure-ending">{info.ending[lang]}</p>
          <div className="treasure-list">
            <p className="treasure-list-head">{L('Deine Entdeckungen', 'Những khám phá của bạn')}</p>
            <div className="treasure-chips">
              {info.discoveries.map((d, i) => <span key={i} className="treasure-chip">✦ {d[lang]}</span>)}
            </div>
          </div>
          <button type="button" className="treasure-btn done" onClick={close}>{L('Weiter', 'Tiếp tục')}</button>
        </>}
    </div>
  </div>
}
