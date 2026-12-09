import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './home.css'
import { SESSIONS_PER_DAY } from '../data/program'
import { sessionsDone, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

export default function DailyStory() {
  const { current } = useCompleted()
  const navigate = useNavigate()
  const day = current
  const done = sessionsDone(day)
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const full = done >= SESSIONS_PER_DAY
  const greeting = full
    ? L('Alle Minuten für heute geschafft. Großartig!', 'Xong hết phút hôm nay rồi. Tuyệt vời!')
    : done > 0
    ? L('Stark gemacht! Lust auf die nächste Minute?', 'Giỏi lắm! Mình tập tiếp một phút nữa nhé?')
    : L('Schön, dass du da bist! Bereit für deine Minute heute?', 'Chào bạn! Sẵn sàng cho phút thăng bằng hôm nay chưa?')

  // Self-encouragement: tap "I can do it" and Vestibu answers with a heart.
  const [determined, setDetermined] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const resolve = () => {
    setDetermined(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setDetermined(false), 2400)
  }

  return (
    <section className={`home2${determined ? ' is-determined' : ''}`}>
      <div className="home2-card">
        <div className="home2-pills">
          <span className="home2-pill">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="4" fill="#ffe3b0" stroke="#e08a3c" strokeWidth="1.8" />
              <path d="M3 9.5h18" stroke="#e08a3c" strokeWidth="1.8" />
              <path d="M8 3v4M16 3v4" stroke="#b85c23" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span><small>{L('Tag', 'Ngày')} </small><b>{day}</b></span>
          </span>
          <span className="home2-pill">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="13" r="8.2" fill="#d6f0ea" stroke="#13707e" strokeWidth="1.8" />
              <path d="M12 9v4.2l2.6 1.8" stroke="#0b4a54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 3h6" stroke="#13707e" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span><small>{L('Minute', 'Phút')} </small><b>{done}</b><small>/{SESSIONS_PER_DAY}</small></span>
          </span>
        </div>
        <img src="/home/scene.jpg" alt="" />

        <div className="home2-resolve">
          <span className="home2-rays" aria-hidden="true"><i /><i /><i /></span>
          <img src="/vestibu/kiss-cut.webp" alt="" />
          <span className="home2-stamp" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="m4 12 5 5L20 6" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <span className="home2-heart" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5C21 13.5 17 17 12 21Z" /></svg>
          </span>
        </div>
      </div>

      <div className="home2-talk">
        <strong>Vestibu</strong>
        <p>{greeting}</p>
      </div>

      <div className="home2-spacer" />

      <button type="button" className="home2-resolve-btn" onClick={resolve} disabled={determined} aria-label={L('Ich schaffe das!', 'Mình làm được!')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5C21 13.5 17 17 12 21Z" /></svg>
        {L('Ich schaffe das!', 'Mình làm được!')}
      </button>

      <button className="home2-cta" onClick={() => navigate(`/workouts/${day}?session=${next}`, { state: { prepare: true } })}>
        <span className="home2-medal" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </span>
        {full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}
      </button>
    </section>
  )
}
