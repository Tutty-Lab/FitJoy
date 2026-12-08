import { useState } from 'react'
import { ArrowLeft, Check, Clock, Ruler, Armchair } from 'lucide-react'
type WelcomeLanguage = 'de' | 'en' | 'vi'
import { loadProfile, saveProfile } from '../lib/profile'
import './welcome-adventure.css'

type Language = WelcomeLanguage
const languages: [Language,string][] = [['de','Deutsch'],['en','English'],['vi','Tiếng Việt']]
const poses = ['wave-cut','sticker-guide','sticker-done','sticker-ready','sticker-pause']

export default function Onboarding() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('fitjoy.onboarding.lang') ?? localStorage.getItem('fitjoy.lang')
    return saved === 'vi' || saved === 'en' ? saved : 'de'
  })
  const [choosing, choose] = useState(true)
  const [step, setStep] = useState(0)
  const [kit, setKit] = useState<string[]>([])
  const [paused, pause] = useState(false)
  const t = (de:string,en:string,vi:string) => ({de,en,vi})[language]

  const title = choosing ? t('Sprache wählen','Choose your language','Chọn ngôn ngữ') : paused ? t('Bis später!','See you later!','Hẹn gặp lại bạn!') : step < 3 ? t('Deine Insel wartet','Your island awaits','Hòn đảo đang chờ bạn') : step === 3 ? t('Alles bereit?','Ready to begin?','Bạn đã sẵn sàng?') : t('Sicher starten','Start safely','Bắt đầu an toàn')
  function next() {
    if (choosing) { localStorage.setItem('fitjoy.onboarding.lang',language); choose(false); return }
    if (paused) { pause(false); return }

    if (step < 4) { setStep(step === 0 ? 3 : step+1); return }
    if (language !== 'en') localStorage.setItem('fitjoy.lang',language)
    saveProfile({gameOnboarded:true,onboarded:true,introSeen:true})
    location.replace(loadProfile()?.checks?.start ? '/' : '/check/start')
  }
  function back() {
    if (paused) pause(false)
    else if (step > 0) { setStep(step === 3 ? 0 : step-1) }
    else choose(true)
  }
  return <main className="fj-welcome" lang={language}>
    <header>{!choosing && <button aria-label={t('Zurück','Back','Quay lại')} onClick={back}><ArrowLeft/></button>}<b>The Balance <span>Code</span></b>
    </header>
    <div className="fj-stage" key={choosing ? "language" : paused ? "paused" : step}>
      <div className={'fj-scenery '+(!choosing && step===0?'is-island':'')} aria-hidden="true"><i/><i/><img key={step} src={import.meta.env.BASE_URL+'vestibu/'+poses[choosing?0:step]+'.webp'} alt=""/></div>
      {!choosing && <div className="fj-progress" aria-label={t('Fortschritt','Progress','Tiến độ')}>{[0,3,4].map(i=><i key={i} data-active={i<=step}/>)}</div>}
      <h1>{title}</h1>
      {choosing ? <div className="fj-options">{languages.map(([id,name])=><button key={id} aria-pressed={language===id} onClick={()=>setLanguage(id)}><small>{id.toUpperCase()}</small>{name}{language===id && <Check size={20}/>}</button>)}</div>
      : paused ? <p>{t('Mach weiter, sobald du bereit bist.','Continue whenever you feel ready.','Bạn có thể tiếp tục khi thấy sẵn sàng.')}</p>
      : step<3 ? <p>{t('Entdecke mit Vestibu deine Insel. Drei Minuten am Tag, eine Geschichte nach der anderen.','Explore the island with Vestibu. Three minutes a day, one story at a time.','Cùng Vestibu khám phá đảo. Mỗi ngày ba phút tập, mỗi ngày một câu chuyện.')}</p>
      : step===3 ? <><ul>{[[Clock,t('30 ruhige Minuten','30 quiet minutes','30 phút yên tĩnh')],[Ruler,t('3 Meter freie Fläche','3 metres of clear space','3 mét không gian trống')],[Armchair,t('Ein stabiler Stuhl','A sturdy chair','Một chiếc ghế chắc chắn')]].map(([icon,label])=>{const Icon=icon as typeof Clock;return <li key={Icon.displayName}><button className="kit-item" aria-pressed={kit.includes(String(Icon.displayName))} onClick={()=>{const id=String(Icon.displayName);setKit(kit.includes(id)?kit.filter(x=>x!==id):[...kit,id])}}><Icon size={20}/>{String(label)}<span>{kit.includes(String(Icon.displayName))?'✓':'○'}</span></button></li>})}</ul><p>{t('18 Aufgaben. Du kannst Pausen machen.','18 tasks. Take breaks when you need them.','Bài tự kiểm tra có 18 phần. Bạn có thể nghỉ giữa chừng.')}</p></>
      : <p>{t('Halte einen stabilen Stuhl griffbereit. Bei Schwindel oder Unwohlsein höre auf und setze dich sicher hin.','Keep a sturdy chair within reach. If you feel dizzy or uncomfortable, stop and sit down safely.','Đặt ghế chắc chắn trong tầm với. Nếu chóng mặt hoặc khó chịu, hãy dừng bài và ngồi xuống an toàn.')}</p>}
    </div>
    <footer><button className="g-btn g-btn--block" onClick={next}>{paused?t('Fortsetzen','Resume','Tiếp tục'):step===4&&!choosing?t('Selbsttest starten','Start self-test','Bắt đầu tự kiểm tra'):t('Weiter','Continue','Tiếp tục')}</button>
      {!choosing && !paused && step===3 && <button className="fj-later" onClick={()=>pause(true)}>{t('Später fortsetzen','Continue later','Tiếp tục sau')}</button>}</footer>
  </main>
}
