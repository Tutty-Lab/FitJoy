import { homeEnglish } from '../data/home.en'
import Loader, { useImagesReady } from '../components/Loader'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './home.css'
import { SESSIONS_PER_DAY, TEST_UNLOCK_ALL } from '../data/program'
import { checkInToday, sessionsDone, useCompleted } from '../lib/progress'
import { dayTitle } from '../data/story'
import { homeInvite } from '../data/homeInvite'
import { dayArt } from '../data/dayArt'
import { L } from '../lib/i18n'

const HEART = 'M12 21C7 17 3 13.5 3 9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.5C21 13.5 17 17 12 21Z'

export default function DailyStory() {
  const { current } = useCompleted()
  const navigate = useNavigate()
  // Development only: /?day=42 shows the Home screen of any day.
  const preview = Number(useSearchParams()[0].get('day'))
  const day = TEST_UNLOCK_ALL && preview >= 1 && preview <= 90 ? Math.floor(preview) : current
  const done = sessionsDone(day)
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const full = done >= SESSIONS_PER_DAY
  const title = dayTitle(day)
  const teaser = homeInvite(day)
  const invite = full
    ? L('Du hast heute alle Minuten geschafft. Großartig!', 'Hôm nay bạn đã tập xong tất cả. Tuyệt vời!')
    : L(teaser.de, teaser.vi, homeEnglish[day-1]?.[1])

  // Self-encouragement: tap the button and little hearts rise over today's picture.
  const [determined, setDetermined] = useState(false)
  const [earned, setEarned] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(resetTimer.current), [])
  const resolve = () => {
    if (determined) return
    setEarned(checkInToday(day))
    setDetermined(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setDetermined(false), 2600)
  }

  const art = dayArt(day)
  const artReady = useImagesReady([art])
  // fetch tomorrow's scene ahead so it opens at once (the service worker keeps it)
  useEffect(() => { if (artReady && day < 90) new Image().src = dayArt(day + 1) }, [artReady, day])
  return (
    <>
    {!artReady && <Loader />}
    <section className={`home3${determined ? ' is-determined' : ''}`} style={{ backgroundImage: `url('${art}')` }}>
      <div className="home3-props">
        <div className="home3-prop is-day">
          <span>{L('Tag', 'Ngày')}</span>
          <b>{String(day).padStart(2, '0')}</b>
        </div>
        <h1 className="home3-title">{L(title.de, title.vi, homeEnglish[day-1]?.[0])}</h1>
        <div className="home3-prop is-min">
          <span>{L('Minute', 'Phút')}</span>
          <b>{done}<small>/{SESSIONS_PER_DAY}</small></b>
        </div>
      </div>
      <p className="home3-invite">{invite}</p>

      <div className="home3-spacer" />

      {determined && <div className="home3-hearts" aria-hidden="true">
        {[0, 1, 2, 3, 4].map(i => <svg key={i} viewBox="0 0 24 24"><path d={HEART} /></svg>)}
      </div>}

      {full && <button type="button" className="home3-note" onClick={() => navigate(`/journal/${day}`)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" /><path d="M9 11h7M9 15h5" /></svg>
        {L('Vestibus Zettel von heute', 'Mẩu giấy hôm nay của Vestibu')}
      </button>}

      <button type="button" className="home3-encourage" onClick={(e) => { e.stopPropagation(); resolve() }} disabled={determined} aria-label={determined && earned ? L('+1 Herz', '+1 tim') : L('Ich schaffe das!', 'Mình làm được!')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={HEART} /></svg>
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
