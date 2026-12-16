import { homeEnglish } from '../data/home.en'
import '../pages/map-screen.css'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { BookOpen, Gift, Lock, MapPin, Play, X } from 'lucide-react'
import ChapterTreasure from './ChapterTreasure'
import DaySheet from './DaySheet'
import { dayArt } from '../data/dayArt'
import { daySpot } from '../data/mapPlaces'
import type { MapPlace } from '../data/mapPlaces'
import { dayTitle } from '../data/story'
import { useCompleted } from '../lib/progress'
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

/** Card at the bottom of the map: picture, place and title of the chosen day, with the way into its journal page or exercise. */
export default function MapDayCard({ day, place, onDay, onClose }: { day: number; place?: MapPlace; onDay: (day: number) => void; onClose?: () => void }) {
  const { completed, current, statusOf } = useCompleted()
  const navigate = useNavigate()
  const [sheet, setSheet] = useState(false)
  const [treasure, setTreasure] = useState(false)
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => { chips.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [day, place])

  const status = statusOf(day), done = status === 'completed', locked = status === 'locked'
  const chapter = Math.floor((day - 1) / 10)
  const chest = day % 10 === 0 && Array.from({ length: 10 }, (_, i) => chapter * 10 + i + 1).every(d => completed.includes(d))
  const title = dayTitle(day), spot = daySpot(day)
  return <>
    <section className="map-card" aria-label={L(`Tag ${day}`, `Ngày ${day}`, `Day ${day}`)}>
      {onClose && <button type="button" className="map-card-x" aria-label={L('Zurück zu heute', 'Về ngày hôm nay')} onClick={onClose}><X size={20} strokeWidth={3} /></button>}
      <div className="map-card-row">
        <span className={`map-card-pic${locked ? ' is-locked' : ''}`}>
          <img key={day} src={dayArt(day)} alt="" draggable={false} />{locked && <Lock size={24} strokeWidth={2.6} />}
        </span>
        <div className="map-card-text">
          <p>{L('Tag', 'Ngày')} {day}{day === current && <b>{L('Heute', 'Hôm nay')}</b>}</p>
          <h2>{L(title.de, title.vi, homeEnglish[day-1]?.[0])}</h2>
          <p><MapPin size={15} strokeWidth={2.6} />{L(spot.de, spot.vi)}</p>
        </div>
      </div>
      {place && place.days.length > 1 && <div className="map-card-days" ref={chips} aria-label={L(place.name.de, place.name.vi)}>
        {place.days.map(d => <button type="button" key={d} aria-pressed={d === day} aria-label={L(`Tag ${d}`, `Ngày ${d}`, `Day ${d}`)} className={completed.includes(d) ? 'is-done' : undefined} onClick={() => onDay(d)}>{d}</button>)}
      </div>}
      {locked ? <p className="map-card-locked">{L('Dieser Tag öffnet sich später.', 'Ngày này sẽ mở sau.')}</p> : <div className="map-card-actions">
        {done && <button type="button" className={day === current ? '' : 'is-main'} onClick={() => navigate(`/journal/${day}`, { state: { from: '/map' } })}><BookOpen size={20} strokeWidth={2.6} />{L('Tagebuch', 'Nhật ký')}</button>}
        {chest && <button type="button" onClick={() => setTreasure(true)}><Gift size={20} strokeWidth={2.6} />{L('Truhe', 'Rương')}</button>}
        {(!done || day === current) && <button type="button" className="is-main" onClick={() => setSheet(true)}><Play size={18} fill="currentColor" />{L('Üben', 'Tập')}</button>}
      </div>}
    </section>
    {sheet && <DaySheet day={day} onClose={() => setSheet(false)} />}
    {treasure && <ChapterTreasure chapter={chapter} onClose={() => setTreasure(false)} />}
  </>
}
