import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import './journal.css'
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { Heart, HeartWallet, MinuteBadge } from '../components/game'
import BackArrow from '../components/BackArrow'
import { dayTitle } from '../data/story'
import { regionFor } from '../data/story'
import { affirmationFor } from '../data/program'
import { heartsOnDay, reflectionOf, sessionsDone, setComparison, setMood, useCompleted } from '../lib/progress'
import type { Comparison, Mood } from '../lib/profile'
import { L } from '../lib/i18n'

// Five Vestibu expressions for the mood question. Placeholder poses reuse existing clip
// posters; the dedicated five-expression mascot set should be generated (see asset manifest).
const MOODS: { key: Mood; img: string; de: string; vi: string }[] = [
  { key: 'uncomfortable', img: 'sad', de: 'Unwohl', vi: 'Khó chịu' },
  { key: 'tired', img: 'stretch', de: 'Etwas müde', vi: 'Hơi mệt' },
  { key: 'neutral', img: 'wave', de: 'Normal', vi: 'Bình thường' },
  { key: 'okay', img: 'thumbs', de: 'Ganz gut', vi: 'Khá ổn' },
  { key: 'great', img: 'clap', de: 'Sehr gut', vi: 'Rất tốt' },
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
  // Only experienced days get a page — never empty pages for days not yet practised (spec G).
  const pages = useMemo(() => [...new Set(completed)].filter(d => d >= 1 && d <= 90).sort((a, b) => a - b), [completed])

  const wanted = Number(dayParam)
  const initial = Number.isInteger(wanted) && pages.includes(wanted) ? wanted : pages[pages.length - 1]
  const [selected, setDay] = useState<number | undefined>(initial)
  const day = selected !== undefined && pages.includes(selected) ? selected : initial
  const [dir, setDir] = useState<'next' | 'prev'>('next')
  const touch = useRef<{ x: number; y: number } | null>(null)

  const header = <header className="jtop">
    <button className="jbutton jback" onClick={() => navigate('/')} aria-label={L('Zur Startseite','Về màn chính')}><BackArrow /></button>
    <h1 className="jbutton jtitle">{L('Reisetagebuch','Nhật ký hành trình')}</h1>
    <div className="jbutton jheart"><HeartWallet /></div>
  </header>
  if (!pages.length || day === undefined) return (
    <main id="journal" className="journal-opening">{header}
      <div className="book"><article className="page opening-page">
        <span className="date">{L('Tag 01','Ngày 01')} · {L(regionFor(1).name.de, regionFor(1).name.vi)}</span>
        <h2>{L(dayTitle(1).de, dayTitle(1).vi)}</h2>
        <figure className="photo"><img src={import.meta.env.BASE_URL + 'story/day1.webp'} alt="" /></figure>
        <p>{L('Nach deiner ersten Übungsminute kannst du hier festhalten, wie du dich gefühlt hast.', 'Sau phút tập đầu tiên, bạn có thể ghi lại cảm nhận của mình tại đây.')}</p>
        <Link className="opening-action" to="/workouts/1?session=1">{L('Erste Minute starten','Bắt đầu phút tập đầu tiên')}</Link>
      </article></div>
    </main>
  )
  const idx = pages.indexOf(day)
  const go = (to: number) => { if (to < 0 || to >= pages.length) return; setDir(to > idx ? 'next' : 'prev'); setDay(pages[to]) }
  const hasPrevDay = idx > 0 // a comparison only makes sense once an earlier day exists

  const refl = reflectionOf(day)
  const region = regionFor(day)
  const title = dayTitle(day)
  const done = sessionsDone(day)

  const onDown = (e: React.PointerEvent) => { touch.current = { x: e.clientX, y: e.clientY } }
  const onUp = (e: React.PointerEvent) => {
    if (!touch.current) return
    const dx = e.clientX - touch.current.x, dy = e.clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? idx + 1 : idx - 1)
  }

  const dayLabel = L('Tag', 'Ngày') + ' ' + String(day).padStart(2, '0')
  return (
    <main id="journal">{header}
      <div className="book">
        
        <article key={day} className={'page ' + (dir === 'next' ? 'g-page-next' : 'g-page-prev')} onPointerDown={onDown} onPointerUp={onUp}>
          
          <div className="entrytop"><span className="date">{dayLabel}</span>
            <span className="location"><MapPin size={14}/>{L(region.name.de,region.name.vi)}</span></div>
          <h2>{L(title.de,title.vi)}</h2>
          <figure className="photo"><img src={import.meta.env.BASE_URL + 'story/day' + day + '.webp'} alt={L(title.de,title.vi)}
            onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = import.meta.env.BASE_URL + 'map/island.webp' }} /></figure>
          <p className="quote">{affirmationFor(day)}</p><div className="line"/>
          <div className="sectionlabel">{L('Dein Übungsweg','Hành trình luyện tập')}</div>
          <div className="steps">{[1,2,3].map(slot => <div key={slot} className={'step ' + (slot <= done ? 'done' : '')}>
            <MinuteBadge state={slot <= done ? 'done' : 'upcoming'} size={40}/><span className="minlabel">{L('Minute','Phút')} {slot}</span>
          </div>)}</div>
          <div className="rewards"><span className="reward"><Heart size={20}/>+{heartsOnDay(day)} {L('Herzen','tim')}</span></div>
          <section className="reflection">
            <div className="ask"><img src={import.meta.env.BASE_URL + 'vestibu/sticker-guide.webp'} alt="Vestibu"/><p className="bubble">{L('Wie fühlst du dich heute?', 'Hôm nay bạn cảm thấy thế nào?')}</p></div>
            <div className="choices">{MOODS.map(m => <button className="choice" key={m.key} aria-pressed={refl.mood === m.key} onClick={() => setMood(day,m.key)}>
              <img src={import.meta.env.BASE_URL + 'vestibu/' + m.img + '.jpg'} alt=""/>{L(m.de,m.vi)}</button>)}</div>
            {hasPrevDay && <><p className="bubble">{L('Wie war die Übung im Vergleich?', 'So với lần trước, bài tập hôm nay thế nào?')}</p>
              <div className="choices compare">{COMPARE.map(c => <button key={c.key} className="choice" aria-pressed={refl.comparison === c.key} onClick={() => setComparison(day,c.key)}>{L(c.de,c.vi)}</button>)}</div></>}
            <p className="saved" role="status">{refl.mood || refl.comparison ? L('Im Tagebuch gespeichert','Đã lưu vào nhật ký') : L('Du kannst das überspringen.','Bạn có thể bỏ qua.')}</p>
          </section>
        </article>
      </div>
      <nav className="pagebuttons"><button className="jbutton arrow" disabled={idx === 0} onClick={() => go(idx-1)} aria-label={L('Vorherige Seite','Trang trước')}><ChevronLeft/></button>
        <span className="pagenum">{dayLabel}</span><button className="jbutton arrow" disabled={idx === pages.length-1} onClick={() => go(idx+1)} aria-label={L('Nächste Seite','Trang sau')}><ChevronRight/></button></nav>
    </main>
  )
}
