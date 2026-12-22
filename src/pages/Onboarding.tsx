import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, Globe, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { LANGUAGES, uiLang, type Lang } from '../lib/i18n'
import { hasAccount, loadProfile, saveProfile } from '../lib/profile'
import { Brand, Chevron, GoldButton, IslandScene, pose } from '../components/Adventure'
import { LanguageSheet } from '../components/LanguageSheet'
import { RemindLater } from '../components/RemindLater'
import { BigChest, BigThought, BigWatch, DeskProp, InFront, Place, type PlaceName, QuietIsland, QuietRoom } from '../components/storyProps'
import { type Act, preloadVestibu, VestibuMotion } from '../components/VestibuMotion'

// Vestibu's three welcome scenes from the Adventure V8 mockup, then what the self-test needs, told in the same way. *Stars* mark highlighted words.
type Scene = { place: string; beats: string[]; end: string; items?: string[] }
const scenes: Record<Lang, Scene[]> = {
  de: [
    { place: 'Dein Abenteuer beginnt', end: 'Komm mit!', beats: [
      '*Hallo!* Ich bin *Vestibu*, dein stiller Regisseur für *mehr Gleichgewicht* im Alltag.',
      'Schon seit deiner Zeit im Mutterleib steuere ich rund um die Uhr dein Gleichgewichtsorgan.',
      'Meist arbeite ich im Verborgenen und beeinflusse deine Konzentration, dein gefühltes Stresslevel und dein körperliches Wohlbefinden im Alltag.'] },
    { place: 'Die Reise vorbereiten', end: 'Weiter entdecken', beats: [
      'Damit ich dich in jeder Lebenslage optimal unterstützen kann, brauche ich ab und zu deine Aufmerksamkeit.',
      'Wie gut sind wir aktuell aufeinander eingespielt? Lass es uns mit einem *Selbsttest* herausfinden.',
      'Du kannst dir dabei *Zeit lassen*, Pausen machen und den Test auch später nachholen.'] },
    { place: 'Die Insel wartet auf dich', end: 'Meinen Selbsttest starten', items: ['3 × 1 Minute', 'Bonus', 'Affir­mation'], beats: [
      'Danach begleite ich dich mit *3 × 1 Minute* täglich – ganz leicht und überall machbar.',
      'Wenn du Lust auf mehr hast, warten 3 *freiwillige Bonus-Minuten* als Extra auf dich.',
      'Und weil dein Gehirn Affirmationen liebt, bekommst du zu jeder Übung einen *positiven Tages-Gedanken* dazu. Bist du bereit zu beginnen?'] },
    { place: 'Dein Selbsttest', end: 'Alles bereit!', beats: [
      '*Schön*, dass du dir Zeit für dich nimmst! Der Selbsttest hat *18 kurze Aufgaben* in *3 Teilen*, je etwa *10 ruhige Minuten* – mit Pausen dazwischen.',
      'Dazu eine frei begehbare Fläche von *ca. 3 Metern*, damit du dich sicher bewegen kannst.',
      'Und einen *stabilen Stuhl* für die Übungen und deine Sicherheit. Halte ihn griffbereit.'] },
    { place: 'Dein Selbsttest', end: 'Selbsttest starten', beats: [
      '*Deine Sicherheit geht vor.* Wenn dir schwindelig wird oder sich etwas unangenehm anfühlt, unterbrich die Übung und *setz dich sicher hin*.',
      'Nimm dir die Zeit, die du brauchst – es ist *kein Wettkampf*. Beginne erst, wenn du dich *bereit und sicher* fühlst.'] },
  ],
  en: [
    { place: 'Your adventure begins', end: 'Come with me!', beats: [
      '*Hello!* I’m *Vestibu*, your quiet companion for *better balance* in everyday life.',
      'Ever since you were in the womb, I have been guiding your balance system around the clock.',
      'I usually work behind the scenes, influencing your concentration, perceived stress and physical well-being.'] },
    { place: 'Preparing for the journey', end: 'Explore further', beats: [
      'To support you in everyday life, I need a little of your attention from time to time.',
      'How well are we working together right now? Let’s find out with a *self-test*.',
      '*Take your time*, pause whenever you need, or do the test later.'] },
    { place: 'The island awaits', end: 'Start my self-test', items: ['3 × 1 minute', 'Bonus', 'Affir­mation'], beats: [
      'Then I’ll join you for *3 × 1 minute* a day – simple and possible almost anywhere.',
      'If you feel like doing more, three *optional bonus minutes* await you.',
      'Each exercise also comes with a *positive daily affirmation*. Ready to begin?'] },
    { place: 'Your self-test', end: 'All ready!', beats: [
      'I’m *glad* you’re taking time for yourself! The self-test has *18 short tasks* in *3 parts*, about *10 quiet minutes* each – with breaks in between.',
      'You also need around *3 metres* of clear space, so you can move safely.',
      'And a *sturdy chair* for the exercises and your safety. Keep it within reach.'] },
    { place: 'Your self-test', end: 'Start self-test', beats: [
      '*Your safety comes first.* If you feel dizzy or uncomfortable, stop the exercise and *sit down safely*.',
      'Take the time you need – this is *not a competition*. Start only when you feel *ready and safe*.'] },
  ],
  vi: [
    { place: 'Chuyến phiêu lưu bắt đầu', end: 'Đi cùng Vestibu', beats: [
      '*Chào bạn!* Mình là *Vestibu*, người bạn thầm lặng giúp bạn *giữ thăng bằng* tốt hơn trong cuộc sống hằng ngày.',
      'Ngay từ khi bạn còn trong bụng mẹ, mình đã điều khiển cơ quan thăng bằng của bạn suốt ngày đêm.',
      'Mình thường hoạt động âm thầm và ảnh hưởng đến sự tập trung, cảm nhận căng thẳng và sự dễ chịu của cơ thể.'] },
    { place: 'Chuẩn bị hành trang', end: 'Khám phá tiếp', beats: [
      'Để có thể hỗ trợ bạn tốt nhất trong mọi hoàn cảnh, đôi lúc mình cần bạn dành một chút sự chú ý.',
      'Chúng ta đang phối hợp với nhau tốt đến đâu? Hãy cùng tìm hiểu qua *bài tự kiểm tra*.',
      'Bạn cứ *thong thả*, tạm nghỉ bất cứ lúc nào, hoặc để dành làm sau cũng được.'] },
    { place: 'Hòn đảo đang chờ bạn', end: 'Bắt đầu tự kiểm tra', items: ['3 × 1 phút', 'Bonus', 'Lời tích cực'], beats: [
      'Sau đó mình sẽ đồng hành cùng bạn *3 × 1 phút* mỗi ngày – nhẹ nhàng và có thể thực hiện ở bất cứ đâu.',
      'Nếu muốn tập thêm, bạn có 3 phút *bonus không bắt buộc*.',
      'Mỗi bài tập còn có một *lời khẳng định tích cực* trong ngày. Bạn đã sẵn sàng bắt đầu chưa?'] },
    { place: 'Bài tự kiểm tra', end: 'Sẵn sàng!', beats: [
      '*Thật vui* vì bạn dành thời gian cho mình! Bài tự kiểm tra có *18 bài ngắn*, chia làm *3 phần*, mỗi phần khoảng *10 phút yên tĩnh* – giữa các phần được nghỉ.',
      'Bạn cũng cần khoảng *3 mét không gian trống* để di chuyển an toàn.',
      'Và một *chiếc ghế chắc chắn* để tập và để giữ an toàn. Hãy đặt ghế trong tầm với.'] },
    { place: 'Bài tự kiểm tra', end: 'Bắt đầu tự kiểm tra', beats: [
      '*An toàn là trên hết.* Nếu chóng mặt hoặc khó chịu, hãy dừng bài và *ngồi xuống an toàn*.',
      'Cứ từ từ theo nhịp của bạn – đây *không phải cuộc thi*. Chỉ bắt đầu khi bạn thấy *sẵn sàng và an toàn*.'] },
  ],
}
const highlighted = (text: string) => text.split('*').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)
const TEST = 3, SAFETY = 4 // the scenes about the self-test

