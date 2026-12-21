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
import { dayPoints, mapPlaces, pictureStops, stops } from '../data/mapPlaces'
import { readPuzzle } from '../lib/puzzle'
import { PIECES_PER_PHASE } from '../components/PuzzleBoard'
import type { MapPlace } from '../data/mapPlaces'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'
import IslandScene from '../components/map3d/IslandScene'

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

  const { day, linked, setDay, back } = useMapDay()
  const region = regions.find(r => day >= r.start && day <= r.end) ?? regions[0]

  // Each sign shows a small ink picture of its place; places still ahead stay grey, and the places of a finished puzzle glow.
  const places = useMemo(() => {
    const lit = pictureStops.flatMap((at, i) => readPuzzle(i).placed.length === PIECES_PER_PHASE ? at : [])
    return mapPlaces.map(p => {
      const seen = p.days.filter(d => completed.includes(d))
      return { ...p, text: L(p.name.de, p.name.vi), img: placeIcon(p.stop, p.main), seen: seen.length > 0 || p.days.includes(current), lit: !!p.main && lit.includes(p.stop) }
    })
  }, [completed, current])

  const [place, setPlace] = useState<MapPlace>()
  const [ready, setReady] = useState(false)
  const camera = (detail: string) => window.dispatchEvent(new CustomEvent('fitjoy:map-camera', { detail }))
  const select = (d: number, at?: MapPlace, fly = true) => { setPlace(at); setDay(d); camera((fly ? 'day:' : 'select:') + d) }
  const pickPlace = (i: number) => {
    const p = mapPlaces[i]
    // A sign always opens its physical landmark, even on a later return to the same room.
    const [x,z] = stops[p.stop]
    const distance = (d: number) => Math.hypot(dayPoints[d-1][0]-x, dayPoints[d-1][1]-z)
    select(p.days.reduce((a,b) => distance(a) <= distance(b) ? a : b), p)
  }
  const close = () => { setPlace(undefined); setDay(); camera('reset'); camera('select:' + current) }

  return (
    <div className="fixed inset-0 overflow-hidden select-none island-map is-ink">
      <IslandScene current={current} vestibuUrl={`${BASE}vestibu/line/map.webp`} reducedMotion={rm} onReady={() => setReady(true)} completed={completed} onPick={d => select(d)} places={places} onPlace={pickPlace} focusDay={linked} fromJournal={back.startsWith('/journal/')} dayWord={L('Tag', 'Ngày')} />
      {!ready && <Loader />}

      {/* floating chrome */}
      <button type="button" onClick={() => navigate(back, { replace: back !== '/' })} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[20] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <Chevron />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[20] flex items-center gap-2">
        <button type="button" aria-label={L('Gesamtansicht', 'Xem toàn đảo')} onClick={() => camera('reset')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-md"><InkFit width={30} /></button>
        <Link to={completed.includes(day) ? `/journal/${day}` : "/journal"} state={{ from: "/map" }} aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><InkBook width={31} /></Link>
      </div>

      <div className="map-heading pointer-events-none absolute left-1/2 top-[calc(env(safe-area-inset-top)+58px)] z-10 -translate-x-1/2 text-center">
        <h1 className="text-[26px] font-black leading-tight">{L('Vestibu-Insel', 'Đảo Vestibu')}</h1>
        <p className="whitespace-nowrap text-sm font-bold opacity-95">{L(`Tag ${day} / ${TOTAL_DAYS}`, `Ngày ${day} / ${TOTAL_DAYS}`, `Day ${day} / ${TOTAL_DAYS}`)} · {L(region.name.de, region.name.vi)}</p>
      </div>

      <MapDayCard day={day} place={place} onDay={d => select(d, place)} onClose={linked ? close : undefined} />
    </div>
  )
}

// Every 3D model the island uses. Fetching them once puts them in the app's image/model cache,
// so the first visit to the map does not wait for downloads.
const MAP_MODELS = ['map/kenney-extra/barrel-open.glb','map/kenney-extra/boat-ship.glb','map/kenney-extra/campfire.glb','map/kenney-extra/cannon.glb','map/kenney-extra/fish.glb','map/kenney-extra/lamp-post.glb','map/kenney-extra/lounge-chair.glb','map/kenney-extra/pot-stew.glb','map/kenney-extra/rock-flat-grass.glb','map/kenney-extra/rock-flat.glb','map/kenney-extra/rock-formation.glb','map/kenney-extra/rock.glb','map/kenney-extra/signpost.glb','map/kenney-extra/tent.glb','map/kenney-platformer/arrow.glb','map/kenney-platformer/arrows.glb','map/kenney-platformer/barrel.glb','map/kenney-platformer/chest.glb','map/kenney-platformer/crate-item.glb','map/kenney-platformer/crate-strong.glb','map/kenney-platformer/crate.glb','map/kenney-platformer/fence-corner-curved.glb','map/kenney-platformer/fence-low-corner-curved.glb','map/kenney-platformer/fence-low-corner.glb','map/kenney-platformer/fence-low-straight.glb','map/kenney-platformer/fence-rope.glb','map/kenney-platformer/fence-straight.glb','map/kenney-platformer/flag.glb','map/kenney-platformer/flowers-tall.glb','map/kenney-platformer/flowers.glb','map/kenney-platformer/grass.glb','map/kenney-platformer/hedge-corner.glb','map/kenney-platformer/hedge.glb','map/kenney-platformer/ladder.glb','map/kenney-platformer/mushrooms.glb','map/kenney-platformer/plant.glb','map/kenney-platformer/poles.glb','map/kenney-platformer/rocks.glb','map/kenney-platformer/sign.glb','map/kenney-platformer/stones.glb','map/kenney-platformer/tree-pine-small.glb','map/kenney-platformer/tree-pine.glb','map/kenney-platformer/tree.glb',]
export function preloadMapModels() {
  for (const f of MAP_MODELS) void fetch(import.meta.env.BASE_URL + f, { priority: 'low' } as RequestInit).catch(() => {})
}
