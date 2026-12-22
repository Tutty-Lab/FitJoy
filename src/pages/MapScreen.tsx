import './map-screen.css'
import { useMemo, useState } from 'react'
import Loader from '../components/Loader'
import { Link, useNavigate } from 'react-router-dom'
import MapDayCard, { useMapDay } from '../components/MapDayCard'
import BackArrow from '../components/BackArrow'
import CartoonNavIcon from '../components/CartoonNavIcon'
import { Chevron } from '../components/Adventure'
import { InkBook, InkFit } from '../components/inkIcons'
import { placeIcon } from '../components/placeIcons'
import Map2D from './Map2D'
import { regions } from '../data/story'
import { dayPoints, mapPlaces, stops } from '../data/mapPlaces'
import type { MapPlace } from '../data/mapPlaces'
import { progressNow, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import IslandScene, { type Island, islandReady, prepareIsland } from '../components/map3d/IslandScene'

const TOTAL_DAYS = regions[regions.length - 1].end
const BASE = import.meta.env.BASE_URL
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
let webgl: boolean | undefined
const webglOk = () => webgl ??= (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } })()

/** What the island shows on this day. Each sign shows a small ink picture of its place; places still ahead stay grey. */
const islandOf = (completed: number[], current: number): Island => ({
  current, completed, vestibuUrl: `${BASE}vestibu/line/map.webp`, reducedMotion: reduced(), dayWord: L('Tag', 'Ngày'),
  places: mapPlaces.map(p => ({ ...p, text: L(p.name.de, p.name.vi), img: placeIcon(p.stop, p.main), seen: p.days.some(d => completed.includes(d)) || p.days.includes(current) })),
})
/** Builds the island in the background, so the map opens at once. */
export function prepareMap() {
  const { completed, current } = progressNow()
  if (webglOk()) prepareIsland(islandOf(completed, current))
}

export default function MapScreen() {
  const ok = useMemo(() => webglOk(), [])
  if (!ok) return <Map2D />
  return <Map3D />
}

function Map3D() {
  const { completed, current } = useCompleted()
  const navigate = useNavigate()

  const { day, linked, setDay, back } = useMapDay()
  const region = regions.find(r => day >= r.start && day <= r.end) ?? regions[0]

  const island = useMemo(() => islandOf(completed, current), [completed, current])
  const [place, setPlace] = useState<MapPlace>()
  const [ready, setReady] = useState(() => islandReady(island))
  const camera = (detail: string) => window.dispatchEvent(new CustomEvent('fitjoy:map-camera', { detail }))
  // The key at the top goes up to see the whole island, and back down to today.
  const [far, setFar] = useState(false)
  const select = (d: number, at?: MapPlace, fly = true) => { setFar(false); setPlace(at); setDay(d); camera((fly ? 'day:' : 'select:') + d) }
  const pickPlace = (i: number) => {
    const p = mapPlaces[i]
    // A sign always opens its physical landmark, even on a later return to the same room.
    const [x,z] = stops[p.stop]
    const distance = (d: number) => Math.hypot(dayPoints[d-1][0]-x, dayPoints[d-1][1]-z)
    select(p.days.reduce((a,b) => distance(a) <= distance(b) ? a : b), p)
  }
  const today = () => { setFar(false); setPlace(undefined); setDay(); camera('day:' + current) }

  return (
    <div className="fixed inset-0 overflow-hidden select-none island-map is-ink">
      <IslandScene island={island} onReady={() => setReady(true)} onPick={d => select(d)} onPlace={pickPlace} focusDay={day} fromJournal={back.startsWith('/journal/')} />
      {!ready && <Loader />}

      {/* floating chrome */}
      <button type="button" onClick={() => navigate(back, { replace: back !== '/' })} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[20] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <Chevron />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[20] flex items-center gap-2">
        <button type="button" aria-label={far ? L('Zu heute', 'Về ngày hôm nay', 'Back to today') : L('Gesamtansicht', 'Xem toàn đảo')} aria-pressed={far} onClick={() => { if (far) today(); else { setFar(true); camera('reset') } }} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-md"><InkFit width={30} /></button>
        <Link to={completed.includes(day) ? `/journal/${day}` : "/journal"} state={{ from: "/map" }} aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><InkBook width={31} /></Link>
      </div>

      <div className="map-heading pointer-events-none absolute left-1/2 top-[calc(env(safe-area-inset-top)+58px)] z-10 -translate-x-1/2 text-center">
        <h1 className="text-[26px] font-black leading-tight">{L('Vestibu-Insel', 'Đảo Vestibu')}</h1>
        <p className="whitespace-nowrap text-sm font-bold opacity-95">{L(`Tag ${day} / ${TOTAL_DAYS}`, `Ngày ${day} / ${TOTAL_DAYS}`, `Day ${day} / ${TOTAL_DAYS}`)} · {L(region.name.de, region.name.vi)}</p>
      </div>

      <MapDayCard day={day} place={place} onDay={d => select(d, place)} onClose={linked ? today : undefined} />
    </div>
  )
}
