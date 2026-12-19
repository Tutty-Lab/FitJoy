import { homeInvite } from '../data/homeInvite'
import VestibuSticker from './VestibuSticker'
import { Fragment, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Lock, Play, X } from 'lucide-react'
import { dayTitle } from '../data/story'
import { SESSIONS_PER_DAY } from '../data/program'
import { sessionsDone } from '../lib/progress'
import { L } from '../lib/i18n'

// Bottom sheet for a map stop: a connected three-step path, one Vestibu sticker with the day's story, and a single start button.
export default function DaySheet({ day, onClose }: { day: number; onClose: () => void }) {
  const navigate = useNavigate()
  const [closing, setClosing] = useState(false)
  const done = sessionsDone(day), next = Math.min(SESSIONS_PER_DAY, done + 1)
  const close = () => { setClosing(true); setTimeout(onClose, 260) }
  // From the map: open on the full-screen day picture first (Home already shows it, so Home skips it).
  const go = (session: number) => navigate(`/workouts/${day}?session=${session}`, { state: { from: `/map?day=${day}` } })
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const steps = Array.from({ length: SESSIONS_PER_DAY }, (_, i) => i + 1)
  return <div className={`day-sheet-backdrop ${closing ? 'closing' : ''}`} onClick={close}>
    <div className="day-sheet" role="dialog" aria-label={L(`Tag ${day}`, `Ngày ${day}`, `Day ${day}`)} onClick={e => e.stopPropagation()}>
      <div className="day-sheet-grip" />
      <header className="flex items-start gap-3">
        <h2 className="flex-1 text-2xl font-black leading-8">{L(dayTitle(day).de, dayTitle(day).vi, dayTitle(day).en)}</h2>
        <button type="button" aria-label={L('Schließen', 'Đóng')} onClick={close} className="grid size-11 shrink-0 place-items-center rounded-full text-slate-500"><X size={26} strokeWidth={2.6} /></button>
      </header>

      <div className="day-path">
        {steps.map((k, i) => {
          const isDone = k <= done, isNext = !isDone && k === next
          return <Fragment key={k}>
            {i > 0 && <span className="day-path-link" data-done={k <= done} />}
            <button type="button" className={`day-path-node ${isDone ? 'is-done' : isNext ? 'is-next' : 'is-locked'}`} disabled={!isDone && !isNext} onClick={() => go(k)}>
              <span className="day-path-dot">{isDone ? <Check size={24} strokeWidth={3} /> : isNext ? <Play size={20} fill="currentColor" /> : <Lock size={18} />}</span>
              <span className="day-path-label">{L(`Mal ${k}`, `Lượt ${k}`, `Round ${k}`)}</span>
            </button>
          </Fragment>
        })}
      </div>

      <div className="day-coach">
        <VestibuSticker moment="guide" className="w-20 shrink-0" />
        <p className="game-speech font-bold leading-6" role="status">{L(homeInvite(day).de, homeInvite(day).vi, homeInvite(day).en)}</p>
      </div>

      <button type="button" className={`g-btn g-btn--block day-start ${done >= SESSIONS_PER_DAY ? 'g-btn--teal' : 'g-btn--gold'}`} onClick={() => go(done >= SESSIONS_PER_DAY ? SESSIONS_PER_DAY : next)}>
        <Play size={20} fill="currentColor" />
        {done >= SESSIONS_PER_DAY ? L('Noch einmal üben', 'Tập lại') : L(`Mal ${next} starten`, `Bắt đầu Lượt ${next}`, `Start round ${next}`)}
      </button>
    </div>
  </div>
}
