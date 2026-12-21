import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import './journal.css'
import './home.css'
import { BackKey, Chevron, GoldButton, Hearts, Sheet, type FaceMood } from '../components/Adventure'
import { InkDice, InkMood, InkPlay, InkStar, InkTest } from '../components/inkIcons'
import { dayPictureFiles } from '../components/DayPicture'
import { atDesk, DeskPose, HomeScene } from '../components/homeScenes'
import { bonusKind } from '../data/bonusSchedule'
import { affirmationFor, SESSIONS_PER_DAY, TEST_UNLOCK_ALL } from '../data/program'
import { dayTitle, regionFor, regions } from '../data/story'
import { dayStoryText } from '../data/storyDays'
import { daySpot } from '../data/mapPlaces'
import { reflectionOf, sessionsDone, setComparison, setMood, useCompleted, useHearts } from '../lib/progress'
import { testDone, testLabel } from '../lib/checks'
import { L, quoted } from '../lib/i18n'

const MOODS: [FaceMood, string][] = [
  ['uncomfortable', L('Unwohl', 'Khó chịu')], ['tired', L('Etwas müde', 'Hơi mệt')], ['neutral', L('Normal', 'Bình thường')],
  ['okay', L('Ganz gut', 'Khá ổn')], ['great', L('Sehr gut', 'Rất tốt')],
]
const COMPARE = [['harder', L('Schwerer', 'Khó hơn', 'Harder')], ['same', L('Wie zuvor', 'Như lần trước', 'The same')], ['easier', L('Leichter', 'Dễ hơn', 'Easier')]] as const
const ROOM = `${import.meta.env.BASE_URL}home/study.webp`

