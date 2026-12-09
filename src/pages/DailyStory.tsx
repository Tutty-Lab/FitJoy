import { useNavigate } from 'react-router-dom'
import './home.css'
import { storyBeat } from '../data/story'
import { SESSIONS_PER_DAY } from '../data/program'
import { sessionsDone, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

// V3 Home — Vestibu's cosy room (spec §5-A, matching the V3 prototype). A full-bleed scene with
// a floating speech bubble, two physical HUD props (a calendar "day" + a clock "minute") and one
// warm CTA. The journey/journal shortcuts and the account avatar live in AppLayout's floating header.
export default function DailyStory() {
  const { current } = useCompleted()
  const navigate = useNavigate()
  const day = current
  const done = sessionsDone(day)
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const beat = storyBeat(day, 1)
  const full = done >= SESSIONS_PER_DAY

  return (
    <div id="home">
      {/* Vestibu's line for today */}
      <p className="talk" role="status">{L(beat.de, beat.vi)}</p>

      {/* Two physical HUD props: the day calendar and the minute clock */}
      <div className="home-progress" aria-hidden="false">
        <div className="day-prop" aria-label={L(`Tag ${day}`, `Ngày ${day}`)}>
          <svg viewBox="0 0 106 108" aria-hidden="true">
            <defs>
              <linearGradient id="calrim" x2="0" y2="1"><stop stopColor="#f9d68d" /><stop offset="1" stopColor="#a36937" /></linearGradient>
              <linearGradient id="calhead" x2="0" y2="1"><stop stopColor="#e9834b" /><stop offset="1" stopColor="#ba4c31" /></linearGradient>
            </defs>
            <rect x="9" y="18" width="88" height="84" rx="17" fill="#694527" opacity=".8" />
            <rect x="8" y="12" width="90" height="86" rx="17" fill="url(#calrim)" stroke="#fff0c8" strokeWidth="2.5" />
            <rect x="15" y="20" width="76" height="70" rx="11" fill="#fff0ce" stroke="#b27d47" strokeWidth="1.7" />
            <path d="M15 31q0-12 12-12h52q12 0 12 12v13H15Z" fill="url(#calhead)" />
            <path d="M28 11v17m50-17v17" stroke="#985829" strokeWidth="11" strokeLinecap="round" />
            <path d="M28 9v17m50-17v17" stroke="#efc67d" strokeWidth="7" strokeLinecap="round" />
            <path d="M28 8v12m50-12v12" stroke="#fff0b5" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M22 84h62" stroke="#d7b783" opacity=".55" strokeLinecap="round" />
          </svg>
          <div className="day-prop-copy"><small>{L('Tag', 'Ngày')}</small><strong>{String(day).padStart(2, '0')}</strong></div>
        </div>

        <div className="minute-prop" aria-label={L(`Minute ${next} von ${SESSIONS_PER_DAY}`, `Phút ${next} trên ${SESSIONS_PER_DAY}`)}>
          <div className="minute-prop-art">
            <svg viewBox="0 0 116 116" aria-hidden="true">
              <defs>
                <linearGradient id="clockrim" x2=".3" y2="1"><stop stopColor="#ffe39d" /><stop offset=".48" stopColor="#e6aa50" /><stop offset="1" stopColor="#ad6e30" /></linearGradient>
              </defs>
              <rect x="45" y="4" width="26" height="16" rx="5" fill="url(#clockrim)" stroke="#fff0ca" strokeWidth="2" />
              <path d="M58 16v8" stroke="#9d642d" strokeWidth="9" />
              <circle cx="58" cy="66" r="47" fill="#78502a" />
              <circle cx="58" cy="62" r="48" fill="url(#clockrim)" stroke="#ffedc5" strokeWidth="2.5" />
              <circle cx="58" cy="62" r="40" fill="#fff0d0" stroke="#b88243" strokeWidth="2" />
              <circle cx="58" cy="62" r="35" fill="none" stroke="#ddc5a1" strokeWidth="5" />
              <circle cx="58" cy="62" r="35" fill="none" stroke="#4e9285" strokeWidth="5.5" strokeLinecap="round"
                pathLength={SESSIONS_PER_DAY} strokeDasharray={`${done} ${SESSIONS_PER_DAY - done}`} transform="rotate(-90 58 62)" />
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M58 23v4" transform={`rotate(${i * 30} 58 62)`} stroke="#aa7843" strokeWidth="1.8" strokeLinecap="round" />
              ))}
            </svg>
          </div>
          <div className="minute-prop-copy"><small>{L('Minute', 'Phút')}</small><strong>{done}<span>/{SESSIONS_PER_DAY}</span></strong></div>
        </div>
      </div>

      {/* Warm CTA — start / continue today's practice */}
      <button className="home-cta" onClick={() => navigate(`/workouts/${day}?session=${next}`)} aria-label={full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}>
        <span className="play-medal">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5q0-1.6 1.5-.8L20 10.4q2 1.2 0 2.4L8.5 19.5Q7 20.3 7 18.7Z" fill="currentColor" /></svg>
        </span>
        <b>{full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}</b>
        <svg className="cta-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 5 7 7-7 7m7-14 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  )
}
