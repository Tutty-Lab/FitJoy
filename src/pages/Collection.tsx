import { useEffect, useState } from 'react'
import { Check, Eye, Lock, X } from 'lucide-react'
import PuzzleBoard, { filledForPhase, PIECES_PER_PHASE, PHASE_DAY } from '../components/PuzzleBoard'
import { regions } from '../data/story'
import { useCompleted } from '../lib/progress'
import { lang, L } from '../lib/i18n'

// A faint region-themed silhouette tucked into each card's corner.
function RegionGlyph({ phase }: { phase: number }) {
  if (phase === 0) return <svg className="coll2-glyph" viewBox="0 0 64 48" aria-hidden><path d="M8 24 32 6l24 18v18H8z" /><path d="M26 42V30h12v12" /></svg>
  if (phase === 1) return <svg className="coll2-glyph" viewBox="0 0 72 48" aria-hidden><path d="M4 46V22l14-10 14 10v24z" /><path d="M38 46V28l12-8 18 12v14z" /></svg>
  return <svg className="coll2-glyph" viewBox="0 0 72 48" aria-hidden><path d="M2 46 24 14l14 18 10-12 22 26z" /><circle cx="54" cy="12" r="7" /></svg>
}

export default function Collection() {
  const { completed } = useCompleted()
  const [view, setView] = useState<number | null>(null)
  useEffect(() => {
    if (view === null) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [view])

  const [loadState, setLoadState] = useState<'loading'|'ready'|'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const files = ['vestibu/sticker-bonus.webp', ...PHASE_DAY.map(day => `story/day${day}.webp`)]
    Promise.all(files.map(async file => {
      const img = new Image()
      img.src = import.meta.env.BASE_URL + file
      await img.decode()
    })).then(() => { if (active) setLoadState('ready') }, () => { if (active) setLoadState('error') })
    return () => { active = false }
  }, [attempt])
  if (loadState !== 'ready') return <section className="collection-intro" role="status"><strong>{L('Bildersammlung','Bộ sưu tập tranh')}</strong>{loadState === 'loading' ? L('Bilder werden geladen…','Đang tải tranh…') : <button onClick={() => {setLoadState('loading'); setAttempt(attempt + 1)}}>{L('Erneut versuchen','Tải lại tranh')}</button>}</section>
  const fills = [0, 1, 2].map(p => filledForPhase(p, completed))
  const totalDone = fills.filter(f => f >= PIECES_PER_PHASE).length

  return <div className="coll2">
    <header className="coll2-hero">
      <img className="coll2-mascot" src={`${import.meta.env.BASE_URL}vestibu/sticker-bonus.webp`} alt="" draggable={false} />
      <div>
        <h1 className="coll2-title">{L('Bildersammlung', 'Bộ sưu tập tranh')}</h1>
        <p className="coll2-sub">{L('Sammle Puzzleteile und vervollständige das Bild!', 'Thu thập mảnh ghép để hoàn thành tranh!')}</p>
      </div>
    </header>

    <ol className="coll2-steps" aria-label={L(`${totalDone} von 3 Bildern`, `${totalDone}/3 bức tranh`)}>
      {[0, 1, 2].map(p => {
        const done = fills[p] >= PIECES_PER_PHASE
        const active = !done && (p === 0 || fills[p - 1] >= PIECES_PER_PHASE || fills[p] > 0)
        return <li key={p} className={`coll2-step ${done ? 'is-done' : active ? 'is-active' : ''}`}>
          <span className="coll2-dot">{done ? <Check size={18} strokeWidth={3} /> : p + 1}</span>
          {p < 2 && <span className="coll2-line" />}
        </li>
      })}
    </ol>

    {[0, 1, 2].map(phase => {
      const filled = fills[phase]
      const done = filled >= PIECES_PER_PHASE
      const unlocked = phase === 0 || fills[phase - 1] >= PIECES_PER_PHASE || filled > 0
      const region = regions[phase]
      return <article key={phase} className={`coll2-card ${done ? 'is-done' : unlocked ? 'is-active' : 'is-locked'}`}>
        <div className="coll2-thumb">
          <PuzzleBoard phase={phase} filled={unlocked ? filled : 0} />
          {!unlocked && <span className="coll2-lockbadge"><Lock size={28} strokeWidth={2.4} /></span>}
        </div>
        <div className="coll2-info">
          <RegionGlyph phase={phase} />
          <span className="coll2-pill">{L(`Phase ${phase + 1}`, `Chặng ${phase + 1}`)}</span>
          <b className="coll2-region">{region.name[lang]}</b>
          {done
            ? <>
              <p className="coll2-done"><Check size={22} strokeWidth={3} /> {L('Abgeschlossen!', 'Đã hoàn thành!')}</p>
              <button type="button" className="coll2-btn" onClick={() => setView(phase)}><Eye size={18} /> {L('Bild ansehen', 'Xem tranh')}</button>
            </>
            : <>
              <p className="coll2-collect">{L(`Sammle ${filled}/${PIECES_PER_PHASE} Teile`, `Thu thập ${filled}/${PIECES_PER_PHASE} mảnh ghép`)}</p>
              <div className="coll2-barrow">
                <div className="coll2-bar"><span style={{ width: `${(filled / PIECES_PER_PHASE) * 100}%` }} /></div>
                <span className="coll2-barn">{filled} / {PIECES_PER_PHASE}</span>
              </div>
              {!unlocked && <p className="coll2-lockline"><Lock size={14} /> {L('Gesperrt', 'Chưa mở khóa')}</p>}
            </>}
        </div>
      </article>
    })}
    <div className="h-6" />

    {view !== null && <div className="coll2-view" role="dialog" aria-modal onClick={() => setView(null)}>
      <button type="button" className="coll2-view-x" aria-label={L('Schließen', 'Đóng')}><X size={24} strokeWidth={2.6} /></button>
      <figure onClick={e => e.stopPropagation()}>
        <img src={`${import.meta.env.BASE_URL}story/day${PHASE_DAY[view]}.webp`} alt={regions[view].name[lang]} draggable={false} />
        <figcaption>{regions[view].name[lang]}</figcaption>
      </figure>
    </div>}
  </div>
}
