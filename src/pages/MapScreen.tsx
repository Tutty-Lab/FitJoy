import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DaySheet from '../components/DaySheet'
import ChapterTreasure from '../components/ChapterTreasure'
import BackArrow from '../components/BackArrow'
import CartoonNavIcon from '../components/CartoonNavIcon'
import { HeartWallet } from '../components/game'
import type { Stop } from '../components/map3d/IslandScene'
import Map2D from './Map2D'
import { regions } from '../data/story'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

const IslandScene = lazy(() => import('../components/map3d/IslandScene'))
const TOTAL_DAYS = regions[regions.length - 1].end
const BASE = import.meta.env.BASE_URL
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const webglOk = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

// Trail over the island, fitted to the art's road (percent of the island square). Shared shape
// with the 2D fallback; the 3D scene lays its ground path and day pins along this curve.
const TRAIL: [number, number][] = [
  [46, 79], [45, 72], [44, 66], [44, 60], [44, 55], [42, 51], [40, 46],
  [38, 41], [39, 36], [36, 32], [33, 28], [30, 24], [29, 21],
]

export default function MapScreen() {
  const ok = useMemo(() => webglOk(), [])
  if (!ok) return <Map2D />
  return <Map3D />
}

function Map3D() {
  const { completed, current } = useCompleted()
  const navigate = useNavigate()
  const rm = useMemo(() => reduced(), [])

  const stops: Stop[] = useMemo(
    () => Array.from({ length: TOTAL_DAYS }, (_, i) => {
      const day = i + 1
      return { day, status: completed.includes(day) ? 'completed' : day === current ? 'current' : 'locked' }
    }),
    [completed, current],
  )
  const region = useMemo(() => regions.find(r => current >= r.start && current <= r.end) ?? regions[0], [current])

  const [picked, setPicked] = useState<number | null>(null)
  const [treasure, setTreasure] = useState<number | null>(null)
  const chapterDone = (day: number) => { const c = Math.floor((day - 1) / 10); return Array.from({ length: 10 }, (_, i) => c * 10 + i + 1).every(d => completed.includes(d)) }

  const pick = (day: number) => {
    const s = stops[day - 1]?.status
    if (!s || s === 'locked') return
    if (day % 10 === 0 && chapterDone(day)) { setTreasure(Math.floor((day - 1) / 10)); return }
    if (s === 'completed') { navigate(`/journal/${day}`); return }
    setPicked(day)
  }

  // DOM number labels tracking the 3D pins (crisp, localizable). The scene reports screen px each frame.
  const labelRefs = useRef<(HTMLDivElement | null)[]>([])
  const onProject = (screen: { x: number; y: number; scale: number; visible: boolean }[]) => {
    for (let i = 0; i < screen.length; i++) {
      const el = labelRefs.current[i]; if (!el) continue
      const p = screen[i]
      el.style.opacity = p.visible ? '1' : '0'
      el.style.transform = `translate(-50%,-50%) translate(${p.x}px,${p.y}px) scale(${p.scale})`
    }
  }

  return (
    <div className="fixed inset-0 overflow-hidden select-none bg-[#76c3c9]">
      <Suspense fallback={null}>
        <IslandScene stops={stops} trail={TRAIL} current={current} islandUrl={`${BASE}map/island.webp`} vestibuUrl={`${BASE}vestibu/wave-cut.webp`} reducedMotion={rm} onPick={pick} onProject={onProject} />
      </Suspense>

      {/* number labels over the pins (pointer-events none; taps go to the 3D pins via raycast) */}
      <div className="pointer-events-none absolute inset-0 z-[5]">
        {stops.map((s, i) => {
          const show = s.status !== 'locked' || s.day % 10 === 0
          return (
            <div
              key={s.day}
              ref={el => { labelRefs.current[i] = el }}
              className={`absolute top-0 left-0 grid place-items-center rounded-full font-black will-change-transform ${
                s.status === 'current' ? 'size-7 bg-[#1a7d86] text-[13px] text-white ring-2 ring-white/80'
                : s.day % 10 === 0 ? 'size-6 text-[11px] text-[#7a4e05]'
                : 'size-5 text-[10px] text-white'
              }`}
              style={{ display: show ? 'grid' : 'none', textShadow: '0 1px 2px rgba(0,0,0,.45)' }}
            >
              {s.status === 'completed' ? '✓' : s.day}
            </div>
          )
        })}
      </div>

      {/* floating chrome */}
      <button type="button" onClick={() => navigate('/')} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[20] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <BackArrow />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[20] flex items-center gap-2">
        <Link to="/journal" aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><CartoonNavIcon kind="journal" /></Link>
        <span className="rounded-full bg-white/90 px-3 py-1.5 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><HeartWallet /></span>
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[calc(env(safe-area-inset-top)+58px)] z-10 -translate-x-1/2 text-center text-[#063c43]" style={{ textShadow: '0 1px 0 rgba(255,255,255,.4)' }}>
        <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] opacity-75">{L('Weltkarte', 'Bản đồ thế giới')}</div>
        <h1 className="text-[26px] font-black leading-tight">{L('Vestibu-Insel', 'Đảo Vestibu')}</h1>
        <p className="text-xs font-bold opacity-85">{L(`Tag ${current} / ${TOTAL_DAYS}`, `Ngày ${current} / ${TOTAL_DAYS}`)} · {L(region.name.de, region.name.vi)}</p>
      </div>

      {picked !== null && <DaySheet day={picked} onClose={() => setPicked(null)} />}
      {treasure !== null && <ChapterTreasure chapter={treasure} onClose={() => setTreasure(null)} />}
    </div>
  )
}