/** One page per practised day, built like Home on one screen: Vestibu in that day's place doing its movement, the story in his speech bubble, and how it felt below. */
export default function Journal() {
  // Load the map code early so the map opens at once from the place button.
  useEffect(() => { void import('./MapScreen').catch(() => {}) }, [])
  const navigate = useNavigate()
  const wanted = Number(useParams().day)
  const fromMap = useLocation().state?.from === '/map'
  const { completed } = useCompleted()
  useHearts() // redraws after a heart or an answer is saved
  // Only experienced days get a page, never empty pages for days not yet practised.
  const pages = useMemo(() => [...new Set(TEST_UNLOCK_ALL ? Array.from({ length: 90 }, (_, i) => i + 1) : completed)].filter(d => d >= 1 && d <= 90).sort((a, b) => a - b), [completed])
  const [selected, setDay] = useState<number>()
  const last = [...completed].sort((a, b) => a - b).pop() ?? pages[pages.length - 1]
  const day = [selected, wanted, last].find(d => d !== undefined && pages.includes(d))
  const [dir, setDir] = useState<'next' | 'prev'>('next')
  const [range, setRange] = useState<number>()
  const [reading, setReading] = useState(false)
  const [asking, setAsking] = useState<'mood' | 'compare'>()
  const [long, setLong] = useState(false)
  const story = useRef<HTMLParagraphElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)

  // Neighbouring pictures are fetched ahead so turning the page is instant.
  useEffect(() => {
    if (day === undefined) return
    const i = pages.indexOf(day)
    for (const d of [pages[i - 1], pages[i + 1]]) if (d) for (const src of dayPictureFiles(d)) new Image().src = src
  }, [day, pages])
  useEffect(() => { setAsking(undefined) }, [day])
  // The story is cut after a few lines in the bubble; "read on" shows it whole.
  useLayoutEffect(() => { const p = story.current; setLong(!!p && p.scrollHeight > p.clientHeight + 2) }, [day])

  const back = () => navigate(fromMap ? (day ? `/map?day=${day}` : '/map') : '/', { replace: true })

  if (day === undefined) return <main className="adv-page is-home is-ink jr">
    <div className="home-stage">
      <HomeScene day={1} happy={false} />
      <div className="home-top">
        <header><BackKey onClick={back} /><h1 className="jr-title">{L('Tagebuch', 'Nhật ký', 'Journal')}</h1><Hearts /></header>
        <section className="home-talk jr-talk">
          <p className="home-tag">{L('Seite 1', 'Trang 1', 'Page 1')}</p>
          <h2>{L('Hier entsteht dein Tagebuch.', 'Nhật ký của bạn sẽ ở đây.', 'Your journal will grow here.')}</h2>
          <p className="jr-story">{L('Nach deiner ersten Übungsminute kannst du hier festhalten, wie du dich gefühlt hast.', 'Sau phút tập đầu tiên, bạn có thể ghi lại cảm nhận của mình tại đây.')}</p>
        </section>
      </div>
      <footer className="home-foot">
        {testDone() ? <GoldButton art={<InkPlay />} onClick={() => navigate('/workouts/1?session=1')}>{L('Erste Minute starten', 'Bắt đầu phút tập đầu tiên')}</GoldButton>
          : <GoldButton art={<InkTest />} onClick={() => navigate('/check/start')}>{testLabel()}</GoldButton>}
      </footer>
    </div>
  </main>

  const idx = pages.indexOf(day)
  const go = (to: number) => { if (to < 0 || to >= pages.length || to === idx) return; setDir(to > idx ? 'next' : 'prev'); setDay(pages[to]) }
  const onDown = (e: PointerEvent) => { touch.current = { x: e.clientX, y: e.clientY } }
  const onUp = (e: PointerEvent) => {
    if (!touch.current) return
    const dx = e.clientX - touch.current.x, dy = e.clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? idx + 1 : idx - 1)
  }

  const title = dayTitle(day), spot = daySpot(day), done = sessionsDone(day), felt = reflectionOf(day)
  const desk = atDesk(day), text = dayStoryText(day)
  // How it felt: first the face, then (from the second page on) the comparison, then one line that can be changed.
  const step = asking ?? (!felt.mood ? 'mood' : idx > 0 && !felt.comparison ? 'compare' : 'felt')
  const moodName = MOODS.find(([key]) => key === felt.mood)?.[1], compareName = COMPARE.find(([key]) => key === felt.comparison)?.[1]

  return <main className="adv-page is-home is-ink jr">
    {desk && <img className="home-far" src={ROOM} alt="" />}
    <div className={`home-stage${desk ? ' is-busy' : ''}`} onPointerDown={onDown} onPointerUp={onUp}>
      {desk ? <><img className="home-room" src={ROOM} alt="" />
        <div className="home-vestibu" aria-hidden="true"><DeskPose key={day} day={day} /></div></> : <HomeScene key={day} day={day} happy={false} />}

      <div className="home-top">
        <header><BackKey onClick={back} /><h1 className="jr-title">{L('Tagebuch', 'Nhật ký', 'Journal')}</h1><Hearts /></header>
        <section key={day} className={`home-talk jr-talk is-${dir}`}>
          <button type="button" className="home-tag jr-tag" aria-haspopup="dialog" onClick={() => setRange(regions.findIndex(r => r.id === regionFor(day).id))}>{L('Tag', 'Ngày')} {day} ▾</button>
          <button type="button" className="jr-place" onClick={() => navigate(`/map?day=${day}`, { state: { from: `/journal/${day}` } })}>{L(spot.de, spot.vi, spot.en)} ›</button>
          <h2>{L(title.de, title.vi, title.en)}</h2>
          <p ref={story} className="jr-story">{text}</p>
          {long && <button type="button" className="jr-more" onClick={() => setReading(true)}>{L('Weiterlesen', 'Đọc tiếp', 'Read on')}</button>}
          <p className="jr-thought">{quoted(affirmationFor(day))}</p>
        </section>
      </div>

      <footer className="home-foot">
        <div className="jr-feel">
          {step === 'felt' ? <button type="button" className="jr-felt" onClick={() => setAsking('mood')}>
              <InkMood mood={felt.mood!} /><span>{moodName}{compareName && <> · {compareName}</>}</span><u>{L('Ändern', 'Sửa', 'Change')}</u></button>
            : <><p>{step === 'mood' ? L('Wie fühlst du dich heute?', 'Hôm nay bạn thấy thế nào?', 'How do you feel today?') : L('Und im Vergleich zum letzten Mal?', 'So với lần trước thì sao?', 'And compared with last time?')}</p>
              {step === 'mood'
                ? <div className="jr-moods">{MOODS.map(([key, label]) => <button type="button" key={key} aria-label={label} aria-pressed={felt.mood === key} onClick={() => { setMood(day, key); setAsking(undefined) }}><InkMood mood={key} /></button>)}</div>
                : <div className="jr-compare">{COMPARE.map(([key, label]) => <button type="button" key={key} aria-pressed={felt.comparison === key} onClick={() => { setComparison(day, key); setAsking(undefined) }}>{label}</button>)}</div>}</>}
        </div>
        <div className="home-row jr-row">
          <button type="button" className="jr-turn" aria-label={L('Vorheriger Tag', 'Ngày trước', 'Previous day')} disabled={idx === 0} onClick={() => go(idx - 1)}><Chevron /></button>
          {!testDone() ? <GoldButton art={<InkTest />} onClick={() => navigate('/check/start')}>{testLabel()}</GoldButton>
            : done < SESSIONS_PER_DAY ? <GoldButton art={<InkPlay />} onClick={() => navigate(`/workouts/${day}?session=${done + 1}`)}>{L(`Minute ${done + 1} üben`, `Tập phút ${done + 1}`, `Practise minute ${done + 1}`)}</GoldButton>
            : <button type="button" className="home-can jr-home" onClick={() => navigate('/', { replace: true })}>{L('Zur Startseite', 'Về màn chính', 'Home')}</button>}
          <button type="button" className="jr-turn" aria-label={L('Nächster Tag', 'Ngày sau', 'Next day')} disabled={idx === pages.length - 1} onClick={() => go(idx + 1)}><Chevron flip /></button>
        </div>
      </footer>
    </div>

    {reading && <Sheet title={L(title.de, title.vi, title.en)} onClose={() => setReading(false)}><p className="jr-read">{text}</p><p className="jr-thought">{quoted(affirmationFor(day))}</p></Sheet>}
    {range !== undefined && <Sheet title={L('Tag wählen', 'Chọn ngày')} onClose={() => setRange(undefined)}>
      <div className="jr-chapters">{regions.map((r, i) => <button type="button" key={r.id} aria-pressed={range === i} onClick={() => setRange(i)}><b>{r.start}–{r.end}</b>{L(r.name.de, r.name.vi, r.name.en)}</button>)}</div>
      <div className="jr-days">{Array.from({ length: regions[range].end - regions[range].start + 1 }, (_, i) => regions[range].start + i).map((d, i) => {
        const special = bonusKind(d)
        return <button type="button" key={d} style={{ '--i': i } as CSSProperties} aria-current={day === d ? 'date' : undefined} disabled={!pages.includes(d)} onClick={() => { setRange(undefined); go(pages.indexOf(d)) }}
          aria-label={`${L('Tag', 'Ngày')} ${d}${special === 'favorite' ? ' · ' + L('Lieblingsübung', 'Bài yêu thích', 'Favourite') : special === 'game' ? ' · ' + L('Spieltag', 'Ngày trò chơi', 'Game day') : ''}`}>
          {d}{special === 'favorite' ? <InkStar /> : special === 'game' ? <InkDice /> : null}</button>
      })}</div>
      <p className="jr-key"><InkStar />{L('Lieblingsübung', 'Chọn bài yêu thích', 'Favourite')}<InkDice />{L('Spieltag', 'Ngày trò chơi', 'Game day')}</p>
    </Sheet>}
  </main>
}
