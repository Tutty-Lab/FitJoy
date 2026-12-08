import './map-screen.css'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DaySheet from '../components/DaySheet'
import ChapterTreasure from '../components/ChapterTreasure'
import BackArrow from '../components/BackArrow'
import CartoonNavIcon from '../components/CartoonNavIcon'
import { HeartWallet } from '../components/game'
import Map2D from './Map2D'
import { dayTitle, regions } from '../data/story'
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

  const [picked, setPicked] = useState<number | null>(null)
  const [treasure, setTreasure] = useState<number | null>(null)
  const chapterDone = (day: number) => { const c = Math.floor((day - 1) / 10); return Array.from({ length: 10 }, (_, i) => c * 10 + i + 1).every(d => completed.includes(d)) }

  const pick = (day: number) => {
    if (day % 10 === 0 && chapterDone(day)) { setTreasure(Math.floor((day - 1) / 10)); return }
    if (completed.includes(day)) { navigate(`/journal/${day}`); return }
    setPicked(day)
  }

  return (
    <div className="fixed inset-0 overflow-hidden select-none bg-[#76c3c9]">
      <Suspense fallback={null}>
        <IslandScene current={current} vestibuUrl={`${BASE}vestibu/wave-cut.webp`} reducedMotion={rm} />
      </Suspense>

      {/* floating chrome */}
      <button type="button" onClick={() => navigate('/')} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[20] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <BackArrow />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[20] flex items-center gap-2">
        <Link to="/journal" aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><CartoonNavIcon kind="journal" /></Link>
        <span className="rounded-full bg-white/90 px-3 py-1.5 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><HeartWallet /></span>
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[calc(env(safe-area-inset-top)+58px)] z-10 -translate-x-1/2 text-center text-white" style={{ textShadow: '0 2px 6px rgba(0,0,0,.45)' }}>
        <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-75">{L('Weltkarte', 'Bản đồ thế giới')}</div>
        <h1 className="text-[26px] font-black leading-tight">{L('Vestibu-Insel', 'Đảo Vestibu')}</h1>
        <p className="text-xs font-bold opacity-85">{L(`Tag ${current} / ${TOTAL_DAYS}`, `Ngày ${current} / ${TOTAL_DAYS}`)} · {L(region.name.de, region.name.vi)}</p>
      </div>

      <button className="absolute bottom-[calc(env(safe-area-inset-bottom)+24px)] left-4 max-w-[68%] rounded-2xl bg-[#fff6dc] px-4 py-3 text-left font-bold text-[#23524d] shadow-md" onClick={() => pick(current)}>
        <small className="block">{L(region.name.de,region.name.vi)} · {region.start}–{region.end}</small>
        {L(dayTitle(current).de, dayTitle(current).vi)} ›
      </button>
      {picked !== null && <DaySheet day={picked} onClose={() => setPicked(null)} />}
      {treasure !== null && <ChapterTreasure chapter={treasure} onClose={() => setTreasure(null)} />}
    </div>
  )
}
