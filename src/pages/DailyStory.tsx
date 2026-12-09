import { useNavigate } from 'react-router-dom'
import './home.css'
import { storyBeat } from '../data/story'
import { SESSIONS_PER_DAY } from '../data/program'
import { sessionsDone, useCompleted } from '../lib/progress'
import { L } from '../lib/i18n'

export default function DailyStory() {
  const { current } = useCompleted()
  const navigate = useNavigate()
  const day = current
  const done = sessionsDone(day)
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const beat = storyBeat(day, 1)
  const full = done >= SESSIONS_PER_DAY

  return (
    <section className="daily-chapter">
      <img className="daily-illustration" src="/home/scene.jpg" alt="" />
      <div className="daily-copy">
        <div className="daily-meta"><span>{L('Tag', 'Ngày')} {day}</span><span>{L('Minute', 'Phút')} {done}/{SESSIONS_PER_DAY}</span></div>
        <h1>{L(beat.de, beat.vi)}</h1>
        <button className="daily-action" onClick={() => navigate(`/workouts/${day}?session=${next}`)}>{full ? L('Nochmal üben', 'Tập lại') : L('Weiter', 'Tiếp tục')}</button>
      </div>
    </section>
  )
}
