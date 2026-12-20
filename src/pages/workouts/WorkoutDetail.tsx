import { bonusVideo } from '../../data/bonusVideos'
import SessionCoach from '../../components/SessionCoach'
import VestibuSticker from '../../components/VestibuSticker'
import BackArrow from '../../components/BackArrow'
import { Confetti } from '../../components/GameEffects'
import { playGameSound, unlockGameAudio } from '../../lib/gameAudio'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { completeLesson, sessionsDone, useCompleted } from '../../lib/progress'
import { affirmationFor, baseExercise, baseText, baseVideo, bonusKind, bonusPoolFor, categoryLabel, PRACTICE_SECONDS, PROGRAM_DAYS, SESSIONS_PER_DAY, type BonusExercise } from '../../data/program'
import { VideoPlayer, type VideoPlayerHandle } from '../../components/VideoPlayer'
import { loadProfile, saveProfile } from '../../lib/profile'
import { homeEnglish } from '../../data/home.en'
import { homeInvite } from '../../data/homeInvite'
import { dayArt } from '../../data/dayArt'
import { dayTitle, episodeFor, regionFor, storyBeat } from '../../data/story'
import { Flame, Gem, Book, Pause, Play, FastForward, Gift, X, Home as HomeIcon } from 'lucide-react'
import { L, lang, locale } from '../../lib/i18n'
import { clayPrimary, claySecondary } from '../../components/clay'
import { SHOW_STREAK } from '../../lib/flags'
import { heartsOnDay } from '../../lib/progress'
import { Heart, MinuteMilestones, PracticeClock } from '../../components/game'

// Simulated Move / Hold / Switch phases over the 60s session (demo timing, not clinical).
type Phase = 'move' | 'hold' | 'switch'
const phaseOf = (elapsed: number): Phase => (elapsed < 20 ? 'move' : elapsed < 40 ? 'hold' : 'switch')
const phaseLabel = (p: Phase) => (p === 'move' ? L('Bewegen', 'Di chuyển') : p === 'hold' ? L('Halten', 'Giữ') : L('Wechseln', 'Đổi bên'))
const phaseHint = (p: Phase) =>
  p === 'move' ? L('Hebe Knie und Kopf langsam an.', 'Nâng gối và đầu lên từ từ.')
  : p === 'hold' ? L('Halte die Position und sprich deine Affirmation.', 'Giữ tư thế và đọc câu khẳng định.')
  : L('Kehre zurück und wechsle die Seite.', 'Trở về và đổi sang bên kia.')

type Stage = 'instructions' | 'practice' | 'done' | 'bonusSpin' | 'bonus' | 'bonusDone'

// 05a instructions → 05b 60-second practice → 05c congratulations + bonus question → 06 bonus.
const XP_SESSION = 10
const XP_BONUS = 5
// Highest day that already has a dedicated scene at /story/day{n}.webp; later days fall back to a map crop until their scene is generated.
const STORY_SCENES = 90
// Highest day that also has per-session scenes /story/day{n}_s2.webp & _s3.webp (session 1 reuses day{n}.webp).
const STORY_SESSION_SCENES = 90

