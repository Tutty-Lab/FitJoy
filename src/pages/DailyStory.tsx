import Loader, { useImagesReady } from '../components/Loader'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './home.css'
import { SESSIONS_PER_DAY } from '../data/program'
import { checkInToday, sessionsDone, useCompleted } from '../lib/progress'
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

  // Self-encouragement: tap the scene (or the button) and Vestibu plays the
  // "I can do it" animation — lifts its hands and blows a little heart.
  const [determined, setDetermined] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const endResolve = () => { setDetermined(false); clearTimeout(resetTimer.current) }
  const [earned, setEarned] = useState(false)
  const resolve = () => {
    if (determined) return
    setEarned(checkInToday(day))
    setDetermined(true)
    const v = videoRef.current
    if (v) { try { v.currentTime = 0; void v.play() } catch { /* ignore */ } }
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(endResolve, 6500)
  }

  const artReady = useImagesReady(['/home/room.webp'])
  return (
    <>
    {!artReady && <Loader />}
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
        <video ref={videoRef} src="/home/resolve.mp4" muted playsInline preload="auto" onEnded={endResolve} />
      </div>

      <button type="button" className="home3-encourage" onClick={(e) => { e.stopPropagation(); resolve() }} disabled={determined} aria-label={determined && earned ? L('+1 Herz', '+1 tim') : L('Ich schaffe das!', 'Mình làm được!')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5C21 13.5 17 17 12 21Z" /></svg>
        {determined && earned ? L('+1 Herz', '+1 tim') : L('Ich schaffe das!', 'Mình làm được!')}
      </button>

      <button type="button" className="home3-cta" onClick={(e) => { e.stopPropagation(); navigate(`/workouts/${day}?session=${next}`, { state: { prepare: true } }) }}>
        <span className="home3-medal" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </span>
        {full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}
      </button>
    </section>
    </>
  )
}
