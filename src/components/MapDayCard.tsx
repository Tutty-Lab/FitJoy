import { homeEnglish } from '../data/home.en'
import '../pages/map-screen.css'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { LockIcon } from './adventureArt'
import { InkBook, InkPin, InkPlay, InkTest, InkLetter } from './inkIcons'
import { DayPicture } from './DayPicture'
import ChapterTreasure from './ChapterTreasure'
import { daySpot } from '../data/mapPlaces'
import type { MapPlace } from '../data/mapPlaces'
import { dayTitle } from '../data/story'
import { SESSIONS_PER_DAY } from '../data/program'
import { testDone } from '../lib/checks'
import { sessionsDone, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

/** The day chosen on the map lives in the address (/map?day=42), so the journal can link to it and "back" finds it again. */
export function useMapDay() {
  const { current } = useCompleted()
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const n = Number(params.get('day'))
  const linked = Number.isInteger(n) && n >= 1 && n <= 90 ? n : undefined
  const setDay = (day?: number) => setParams(day ? { day: String(day) } : {}, { replace: true, state })
  const back = typeof state?.from === 'string' && state.from.startsWith('/journal/') ? state.from : '/'
  return { day: linked ?? current, linked, setDay, back }
}

/** Card at the bottom of the map: the chosen day as Home shows it (Vestibu doing its movement), its title and place, and the way into its journal page or exercise. Ink style like Home. */
export default function MapDayCard({ day, place, onDay, onClose }: { day: number; place?: MapPlace; onDay: (day: number) => void; onClose?: () => void }) {
  const { completed, current, statusOf } = useCompleted()
  const navigate = useNavigate()
  const [treasure, setTreasure] = useState(false)
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => { chips.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [day, place])

  const status = statusOf(day), done = status === 'completed', locked = status === 'locked'
  const chapter = Math.floor((day - 1) / 10)
  const chest = day % 10 === 0 && Array.from({ length: 10 }, (_, i) => chapter * 10 + i + 1).every(d => completed.includes(d))
  const title = dayTitle(day), spot = daySpot(day), minutes = sessionsDone(day)
  return <>
    <section className="map-card is-ink" aria-label={L(`Tag ${day}`, `Ngày ${day}`, `Day ${day}`)}>
      {onClose && <button type="button" className="map-card-x" aria-label={L('Zurück zu heute', 'Về ngày hôm nay')} onClick={onClose}><X size={20} strokeWidth={3} /></button>}
      <div className="map-card-row">
        <span className={`map-card-pic${locked ? ' is-locked' : ''}`}>
          <DayPicture day={day} crop="card" />{locked && <LockIcon />}
        </span>
        <div className="map-card-text">
          <p className="map-card-tag"><span>{L('Tag', 'Ngày')} {day}</span>{day === current && <b>{L('Heute', 'Hôm nay')}</b>}</p>
          <h2>{L(title.de, title.vi, title.en)}</h2>
          <p><InkPin />{L(spot.de, spot.vi, spot.en)}</p>
        </div>
      </div>
      {place && place.days.length > 1 && <div className="map-card-days" ref={chips} aria-label={L(place.name.de, place.name.vi)}>
        {place.days.map(d => <button type="button" key={d} aria-pressed={d === day} aria-label={L(`Tag ${d}`, `Ngày ${d}`, `Day ${d}`)} className={completed.includes(d) ? 'is-done' : undefined} onClick={() => onDay(d)}>{d}</button>)}
      </div>}
      {locked ? <p className="map-card-locked">{L('Dieser Tag öffnet sich später.', 'Ngày này sẽ mở sau.')}</p> : <div className={`map-card-actions${done && chest && day === current ? ' is-three' : ''}`}>
        {done && <button type="button" className={day === current ? '' : 'is-main'} onClick={() => navigate(`/journal/${day}`, { state: { from: '/map' } })}><InkBook />{L('Tagebuch', 'Nhật ký')}</button>}
        {chest && <button type="button" onClick={() => setTreasure(true)}><InkLetter />{L('Postkarte', 'Thiệp', 'Postcard')}</button>}
        {(!done || day === current) && (!testDone() ? <button type="button" className="is-main" onClick={() => navigate('/check/start')}><InkTest />{L('Selbsttest', 'Tự kiểm tra', 'Self-test')}</button>
          : <button type="button" className="is-main" onClick={() => navigate(`/workouts/${day}?session=${Math.min(SESSIONS_PER_DAY, minutes + 1)}`, { state: { from: `/map?day=${day}` } })}><InkPlay />{minutes >= SESSIONS_PER_DAY ? L('Nochmal üben', 'Tập lại') : minutes ? L('Weiter', 'Tiếp tục') : L('Üben', 'Tập')}</button>)}
      </div>}
    </section>
    {treasure && <ChapterTreasure chapter={chapter} onClose={() => setTreasure(false)} />}
  </>
}
