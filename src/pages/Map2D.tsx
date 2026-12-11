import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import DaySheet from '../components/DaySheet'
import ChapterTreasure from '../components/ChapterTreasure'
import BackArrow from '../components/BackArrow'
import CartoonNavIcon from '../components/CartoonNavIcon'
import { regions } from '../data/story'
import { TEST_UNLOCK_ALL } from '../data/program'
import { useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

const TOTAL_DAYS = regions[regions.length - 1].end
const BASE = import.meta.env.BASE_URL
const ISLAND = 1500 // fixed island canvas (px) so 90 stops spread out; pan/zoom to explore
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Trail fitted to the island art's cream road (public/map/island.webp), verified by rendering
// the sampled path back onto the image: bottom dock path → up the central road (left of the
// blue-roof cottage) → curving up to the lighthouse. Coordinates are percentages of the square
// island box; day stops are interpolated along this smooth path by arc length.
const TRAIL: [number, number][] = [
  [46, 79], [45, 72], [44, 66], [44, 60], [44, 55], [42, 51], [40, 46],
  [38, 41], [39, 36], [36, 32], [33, 28], [30, 24], [29, 21],
]

// Catmull-Rom spline through TRAIL, resampled to TOTAL_DAYS evenly spaced points.
function trailPoints(n: number): { x: number; y: number }[] {
  const pts = TRAIL
  const seg = (t: number) => {
    const span = pts.length - 1
    const f = t * span
    const i = Math.min(span - 1, Math.floor(f))
    const lt = f - i
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(span, i + 2)]
    const cr = (a: number, b: number, c: number, d: number) => {
      const t2 = lt * lt, t3 = t2 * lt
      return 0.5 * ((2 * b) + (-a + c) * lt + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
    }
    return { x: cr(p0[0], p1[0], p2[0], p3[0]), y: cr(p0[1], p1[1], p2[1], p3[1]) }
  }
  // Sample densely, measure cumulative length, then pick evenly spaced stops.
  const dense = Array.from({ length: 600 }, (_, i) => seg(i / 599))
  const cum = [0]
  for (let i = 1; i < dense.length; i++) {
    const dx = dense[i].x - dense[i - 1].x, dy = dense[i].y - dense[i - 1].y
    cum.push(cum[i - 1] + Math.hypot(dx, dy))
  }
  const total = cum[cum.length - 1]
  return Array.from({ length: n }, (_, k) => {
    const target = (total * k) / (n - 1)
    let i = cum.findIndex(c => c >= target)
    if (i < 0) i = dense.length - 1
    return dense[i]
  })
}

// 2D flat island map — kept as the fallback when WebGL is unavailable (spec: 3D with 2D fallback).
export default function Map2D() {
  const { completed, current } = useCompleted()
  const navigate = useNavigate()
  const rm = useMemo(() => reduced(), [])
  const stops = useMemo(() => trailPoints(TOTAL_DAYS), [])
  const region = useMemo(() => regions.find(r => current >= r.start && current <= r.end) ?? regions[0], [current])

  const [picked, setPicked] = useState<number | null>(null)
  const [treasure, setTreasure] = useState<number | null>(null)

  const statusOf = useCallback(
    (day: number): 'completed' | 'current' | 'locked' =>
      completed.includes(day) ? 'completed' : day === current || TEST_UNLOCK_ALL ? 'current' : 'locked',
    [completed, current],
  )
  const chapterDone = useCallback(
    (day: number) => { const c = Math.floor((day - 1) / 10); return Array.from({ length: 10 }, (_, i) => c * 10 + i + 1).every(d => completed.includes(d)) },
    [completed],
  )

  const pick = (day: number) => {
    const s = statusOf(day)
    if (s === 'locked') return
    if (day % 10 === 0 && chapterDone(day)) { setTreasure(Math.floor((day - 1) / 10)); return }
    if (s === 'completed') { navigate(`/journal/${day}`, { state: { from: "/map" } }); return }
    setPicked(day)
  }

  // ---- pan / zoom on the island stage --------------------------------------
  const wrapRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ scale: 0.7, x: 0, y: 0 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const clamp = useCallback((v: { scale: number; x: number; y: number }) => {
    const w = wrapRef.current?.clientWidth || 1, h = wrapRef.current?.clientHeight || 1
    const scale = Math.max(Math.min(w, h) / ISLAND, Math.min(2, v.scale))
    const mx = Math.max(0, (ISLAND * scale - w) / 2), my = Math.max(0, (ISLAND * scale - h) / 2)
    return { scale, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) }
  }, [])
  useEffect(() => {
    const wrap = wrapRef.current!
    setView(clamp({ scale: 0, x: 0, y: 0 }))
    const observer = new ResizeObserver(() => setView(clamp))
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [clamp])
  const onPointerDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    const x = e.clientX, y = e.clientY
    const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)?.[1]
    pointers.current.set(e.pointerId, { x, y })
    if (!other) {
      setView(v => clamp({ ...v, x: v.x + x - prev.x, y: v.y + y - prev.y }))
      return
    }
    const rect = wrapRef.current!.getBoundingClientRect()
    const cx = (prev.x + other.x - rect.width) / 2 - rect.left
    const cy = (prev.y + other.y - rect.height) / 2 - rect.top
    const ratio = Math.hypot(x - other.x, y - other.y) / Math.max(1, Math.hypot(prev.x - other.x, prev.y - other.y))
    setView(v => {
      const scale = clamp({ ...v, scale: v.scale * ratio }).scale
      return clamp({ scale, x: cx + (x - prev.x) / 2 + (v.x - cx) * scale / v.scale,
        y: cy + (y - prev.y) / 2 + (v.y - cy) * scale / v.scale })
    })
  }
  const onPointerUp = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId) }
  const onWheel = (e: React.WheelEvent) => {
    setView(v => clamp({ ...v, scale: v.scale * (e.deltaY < 0 ? 1.12 : 0.9) }))
  }

  return (
    <div className="fixed inset-0 overflow-hidden select-none fj-map">
      <style>{mapCss}</style>
      <div className="fj-sea" />

      <div
        ref={wrapRef}
        className="absolute inset-0 touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
      >
        <div className="fj-stage" style={{ transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})` }}>
          <div className="fj-island">
            <img src={`${BASE}map/island.webp`} alt="" className="fj-island-art" draggable={false} />

            {/* dotted trail under the pins */}
            <svg className="fj-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <polyline
                points={stops.map(p => `${p.x},${p.y}`).join(' ')}
                fill="none" stroke="#fff6da" strokeWidth="0.9"
                strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.1 2.4" opacity="0.7"
              />
            </svg>

            {stops.map((p, i) => {
              const day = i + 1
              const s = statusOf(day)
              const chapter = day % 10 === 0
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => pick(day)}
                  disabled={s === 'locked'}
                  aria-label={L(`Tag ${day}`, `Ngày ${day}`) + (s === 'current' ? ', ' + L('heute', 'hôm nay') : s === 'completed' ? ', ' + L('erledigt', 'đã xong') : '')}
                  className={`fj-pin ${s} ${chapter ? 'chapter' : ''}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <span className="fj-bubble">{s === 'completed' ? <Check strokeWidth={3.5} /> : day}</span>
                  {s === 'current' && <span className="fj-pin-label">{L('Heute', 'Hôm nay')}</span>}
                </button>
              )
            })}

            {/* Vestibu stands on today's stop */}
            {current >= 1 && current <= TOTAL_DAYS && (
              <img
                src={`${BASE}vestibu/wave.jpg`}
                alt="Vestibu"
                draggable={false}
                className={`fj-vestibu ${rm ? '' : 'idle'}`}
                style={{ left: `${stops[current - 1].x}%`, top: `${stops[current - 1].y}%` }}
              />
            )}
          </div>
        </div>
      </div>

      {/* floating chrome */}
      <button type="button" onClick={() => navigate('/')} aria-label={L('Zurück', 'Quay lại')}
        className="absolute top-[calc(env(safe-area-inset-top)+8px)] left-3 z-[20] grid size-11 place-items-center rounded-full bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]">
        <BackArrow />
      </button>
      <div className="absolute top-[calc(env(safe-area-inset-top)+8px)] right-3 z-[20] flex items-center gap-2">
        <Link to="/journal" state={{ from: "/map" }} aria-label={L('Tagebuch', 'Nhật ký')} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-[0_3px_8px_rgba(11,74,84,0.25)]"><CartoonNavIcon kind="journal" /></Link>
      </div>

      <div className="fj-map-title">
        <h1>{L('Vestibu-Insel', 'Đảo Vestibu')}</h1>
        <p>{L(`Tag ${current} / ${TOTAL_DAYS}`, `Ngày ${current} / ${TOTAL_DAYS}`)} · {L(region.name.de, region.name.vi)}</p>
      </div>

      {picked !== null && <DaySheet day={picked} onClose={() => setPicked(null)} />}
      {treasure !== null && <ChapterTreasure chapter={treasure} onClose={() => setTreasure(null)} />}
    </div>
  )
}