// Big circular countdown around the timer: the arc empties as time runs out and shifts
// teal → amber → red, with a gentle pulse in the final seconds. Gives the practice screen energy.
function RingTimer({ remaining, total, tone = 'brand', compact = false }: { remaining: number; total: number; tone?: 'brand' | 'rust'; compact?: boolean }) {
  const r = 104, c = 2 * Math.PI * r
  const frac = Math.max(0, Math.min(1, remaining / total))
  const low = remaining <= 5, mid = remaining <= 20
  const color = tone === 'rust' ? (low ? '#e11d48' : '#c2410c') : low ? '#e11d48' : mid ? '#f59e0b' : '#13707e'
  const light = tone === 'rust' ? '#f0a885' : low ? '#fb7185' : mid ? '#fcd34d' : '#5fd3bb'
  const mm = Math.floor(remaining / 60), ss = String(remaining % 60).padStart(2, '0')
  // Glowing dot that rides the end of the arc as it empties.
  const ang = (-90 + 360 * frac) * Math.PI / 180
  const tx = 120 + r * Math.cos(ang), ty = 120 + r * Math.sin(ang)
  const gid = `ring-${tone}`
  return (
    <div className={`ring-timer ${compact ? 'compact' : ''} ${low && remaining > 0 ? 'is-low' : ''} ${tone === 'rust' ? 'rust-aura' : ''}`}>
      <svg viewBox="0 0 240 240" className="ring-timer-svg" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={light} />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
          <filter id={`${gid}-glow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle className="ring-timer-track" cx="120" cy="120" r={r} fill="none" strokeWidth="16" />
        <circle className="ring-timer-arc" cx="120" cy="120" r={r} fill="none" stroke={`url(#${gid})`} strokeWidth="16" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform="rotate(-90 120 120)" />
        {frac > 0 && <circle cx={tx} cy={ty} r="9" fill={color} filter={`url(#${gid}-glow)`} />}
      </svg>
      <div role="timer" aria-label={L('Verbleibende Zeit', 'Thời gian còn lại')} className="ring-timer-face">
        <span key={ss} className="t" style={{ color }}>{mm}:{ss}</span>
      </div>
    </div>
  )
}

// A small countdown ring layered on the practice video (the affirmation is baked into
// the clip; tapping the video pauses it). Lives inside VideoPlayer's `overlay` slot.
function PracticeOverlay({ remaining, total, tone = 'brand' }: { remaining: number; total: number; tone?: 'brand' | 'rust' }) {
  return <div className="pv-count"><RingTimer remaining={remaining} total={total} tone={tone} compact /></div>
}

function Done({ title, xp, streak, earned, children }: { title: string; xp: number; streak: number; earned: number; children?: ReactNode }) {
  return <section className="flex flex-col items-center gap-4 text-center">
    <Confetti /><VestibuSticker moment="done" className="size-36" />
    <h2 className="text-3xl font-black text-brand-deep">{title}</h2>
    <div className="grid w-full grid-cols-3 gap-2">
      <div className="duo-stat border-amber-300 text-amber-600"><span>{L('Punkte', 'Điểm')}</span><b className="xp-pop">+{earned}</b></div>
      <div className="duo-stat border-orange-300 text-orange-500"><span>Streak</span><b><Flame size={18} fill="currentColor" className="inline" /> {Math.max(streak, 1)}</b></div>
      <div className="duo-stat border-sky-300 text-sky-600"><span>{L('Gesamt', 'Tổng')}</span><b><Gem size={16} className="inline" /> {xp}</b></div>
    </div>
    {children}
  </section>
}

// A surprise box: tap to open it and reveal one random bonus exercise from the days unlocked so far.
function BonusBox({ pool, picked, onPick }: { pool: BonusExercise[]; picked: BonusExercise | null; onPick: (b: BonusExercise) => void }) {
  // closed → shake (anticipation) → burst (lid flies open, rays + sparkles) → picked card rises out.
  const [phase, setPhase] = useState<'idle' | 'shake' | 'burst'>('idle')
  const chime = (k: 'tap' | 'success') => { if (loadProfile()?.chime ?? true) playGameSound(k) }
  const open = () => {
    if (phase !== 'idle' || picked || !pool.length) return
    const target = pool[Math.floor(Math.random() * pool.length)]
    chime('tap'); setPhase('shake')
    setTimeout(() => { setPhase('burst'); chime('success') }, 750)
    setTimeout(() => onPick(target), 1350)
  }
  const isOpen = phase === 'burst' || !!picked
  return <div className={`bonus-box ${picked ? 'has-pick' : ''}`}>
    <button type="button" className={`bonus-chest is-${picked ? 'done' : phase}`} onClick={open} disabled={phase !== 'idle' || !!picked} aria-label={L('Überraschungsbox öffnen', 'Mở hộp bí ẩn')}>
      {isOpen && <span className="bonus-rays" aria-hidden />}
      {phase === 'burst' && !picked && <span className="bonus-sparks" aria-hidden>{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${i * 36}deg`, ['--d' as string]: `${i % 2 ? 92 : 120}px` }} />)}</span>}
      <span className="bonus-chest-art"><img src={`${import.meta.env.BASE_URL}rewards/bonus-chest-${isOpen ? 'open' : 'closed'}.webp`} alt="" draggable={false} /></span>
      
    </button>
    {picked
      ? <div className="bonus-card landed">
          <b className="text-xl font-black leading-6">{picked.titel}</b>
          <p className="text-[15px] leading-6 text-slate-600">{picked.anleitung}</p>
        </div>
      : <button type="button" className="bonus-spin-btn" onClick={open} disabled={phase !== 'idle'}>{phase === 'idle' ? L('Öffnen', 'Mở rương') : '…'}</button>}
  </div>
}

export default function WorkoutDetail() {
  const day = Number(useParams().day)
  const location = useLocation()
  const navigate = useNavigate()
  const { statusOf, completed, finished, current, streak, doneToday } = useCompleted()
  const [streakUp, setStreakUp] = useState(false)
  const [, setEarned] = useState(0)
  // The pre-session part is split into three short screens: story -> how to -> affirmation.
  const firstIntro = location.state?.prepare ? 1 : 0
  const [intro_, setIntro] = useState(firstIntro)
  const session = useMemo(() => {
    const requested = Number(new URLSearchParams(location.search).get('session'))
    return Number.isInteger(requested) && requested >= 1 && requested <= SESSIONS_PER_DAY ? requested : Math.min(SESSIONS_PER_DAY, sessionsDone(day) + 1)
  }, [day, location.search])
  const affirmation = affirmationFor(day)
  const video = baseVideo()
  // First frame shown before the video plays, so the box is never blank.
  const poster = video === baseExercise.video ? '/videos/workout-sample.webp' : undefined
  // Today's bonus slot: a fixed exercise, a favourite pick, or a game draw (see bonusPoolFor).
  const bonusPool = useMemo(() => bonusPoolFor(day), [day])
  const fixedBonus = bonusKind(day) === 'uebung' ? bonusPool[0] ?? null : null
  const bonus = bonusPool.length > 0
  const [bonusPick, setBonusPick] = useState<BonusExercise | null>(null)
  const [stage, setStage] = useState<Stage>('instructions')
  const [skipBonus, setSkipBonus] = useState(false)
  const [remaining, setRemaining] = useState(PRACTICE_SECONDS)
  const [running, setRunning] = useState(false)
  const [newDiscovery, setNewDiscovery] = useState(false)
  const wasCompleted = useRef(completed.includes(day))
  const player = useRef<VideoPlayerHandle>(null)
  const remainingMs = useRef(PRACTICE_SECONDS * 1000)
  const stopDialog = useRef<HTMLDialogElement>(null)
  const resumeAfterStop = useRef(false)
  const prepGuide = useRef<HTMLDialogElement>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const spokeHold = useRef(false)
  // Leaving a session always goes straight back to Home (Daily Story).
  const fromState = (location.state as { from?: unknown } | null)?.from
  const returnTo = typeof fromState === 'string' && fromState.startsWith('/map') ? fromState : '/'

  // Arriving from the lucky wheel with a won bonus: jump straight into its 60-second practice.
  const injectedBonus = (location.state as { bonus?: BonusExercise } | null)?.bonus ?? null
  useEffect(() => {
    setIntro(firstIntro); setRemaining(PRACTICE_SECONDS); remainingMs.current = PRACTICE_SECONDS * 1000; setRunning(false); setNewDiscovery(false); setSkipBonus(false); spokeHold.current = false; wasCompleted.current = completed.includes(day)
    if (injectedBonus) { setBonusPick(injectedBonus); setStage('bonus') }
    // ?bonus=1 opens the reward chest straight away, so testers and reviewers can see it.
    else if (new URLSearchParams(location.search).get('bonus')) { setStage('bonusSpin'); setBonusPick(null) }
    else { setStage('instructions'); setBonusPick(null) }
  }, [day, session, firstIntro]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const pause=()=>{ if(document.hidden){player.current?.pause();setRunning(false)} }
    document.addEventListener('visibilitychange',pause)
    return ()=>document.removeEventListener('visibilitychange',pause)
  }, [])
  useEffect(() => {
    if (!running || (stage !== 'practice' && stage !== 'bonus')) return
    const startedAt = performance.now()
    const available = remainingMs.current
    const id = setInterval(() => setRemaining(Math.ceil(Math.max(0, available - (performance.now() - startedAt)) / 1000)), 100)
    return () => {
      clearInterval(id)
      remainingMs.current = Math.max(0, available - (performance.now() - startedAt))
    }
  }, [running, stage])
  useEffect(() => {
    if (running && (stage === 'practice' || stage === 'bonus') && remaining > 0 && remaining <= 3 && (loadProfile()?.chime ?? true)) playGameSound('tap')
  }, [remaining]) // eslint-disable-line react-hooks/exhaustive-deps
  // Read the day's affirmation aloud once when the Hold phase begins (spec C); never overlaps.
  useEffect(() => {
    if (stage !== 'practice' || !running || spokeHold.current) return
    if (phaseOf(PRACTICE_SECONDS - remaining) !== 'hold') return
    spokeHold.current = true
    if (!(loadProfile()?.chime ?? true)) return
    try {
      const synth = window.speechSynthesis
      if (!synth) return
      synth.cancel()
      const u = new SpeechSynthesisUtterance(affirmation)
      u.lang = locale; u.rate = 0.95
      synth.speak(u)
    } catch { /* speech unsupported */ }
  }, [remaining, running, stage]) // eslint-disable-line react-hooks/exhaustive-deps
  // Stop any speech when the screen unmounts.
  useEffect(() => () => { try { window.speechSynthesis?.cancel() } catch { /* noop */ } }, [])
  useEffect(() => {
    if (stage === 'practice' && remaining === 0) {
      setRunning(false)
      setNewDiscovery(!wasCompleted.current)
      // First session today raises the streak: celebrate it on the streak screen next (legacy, hidden under HEARTS_ONLY).
      if (!doneToday && SHOW_STREAK) { try { sessionStorage.setItem('fitjoy.streakUp', String(streak)) } catch { /* private mode */ } setStreakUp(true) }
      completeLesson(day, session)
      // Diamond booster from the shop doubles this session's reward.
      const boost = loadProfile()?.boost ?? 0, gain = boost > 0 ? XP_SESSION * 2 : XP_SESSION
      saveProfile({ xp: (loadProfile()?.xp ?? 0) + gain, ...(boost > 0 ? { boost: boost - 1 } : {}) })
      setEarned(gain)
      if (loadProfile()?.chime ?? true) playGameSound('success')
      setStage('done')
    }
    if (stage === 'bonus' && remaining === 0) {
      setRunning(false)
      saveProfile({ xp: (loadProfile()?.xp ?? 0) + XP_BONUS })
      setEarned(XP_BONUS)
      if (loadProfile()?.chime ?? true) playGameSound('success')
      setStage('bonusDone')
    }
  }, [remaining, stage, day, session])

  if (!Number.isInteger(day) || day < 1 || day > PROGRAM_DAYS || (statusOf(day) === 'locked' && !new URLSearchParams(location.search).get('bonus'))) return <Navigate to="/" replace />

  const start = (next: 'practice' | 'bonus') => {
    unlockGameAudio()
    remainingMs.current = PRACTICE_SECONDS * 1000
    setRemaining(PRACTICE_SECONDS)
    setRunning(false)
    setStage(next)
  }
  const primary = clayPrimary
  const secondary = claySecondary
  const Affirmation = ({ big }: { big?: boolean }) => (
    <blockquote className={`rounded-[28px] border-2 border-[#bfe0dd] bg-mint p-5 text-center shadow-[0_4px_0_#bfe0dd] font-bold text-brand-deep ${big ? 'text-2xl leading-9' : 'text-lg'}`}>
      „{affirmation}“
      {big && <p className="mt-2 text-sm font-semibold text-slate-600">{L('Halte die Position und sprich diesen Satz laut aus.', 'Giữ tư thế và đọc to câu này.')}</p>}
    </blockquote>
  )
  const back = () => {
    if (stage === 'practice') {
      resumeAfterStop.current = running
      player.current?.pause()
      window.speechSynthesis?.cancel()
      stopDialog.current?.showModal()
      return
    }
    if (stage === 'bonus') { player.current?.pause(); setRunning(false); navigate(returnTo, { replace: true }); return }
    if (stage === 'bonusSpin') { setStage('done'); return }
    if (stage === 'instructions' && intro_ > firstIntro) { setIntro(intro_ - 1); return }
    navigate(returnTo, { replace: true })
  }
  const done = sessionsDone(day)
  const nextRoute = finished && day===90 && done>=SESSIONS_PER_DAY ? (loadProfile()?.checks?.end ? '/compare' : '/check/end') : done<SESSIONS_PER_DAY && day===current ? `/workouts/${day}?session=${done+1}` : '/'
  const nextLabel = finished && day===90 && done>=SESSIONS_PER_DAY ? L('Zum abschließenden Selbsttest', 'Đến tự kiểm tra cuối hành trình') : done<SESSIONS_PER_DAY && day===current ? L(`Weiter zu Mal ${done+1}`, `Tập lần ${done+1}`, `Start round ${done+1}`) : L('Zurück zu Heute', 'Về Hôm nay')
  // First session today detours through the streak screen, which then forwards to nextRoute (legacy, off under HEARTS_ONLY).
  const continueTo = streakUp ? `/streak?up=1&next=${encodeURIComponent(nextRoute)}` : nextRoute
  // Celebration "home" button goes to Daily Story; day-90 finish still diverts to the closing self-test.
  const finalCheck90 = finished && day === 90 && done >= SESSIONS_PER_DAY
  const celebrateHome = finalCheck90 ? nextRoute : returnTo

  const practising = stage === 'practice' || stage === 'bonus'
  // Intro steps fill the first quarter of the bar (visibly advancing per "Weiter"), practice fills the rest.
  const introSteps = 2
  const progress = stage === 'instructions' ? 0.05 + (intro_ / introSteps) * 0.25 : practising ? 0.3 + 0.7 * (1 - remaining / PRACTICE_SECONDS) : 1
  const episode = episodeFor(day)
  // Per-session story beat (before / middle / closing), translated — so each lượt reads as its own moment and matches its scene.
  const beat = storyBeat(day, session)
  const sceneUrl = session >= 2 && day <= STORY_SESSION_SCENES ? `/story/day${day}_s${session}.webp`
    : day <= STORY_SCENES ? `/story/day${day}.webp` : `/map/${regionFor(day).id}.webp`

  const prepScene = stage === 'instructions' && (intro_ === 1 || intro_ === 0)

  return <div className="flex flex-col gap-3 px-4 pb-4">
    {!prepScene && <header className={`sticky top-0 z-30 flex items-center gap-3 py-2 backdrop-blur ${stage === 'practice' || stage === 'done' || stage === 'bonusDone' || stage === 'bonusSpin' || stage === 'bonus' ? '' : 'bg-white/95'}`}>
      <button type="button" aria-label={L('Zurück', 'Quay lại')} title={L('Zurück', 'Quay lại')} onClick={back} className="cartoon-back">
        <BackArrow />
      </button>
      {stage === 'practice' && <h1 className="prac-head-title">{L('Grundübung', 'Bài tập cố định')}</h1>}
      {stage === 'bonus' && bonusPick && <h1 className="prac-head-title">{categoryLabel(bonusPick.kategorie)}</h1>}
    </header>}

    {stage === 'instructions' && <section key={intro_} className="intro-flow flex min-h-[calc(100dvh-140px)] flex-col gap-4">
      {intro_ === 0 && <div className="intro-hero">
        <img className="intro-hero-art" src={dayArt(day)} alt="" draggable={false} />
        <button type="button" aria-label={L('Zurück', 'Quay lại')} onClick={back} className="cartoon-back intro-hero-back"><BackArrow /></button>
        <span className="intro-hero-chip">{L('Tag', 'Ngày')} {day} · {L('Minute', 'Phút')} {session}/3</span>
        <div className="intro-hero-body">
          <div className="intro-hero-text">
            <h1>{L(dayTitle(day).de, dayTitle(day).vi, dayTitle(day).en)}</h1>
            <p>{L(homeInvite(day).de, homeInvite(day).vi, homeInvite(day).en)}</p>
          </div>
          <button type="button" className="g-btn g-btn--gold g-btn--block" onClick={() => setIntro(1)}>{L('Weiter', 'Tiếp tục')}</button>
        </div>
      </div>}
      {intro_ === 1 && <div className="prep-world">
        <img className="prep-character" src="/vestibu/prep-character.webp" alt="" draggable={false} />
        <div className="prep-dialog">
          <small>Vestibu</small>
          <p>{L('Wir üben ganz langsam zusammen.', 'Mình cùng tập thật chậm nhé.')}</p>
          <p>{L('Du kannst dich an etwas Stabilem festhalten.', 'Bạn luôn có thể vịn chỗ chắc chắn.')}</p>
        </div>
        <div className="prep-popup">
          <button type="button" aria-label={L('Zurück', 'Quay lại')} title={L('Zurück', 'Quay lại')} onClick={back} className="prep-close">
            <BackArrow />
          </button>
          <h1 className="prep-title">{L('Bereit zum Üben?', 'Sẵn sàng tập luyện?')}</h1>
          <div className="prep-preview">{video && <video key={video} src={video} poster={poster} controls playsInline preload="auto" aria-label={L('Übungsvorschau', 'Xem trước động tác')} onError={e => { e.currentTarget.hidden = true }} />}</div>
          <div className="prep-actions">
            <button type="button" className="g-btn g-btn--gold g-btn--block" onClick={() => start('practice')}>{L('Übung starten', 'Bắt đầu tập')} · {PRACTICE_SECONDS} {L('Sekunden', 'giây')}</button>
            <button type="button" aria-haspopup="dialog" onClick={() => prepGuide.current?.showModal()} className="prep-guide-link flex min-h-10 items-center justify-center gap-2 font-bold">
              <Book size={18} aria-hidden />{L('Anleitung ansehen', 'Xem hướng dẫn động tác')}
            </button>
          </div>
        </div>
        <dialog ref={prepGuide} aria-labelledby="prep-guide-heading" className="prep-guide fixed max-h-[80dvh] overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 backdrop:bg-black/40" onClick={e => { if (e.target === e.currentTarget) prepGuide.current?.close() }}>
          <div className="p-5">
            <header className="guide-heading">
              <img className="guide-mascot" src="/vestibu/sticker-practice.webp" alt="" />
              <h2 id="prep-guide-heading" className="text-xl font-black">{L('Anleitung', 'Hướng dẫn động tác')}</h2>
              <button type="button" aria-label={L('Schließen', 'Đóng')} onClick={() => prepGuide.current?.close()}><X size={23} strokeWidth={3.5} aria-hidden /></button>
            </header>
            <ol className="guide-strip">{baseText.steps.map((step, i) => <li key={i} className="duo-step"><b>{i + 1}</b><span>{step}</span></li>)}</ol>
          </div>
        </dialog>
      </div>}
    </section>}

    {stage === 'practice' && (() => {
      const phase = phaseOf(PRACTICE_SECONDS - remaining)
      const togglePlay = () => { if (running) { player.current?.pause(); try { window.speechSynthesis?.cancel() } catch { /* noop */ } } else player.current?.play() }
      const openGuide = () => { player.current?.pause(); try { window.speechSynthesis?.cancel() } catch { /* noop */ } setGuideOpen(true) }
      return <section className="practice-stage prac-screen intro-flow flex min-h-[calc(100dvh-140px)] flex-col gap-4">
        <div className="prac-video">
          <VideoPlayer key={`${day}:practice`} ref={player} src={video} poster={poster} loop minimal defaultMuted onPlaybackChange={setRunning}
            overlay={<><div className="absolute top-3 right-3"><PracticeClock progress={(PRACTICE_SECONDS - remaining) / PRACTICE_SECONDS} label={L(`${remaining} Sek.`, `${remaining} giây`, `${remaining} sec`)} /></div>
              {!running && <button type="button" onClick={togglePlay} aria-label={L('Abspielen', 'Phát video')} className="pointer-events-auto absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 pl-1 text-[var(--ui-accent)] shadow-[0_5px_14px_rgba(11,74,84,.3)] active:translate-y-[calc(-50%+2px)]"><Play size={30} fill="currentColor" /></button>}</>} />
        </div>
        <div className="prac-coach">
          <img className="prac-actor" src="/vestibu/coach-character.webp" alt="" draggable={false} />
          <div aria-live="polite" className="prac-bubble">
            <small>Vestibu</small>
            <strong>{running ? phaseLabel(phase) : remaining === PRACTICE_SECONDS ? L('Bereit?', 'Sẵn sàng?') : L('Pause', 'Tạm dừng')}</strong>
            <p>{!running ? L('Drücke Play, wenn du bereit bist.', 'Nhấn phát khi bạn sẵn sàng nhé.') : remaining <= 5 ? L('Kehre langsam in die Ausgangsposition zurück.', 'Từ từ trở về tư thế ban đầu nhé.') : phaseHint(phase)}</p>
          </div>
        </div>
        <link rel="preload" as="image" href="/vestibu/done-character.webp" />
        <p className="prac-hint">{L('Übe im angenehmen Bereich. Halte dich bei Bedarf fest.', 'Tập trong mức dễ chịu. Bạn có thể vịn chỗ chắc chắn.')}</p>
        {/* Game controls: guide book · gold Play/Pause · teal fast-forward (demo only). No Stop button. */}
        <div className="mt-auto flex items-center justify-center gap-6">
          <button type="button" onClick={openGuide} aria-label={L('Anleitung', 'Hướng dẫn')} className="grid size-14 place-items-center rounded-2xl practice-control active:translate-y-[3px]"><Book size={26} /></button>
          <button type="button" onClick={togglePlay} aria-label={running ? L('Pause', 'Tạm dừng') : L('Abspielen', 'Phát')} className="grid size-20 place-items-center rounded-full ui-action active:translate-y-[4px]">{running ? <Pause size={34} fill="currentColor" /> : <Play size={34} fill="currentColor" />}</button>
          {/* Test: skip to the end of the minute (also on prod, for customer review). */}
          <button type="button" onClick={() => { remainingMs.current = 0; setRemaining(0) }} aria-label={L('Überspringen (Test)', 'Bỏ qua (test)')} title={L('Überspringen (Test)', 'Bỏ qua (test)')} className="grid size-14 place-items-center rounded-2xl practice-control active:translate-y-[3px]"><FastForward size={24} fill="currentColor" /></button>
        </div>

        <dialog ref={stopDialog} className="prep-guide max-h-[80dvh] overflow-auto bg-white p-5 backdrop:bg-black/40" aria-labelledby="stop-practice" onClose={() => { if (resumeAfterStop.current) player.current?.play() }}>
          <h2 id="stop-practice" className="text-xl font-black">{L('Übung beenden?', 'Dừng lượt tập?')}</h2>
          <p className="my-3">{L('Diese unvollständige Minute wird nicht gezählt.', 'Phút chưa hoàn thành sẽ không được ghi nhận.')}</p>
          <button className="g-btn g-btn--gold g-btn--block" onClick={() => stopDialog.current?.close()}>{L('Weiter üben', 'Tiếp tục tập')}</button>
          <button className="mt-2 min-h-11 w-full font-bold" onClick={() => { resumeAfterStop.current = false; navigate(returnTo, { replace: true }) }}>{L('Übung beenden', 'Dừng bài tập')}</button>
        </dialog>
        {guideOpen && <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={() => setGuideOpen(false)}>
          <div className="practice-guide-sheet mx-auto w-full max-w-[var(--app-frame-width)] rounded-t-[28px] bg-white p-5 pb-8" onClick={e => e.stopPropagation()}>
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200" />
            <h2 className="mb-3 text-xl font-black">{L('Anleitung', 'Hướng dẫn')}</h2>
            <ol className="guide-strip">{baseText.steps.map((s, i) => <li key={i} className="duo-step"><b>{i + 1}</b><span>{s}</span></li>)}</ol>
            <button type="button" className="g-btn g-btn--gold g-btn--block mt-4" onClick={() => setGuideOpen(false)}>{L('Schließen', 'Đóng')}</button>
          </div>
        </div>}
      </section>
    })()}

    {(stage === 'done' || stage === 'bonusDone') && <section className="done-screen intro-flow flex min-h-[calc(100dvh-140px)] flex-col gap-4 text-center">
      {SHOW_STREAK && <Confetti />}
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="done-actor-pop"><div className="done-actor-float"><img className="done-actor" src="/vestibu/done-character.webp" width={454} height={800} fetchPriority="high" alt="Vestibu" draggable={false} /></div></div>
        <p className="game-speech cheer speech-block done-speech" role="status">{stage==='bonusDone'?L('Bonus geschafft! Dein Gleichgewicht dankt dir.','Bài bonus xong rồi! Thăng bằng của bạn cảm ơn bạn đó.'):L('Super gemacht! Du wirst jeden Tag sicherer.','Tuyệt vời! Mỗi ngày bạn lại vững vàng hơn.')}</p>
      </div>
      <div className="flex flex-col gap-2">
        {stage === 'done' && bonus && <button type="button" className="g-btn g-btn--gold g-btn--block" onClick={()=>{ if (fixedBonus) { setBonusPick(fixedBonus); start('bonus') } else setStage('bonusSpin') }}><Gift size={22}/> {L('Bonus-Übung versuchen','Thử bài bonus')}</button>}
        <Link className="g-btn g-btn--teal g-btn--block" to={celebrateHome} replace><HomeIcon size={22}/> {finalCheck90 ? nextLabel : L('Zur Startseite','Về màn chính')}</Link>
      </div>
    </section>}

    {stage === 'bonusSpin' && <section className="bonus-screen intro-flow flex min-h-[calc(100dvh-140px)] flex-col items-center gap-4 text-center">
      <div className="bonus-coach">
        <img className="bonus-actor" src="/vestibu/bonus-character.webp" alt="Vestibu" draggable={false} />
        <div className="prac-bubble bonus-bubble" role="status"><small>Vestibu</small><strong>{bonusPick?L('Diese Übung war in der Box. Los geht es!','Hộp mở ra bài này. Bắt đầu nào!'):L('Eine Überraschung wartet! Tippe auf die Truhe.','Có quà bất ngờ nè! Chạm vào rương nhé.')}</strong></div>
      </div>
      <BonusBox pool={bonusPool} picked={bonusPick} onPick={setBonusPick}/>
      {bonusPick && <button type="button" className={`${primary} intro-cta workout-action bonus-start mt-auto`} onClick={()=>start('bonus')}>{L('Los geht es','Bắt đầu')}</button>}
    </section>}

    {stage === 'bonus' && bonusPick && <section className="practice-stage prac-screen bonus-screen intro-flow flex min-h-[calc(100dvh-140px)] flex-col gap-4">
      <div className="prac-video">
        <VideoPlayer key={`${day}:bonus:${bonusPick.id}`} ref={player} src={bonusVideo(bonusPick.id)?.src ?? video} poster={bonusVideo(bonusPick.id)?.poster ?? poster} loop minimal defaultMuted onPlaybackChange={setRunning}
          overlay={<><div className="absolute top-3 right-3"><PracticeClock progress={(PRACTICE_SECONDS - remaining) / PRACTICE_SECONDS} label={L(`${remaining} Sek.`, `${remaining} giây`, `${remaining} sec`)} /></div>
            {!running && <button type="button" onClick={() => player.current?.play()} aria-label={L('Abspielen', 'Phát video')} className="pointer-events-auto absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 pl-1 text-[var(--ui-accent)] shadow-[0_5px_14px_rgba(11,74,84,.3)] active:translate-y-[calc(-50%+2px)]"><Play size={30} fill="currentColor" /></button>}</>} />
      </div>
      <div className="prac-coach">
        <img className="prac-actor" src="/vestibu/coach-character.webp" alt="Vestibu" draggable={false} />
        <div aria-live="polite" className="prac-bubble"><small>Vestibu</small><strong>{!running ? L('Bereit für den Bonus?', 'Sẵn sàng cho bài bonus chưa?') : remaining <= 5 ? L('Fast geschafft!', 'Sắp xong rồi!') : L('Super, weiter so!', 'Tốt lắm, cứ thế nhé!')}</strong><p>{!running ? L('Drücke Play, wenn du bereit bist.', 'Nhấn phát khi bạn sẵn sàng nhé.') : remaining <= 5 ? L('Kehre langsam in die Ausgangsposition zurück.', 'Từ từ trở về tư thế ban đầu nhé.') : L('Bewege dich ruhig und gleichmäßig.', 'Cử động chậm rãi, đều đặn nha.')}</p></div>
      </div>
      <div className="bonus-info">
        <b>{bonusPick.titel}</b>
        <p>{bonusPick.anleitung}</p>
      </div>
      <div className="mt-auto flex items-center justify-center gap-6">
        <span className="size-14" aria-hidden />
        <button type="button" onClick={() => running ? player.current?.pause() : player.current?.play()} aria-label={running ? L('Pause', 'Tạm dừng') : L('Abspielen', 'Phát')} className="grid size-20 place-items-center rounded-full ui-action active:translate-y-[4px]">{running ? <Pause size={34} fill="currentColor" /> : <Play size={34} fill="currentColor" />}</button>
        {import.meta.env.DEV
          ? <button type="button" onClick={() => { remainingMs.current = 0; setRemaining(0) }} aria-label={L('Vorspulen (Demo)', 'Tua nhanh (demo)')} className="grid size-14 place-items-center rounded-2xl practice-control active:translate-y-[3px]"><FastForward size={24} fill="currentColor" /></button>
          : <span className="size-14" aria-hidden />}
      </div>
    </section>}

  </div>
}
