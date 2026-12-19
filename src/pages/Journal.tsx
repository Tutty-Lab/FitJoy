import { homeEnglish } from '../data/home.en'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import './journal.css'
import { ChevronLeft, ChevronRight, ChevronDown, MapPin, X, Gift } from 'lucide-react'
import { bonusFor, TEST_UNLOCK_ALL } from '../data/program'
import { dayTitle } from '../data/story'
import { regionFor, regions } from '../data/story'
import { dayStoryText } from '../data/storyDays'
import { dayArt } from '../data/dayArt'
import { daySpot } from '../data/mapPlaces'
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
  // Load the map code early so the map opens at once from the place button.
  useEffect(() => { void import('./MapScreen') }, [])
  const [toast, setToast] = useState('')
  const toastTimer = useRef<number | undefined>(undefined)
  const saved = (msg: string) => { setToast(msg); window.clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(''), 2200) }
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
  const [prevDay, setPrevDay] = useState<number>()
  const [shownDay, setShownDay] = useState<number>() // day whose picture has loaded, so its reveal can start
  const [picked, setPicked] = useState<number>()
  const touch = useRef<{ x: number; y: number } | null>(null)

  // Warm the lazy map chunk while reading so returning opens directly at this day.
  const hasPage = day !== undefined
  useEffect(() => {
    if (hasPage) void import('./MapScreen').catch(() => {})
  }, [hasPage])

  const picker = useRef<HTMLDialogElement>(null)
  const [range, setRange] = useState(0)
  // Neighbouring pictures are fetched ahead so the reveal starts at once.
  useEffect(() => {
    if (day === undefined) return
    const i = pages.indexOf(day)
    for (const d of [pages[i - 1], pages[i + 1]]) if (d) new Image().src = dayArt(d)
  }, [day, pages])
  const header = (nav?: React.ReactNode) => <header className="jtop">
    <button className="jback g-btn g-btn--cream" onClick={() => navigate(fromMap ? (day ? `/map?day=${day}` : '/map') : '/', {replace:true})} aria-label={fromMap ? L('Zur Karte','Về bản đồ') : L('Zur Startseite','Về màn chính')}><ChevronLeft size={24} strokeWidth={3}/></button>
    <h1 className="jtitle">{L('Tagebuch','Nhật ký')}</h1>
    {nav}
  </header>
  if (!pages.length || day === undefined) return (
    <main id="journal" className="journal-opening">{header()}
      <div className="book"><article className="page opening-page">
        <span className="date">{L('Tag 01','Ngày 01')} · {L(regionFor(1).name.de, regionFor(1).name.vi)}</span>
        <figure className="diary-photo"><img src={import.meta.env.BASE_URL + 'story/day1.webp'} alt="" /></figure>
        <p>{L('Nach deiner ersten Übungsminute kannst du hier festhalten, wie du dich gefühlt hast.', 'Sau phút tập đầu tiên, bạn có thể ghi lại cảm nhận của mình tại đây.')}</p>
        <Link className="opening-action g-btn g-btn--teal" to="/workouts/1?session=1">{L('Erste Minute starten','Bắt đầu phút tập đầu tiên')}</Link>
      </article></div>
    </main>
  )
  const idx = pages.indexOf(day)
  const go = (to: number) => { if (to < 0 || to >= pages.length) return; if (to === idx) return; setDir(to > idx ? 'next' : 'prev'); setPrevDay(day); setDay(pages[to]) }
  const calm = () => window.matchMedia('(prefers-reduced-motion:reduce)').matches
  // The sheet slides away before the dialog really closes.
  const closePicker = () => {
    const dialog = picker.current
    if (!dialog?.open || dialog.classList.contains('is-closing')) return
    if (calm()) { dialog.close(); return }
    dialog.classList.add('is-closing')
    setTimeout(() => { dialog.classList.remove('is-closing'); dialog.close() }, 220)
  }
  // The tapped day answers with a hop, then the sheet leaves and the new scene opens.
  const pick = (d: number) => {
    if (picked !== undefined) return
    new Image().src = dayArt(d)
    setPicked(d)
    const wait = calm() ? 0 : 380
    setTimeout(closePicker, wait)
    setTimeout(() => go(pages.indexOf(d)), wait && wait + 140)
    setTimeout(() => setPicked(undefined), wait && wait + 260)
  }
  const hasPrevDay = idx > 0 // a comparison only makes sense once an earlier day exists

  const refl = reflectionOf(day)
  const region = regionFor(day)
  const story = dayStoryText(day)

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
    <main id="journal">{header(
      <button className={'jday is-' + dir + (prevDay ? ' has-turned' : '')} aria-haspopup="dialog" aria-label={dayLabel + ' · ' + L('Tag wählen','Chọn ngày')} onClick={() => { setRange(regions.findIndex(r => r.id === region.id)); picker.current?.showModal() }}>
        <span key={day}>{dayLabel}</span><ChevronDown size={18} strokeWidth={3.5}/>
      </button>)}

      <dialog ref={picker} className="day-dialog" aria-labelledby="picker-title" onClick={e => { if (e.target === e.currentTarget) closePicker() }}>
        <section>
          <header><h2 id="picker-title">{L('Tag wählen','Chọn ngày')}</h2><button aria-label={L('Schließen','Đóng')} onClick={closePicker}><X strokeWidth={3.5}/></button></header>
          <div className="chapter-choices">{regions.map((r,i) => <button key={r.id} aria-pressed={range === i} onClick={() => setRange(i)}><strong>{r.start}–{r.end}</strong><small>{L(r.name.de,r.name.vi)}</small></button>)}</div>
          <h3>{L(regions[range].name.de,regions[range].name.vi)}</h3>
          <div className="day-grid" key={range}>{Array.from({length:regions[range].end-regions[range].start+1},(_,i) => regions[range].start+i).map((d, i) => {
              const bonus = bonusFor(d)
              const newBonus = bonus && (d === 1 || bonus.id !== bonusFor(d - 1)?.id)
              const label = L('Tag','Ngày') + ' ' + d + (newBonus ? L(' · neuer Bonus', ' · bonus mới') : '')
              return <button key={d} style={{ '--i': i } as React.CSSProperties} className={picked === d ? 'is-picked' : undefined} aria-label={label} title={label} aria-current={day===d?'date':undefined} disabled={!pages.includes(d)}
                onClick={() => pick(d)}>{d}{newBonus && <Gift className="day-gift" aria-hidden size={17}/>}</button>
            })}</div>
        </section>
      </dialog>
      <div className="book">
        <article className={'jv3 is-' + dir + (prevDay ? ' has-turned' : '')} onPointerDown={onDown} onPointerUp={onUp}>
          <figure className="jv3-photo">
            {prevDay && <img className="jv3-photo-old" src={dayArt(prevDay)} alt="" aria-hidden onError={e => { e.currentTarget.hidden = true }} />}
            <img key={day} className={'jv3-photo-new' + (shownDay === day ? ' is-in' : '')} src={dayArt(day)} alt="" onLoad={() => setShownDay(day)}
              onError={e => { if (!e.currentTarget.src.endsWith('/map/island.webp')) e.currentTarget.src = import.meta.env.BASE_URL + 'map/island.webp' }} />
            <Link className="entry-map" to={`/map?day=${day}`} state={{ from: `/journal/${day}` }}
              aria-label={L(daySpot(day).de, daySpot(day).vi, daySpot(day).en)+' · '+L('Auf der Karte','Xem trên bản đồ')}>
              <MapPin size={17} strokeWidth={2.6}/>{L(daySpot(day).de, daySpot(day).vi, daySpot(day).en)}<ChevronRight size={16} strokeWidth={3}/>
            </Link>
          </figure>
          <section key={'story-' + day} className="jv3-sec">
            {recordedDate && <time dateTime={recordedDate}>{dateline}</time>}
            <h2>{L(title.de, title.vi, title.en)}</h2>
            <p className="journal-story">{story}</p>
          </section>
          <section key={'mood-' + day} className="jv3-sec">
            <h3>{L('Wie fühlst du dich heute?', 'Hôm nay bạn thấy thế nào?')}</h3>
            <div className="entry-moods">{MOODS.map(m => <button key={m.key} aria-pressed={refl.mood === m.key} onClick={() => { setMood(day,m.key); saved(L('Gespeichert – danke!','Đã lưu – cảm ơn bạn!')) }}>
              <img src={import.meta.env.BASE_URL + 'journal/' + m.key + '.svg'} alt=""/>{L(m.de,m.vi)}</button>)}</div>
            {hasPrevDay && <>
              <h3>{L('Im Vergleich zum letzten Mal?', 'So với lần trước?')}</h3>
              <div className="entry-compare">{COMPARE.map(c => <button key={c.key} aria-pressed={refl.comparison === c.key} onClick={() => { setComparison(day,c.key); saved(L('Gut gemacht – notiert!','Tuyệt – đã ghi lại!')) }}>
                <img src={import.meta.env.BASE_URL + 'journal/diff-' + c.key + '.webp'} alt=""/>
                {L(c.de,c.vi)}</button>)}</div>
            </>}
          </section>
        </article>
      </div>
      {toast && <div key={toast} className="game-toast journal-toast" role="status"><img src={import.meta.env.BASE_URL + 'vestibu/sticker-guide.webp'} alt="" draggable={false}/><p>{toast}</p></div>}
    </main>
  )
}