const mapCss = `
.fj-sea{position:absolute;inset:0;background:radial-gradient(ellipse at 30% 45%,#79bdba 0%,#4fa9b3 64%,#408d9d 100%)}
.fj-stage{position:absolute;inset:0;transform-origin:center center;will-change:transform}
.fj-island{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1500px;height:1500px}
.fj-island-art{width:100%;height:100%;object-fit:contain;-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 7%,#000 94%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 7%,#000 94%,transparent 100%);pointer-events:none}
.fj-trail{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.fj-pin{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;border:0;background:none;padding:0;cursor:pointer}
.fj-pin.locked{cursor:default}
.fj-bubble{display:grid;place-items:center;width:34px;height:34px;border:2px solid #fff7e2;border-radius:50%;background:#f0e2c1;color:#405b50;font-size:14px;font-weight:800;box-shadow:0 3px 0 #867a5366}
.fj-bubble svg{width:18px;height:18px}
.fj-pin.done .fj-bubble{width:30px;height:30px;background:#dce7bf;color:#477254}
/* Locked days are quiet dots — no pressure, no overlap-heavy numbers (spec F). */
.fj-pin.locked .fj-bubble{width:14px;height:14px;border-width:2px;border-color:#fff7e2cc;background:#e7dcbe;color:transparent;font-size:0;box-shadow:0 2px 0 #867a5333}
.fj-pin.chapter .fj-bubble{width:40px;height:40px;background:#ffe59a;color:#8a5a12;border-color:#fff3cc;font-size:0}
.fj-pin.chapter.locked .fj-bubble{width:22px;height:22px;background:#f1e4b2}
.fj-pin.chapter .fj-bubble svg{display:none}
.fj-pin.chapter .fj-bubble::after{content:'★';font-size:18px;color:#c98a1e}
.fj-pin.chapter.locked .fj-bubble::after{font-size:11px}
.fj-pin.current .fj-bubble{width:48px;height:48px;background:#276f70;color:#fff9e9;font-size:19px;border:3px solid #fff2cc;box-shadow:0 4px 0 #1d5b5c,0 0 0 6px #fff3cc55}
.fj-pin-label{position:absolute;top:34px;left:50%;transform:translateX(-50%);background:#f9f2dcf5;border-radius:20px;padding:3px 8px;font-size:10px;font-weight:800;color:#38564a;white-space:nowrap;box-shadow:0 2px 0 #867a5333}
.fj-vestibu{position:absolute;width:17%;max-width:150px;transform:translate(-50%,-100%);border-radius:14px;filter:drop-shadow(0 3px 3px #344c4266);pointer-events:none;object-fit:contain}
.fj-vestibu.idle{animation:fjfloat 3.2s ease-in-out infinite}
@keyframes fjfloat{0%,100%{transform:translate(-50%,-100%)}50%{transform:translate(-50%,calc(-100% - 5px))}}
.fj-map-title{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 58px);transform:translateX(-50%);text-align:center;color:#063c43;z-index:10;pointer-events:none;text-shadow:0 1px 0 #ffffff66}
.fj-map-title .eyebrow{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.75}
.fj-map-title h1{font-size:26px;font-weight:900;line-height:1.1;margin:1px 0}
.fj-map-title p{font-size:12px;font-weight:700;opacity:.85}
@media(prefers-reduced-motion:reduce){.fj-vestibu.idle{animation:none}}
`
