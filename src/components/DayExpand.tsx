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
  const up = anchor.y > window.innerHeight * 0.5
  const col = Math.min(Math.max(anchor.x, 90), window.innerWidth - 90)
  return <div className={`day-expand-backdrop ${closing ? 'closing' : ''}`} onClick={close}>
    <div className={`day-expand ${up ? 'up' : 'down'}`} style={{ left: col, top: anchor.y }} onClick={e => e.stopPropagation()}>
      <div className="day-expand-coach">
        <VestibuSticker moment="guide" className="w-12 shrink-0" />
        <p className="game-speech" role="status">{L(dayTitle(day).de, dayTitle(day).vi)}</p>
      </div>
      {steps.map((k, i) => {
        const isDone = k <= done, isNext = !isDone && k === next
        const curve = Math.sin((i / (SESSIONS_PER_DAY - 1)) * Math.PI) * 30
        return <button key={k} type="button" className={`day-step ${isDone ? 'is-done' : isNext ? 'is-next' : 'is-locked'}`} disabled={!isDone && !isNext} onClick={() => go(k)} style={{ marginLeft: curve }} aria-label={L(`Tag ${day}, Mal ${k}`, `Ngày ${day}, lượt ${k}`)}>{k}</button>
      })}
    </div>
  </div>
}
