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

  return (
    <section className="home2">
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
      </div>

      <div className="home2-talk">
        <strong>Vestibu</strong>
        <p>{greeting}</p>
      </div>

      <div className="home2-spacer" />

      <button className="home2-cta" onClick={() => navigate(`/workouts/${day}?session=${next}`, { state: { prepare: true } })}>
        <span className="home2-medal" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </span>
        {full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}
      </button>
    </section>
  )
}
