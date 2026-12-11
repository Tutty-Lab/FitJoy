import { useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import CartoonNavIcon from '../components/CartoonNavIcon'
import './journal.css'
import { ChevronLeft, ChevronRight, ChevronDown, X, Gift } from 'lucide-react'
import { bonusFor, TEST_UNLOCK_ALL } from '../data/program'
import { dayTitle } from '../data/story'
import { regionFor, regions } from '../data/story'
import { dayStory } from '../data/storyDays'
import { companionStory } from '../data/companionStory'
import { reflectionOf, setComparison, setMood, useCompleted } from '../lib/progress'
import { loadProfile } from '../lib/profile'
import type { Comparison, Mood } from '../lib/profile'
import { L } from '../lib/i18n'

const MOODS: { key: Mood; de: string; vi: string }[] = [
  { key: 'uncomfortable', de: 'Unwohl', vi: 'Khó chịu' },
  { key: 'tired', de: 'Etwas müde', vi: 'Hơi mệt' },
  { key: 'neutral', de: 'Normal', vi: 'Bình thường' },
  { key: 'okay', de: 'Ganz gut', vi: 'Khá ổn' },
  { key: 'great', de: 'Sehr gut', vi: 'Rất tốt' },
]
const COMPARE: { key: Comparison; de: string; vi: string }[] = [
  { key: 'harder', de: 'Schwerer', vi: 'Khó hơn' },
  { key: 'same', de: 'Wie zuvor', vi: 'Như lần trước' },
  { key: 'easier', de: 'Leichter', vi: 'Dễ hơn' },
]

// Difficulty: a steep climb, a flat road, a gentle downhill.
function DiffIcon({ kind }: { kind: Comparison }) {
  if (kind === 'harder') return <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 34 20 8l16 26z" fill="#ff9600"/><path d="M20 8l5 8-5-2-5 2z" fill="#fff"/><path d="M20 8V3l6 2-6 2" fill="#ea2b2b" stroke="#ea2b2b" strokeWidth="1.5" strokeLinejoin="round"/></svg>
  if (kind === 'same') return <svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="12" width="32" height="6" rx="3" fill="#1cb0f6"/><rect x="4" y="23" width="32" height="6" rx="3" fill="#1cb0f6"/></svg>
  return <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 14c10 0 18 8 32 18v3H4z" fill="#58cc02"/><circle cx="30" cy="11" r="5" fill="#ffc800"/></svg>
}

export default function Journal() {
  const { day: dayParam } = useParams()
  const { completed } = useCompleted()
  const navigate = useNavigate()
  const fromMap = useLocation().state?.from === "/map"
  // Only experienced days get a page — never empty pages for days not yet practised (spec G).
  const pages = useMemo(() => [...new Set(TEST_UNLOCK_ALL ? Array.from({ length: 90 }, (_, i) => i + 1) : completed)].filter(d => d >= 1 && d <= 90).sort((a, b) => a - b), [completed])

  const wanted = Number(dayParam)
  const initial = Number.isInteger(wanted) && pages.includes(wanted) ? wanted : pages[pages.length - 1]
  const [selected, setDay] = useState<number | undefined>(initial)
  const day = selected !== undefined && pages.includes(selected) ? selected : initial
  const [dir, setDir] = useState<'next' | 'prev'>('next')
  const touch = useRef<{ x: number; y: number } | null>(null)

  const picker = useRef<HTMLDialogElement>(null)
  const [range, setRange] = useState(0)
  const header = <header className="jtop">
    <button className="jback g-btn g-btn--cream" onClick={() => navigate(fromMap ? '/map' : '/', {replace:true})} aria-label={fromMap ? L('Zur Karte','Về bản đồ') : L('Zur Startseite','Về màn chính')}><ChevronLeft size={24} strokeWidth={3}/></button>
    <h1 className="jtitle"><CartoonNavIcon kind="journal"/>{L('Reisetagebuch','Nhật ký hành trình')}</h1>

  </header>
  if (!pages.length || day === undefined) return (
    <main id="journal" className="journal-opening">{header}
      <div className="book"><article className="page opening-page">
        <span className="date">{L('Tag 01','Ngày 01')} · {L(regionFor(1).name.de, regionFor(1).name.vi)}</span>
        <figure className="diary-photo"><img src={import.meta.env.BASE_URL + 'story/day1.webp'} alt="" /></figure>
        <p>{L('Nach deiner ersten Übungsminute kannst du hier festhalten, wie du dich gefühlt hast.', 'Sau phút tập đầu tiên, bạn có thể ghi lại cảm nhận của mình tại đây.')}</p>
        <Link className="opening-action g-btn g-btn--teal" to="/workouts/1?session=1">{L('Erste Minute starten','Bắt đầu phút tập đầu tiên')}</Link>
      </article></div>
    </main>
  )
  const idx = pages.indexOf(day)
  const go = (to: number) => { if (to < 0 || to >= pages.length) return; setDir(to > idx ? 'next' : 'prev'); setDay(pages[to]) }
  const hasPrevDay = idx > 0 // a comparison only makes sense once an earlier day exists

  const refl = reflectionOf(day)
  const region = regionFor(day)
  const story = L(dayStory(day)?.story ?? '', companionStory[day]?.beats.map(beat => beat.vi).join(' ') ?? '')

  const title = dayTitle(day)


  const onDown = (e: React.PointerEvent) => { touch.current = { x: e.clientX, y: e.clientY } }
  const onUp = (e: React.PointerEvent) => {
    if (!touch.current) return
    const dx = e.clientX - touch.current.x, dy = e.clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? idx + 1 : idx - 1)
  }

  const dayLabel = L('Tag', 'Ngày') + ' ' + String(day).padStart(2, '0')
  const recordedDate = loadProfile()?.dayDates?.[day]
  const date = recordedDate ? new Date(recordedDate + 'T12:00:00') : undefined
  const dateline = date && Number.isFinite(date.getTime())
    ? date.toLocaleDateString(L('de-DE', 'vi-VN'), { day: 'numeric', month: 'long', year: 'numeric' })
    : dayLabel
  return (
    <main id="journal">{header}

      <dialog ref={picker} className="day-dialog" aria-labelledby="picker-title" onClick={e => { if (e.target === e.currentTarget) picker.current?.close() }}>
        <section>
          <header><h2 id="picker-title">{L('Tag wählen','Chọn ngày')}</h2><button aria-label={L('Schließen','Đóng')} onClick={() => picker.current?.close()}><X strokeWidth={3.5}/></button></header>
          <div className="chapter-choices">{regions.map((r,i) => <button key={r.id} aria-pressed={range === i} onClick={() => setRange(i)}><strong>{r.start}–{r.end}</strong><small>{L(r.name.de,r.name.vi)}</small></button>)}</div>
          <h3>{L(regions[range].name.de,regions[range].name.vi)}</h3>
          <div className="day-grid">{Array.from({length:regions[range].end-regions[range].start+1},(_,i) => regions[range].start+i).map(d => {
              const bonus = bonusFor(d)
              const newBonus = bonus && (d === 1 || bonus.id !== bonusFor(d - 1)?.id)
              const label = L('Tag','Ngày') + ' ' + d + (newBonus ? L(' · neuer Bonus', ' · bonus mới') : '')
              return <button key={d} aria-label={label} title={label} aria-current={day===d?'date':undefined} disabled={!pages.includes(d)}
                onClick={() => {go(pages.indexOf(d)); picker.current?.close()}}>{d}{newBonus && <Gift className="day-gift" aria-hidden size={17}/>}</button>
            })}</div>
        </section>
      </dialog>
      <div className="book">
        <article key={day} className={'jv3 ' + (dir === 'next' ? 'g-page-next' : 'g-page-prev')} onPointerDown={onDown} onPointerUp={onUp}>
          <figure className="jv3-photo">
            <img src={import.meta.env.BASE_URL + 'story/day' + day + '.webp'} alt=""
              onError={e => { if (!e.currentTarget.src.endsWith('/map/island.webp')) e.currentTarget.src = import.meta.env.BASE_URL + 'map/island.webp' }} />
            <nav className="jv3-nav" aria-label={L('Trainingstage','Ngày đã tập')}>
              <button disabled={idx === 0} onClick={() => go(idx-1)} aria-label={L('Vorheriger Tag','Ngày trước')}><ChevronLeft strokeWidth={3}/></button>
              <button className="jv3-day" aria-haspopup="dialog" onClick={() => { setRange(regions.findIndex(r => r.id === region.id)); picker.current?.showModal() }}>{dayLabel}<ChevronDown size={18} strokeWidth={3}/></button>
              <button disabled={idx === pages.length-1} onClick={() => go(idx+1)} aria-label={L('Nächster Tag','Ngày sau')}><ChevronRight strokeWidth={3}/></button>
            </nav>
          </figure>
          <section className="jv3-card">
            <time dateTime={recordedDate}>{dateline}</time>
            <h2>{L(title.de,title.vi)}</h2>
            <p className="journal-story">{story}</p>
          </section>
          <section className="jv3-card">
            <div className="jv3-ask"><img src={import.meta.env.BASE_URL + 'vestibu/sticker-guide.webp'} alt=""/><p>{L('Wie fühlst du dich heute?', 'Hôm nay bạn thấy thế nào?')}</p></div>
            <div className="jv3-moods">{MOODS.map(m => <button key={m.key} aria-pressed={refl.mood === m.key} onClick={() => setMood(day,m.key)}>
              <img src={import.meta.env.BASE_URL + 'journal/' + m.key + '.svg'} alt=""/><span>{L(m.de,m.vi)}</span></button>)}</div>
            {hasPrevDay && <>
              <p className="jv3-q">{L('Im Vergleich zum letzten Mal?', 'So với lần trước?')}</p>
              <div className="jv3-compare">{COMPARE.map(c => <button key={c.key} className={'jv3-c-' + c.key} aria-pressed={refl.comparison === c.key} onClick={() => setComparison(day,c.key)}>
                <DiffIcon kind={c.key}/><span>{L(c.de,c.vi)}</span></button>)}</div>
            </>}
          </section>
        </article>
      </div>

    </main>
  )
}
