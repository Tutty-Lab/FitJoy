import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import './home.css'
import { Brand, GoldButton, Hearts } from '../components/Adventure'
import { DiceIcon, StarIcon } from '../components/adventureArt'
import { InkBook, InkChest, InkDice, InkGear, InkMap, InkPlay, InkTest } from '../components/inkIcons'
import { SaveInvite } from '../components/SaveInvite'
import Loader from '../components/Loader'
import { usePictures } from '../lib/pictures'
import { Heart } from '../components/game'
import { atDesk, DeskPose, homeFiles, HomeScene } from '../components/homeScenes'
import { bonusKind } from '../data/bonusSchedule'
import { homeInvite } from '../data/homeInvite'
import { SESSIONS_PER_DAY, TEST_UNLOCK_ALL } from '../data/program'
import { dayTitle } from '../data/story'
import { checkInToday, sessionsDone, useCompleted } from '../lib/progress'
import { chestState } from '../lib/balanceCode'
import { PARTS, partsDone, testDone, testLabel } from '../lib/checks'
import { loadProfile } from '../lib/profile'
import { SHOW_STREAK } from '../lib/flags'
import { L } from '../lib/i18n'
import { StreakSheet } from './Streak'

const BASE = import.meta.env.BASE_URL
const ROOM = `${BASE}home/study.webp`
const VESTIBU = ['desk', 'desk-blink', 'desk-happy'].map(n => `${BASE}vestibu/line/${n}.webp`)

/** Home: Vestibu says what is next, at his desk or where the day happens on the map (homeScenes.tsx); one row of keys above him, one gold button below.
    The gold button is the first self-test until that is done, then the day's minute. */