/** Vestibu somewhere, with what stands in front of him there. */
const there = (name: PlaceName, act: Act) => <div key={name} className="adv-study"><Place name={name} /><VestibuMotion act={act}><InFront name={name} /></VestibuMotion></div>

function SceneArt({ scene, beat, copy }: { scene: number; beat: number; copy: Scene }) {
  const art: ReactNode[] = [
    // a new Vestibu for every sentence: hello, the sense of balance, working in secret
    <><div className="adv-frame"><QuietIsland door /><div className="adv-door" />{beat === 2 && <VestibuMotion act="hush" />}</div><div className="adv-sill" />{beat === 0 && <VestibuMotion act="wave" />}{beat === 1 && <VestibuMotion act="balance" />}</>,
    // at the desk: may I have your attention, the self-test, take your time
    <div className="adv-study"><QuietRoom /><VestibuMotion key={beat} act={(['bell', 'think', 'rest'] as const)[beat]}><DeskProp beat={beat} /></VestibuMotion></div>,
    // Vestibu tosses up one gift per sentence
    <><QuietIsland /><VestibuMotion key={beat} act={(['show', 'wow', 'jump'] as const)[beat]} />
      <div className="adv-gifts">{[BigWatch, BigChest, BigThought].slice(0, beat + 1).map((Gift, i) => <div key={i} aria-current={i === beat}><Gift /><b>{copy.items?.[i]}</b></div>)}</div></>,
    // what the self-test needs, each in a place of its own: half an hour of silence, three metres, a sturdy chair
    there((['night', 'meadow', 'room'] as const)[beat] ?? 'night', (['quiet', 'wide', 'press'] as const)[beat] ?? 'quiet'),
    // safety: sit down when you feel dizzy; no hurry, like the snail
    there((['terrace', 'garden'] as const)[beat] ?? 'terrace', (['sit', 'stroll'] as const)[beat] ?? 'sit'),
  ]
  return <div className={`adv-scene ${['is-door', 'is-desk', 'is-isle', 'is-place', 'is-place'][scene]}`}>{art[scene]}<span className="adv-chapter">{copy.place}</span></div>
}

