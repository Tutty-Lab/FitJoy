import './map-screen.css'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MapDayCard, { useMapDay } from '../components/MapDayCard'
import BackArrow from '../components/BackArrow'
import CartoonNavIcon from '../components/CartoonNavIcon'
import { Scan } from 'lucide-react'
import Map2D from './Map2D'
import { regions } from '../data/story'
import { dayArt } from '../data/dayArt'
import { mapPlaces } from '../data/mapPlaces'
import type { MapPlace } from '../data/mapPlaces'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

const IslandScene = lazy(() => import('../components/map3d/IslandScene'))
const TOTAL_DAYS = regions[regions.length - 1].end
const BASE = import.meta.env.BASE_URL
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const webglOk = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

export default function MapScreen() {
  const ok = useMemo(() => webglOk(), [])
  if (!ok) return <Map2D />
  return <Map3D />
}

function Map3D() {
  const { completed, current } = useCompleted()
  const navigate = useNavigate()
  const rm = useMemo(() => reduced(), [])

  const region = useMemo(() => regions.find(r => current >= r.start && current <= r.end) ?? regions[0], [current])

  // Each sign shows the picture of the latest day seen there; places still ahead stay grey.
  const places = useMemo(() => mapPlaces.map(p => {
    const seen = p.days.filter(d => completed.includes(d))
    return { ...p, text: L(p.name.de, p.name.vi), img: dayArt(seen[seen.length - 1] ?? p.days[0]), seen: seen.length > 0 || p.days.includes(current) }
  }), [completed, current])

  const { day, linked, setDay, back } = useMapDay()
  const [place, setPlace] = useState<MapPlace>()
  const [ready, setReady] = useState(false)
  const camera = (detail: string) => window.dispatchEvent(new CustomEvent('fitjoy:map-camera', { detail }))
  const select = (d: number, at?: MapPlace, fly = true) => { setPlace(at); setDay(d); camera((fly ? 'day:' : 'select:') + d) }
  const pickPlace = (i: number) => {
    const p = mapPlaces[i], seen = p.days.filter(d => completed.includes(d))
    select(p.days.includes(current) ? current : seen[seen.length - 1] ?? p.days[0], p)
  }
  const close = () => { setPlace(undefined); setDay(); camera('reset'); camera('select:' + current) }

  return (
    <div className="fixed inset-0 overflow-hidden select-none bg-[#76c3c9]">
      <Suspense fallback={null}>
        <IslandScene current={current} vestibuUrl={`${BASE}vestibu/wave-cut.webp`} reducedMotion={rm} onReady={() => setReady(true)} completed={completed} onPick={d => select(d, undefined, false)} places={places} onPlace={pickPlace} focusDay={linked} dayWord={L('Tag', 'Ngày')} />
      </Suspense>

      {/* floating chrome */}
      <button type="button" onClick={() => navigate(back, { replace: back !== '/' })} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[20] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <BackArrow />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[20] flex items-center gap-2">
        <button type="button" aria-label={L('Gesamtansicht', 'Xem toàn đảo')} onClick={() => camera('reset')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-md"><Scan size={22} /></button>
        <Link to={completed.includes(day) ? `/journal/${day}` : "/journal"} state={{ from: "/map" }} aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><CartoonNavIcon kind="journal" /></Link>
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[calc(env(safe-area-inset-top)+58px)] z-10 -translate-x-1/2 text-center text-white" style={{ textShadow: '0 2px 6px rgba(0,0,0,.45)' }}>
        <h1 className="text-[26px] font-black leading-tight">{L('Vestibu-Insel', 'Đảo Vestibu')}</h1>
        <p className="whitespace-nowrap text-sm font-bold opacity-95">{L(`Tag ${current} / ${TOTAL_DAYS}`, `Ngày ${current} / ${TOTAL_DAYS}`)} · {L(region.name.de, region.name.vi)}</p>
      </div>

      <MapDayCard day={day} place={place} onDay={d => select(d, place)} onClose={linked ? close : undefined} />
      <div className={`map-loader ${ready ? 'is-done' : ''}`} aria-hidden={ready} role="status">
        <img src={`${BASE}vestibu/coach-character.webp`} alt="" draggable={false} />
        <b>{L('Die Insel lädt …', 'Đang tải đảo…')}</b>
        <span className="map-loader-bar"><i /></span>
      </div>
    </div>
  )
}