export default function DailyStory() {
  const { completed, current, finished } = useCompleted()
  const navigate = useNavigate()
  // Development only: /?day=42 shows the Home screen of any day.
  const [params] = useSearchParams()
  const preview = Number(params.get('day'))
  const day = TEST_UNLOCK_ALL && preview >= 1 && preview <= 90 ? Math.floor(preview) : current
  const done = sessionsDone(day)
  const next = Math.min(SESSIONS_PER_DAY, done + 1)
  const full = done >= SESSIONS_PER_DAY
  const title = dayTitle(day), teaser = homeInvite(day), kind = bonusKind(day)
  const chest = chestState(completed) === 'ready'
  const test = !testDone(), lastTest = !test && finished && !loadProfile()?.checks?.end

  // Self-encouragement, on every tap: Vestibu beams and little hearts fly from the button to the heart counter, which pops when they land.
  // The first tap of the day earns one heart (+1 at the counter).
  const [cheer, setCheer] = useState<'no' | 'yes' | 'earned'>('no')
  const [tap, setTap] = useState(0), [flight, setFlight] = useState<CSSProperties>({}), [plus, setPlus] = useState(false)
  const can = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), land = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(land.current) }, [])
  const encourage = () => {
    const from = can.current?.getBoundingClientRect(), to = document.querySelector('.home-top .adv-hearts')?.getBoundingClientRect()
    if (from && to) setFlight({ left: from.left + from.width / 2, top: from.top, '--dx': `${to.left + to.width / 2 - from.left - from.width / 2}px`, '--dy': `${to.top + to.height / 2 - from.top}px` } as CSSProperties)
    setTap(t => t + 1)
    setCheer(c => c === 'earned' ? c : 'yes')
    clearTimeout(timer.current); clearTimeout(land.current)
    land.current = setTimeout(() => { const got = checkInToday(day); setPlus(got); if (got) setCheer('earned'); setTap(t => t + 1) }, 900)
    timer.current = setTimeout(() => { setCheer('no'); setPlus(false) }, 2800)
  }

  const desk = test || atDesk(day), still = test || cheer !== 'no' // the old desk pictures: before the self-test, and for the cheer at the desk
  const ready = usePictures([...(desk ? [ROOM, ...VESTIBU] : []), ...(test ? [] : homeFiles(day))])
  const prop = (to: string, label: string, icon: ReactNode) => <button type="button" className="home-prop" onClick={() => navigate(to)}>{icon}<span>{label}</span></button>
  // The teaser's question stands out below its opening line.
  const part = test ? partsDone() : 0
  const line = test ? [L('Wie gut sind wir aufeinander eingespielt? Danach üben wir zusammen!', 'Mình và bạn hợp nhau đến đâu nhỉ? Làm xong, mình cùng tập nhé!', 'How well do we work together? Then we practise!'),
    L('Noch 2 Teile, je etwa 10 Minuten. Danach üben wir zusammen!', 'Còn 2 phần, mỗi phần khoảng 10 phút. Xong là mình cùng tập nhé!', '2 parts to go, about 10 minutes each. Then we practise together!'),
    L('Nur noch der letzte Teil, etwa 10 Minuten. Danach üben wir zusammen!', 'Chỉ còn phần cuối, khoảng 10 phút. Xong là mình cùng tập nhé!', 'Only the last part left, about 10 minutes. Then we practise together!')][Math.min(part, 2)]
    : full ? L('Du hast heute alle Minuten geschafft. Großartig!', 'Hôm nay bạn đã tập xong cả ba phút. Tuyệt vời!', 'You’ve done all your minutes today. Wonderful!') : L(teaser.de, teaser.vi, teaser.en)
  const [, lead, question] = line.match(/^(.+?[.!?…])\s+(.+)$/) ?? [, '', line]

  return <main className="adv-page is-home is-ink">
    {!ready && <Loader />}
    {desk && <img className="home-far" src={ROOM} alt="" />}
    <div className={`home-stage ${cheer !== 'no' ? 'is-happy' : ''} ${desk && !test ? 'is-busy' : ''}`}>
      {desk ? <><img className="home-room" src={ROOM} alt="" />
        <div className="home-vestibu" aria-hidden="true">{still ? VESTIBU.map(src => <img key={src} src={src} alt="" draggable={false} />) : <DeskPose day={day} />}</div></> : <HomeScene day={day} happy={cheer !== 'no'} tryPose={TEST_UNLOCK_ALL ? params.get('pose') : null} />}
      <button type="button" className="home-face" aria-label={L('Vestibu anstupsen', 'Chạm vào Vestibu', 'Tap Vestibu')} onClick={encourage} />

      <div className="home-top">
        <header><Brand small /><span key={tap} className={`home-wallet ${tap ? 'is-pop' : ''}`}><Hearts />{plus && <b className="home-plus">+1</b>}</span></header>
        <nav aria-label={L('Menü', 'Menu', 'Menu')}>
          {prop('/collection', L('Spiele', 'Trò chơi', 'Games'), <InkDice />)}
          {prop('/map', L('Reise', 'Hành trình', 'Journey'), <InkMap />)}
          {prop('/journal', L('Tagebuch', 'Nhật ký'), <InkBook />)}
          {prop('/profile', L('Profil', 'Cài đặt', 'Settings'), <InkGear />)}
        </nav>
        <section className="home-talk">
          <p className="home-tag">{L('Tag', 'Ngày')} {day} · {test ? `${L('Teil', 'phần', 'part')} ${Math.min(PARTS, part + 1)}/${PARTS}` : `${done}/${SESSIONS_PER_DAY} ${L('Minuten', 'phút', 'minutes')}`}</p>
          <h1>{test ? L('Dein Selbsttest', 'Bài tự kiểm tra', 'Your self-test') : L(title.de, title.vi, title.en)}</h1>
          <p className="home-line">{lead && <span>{lead}</span>}<b>{question}</b></p>
          {!test && kind !== 'exercise' && <p className="home-special">{kind === 'favorite'
            ? <><StarIcon />{L('Heute: Lieblingsübung wählen', 'Hôm nay: chọn bài yêu thích', 'Today: pick your favourite')}</>
            : <><DiceIcon />{L('Heute ist Spieltag', 'Hôm nay có trò chơi', 'Today is game day')}</>}</p>}
        </section>
      </div>

      {cheer !== 'no' && <div key={tap >> 1} className="home-hearts" style={flight} aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ '--i': i } as CSSProperties}><Heart size={30} /></i>)}</div>}

      <footer className="home-foot">
        {chest && <button type="button" className="home-test" onClick={() => navigate('/treasure')}><InkChest />{L('Deine Schatztruhe öffnen', 'Mở rương kho báu', 'Open your treasure chest')}<i>›</i></button>}
        {lastTest && !full && <button type="button" className="home-test" onClick={() => navigate('/check/end')}><InkTest />{L('Dein zweiter Selbsttest', 'Bài tự kiểm tra lần hai', 'Your second self-test')}<i>›</i></button>}
        <div className="home-row">
          <button ref={can} key={tap >> 1} type="button" className={`home-can ${tap ? 'is-tapped' : ''}`} onClick={encourage}><Heart size={24} />{cheer === 'earned' ? L('+1 Herz', '+1 tim', '+1 heart') : L('Ich schaffe das!', 'Mình làm được!', 'I can do it!')}</button>
        </div>
        {test ? <GoldButton art={<InkTest />} onClick={() => navigate('/check/start')}>{testLabel()}</GoldButton>
          : lastTest && full ? <GoldButton art={<InkTest />} onClick={() => navigate('/check/end')}>{L('Dein zweiter Selbsttest', 'Bài tự kiểm tra lần hai', 'Your second self-test')}</GoldButton>
          : <GoldButton art={<InkPlay />} onClick={() => navigate(`/workouts/${day}?session=${next}`)}>{full ? L('Nochmal üben', 'Tập lại') : done ? L('Weiter', 'Tiếp tục') : L('Los geht’s', 'Bắt đầu tập', 'Let’s start')}</GoldButton>}
      </footer>
    </div>
    {ready && <SaveInvite />}
    {SHOW_STREAK && params.get('streak') === '1' && <StreakSheet />}
  </main>
}
