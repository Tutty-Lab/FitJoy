import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './home.css'
import { SESSIONS_PER_DAY } from '../data/program'
import { sessionsDone, useCompleted } from '../lib/progress'
import { dayTitle } from '../data/story'
import { L } from '../lib/i18n'

export default function DailyStory() {
  const { current } = useCompleted()
  const navigate = useNavigate()
  const day = current
  const done = sessionsDone(day)
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const full = done >= SESSIONS_PER_DAY
  const title = dayTitle(day)
  const invite = full
    ? L('Du hast heute alle Minuten geschafft. Großartig!', 'Hôm nay bạn đã tập xong tất cả. Tuyệt vời!')
    : done > 0
    ? L('Noch eine ruhige Minute zusammen?', 'Mình cùng thêm một phút nhẹ nhàng nữa nhé?')
    : L('Spür einen Moment in deinen Körper. Bereit?', 'Cùng cảm nhận cơ thể một chút nhé. Bạn sẵn sàng chưa?')

  // Self-encouragement: tap and Vestibu answers with a heart.
  const [determined, setDetermined] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const resolve = () => {
    setDetermined(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setDetermined(false), 2400)
  }

  return (
    <section className={`home3${determined ? ' is-determined' : ''}`}>
      <div className="home3-props">
        <div className="home3-prop is-day">
          <span>{L('Tag', 'Ngày')}</span>
          <b>{String(day).padStart(2, '0')}</b>
        </div>
        <div className="home3-prop is-min">
          <span>{L('Minute', 'Phút')}</span>
          <b>{done}<small>/{SESSIONS_PER_DAY}</small></b>
        </div>
      </div>

      <div className="home3-title">{L(title.de, title.vi)}</div>
      <p className="home3-invite">{invite}</p>

      <div className="home3-spacer" />

      <div className="home3-resolve" aria-hidden={!determined}>
        <span className="home3-rays" aria-hidden="true"><i /><i /><i /></span>
        <img src="/vestibu/resolve.webp" alt="" />
        <span className="home3-stamp" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="m4 12 5 5L20 6" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span className="home3-heart" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5C21 13.5 17 17 12 21Z" /></svg>
        </span>
      </div>

      <button type="button" className="home3-encourage" onClick={resolve} disabled={determined} aria-label={L('Ich schaffe das!', 'Mình làm được!')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5C21 13.5 17 17 12 21Z" /></svg>
        {L('Ich schaffe das!', 'Mình làm được!')}
      </button>

      <button type="button" className="home3-cta" onClick={() => navigate(`/workouts/${day}?session=${next}`, { state: { prepare: true } })}>
        <span className="home3-medal" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </span>
        {full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}
      </button>
    </section>
  )
}
