import VestibuSticker from './VestibuSticker'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { dayTitle } from '../data/story'
import { SESSIONS_PER_DAY } from '../data/program'
import { sessionsDone } from '../lib/progress'
import { L } from '../lib/i18n'

// A tapped map stop blooms in place: the three rounds fan out as numbered nodes along a gentle curve, matching the day buttons.
export default function DayExpand({ day, anchor, onClose }: { day: number; anchor: { x: number; y: number }; onClose: () => void }) {
  const navigate = useNavigate()
  const [closing, setClosing] = useState(false)
  const done = sessionsDone(day), next = Math.min(SESSIONS_PER_DAY, done + 1)
  const close = () => { setClosing(true); setTimeout(onClose, 200) }
  const go = (k: number) => navigate(`/workouts/${day}?session=${k}`)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const steps = Array.from({ length: SESSIONS_PER_DAY }, (_, i) => i + 1)
  // Node on the left half of the map → bloom to its right, and vice-versa; vertically centred on the node.
  const right = anchor.x < window.innerWidth * 0.5
  const top = Math.min(Math.max(anchor.y, 150), window.innerHeight - 150)
  const edge = right ? anchor.x + 34 : anchor.x - 34
  const coachMax = Math.min(220, Math.max(120, (right ? window.innerWidth - edge : edge) - 12))
  return <div className={`day-expand-backdrop ${closing ? 'closing' : ''}`} onClick={close}>
    <div className={`day-expand ${right ? 'right' : 'left'}`} style={{ left: edge, top }} onClick={e => e.stopPropagation()}>
      <div className="day-expand-coach" style={{ maxWidth: coachMax }}>
        <VestibuSticker moment="guide" className="w-12 shrink-0" />
        <p className="game-speech" role="status">{L(dayTitle(day).de, dayTitle(day).vi)}</p>
      </div>
      {steps.map((k, i) => {
        const isDone = k <= done, isNext = !isDone && k === next
        const curve = Math.sin((i / (SESSIONS_PER_DAY - 1)) * Math.PI) * 30
        return <button key={k} type="button" className={`day-step ${isDone ? 'is-done' : isNext ? 'is-next' : 'is-locked'}`} disabled={!isDone && !isNext} onClick={() => go(k)} style={right ? { marginLeft: curve } : { marginRight: curve }} aria-label={L(`Tag ${day}, Mal ${k}`, `Ngày ${day}, lượt ${k}`)}>{k}</button>
      })}
    </div>
  </div>
}
