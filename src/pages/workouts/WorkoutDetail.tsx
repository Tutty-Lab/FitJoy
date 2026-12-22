import { type CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { GoldButton, Hearts, Plain, Sheet, Steps } from '../../components/Adventure'
import { InkBook, InkBubbles, InkChest, InkDone, InkPlus, InkHome, InkPause, InkPlay, InkStar, InkWatch, InkWheel } from '../../components/inkIcons'
import { VideoToCome } from '../check/CheckTask'
import { BATH, Bits, BOAT, Chest, Cloud, FAIR, HeartRain, InFront, Place, Scroll, Ticket } from '../../components/storyProps'
import { preloadVestibu, VestibuMotion } from '../../components/VestibuMotion'
import { VideoPlayer, type VideoPlayerHandle } from '../../components/VideoPlayer'
import { bonusVideo } from '../../data/bonusVideos'
import { affirmationFor, baseExercise, baseText, baseVideo, categoryLabel, exerciseById, gamePool, localBonusFor, localDay, localExercise, PRACTICE_SECONDS, PROGRAM_DAYS, SESSIONS_PER_DAY, weekExercises, type BonusExercise } from '../../data/program'
import { bonusKind, GAME_DAYS } from '../../data/bonusSchedule'
import { completeLesson, heartsTotal, sessionsDone, useCompleted } from '../../lib/progress'
import { loadProfile, saveProfile } from '../../lib/profile'
import { playGameSound, unlockGameAudio } from '../../lib/gameAudio'
import { L, locale, quoted } from '../../lib/i18n'
import { SHOW_STREAK } from '../../lib/flags'
import { FavoriteList, FavoriteWall } from './Bonus'
import './favorite.css'
import DayStoryPage from './DayStoryPage'
import '../check/check.css'
import './practice.css'
import './chest.css'
import { FairWheel, Sign, WHEEL_FIELDS } from './Wheel'
import './wheel.css'
import { BUBBLE_COUNT, Bubbles } from './Bubbles'
import './bubbles.css'
import './bonus-done.css'
import { demoMode } from '../../lib/demo'
import { MapPiece } from '../../components/TreasureMap'
import TreasureSheet from '../../components/TreasureSheet'
import { mapPlaced } from '../../lib/treasureMap'
import './map-piece.css'

// One visit: base minute → done → bonus of the day (exercise, favourite or game) → bonus minute → story of the day.
type Stage = 'practice' | 'done' | 'bonusPick' | 'bonus' | 'bonusDone' | 'story'

// Simulated Move / Hold / Switch phases over the 60s session (demo timing, not clinical).
type Phase = 'move' | 'hold' | 'switch'
const phaseOf = (elapsed: number): Phase => (elapsed < 20 ? 'move' : elapsed < 40 ? 'hold' : 'switch')
/** Letters on the paper with the title: as large as its longest word and its length allow. */
const titleSize = (title: string, width: number) => Math.min(44, width * 1.62 / Math.max(...title.split(/[ -]/).map(w => w.length)), 420 / title.length + 14)
/** What the three games and the favourite choice say: on the page before, waiting, playing, the exercise is out. `page`: how it is laid out (wheel.css, bubbles.css). */
const GAMES = {
  chest: { art: <InkChest />, page: '', place: 'wk-boat', touch: '', count: 6, again: L('Truhe öffnen', 'Mở rương', 'Open the chest'), lead: L('Schatztruhe|Überraschung', 'Rương báu|bài bất ngờ', 'Treasure|your surprise'),
    ask: L('Heute wartet eine Schatztruhe auf dich.', 'Hôm nay có một chiếc rương kho báu đang đợi bạn.', 'A treasure chest is waiting for you today.'), to: L('Zur Schatztruhe', 'Đến rương kho báu', 'To the treasure chest'),
    say: [L('Was wohl in der Truhe steckt?', 'Có gì trong rương nhỉ?', 'What could be in the chest?'), L('Huch, da bewegt sich etwas!', 'Ối, nó đang động đậy kìa!', 'Oh, something is moving!'), L('Tada! Sie ist offen!', 'Ta-đa! Mở được rồi!', 'Ta-da! It’s open!')], gives: L('Sie schenkt dir ', 'Rương sẽ tặng bạn ', 'It has ') },
  wheel: { art: <InkWheel />, page: 'wide', place: 'wk-fair', touch: ' is-wheel', count: WHEEL_FIELDS, again: L('Drehen', 'Quay', 'Spin'), lead: L('Glücksrad|hat gewählt', 'Vòng quay|đã chọn', 'The wheel|has chosen'),
    ask: L('Heute wählt das Glücksrad deinen Bonus.', 'Hôm nay vòng quay sẽ chọn bài bonus cho bạn.', 'Today the lucky wheel picks your bonus.'), to: L('Zum Glücksrad', 'Đến vòng quay', 'To the lucky wheel'),
    say: [L('Dreh am Glücksrad!', 'Quay thử vận may nào!', 'Spin the lucky wheel!'), L('Wo bleibt es wohl stehen?', 'Dừng ở đâu đây nhỉ?', 'Where will it stop?'), L('Tada! Die ist es!', 'Ta-đa! Trúng rồi!', 'Ta-da! This is the one!')], gives: L('Es schenkt dir ', 'Vòng quay sẽ tặng bạn ', 'It has ') },
  bubbles: { art: <InkBubbles />, page: 'below', place: 'wk-bath', touch: '', count: BUBBLE_COUNT, again: L('Überrasch mich', 'Chọn giúp tôi', 'Surprise me'), lead: L('Plopp!|aus der Blase', 'Bốp!|từ bong bóng', 'Pop!|from the bubble'),
    ask: L('Heute steckt dein Bonus in einer Seifenblase.', 'Hôm nay bài bonus trốn trong một quả bong bóng.', 'Today your bonus is hiding in a soap bubble.'), to: L('Zu den Seifenblasen', 'Đến chỗ bong bóng', 'To the bubbles'),
    say: [L('Such dir eine Blase aus!', 'Chạm một quả bong bóng nhé!', 'Touch a bubble!'), L('Huch, wo will die denn hin?', 'Ơ, nó bay đi đâu thế?', 'Oh, where is it going?'), L('Plopp! Da ist sie!', 'Bốp! Bài của bạn đây!', 'Pop! Here it is!')], gives: L('In jeder steckt ', 'Mỗi quả giấu ', 'Each one has ') },
  favorite: { art: <InkStar />, page: '', place: 'wk-wall', touch: '', count: 0, again: L('In meine Sammlung', 'Lưu vào bộ sưu tập', 'Save to my collection'), lead: L('Gemerkt!|deine liebste', 'Đã lưu!|bài bạn thích', 'Saved!|your favourite'),
    ask: L('Welche Bonusübung war deine liebste?', 'Tuần này bạn thích bài bonus nào nhất?', 'Which bonus exercise was your favourite?'), to: L('Lieblingsübung wählen', 'Chọn bài yêu thích', 'Pick a favourite'),
    say: [L('Welche Übung mochtest du am liebsten?', 'Tuần này bạn thích bài nào nhất?', 'Which exercise did you like best?'), L('Eine gute Wahl!', 'Chọn khéo quá!', 'Good choice!'), L('Jetzt ist sie in deiner Sammlung!', 'Đã có trong bộ sưu tập của bạn!', 'It’s in your collection now!')], gives: '' },
}
const XP_SESSION = 10
const XP_BONUS = 5
const sound = (kind: 'tick' | 'bell') => { if (loadProfile()?.chime ?? true) playGameSound(kind) }
const hush = () => { try { window.speechSynthesis?.cancel() } catch { /* unsupported */ } }

export default function WorkoutDetail() {
  const day = Number(useParams().day)
  const location = useLocation()
  const navigate = useNavigate()
  const { statusOf, finished, streak, doneToday } = useCompleted()
  const params = new URLSearchParams(location.search)
  const asked = Number(params.get('session'))
  const session = useMemo(() => Number.isInteger(asked) && asked >= 1 && asked <= SESSIONS_PER_DAY ? asked : Math.min(SESSIONS_PER_DAY, sessionsDone(day) + 1), [day, location.search]) // eslint-disable-line react-hooks/exhaustive-deps
  // ?bonus=1 opens the day's bonus straight away; state.bonus starts one exercise from the favourites.
  const showBonus = Boolean(params.get('bonus'))
  const injected = (location.state as { bonus?: BonusExercise; from?: string } | null) ?? null

  const kind = bonusKind(day)
  const own = localBonusFor(day), game = kind === 'favorite' ? kind : GAME_DAYS[day], play = game && GAMES[game] // the games and the choice are on the page of the bonus minute
  const again = (import.meta.env.DEV || demoMode) && params.get('show') === 'game' // for looking only (and the demo key on the Games page): the games can be played again and again, nothing is saved
  const saved = again ? undefined : kind === 'favorite' ? loadProfile()?.favorites?.[day] : kind === 'game' ? loadProfile()?.games?.[day] : undefined
  const chosen = exerciseById(saved)
  const known = own ?? (chosen && localExercise(chosen))

  const [stage, setStage] = useState<Stage>('practice')
  const [pick, setPick] = useState<BonusExercise | null>(null)
  const [firstMinute, setFirstMinute] = useState(false)
  const [mapSheet, setMapSheet] = useState(false) // the day's treasure-map piece, handed over after the first minute; it stays here until it is put in
  const [gained, setGained] = useState(false) // at most three hearts a day
  const [extra, setExtra] = useState(false) // practised again, this minute was done before
  const [remaining, setRemaining] = useState(PRACTICE_SECONDS)
  const [running, setRunning] = useState(false)
  const [guide, setGuide] = useState(false)
  const [stopping, setStopping] = useState<false | 'leave' | 'home'>(false)
  const [opening, setOpening] = useState<0 | 1 | 2>(0) // the game: ready, it plays, the exercise is out
  // Six exercises are in the game; the wheel has each of them twice. The favourite is one of this week's.
  const fields = useMemo(() => { if (game === 'favorite') return weekExercises(day); const pool = play ? gamePool(day, Object.values(loadProfile()?.favorites ?? {})).sort(() => Math.random() - .5) : []; return pool.length ? Array.from({ length: 6 }, (_, i) => pool[i % pool.length]) : [] }, [day]) // eslint-disable-line react-hooks/exhaustive-deps
  const [hit, setHit] = useState<number | null>(null), drawn = hit === null ? null : fields[hit % 6]
  const [lead, setLead] = useState('')
  const remainingMs = useRef(PRACTICE_SECONDS * 1000)
  const player = useRef<VideoPlayerHandle>(null)
  const resume = useRef(false)
  const spoke = useRef(false)
  const affirmation = affirmationFor(day)
  const video = baseVideo()

  const reset = () => { remainingMs.current = PRACTICE_SECONDS * 1000; setRemaining(PRACTICE_SECONDS); setRunning(false); spoke.current = false }
  useEffect(() => {
    reset(); setFirstMinute(false); setMapSheet(false); setStopping(false); setOpening(0); setHit(null); setFromChest(false); setLead('')
    setPick(injected?.bonus ?? null)
    // For looking at the page only, never in the real app: ?show=done opens it as after a first minute, without saving anything.
    const show = import.meta.env.DEV && params.get('show') === 'done'
    setExtra(false); setGained(show); if (show) setFirstMinute(true)
    setStage(show ? 'done' : injected?.bonus ? 'bonus' : showBonus ? 'bonusPick' : 'practice')
  }, [day, session, showBonus]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.scrollTo(0, 0) }, [stage])
  useEffect(() => { void preloadVestibu('hug', 'encore') }, []) // after a minute he jumps in at once
  useEffect(() => {
    const pause = () => { if (document.hidden) { player.current?.pause(); setRunning(false) } }
    document.addEventListener('visibilitychange', pause)
    return () => { document.removeEventListener('visibilitychange', pause); hush() }
  }, [])
  useEffect(() => {
    if (!running || (stage !== 'practice' && stage !== 'bonus')) return
    const startedAt = performance.now(), available = remainingMs.current
    const id = setInterval(() => setRemaining(Math.ceil(Math.max(0, available - (performance.now() - startedAt)) / 1000)), 100)
    return () => { clearInterval(id); remainingMs.current = Math.max(0, available - (performance.now() - startedAt)) }
  }, [running, stage])
  useEffect(() => {
    if (!running) return
    if (remaining > 0 && remaining <= 3) sound('tick')
    // Read the day's thought aloud once when the hold phase begins.
    if (stage !== 'practice' || spoke.current || phaseOf(PRACTICE_SECONDS - remaining) !== 'hold') return
    spoke.current = true
    if (!(loadProfile()?.chime ?? true)) return
    try {
      hush()
      const u = new SpeechSynthesisUtterance(affirmation)
      u.lang = locale; u.rate = 0.95
      window.speechSynthesis.speak(u)
    } catch { /* speech unsupported */ }
  }, [remaining, running, stage]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (remaining !== 0 || (stage !== 'practice' && stage !== 'bonus')) return
    setRunning(false)
    sound('bell')
    if (stage === 'bonus') { saveProfile({ xp: (loadProfile()?.xp ?? 0) + XP_BONUS }); setStage('bonusDone'); return }
    const before = sessionsDone(day), hearts = heartsTotal()
    // Legacy streak screen, hidden while only hearts are shown.
    if (!doneToday && SHOW_STREAK) { try { sessionStorage.setItem('fitjoy.streakUp', String(streak)) } catch { /* private mode */ } }
    completeLesson(day, session)
    setGained(heartsTotal() > hearts)
    setFirstMinute(before === 0)
    setExtra(sessionsDone(day) === before)
    const boost = loadProfile()?.boost ?? 0
    saveProfile({ xp: (loadProfile()?.xp ?? 0) + (boost > 0 ? XP_SESSION * 2 : XP_SESSION), ...(boost > 0 ? { boost: boost - 1 } : {}) })
    setStage('done')
  }, [remaining, stage, day, session]) // eslint-disable-line react-hooks/exhaustive-deps


  const done = sessionsDone(day)
  // All 90 days practised: the closing self-test comes next.
  const closing = finished && day === PROGRAM_DAYS && done >= SESSIONS_PER_DAY
  const home = () => navigate(closing ? (loadProfile()?.checks?.end ? '/compare' : '/check/end') : injected?.from ?? '/', { replace: true })
  // The day's story opens with the first minute, after the bonus or after skipping it.
  const leaveBonus = () => firstMinute ? setStage('story') : home()
  const showBonusMinute = (b: BonusExercise, where = '') => { unlockGameAudio(); setPick(b); setLead(where); reset(); setStage('bonus') }
  // Each game plays in one take (chest.css, wheel.css, bubbles.css); the exercise follows when its paper fills the picture.
  const scene = useRef<HTMLDivElement>(null), sayHeight = useRef(0), before = useRef<{ scene: DOMRect; say: DOMRect } | null>(null), unboxed = useRef<(b?: BonusExercise | null) => void>(null)
  const [fromChest, setFromChest] = useState(false)
  unboxed.current = (b = drawn) => { if (!b) return; if (!again) { const key = game === 'favorite' ? 'favorites' : 'games'; saveProfile({ [key]: { ...loadProfile()?.[key], [day]: b.id } }) } const el = scene.current, say = el?.nextElementSibling; before.current = el && say ? { scene: el.getBoundingClientRect(), say: say.getBoundingClientRect() } : null; setOpening(0); setFromChest(true); showBonusMinute(b, play!.lead) }
  const unboxing = opening > 0
  useEffect(() => {
    if (!unboxing) return
    playGameSound('tap')
    const out = () => { setOpening(2); playGameSound('sparkle') }, on = () => unboxed.current?.()
    const ids: [number, () => void][] = game === 'wheel' ? [[4300, out], [6150, on]]
      : game === 'favorite' ? [[620, out], [2780, on]]
      : game === 'bubbles' ? [...[280, 420, 560, 700].map((ms): [number, () => void] => [ms, () => playGameSound('tick')]), [1700, () => playGameSound('tap')], [2750, out], [4850, on]]
      : [[560, () => playGameSound('tap')], ...[1130, 1250, 1370, 1490, 1580].map((ms): [number, () => void] => [ms, () => playGameSound('tick')]), [1950, out], [2950, () => playGameSound('tap')], [4500, on]]
    const timers = ids.map(([ms, f]) => setTimeout(f, ms))
    return () => timers.forEach(clearTimeout)
  }, [unboxing])
  useLayoutEffect(() => { // from the picture of the game to the frame of the video: let it glide
    const was = before.current, el = scene.current, say = el?.nextElementSibling
    if (stage !== 'bonus' || !was) return
    before.current = null
    if (!el || !say || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const now = el.getBoundingClientRect(), by = was.say.top - say.getBoundingClientRect().top, glide = { duration: 480, easing: 'cubic-bezier(.3,.7,.3,1)' }
    el.animate([{ margin: `${was.scene.top - now.top}px ${now.right - was.scene.right}px ${now.bottom - was.scene.bottom}px ${was.scene.left - now.left}px`, maxHeight: `${was.scene.height}px` }, {}], glide)
    say.animate(by < 0 ? [{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'translateY(30px)', opacity: 0, offset: .45 }, {}] : [{ transform: `translateY(${by}px)` }, {}], glide)
  }, [stage])
  const fresh = remaining === PRACTICE_SECONDS && !running
  if (!Number.isInteger(day) || day < 1 || day > PROGRAM_DAYS || (statusOf(day) === 'locked' && !showBonus)) return <Navigate to="/" replace />
  const back = () => {
    if (stage === 'practice' && fresh) home()
    else if (stage === 'practice' || stage === 'bonus') { resume.current = running; player.current?.pause(); setRunning(false); hush(); setStopping('leave') }
    else if (stage === 'bonusPick' && !showBonus) setStage('done')
    else if (stage === 'done' || stage === 'bonusDone') leaveBonus()
    else home()
  }
  const go = () => { unlockGameAudio(); if (stage === 'practice') player.current?.play(); else setRunning(true) }
  const pauseNow = () => { if (stage === 'practice') player.current?.pause(); setRunning(false); hush() }
  const stopSheet = stopping && <Sheet title={L('Übung beenden?', 'Dừng lượt tập?')} onClose={() => { setStopping(false); if (resume.current) go() }}>
    <p>{L('Diese unvollständige Minute wird nicht gezählt.', 'Phút chưa hoàn thành sẽ không được ghi nhận.')}</p>
    <GoldButton onClick={() => { setStopping(false); if (resume.current) go() }}>{L('Weiter üben', 'Tiếp tục tập')}</GoldButton>
    <Plain onClick={() => stopping === 'home' ? navigate('/', { replace: true }) : stage === 'bonus' ? leaveBonus() : home()}>{L('Übung beenden', 'Dừng bài tập')}</Plain>
  </Sheet>
  const guideSheet = guide && <Sheet title={L('Die vertraute Übung', 'Động tác quen thuộc', 'Your familiar exercise')} onClose={() => setGuide(false)}>
    <p>{L('Sieh dir die Bewegung in Ruhe an. Du kannst dich immer an etwas Stabilem festhalten.', 'Xem động tác thật thong thả. Bạn luôn có thể vịn chỗ chắc chắn.', 'Take your time with the movement. You can always hold on to something stable.')}</p>
    <Steps items={baseText.steps} />
    <GoldButton art={<InkPlay />} onClick={() => { setGuide(false); go() }}>{fresh ? L('Üben · 60 Sekunden', 'Bắt đầu tập · 60 giây', 'Practise · 60 seconds') : L('Weiter üben', 'Tiếp tục tập')}</GoldButton>
  </Sheet>

  if (stage === 'story') return <DayStoryPage day={day} bonus={known ?? pick ?? undefined} onDone={home} />

  if (stage === 'practice') {
    const phase = phaseOf(PRACTICE_SECONDS - remaining), ending = remaining <= 5
    const hello = localDay(day).begruessung, hold = L('*Du kannst dich jederzeit festhalten.*', '*Bạn luôn có thể vịn chỗ chắc chắn.*', '*You can always hold on to something stable.*')
    const words = fresh ? `${session === 1 ? L(hello, hello, 'Good to see you! Let’s take one calm minute together.') : L('Wir üben ganz langsam zusammen.', 'Mình cùng tập thật chậm nhé.', 'Let’s practise together, nice and slowly.')} ${hold}`
      : !running ? L('*Kleine Pause.* Atme ruhig weiter. Wenn du so weit bist, geht es weiter.', '*Nghỉ một chút.* Bạn cứ thở đều. Khi nào sẵn sàng thì mình tập tiếp nhé.', '*A little break.* Keep breathing calmly. We go on when you’re ready.')
      : ending ? L('Kehre langsam in die Ausgangsposition zurück. *Gleich geschafft!*', 'Từ từ trở về tư thế ban đầu nhé. *Sắp xong rồi!*', 'Slowly return to the starting position. *Nearly done!*')
      : phase === 'move' ? L('*Bewegen:* Hebe Knie und Kopf langsam an, nur so weit, wie es angenehm ist.', '*Di chuyển:* Nâng gối và đầu lên từ từ, trong mức dễ chịu thôi.', '*Move:* Slowly raise your knee and head, only as far as feels comfortable.')
      : phase === 'hold' ? `${L('*Halten* und laut sagen:', '*Giữ nguyên* và đọc to:', '*Hold* and say aloud:')} ${quoted(affirmation)}`
      : L('*Wechseln:* Kehre zurück und nimm die andere Seite. Halte dich bei Bedarf fest.', '*Đổi bên:* Trở về rồi đổi sang bên kia. Cần thì vịn vào nhé.', '*Switch:* Come back and change sides. Hold on if you need to.')
    // Vestibu looks over his speech bubble, as in the self-test: he nods along, and keeps quite still while holding.
    const face = fresh ? 'head-hello' : !running ? 'head-curious' : phase === 'hold' && !ending ? 'head-steady' : 'head-hello'
    return <main className="adv-page is-ink is-check"><div className="adv-col">
      <header className="adv-top chk-head">
        <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={back}><InkHome /></button>
        <span className="sr-only">{L(`Minute ${session} von 3`, `Phút ${session}/3`, `Minute ${session} of 3`)}</span>
        <Hearts />
      </header>
      <div className="adv-scene chk-video wk-video">
        <VideoPlayer key={day} ref={player} src={`${video}#t=0.1`} poster={video === baseExercise.video ? `${import.meta.env.BASE_URL}videos/workout-sample.webp` : undefined} loop minimal defaultMuted onPlaybackChange={setRunning} />
        {!running && <span className="adv-chapter">{L('Grundübung', 'Bài tập cố\u00a0định')}</span>}
        <InkWatch value={remaining} left={remaining / PRACTICE_SECONDS} label={L(`Noch ${remaining} Sekunden`, `Còn ${remaining} giây`, `${remaining} seconds left`)} />
      </div>
      <article className={`adv-talk chk-say wk-say${fresh ? '' : ' is-live'}`}>
        <div className="chk-peek"><VestibuMotion act="stand" face={face} className={!running ? '' : phase === 'hold' && !ending ? 'is-on' : 'is-nod'} /></div>
        <header><span>Vestibu</span>{!fresh && <span className="adv-beats" aria-hidden="true">{(['move', 'hold', 'switch'] as const).map((p, i, all) => <i key={p} className={i <= all.indexOf(phase) ? 'is-on' : ''} />)}</span>}</header>
        <p key={words} aria-live="polite">{words.split('*').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}</p>
      </article>
      <div className="adv-actions">
        <GoldButton art={running ? <InkPause /> : <InkPlay />} onClick={running ? pauseNow : go}>{running ? L('Pause', 'Tạm dừng') : fresh ? L('Starten', 'Bắt đầu', 'Start') : L('Weiter', 'Tiếp tục')}</GoldButton>
      </div>
      <p className="chk-links">
        <button type="button" onClick={() => { pauseNow(); setGuide(true) }}>{L('Anleitung', 'Hướng dẫn')}</button>
        {!fresh && <button type="button" onClick={back}>{L('Übung beenden', 'Dừng tập', 'Stop')}</button>}
        {demoMode && <button type="button" className="is-demo" onClick={() => { remainingMs.current = 0; setRemaining(0) }}>{L('Demo: weiter', 'Bỏ qua · demo', 'Skip · demo')}</button>}
      </p>
      {guideSheet}{stopSheet}
    </div></main>
  }

  if (stage === 'done') {
    const impulse = localDay(day).bonusImpuls
    const ask = known && kind !== 'exercise' ? L('Noch eine Minute für deine Übung?', 'Tập thêm một phút với bài của bạn nhé?', 'One more minute for your exercise?')
      : play ? play.ask
      : L(impulse, impulse, 'Fancy a bonus minute?')
    const all = done >= SESSIONS_PER_DAY
    const heart = gained ? L(' und *ein Mut-Herz* verdient', ' và được tặng *một trái tim quyết tâm*', ' and earned *a courage heart*') : ''
    const words = extra ? L('Du hast noch *eine Minute extra* geübt.', 'Bạn vừa tập *thêm 1 phút* nữa.', 'You’ve practised *one extra minute*.')
      : all && !firstMinute ? `${L('Das war die dritte Minute. Du hast *dein Ziel für heute* geschafft', 'Đây là phút thứ ba, vậy là bạn đã tập *đủ 3 phút hôm nay*', 'That was the third minute. You’ve reached *today’s goal*')}${heart}.`
      : `${L('Du hast eine Minute geschafft', 'Bạn vừa tập xong 1 phút', 'You’ve completed one minute')}${heart}.${firstMinute ? L(' Dafür bekommst du *ein Teil der Schatzkarte*.', ' Bạn nhận được *một mảnh bản đồ kho báu*.', ' You get *a piece of the treasure map*.') : ''}`
    return <main className="adv-page is-ink is-check"><div className="adv-col">
      <header className="adv-top chk-head">
        <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={() => navigate('/', { replace: true })}><InkHome /></button>
        <Hearts />
      </header>
      <div className="adv-scene is-place wk-stage"><div className="adv-study"><Place name="stage" /><VestibuMotion act={gained ? 'hug' : 'encore'} className={gained ? '' : 'is-jump'} />{all && !extra && !firstMinute && <HeartRain />}</div>
        {firstMinute && day <= 90 && !mapPlaced().includes(day) && <button type="button" className="wk-piece" onClick={() => setMapSheet(true)}>
          <MapPiece day={day} /><span>{L('Einsetzen', 'Chạm để ghép', 'Put it in')}</span>
        </button>}
      </div>
      <article className="adv-talk wk-done" role="status">
        <header><span>Vestibu</span></header>
        <h1>{L('Super gemacht!', 'Giỏi lắm!', 'Well done!')}</h1>
        <p>{words.split('*').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}{!closing && <> {ask}</>}</p>
      </article>
      <div className="adv-actions">
        {closing ? <GoldButton next onClick={home}>{L('Zum abschließenden Selbsttest', 'Đến tự kiểm tra cuối hành trình')}</GoldButton>
          : <GoldButton art={known ? <InkPlus /> : play?.art ?? <InkPlus />} onClick={() => { if (known) return showBonusMinute(known); reset(); setStage('bonusPick') }}>
            {known && kind !== 'exercise' ? L('Bonus-Minute starten', 'Tập phút bonus', 'Start bonus minute') : play ? play.to : L('Bonus-Minute starten', 'Thử bài bonus', 'Start bonus minute')}
          </GoldButton>}
      </div>
      {!closing && <p className="chk-links"><button type="button" onClick={leaveBonus}>{firstMinute ? L('Heute nicht · zur Geschichte', 'Bỏ qua · đọc truyện', 'Not today · read the story') : L('Heute nicht', 'Để lúc khác', 'Not today')}</button></p>}
      {mapSheet && <TreasureSheet day={day} onClose={() => setMapSheet(false)} />}
    </div></main>
  }

  // The bonus minute; on game days the game comes first, on the same page.
  const exercise = stage === 'bonus' ? pick : known ?? null
  const clip = bonusVideo(exercise?.id) // the demo clip of this bonus exercise, if there is one
  if (stage === 'bonus' || (stage === 'bonusPick' && (exercise || play))) {
    const open = (i?: number) => {
      if (opening === 1) return
      if (game === 'favorite' && hit === null) return // the key waits for your choice
      const next = i ?? (game === 'favorite' ? hit! : Math.floor(Math.random() * play!.count))
      unlockGameAudio()
      if (opening || window.matchMedia('(prefers-reduced-motion:reduce)').matches) unboxed.current?.(fields[hit === null ? next % 6 : hit % 6]) // a second touch goes straight on
      else { setHit(next); sayHeight.current = scene.current?.nextElementSibling?.clientHeight ?? 0; setOpening(1) }
    }
    const start = () => { if (stage === 'bonus') go(); else if (exercise) { showBonusMinute(exercise); setRunning(true) } }
    const face = fresh || running ? 'head-hello' : 'head-curious'
    return <main className={`adv-page is-ink is-check${!play?.page ? '' : !exercise ? ` is-${play.page}` : fromChest ? ` was-${play.page}` : ''}`}><div className="adv-col">
      <header className="adv-top chk-head">
        <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={() => { if (fresh) navigate('/', { replace: true }); else { resume.current = running; setRunning(false); setStopping('home') } }}><InkHome /></button>
        <Hearts />
      </header>
      {!exercise && play ? <div className={`adv-scene is-place ${play.place}${opening ? ' is-opening' : ''}`} key="game" ref={scene}>
        {game === 'wheel' ? <div className="adv-study"><Place name="fair" /><VestibuMotion act="spin" className={opening ? 'is-go' : ''} /><FairWheel hit={hit} won={opening === 2} />
          {opening === 2 && <svg className="adv-room" viewBox={FAIR.join(' ')} aria-hidden="true"><Bits x={206} y={400} from={0} /></svg>}
          {!!opening && drawn && <div className="wk-ticket" aria-hidden="true" style={{ '--t': titleSize(drawn.titel, 290) } as CSSProperties}><Ticket><Sign n={hit!} /></Ticket><span>{drawn.titel}</span></div>}</div>
        : game === 'favorite' ? <FavoriteWall chosen={drawn} hit={hit} opening={opening} />
        : game === 'bubbles' ? <div className="adv-study"><Place name="bath" /><VestibuMotion act="bubble" className={opening ? 'is-go' : ''} /><InFront name="bath" /><Bubbles hit={hit} label={L('Seifenblase', 'Bong bóng', 'Bubble')} onPick={open} />
          {opening === 2 && <svg className="adv-room" viewBox={BATH.join(' ')} aria-hidden="true"><Bits x={206} y={170} from={0} foam /></svg>}
          {!!opening && drawn && <div className="wk-cloud" aria-hidden="true" style={{ '--t': titleSize(drawn.titel, 280) } as CSSProperties}><Cloud><Sign n={hit!} /></Cloud><span>{drawn.titel}</span></div>}</div>
        : <div className="adv-study"><Place name="boat" /><Chest part="light" opening={!!opening} />
          {opening ? <VestibuMotion act="unbox" canvas={BOAT} /> : <VestibuMotion act="stand" face="head-curious" canvas={BOAT} />}
          <Chest part="back" opening={!!opening} />
          {!!opening && drawn && <div className="wk-scroll" aria-hidden="true"><div><div className="wk-sheet" style={{ '--t': titleSize(drawn.titel, 272) } as CSSProperties}><span>{drawn.titel}</span></div><i /><i /><Scroll /></div></div>}
          <Chest part="front" opening={!!opening} /></div>}
        {((game !== 'bubbles' && game !== 'favorite') || !!opening) && <button type="button" className={`wk-chest${opening ? ' is-all' : play.touch}`} aria-label={play.again} onClick={() => open()} />}
      </div> : exercise && <div className={`adv-scene chk-video is-bonus${fromChest ? ' is-new' : ''}`} key="video" ref={scene}>
        {clip ? <video key={exercise.id} src={clip.src} poster={clip.poster} autoPlay loop muted playsInline /> : <VideoToCome />}
        {!running && !clip && <span className="adv-chapter">{lead ? lead.split('|')[0] : 'Bonus'}{(lead || exercise.kategorie) && <small>{lead ? lead.split('|')[1] : categoryLabel(exercise.kategorie!)}</small>}</span>}
        <InkWatch value={remaining} left={remaining / PRACTICE_SECONDS} label={L(`Noch ${remaining} Sekunden`, `Còn ${remaining} giây`, `${remaining} seconds left`)} />
      </div>}
      <article className={`adv-talk wk-done wk-bonus${exercise ? ' chk-say' : ''}${exercise && exercise.anleitung.length > 190 ? ' is-long' : ''}${exercise && fromChest ? ' is-new' : ''}`} style={opening ? { minHeight: sayHeight.current } : undefined}>
        {exercise && <div className="chk-peek"><VestibuMotion act="stand" face={face} className={running ? 'is-nod' : ''} /></div>}
        <header><span>Vestibu</span></header>
        {exercise ? <>{clip && <p className="wk-kicker">{lead ? lead.split('|')[0] : 'Bonus'}{(lead || exercise.kategorie) && ` · ${lead ? lead.split('|')[1] : categoryLabel(exercise.kategorie!)}`}</p>}<h1>{exercise.titel}</h1><p>{exercise.anleitung} <mark>{L('Halte dich bei Bedarf fest.', 'Cần thì vịn chỗ chắc chắn nhé.', 'Hold on if you need to.')}</mark></p></>
          : <><h1 role="status">{play!.say[opening]}</h1>
            {game === 'favorite' ? <FavoriteList choices={fields} hit={hit} onPick={i => { if (i === hit) return; unlockGameAudio(); playGameSound('tap'); setHit(i) }} />
              : <p>{play!.gives}<mark>{L('eine Überraschungsübung', 'một bài bất ngờ', 'a surprise exercise')}</mark>{L(': freiwillig und nur eine Minute lang.', ', không bắt buộc, chỉ một phút thôi.', ' for you: optional and just one minute long.')}</p>}</>}
      </article>
      <div className={`adv-actions${opening ? ' is-away' : ''}`} inert={!!opening}>
        {exercise ? <GoldButton art={running ? <InkPause /> : <InkPlay />} onClick={running ? pauseNow : start}>{running ? L('Pause', 'Tạm dừng') : fresh ? L('Starten', 'Bắt đầu', 'Start') : L('Weiter', 'Tiếp tục')}</GoldButton>
          : <GoldButton art={play!.art} disabled={game === 'favorite' && hit === null} onClick={() => open()}>{play!.again}</GoldButton>}
      </div>
      <p className={`chk-links${opening ? ' is-away' : ''}`} inert={!!opening}>
        {fresh ? <button type="button" onClick={leaveBonus}>{firstMinute ? L('Heute nicht · zur Geschichte', 'Bỏ qua · đọc truyện', 'Not today · read the story') : L('Heute nicht', 'Để lúc khác', 'Not today')}</button>
          : <button type="button" onClick={back}>{L('Übung beenden', 'Dừng tập', 'Stop')}</button>}
        {demoMode && exercise && <button type="button" className="is-demo" onClick={() => { if (stage !== 'bonus') showBonusMinute(exercise); remainingMs.current = 0; setRemaining(0) }}>{L('Demo: weiter', 'Bỏ qua · demo', 'Skip · demo')}</button>}
      </p>
      {stopSheet}
    </div></main>
  }

  // The bonus is done: Vestibu dances under a little sun, and a ticket names the exercise he ticked off.
  const onward = firstMinute ? L('Geschichte des Tages lesen', 'Đọc truyện hôm nay', 'Read today’s story') : injected?.from ? L('Fertig', 'Xong', 'Done') : L('Zur Startseite', 'Về màn chính', 'Home')
  return <main className="adv-page is-ink is-check bd"><div className="adv-col">
    <header className="adv-top chk-head">
      <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={() => navigate('/', { replace: true })}><InkHome /></button>
      <Hearts />
    </header>
    <div className="bd-hero" aria-hidden="true">
      <svg className="bd-sun" viewBox="0 0 200 200"><g className="bd-rays">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M100 8Q108 22 100 36Q92 22 100 8Z" transform={`rotate(${i * 30 + 15} 100 100)`} />)}</g><circle cx="100" cy="100" r="60" /></svg>
      <VestibuMotion act="dance" />
    </div>
    <article className="bd-card" role="status">
      <span className="bd-tag">{L('Bonus · geschafft', 'Bonus · xong', 'Bonus · done')}</span>
      <h1>{L('Super gemacht!', 'Giỏi lắm!', 'Well done!')}</h1>
      <p>{L('Bonus geschafft! Dein Gleichgewicht dankt dir.', 'Bài bonus xong rồi! Thăng bằng của bạn cảm ơn bạn đó.', 'Bonus done! Your balance thanks you.')}</p>
      {pick && <p className="bd-ticket"><InkDone /><span><small>{categoryLabel(pick.kategorie)}</small>{pick.titel}</span></p>}
    </article>
    <footer className="bd-foot">
      <GoldButton art={firstMinute ? <InkBook /> : injected?.from ? <InkDone /> : <InkHome />} onClick={leaveBonus}>{onward}</GoldButton>
    </footer>
  </div></main>
}
