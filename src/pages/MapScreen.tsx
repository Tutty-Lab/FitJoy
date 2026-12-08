import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, Gift, LockKeyhole, Play, Trophy } from 'lucide-react'
import MapScene, { type MapNode } from '../components/map3d/MapScene'
import Home from './Home'
import DaySheet from '../components/DaySheet'
import ChapterTreasure from '../components/ChapterTreasure'
import BackArrow from '../components/BackArrow'
import CartoonNavIcon from '../components/CartoonNavIcon'
import { HeartWallet } from '../components/game'
import { regions } from '../data/story'
import { sessionsDone, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const webglOk = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

// V3 full-screen island map. The approved region artwork is the ground of a tilted 2.5D
// Three.js scene; day stops are DOM buttons projected onto the island each frame so their
// numbers stay dynamic and localizable. Back / Journal / hearts float over the map (spec F).
// NOTE: the definitive single-island V3 artwork (FitJoy-Map-Preview-v3) should replace the
// per-region strips used as the ground texture — geography is reused, never invented.
export default function MapScreen() {
  const ok = useMemo(() => webglOk(), [])
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#a4e4e9]">
      {ok ? <MapScreenGL /> : <div className="absolute inset-0 overflow-auto"><Home /></div>}
      <MapChrome />
    </div>
  )
}

function MapChrome() {
  const navigate = useNavigate()
  return (
    <>
      <button type="button" onClick={() => navigate('/')} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[2000] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <BackArrow />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[2000] flex items-center gap-2">
        <Link to="/journal" aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><CartoonNavIcon kind="journal" /></Link>
        <span className="rounded-full bg-white/90 px-3 py-1.5 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><HeartWallet /></span>
      </div>
    </>
  )
}

function MapScreenGL() {
  const { current, completed } = useCompleted()
  const navigate = useNavigate()
  const [regionIdx, setRegionIdx] = useState(() => Math.max(0, regions.findIndex(r => current >= r.start && current <= r.end)))
  const region = regions[regionIdx]
  const [picked, setPicked] = useState<number | null>(null)
  const [treasure, setTreasure] = useState<number | null>(null)
  const nodeEls = useRef<(HTMLButtonElement | null)[]>([])
  const rm = useMemo(() => reduced(), [])

  // Derived from the stable completed/current snapshot (not statusOf, whose identity changes
  // every render and would otherwise re-initialise the WebGL scene).
  const nodes: MapNode[] = useMemo(
    () => Array.from({ length: region.end - region.start + 1 }, (_, i) => {
      const day = region.start + i
      const status: MapNode['status'] = completed.includes(day) ? 'completed' : day === current ? 'current' : 'locked'
      return { day, status, label: `${day}` }
    }),
    [region.start, region.end, completed, current],
  )
  const focusIndex = useMemo(() => Math.max(0, Math.min(nodes.length - 1, current - region.start)), [current, region.start, nodes.length])
  const chapterDone = (day: number) => { const c = Math.floor((day - 1) / 10); return Array.from({ length: 10 }, (_, i) => c * 10 + i + 1).every(d => completed.includes(d)) }

  const pick = (day: number, status: string) => {
    if (status === 'locked') return
    if (day % 10 === 0 && chapterDone(day)) { setTreasure(Math.floor((day - 1) / 10)); return }
    // An already-experienced stop opens its journal page (spec F); the current stop starts practice.
    if (status === 'completed') { navigate(`/journal/${day}`); return }
    setPicked(day)
  }

  return (
    <>
      <MapScene
        key={region.id}
        textureUrl={`${import.meta.env.BASE_URL}map/${region.id}.webp`}
        nodes={nodes}
        focusIndex={focusIndex}
        flip={regionIdx % 2 === 1}
        reducedMotion={rm}
        onPick={pick}
        onProject={pos => {
          for (let i = 0; i < pos.length; i++) {
            const el = nodeEls.current[i]
            if (!el) continue
            const p = pos[i]
            el.style.transform = `translate(-50%,-50%) translate(${p.x}px,${p.y}px) scale(${p.scale})`
            el.style.zIndex = String(1000 + Math.round(p.y))
          }
        }}
      />

      {/* DOM day stops — positioned by the scene each frame; numbers stay real UI, never baked art. */}
      <div className="pointer-events-none absolute inset-0">
        {nodes.map((n, i) => {
          const now = n.day === current, mins = sessionsDone(n.day), partial = n.status === 'completed' && mins > 0 && mins < 3
          return (
            <button
              key={n.day}
              ref={el => { nodeEls.current[i] = el }}
              type="button"
              onClick={() => pick(n.day, n.status)}
              aria-label={L(`Tag ${n.day}`, `Ngày ${n.day}`)}
              className={`adventure-node ${n.status} ${now ? 'now' : ''} pointer-events-auto absolute top-0 left-0 will-change-transform`}
            >
              {partial ? <span className="text-lg font-black">{mins}/3</span>
                : n.status === 'completed' ? <Check />
                : n.day % 10 === 0 ? <Trophy />
                : n.day % 10 === 5 ? <Gift />
                : now ? <Play fill="currentColor" />
                : <LockKeyhole />}
              <span className="adventure-day">{n.day}</span>
            </button>
          )
        })}
      </div>

      {/* Stage switcher — minimal floating chrome, no cards or footer (spec F). */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+16px)] flex items-center justify-center gap-3">
        <button type="button" disabled={regionIdx <= 0} onClick={() => setRegionIdx(i => Math.max(0, i - 1))} aria-label={L('Vorherige Etappe', 'Chặng trước')} className="pointer-events-auto grid size-10 place-items-center rounded-full bg-white/90 text-[#13707e] shadow-[0_3px_8px_rgba(11,74,84,0.25)] disabled:opacity-40"><ChevronLeft /></button>
        <span className="rounded-full bg-white/90 px-4 py-1.5 text-base font-black text-[#13707e] shadow-[0_3px_8px_rgba(11,74,84,0.25)]">{L(region.name.de, region.name.vi)}</span>
        <button type="button" disabled={regionIdx >= regions.length - 1} onClick={() => setRegionIdx(i => Math.min(regions.length - 1, i + 1))} aria-label={L('Nächste Etappe', 'Chặng sau')} className="pointer-events-auto grid size-10 place-items-center rounded-full bg-white/90 text-[#13707e] shadow-[0_3px_8px_rgba(11,74,84,0.25)] disabled:opacity-40"><ChevronRight /></button>
      </div>

      {picked !== null && <DaySheet day={picked} onClose={() => setPicked(null)} />}
      {treasure !== null && <ChapterTreasure chapter={treasure} onClose={() => setTreasure(null)} />}
    </>
  )
}
