import { useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import CartoonNavIcon from '../components/CartoonNavIcon'
import './journal.css'
import { ChevronLeft, ChevronRight, ChevronDown, X, MountainSnow, Waves, Feather, Gift } from 'lucide-react'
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
  const comparisonIcons = { harder: MountainSnow, same: Waves, easier: Feather }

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
        
        <article key={day} className={'page ' + (dir === 'next' ? 'g-page-next' : 'g-page-prev')} onPointerDown={onDown} onPointerUp={onUp}>
          
          <header className="entry-heading">
            <div className="entry-tools"><time dateTime={recordedDate}>{dateline}</time>      <nav className="journey-picker" aria-label={L('Trainingstage','Ngày đã tập')}>
        <button disabled={idx === 0} onClick={() => go(idx-1)} aria-label={L('Vorheriger Tag','Ngày trước')}><ChevronLeft/></button>
        <button className="picker-trigger g-btn" aria-haspopup="dialog" onClick={() => {
          setRange(regions.findIndex(r => r.id === region.id))
          picker.current?.showModal()
        }}>{dayLabel} / 90 <ChevronDown size={16}/></button>
        <button disabled={idx === pages.length-1} onClick={() => go(idx+1)} aria-label={L('Nächster Tag','Ngày sau')}><ChevronRight/></button>
      </nav></div>
            <h2>{L(title.de,title.vi)}</h2>
          </header>
          <figure className="diary-photo">
            <img src={import.meta.env.BASE_URL + 'story/day' + day + '.webp'} alt=""
              onError={e => { if (!e.currentTarget.src.endsWith('/map/island.webp')) e.currentTarget.src = import.meta.env.BASE_URL + 'map/island.webp' }} />
          </figure>
          <p className="journal-story">{story}</p>
          <section className="reflection">
            <div className="ask"><img src={import.meta.env.BASE_URL + 'vestibu/sticker-guide.webp'} alt="Vestibu"/><p className="bubble">{L('Wie fühlst du dich heute?', 'Hôm nay bạn cảm thấy thế nào?')}</p></div>
            <div className="choices mood-scale">{MOODS.map(m => <button className="choice" key={m.key} aria-pressed={refl.mood === m.key} onClick={() => setMood(day,m.key)}>
              <img src={import.meta.env.BASE_URL + 'journal/' + m.key + '.svg'} alt=""/>{L(m.de,m.vi)}</button>)}</div>
            {hasPrevDay && <><p className="bubble">{L('Wie war die Übung im Vergleich?', 'So với lần trước, bài tập hôm nay thế nào?')}</p>
              <div className="choices compare">{COMPARE.map(c => { const Icon = comparisonIcons[c.key]; return <button key={c.key} className="choice" aria-pressed={refl.comparison === c.key} onClick={() => setComparison(day,c.key)}><Icon aria-hidden size={25} strokeWidth={2.3}/>{L(c.de,c.vi)}</button>})}</div></>}
          </section>
        </article>
      </div>

    </main>
  )
}