export default function Onboarding() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState<Lang>(() => LANGUAGES.find(l => l.id === (localStorage.getItem('fitjoy.lang') ?? localStorage.getItem('fitjoy.onboarding.lang')))?.id ?? uiLang)
  const [picking, setPicking] = useState(false)
  // /onboarding?test=1 tells only how to get ready, for a self-test that was put off.
  const [again] = useState(() => new URLSearchParams(location.search).get('test') === '1' && Boolean(loadProfile()?.gameOnboarded))
  // /onboarding?look=1, from Settings: only the three welcome scenes, to look at again; then back to Settings.
  const [look] = useState(() => new URLSearchParams(location.search).get('look') === '1' && Boolean(loadProfile()?.gameOnboarded))
  const [choosing, choose] = useState(!again && !look)
  const [scene, setScene] = useState(again ? TEST : 0)
  const [beat, setBeat] = useState(0)
  const [postpone, setPostpone] = useState(false)
  const t = (de: string, en: string, vi: string) => ({ de, en, vi })[language]
  useEffect(() => { void preloadVestibu('wave', 'balance', 'hush', 'bell') }, [])
  const copy = scenes[language][scene]
  const lastBeat = beat === copy.beats.length - 1

  function next() {
    if (!lastBeat) return setBeat(beat + 1)
    if (look && scene === TEST - 1) return open('/profile')
    if (scene < SAFETY) { setScene(scene + 1); setBeat(0) }
    else finish(loadProfile()?.checks?.start ? '/' : '/check/start')
  }
  function back() {
    if (beat > 0) return setBeat(beat - 1)
    if (look && scene === 0) return open('/profile')
    if (again && scene === TEST) return open('/')
    if (scene > 0) { setScene(scene - 1); setBeat(scenes[language][scene - 1].beats.length - 1) }
    else choose(true)
  }
  function open(to: string) {
    localStorage.setItem('fitjoy.lang', language)
    // Only a new app language needs a full restart (which shows the intro again).
    if (language !== uiLang) location.replace(to)
    else navigate(to, { replace: true })
  }
  function finish(to: string, introSeen = true) {
    saveProfile({ gameOnboarded: true, onboarded: true, introSeen })
    open(to)
  }
  // "Later" puts the self-test off: the gold button on Home opens it, beginning with getting ready.
  function later() {
    saveProfile({ checkPostponed: true })
    finish('/', false)
  }

  const now = LANGUAGES.find(l => l.id === language)!
  const languageSheet = picking && <LanguageSheet value={language} title={t('Sprache wählen', 'Choose your language', 'Chọn ngôn ngữ')} onPick={lang => { setLanguage(lang); localStorage.setItem('fitjoy.onboarding.lang', lang) }} onClose={() => setPicking(false)} />
  if (choosing) return (
    <IslandScene vivid ink lang={language}>
      <div className="adv-splash"><Brand lang={language} /><img src={pose('lean')} alt="Vestibu" draggable={false} /></div>
      <h1 key={language} className="adv-bubble">{now.hello}</h1>
      <div className="adv-form">
        <button type="button" className="adv-field adv-lang" aria-haspopup="dialog" onClick={() => setPicking(true)}>
          <span className="adv-seal" aria-hidden="true"><Globe size={22} strokeWidth={2.4} /></span>
          <span><small>{t('Sprache', 'Language', 'Ngôn ngữ')}</small>{now.name}</span>
          <ChevronDown size={24} strokeWidth={3} aria-hidden />
        </button>
        <GoldButton onClick={() => { localStorage.setItem('fitjoy.onboarding.lang', language); choose(false) }}>{t('Abenteuer starten', 'Begin the adventure', 'Bắt đầu hành trình')}</GoldButton>
      </div>
      {hasAccount()
        ? <p className="adv-note">{t('Du kannst die Sprache jederzeit ändern.', 'You can change your language anytime.', 'Bạn có thể đổi ngôn ngữ bất cứ lúc nào.')}</p>
        : <Link to="/login" className="adv-link" onClick={e => { e.preventDefault(); open('/login') }}>{t('Schon ein Konto?', 'Already have an account?', 'Đã có tài khoản?')} <u>{t('Zum Login', 'Go to login', 'Vào đăng nhập')}</u></Link>}
      {languageSheet}
    </IslandScene>
  )

  const backButton = (onClick: () => void) => <button type="button" className="adv-sq" aria-label={t('Zurück', 'Back', 'Quay lại')} onClick={onClick}><Chevron /></button>

  return (
    <main className="adv-page is-ink" lang={language}>
      <div className="adv-col">
        <header className="adv-top">
          <Brand small lang={language} />
          {look ? <button type="button" className="adv-sq" aria-label={t('Schließen', 'Close', 'Đóng')} onClick={() => open('/profile')}><X size={24} strokeWidth={3} aria-hidden /></button>
            : <button type="button" className="adv-sq" aria-haspopup="dialog" aria-label={t('Sprache wählen', 'Choose language', 'Chọn ngôn ngữ')} onClick={() => setPicking(true)}>{language.toUpperCase()}</button>}
        </header>

        <SceneArt key={scene} scene={scene} beat={beat} copy={copy} />
        <article className="adv-talk">
          <header><span>Vestibu</span><span className="adv-beats" aria-hidden="true">{copy.beats.map((_, i) => <i key={i} className={i <= beat ? 'is-on' : ''} />)}</span></header>
          <p key={`${scene}-${beat}`} aria-live="polite">{highlighted(copy.beats[beat])}</p>
        </article>
        <div className="adv-actions">
          {backButton(back)}
          <GoldButton next onClick={next}>{lastBeat ? look && scene === TEST - 1 ? t('Fertig', 'Done', 'Xong') : copy.end : scene === TEST ? t('Habe ich!', 'I’ve got that!', 'Có rồi!') : scene === SAFETY ? t('Alles klar!', 'Got it!', 'Nhớ rồi!') : t('Weiter', 'Continue', 'Tiếp tục')}</GoldButton>
        </div>
        {scene >= TEST && <button type="button" className="adv-later" onClick={() => setPostpone(true)}>{t('Passt es gerade nicht?', 'Not a good time?', 'Chưa tiện lúc này?')} <u>{t('Test später machen', 'Do the test later', 'Làm bài kiểm tra sau')}</u></button>}
        {postpone && <RemindLater t={t} onClose={() => setPostpone(false)} onDone={later} />}
      </div>
      {languageSheet}
    </main>
  )
}
