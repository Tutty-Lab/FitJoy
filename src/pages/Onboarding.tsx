import { useState } from 'react'
import { Check, Clock, Ruler, Armchair } from 'lucide-react'
type WelcomeLanguage = 'de' | 'en' | 'vi'
import { useNavigate } from 'react-router-dom'
import { lang } from '../lib/i18n'
import { loadProfile, saveProfile } from '../lib/profile'
import BackArrow from '../components/BackArrow'
import './welcome-adventure.css'

type Language = WelcomeLanguage
const languages: [Language,string][] = [['de','Deutsch'],['en','English'],['vi','Tiếng Việt']]
// 3D Vestibu per step: language · island · kit · safety.
const actors = { lang: 'coach-character', island: 'done-character', kit: 'prep-character', safe: 'coach-character' }

export default function Onboarding() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('fitjoy.onboarding.lang') ?? localStorage.getItem('fitjoy.lang')
    return saved === 'vi' || saved === 'en' ? saved : 'de'
  })
  const [choosing, choose] = useState(true)
  const [step, setStep] = useState(0)
  const [kit, setKit] = useState<string[]>([])
  const t = (de:string,en:string,vi:string) => ({de,en,vi})[language]

  const title = choosing ? t('Sprache wählen','Choose your language','Chọn ngôn ngữ') : step < 3 ? t('Deine Insel wartet','Your island awaits','Hòn đảo đang chờ bạn') : step === 3 ? t('Alles bereit?','Ready to begin?','Bạn đã sẵn sàng?') : t('Sicher starten','Start safely','Bắt đầu an toàn')
  function next() {
    if (choosing) { localStorage.setItem('fitjoy.onboarding.lang',language); choose(false); return }
    if (step < 4) { setStep(step === 0 ? 3 : step+1); return }
    finish(loadProfile()?.checks?.start ? '/' : '/check/start')
  }
  function finish(to: string) {
    const reload = language !== 'en' && language !== lang
    if (language !== 'en') localStorage.setItem('fitjoy.lang',language)
    saveProfile({gameOnboarded:true,onboarded:true,introSeen:true})
    // Only a new app language needs a full restart (which shows the intro again).
    if (reload) location.replace(to)
    else navigate(to, { replace: true })
  }
  // "Later" skips the self-test for now, like leaving the test itself; it stays available under "Compare".
  function later() {
    saveProfile({checkPostponed:true})
    finish('/')
  }
  function back() {
    if (step > 0) { setStep(step === 3 ? 0 : step-1) }
    else choose(true)
  }
  const actor = actors[choosing ? 'lang' : step < 3 ? 'island' : step === 3 ? 'kit' : 'safe']
  const say = choosing ? t('Hallo! Ich bin Vestibu. Welche Sprache sprichst du?','Hi! I am Vestibu. Which language do you speak?','Xin chào! Mình là Vestibu. Bạn nói ngôn ngữ nào?')
    : step < 3 ? t('Entdecke mit mir deine Insel. Drei Minuten am Tag, eine Geschichte nach der anderen.','Explore the island with me. Three minutes a day, one story at a time.','Cùng mình khám phá đảo nhé. Mỗi ngày ba phút, mỗi ngày một câu chuyện.')
    : step === 3 ? t('Erst ein kurzer Selbsttest. Hast du das hier bereit?','First a short self-test. Do you have these ready?','Trước tiên là bài tự kiểm tra ngắn. Bạn chuẩn bị đủ chưa?')
    : t('Halte einen Stuhl griffbereit. Bei Schwindel: aufhören und hinsetzen.','Keep a chair within reach. If dizzy: stop and sit down.','Để ghế trong tầm với. Chóng mặt thì dừng lại và ngồi xuống nhé.')
  return <main className="fj-welcome ob" lang={language}>
    <header className="ob-head">
      {!choosing ? <button className="cartoon-back" aria-label={t('Zurück','Back','Quay lại')} onClick={back}><BackArrow/></button> : <span className="ob-spacer"/>}
      {!choosing && <div className="ob-track" aria-label={t('Fortschritt','Progress','Tiến độ')}><i style={{width:`${(step===0?1:step===3?2:3)/3*100}%`}}/></div>}
    </header>
    <div className="ob-stage" key={choosing ? 'language' : step}>
      <div className="ob-coach">
        <img className="ob-actor" src={`/vestibu/${actor}.webp`} alt="" draggable={false}/>
        <div className="prac-bubble ob-bubble" role="status"><small>Vestibu</small><strong>{say}</strong></div>
      </div>
      <h1 className="ob-title">{title}</h1>
      {choosing ? <div className="ob-options">{languages.map(([id,name])=><button key={id} aria-pressed={language===id} onClick={()=>setLanguage(id)}><span className="ob-flag">{id.toUpperCase()}</span>{name}{language===id && <Check size={22} strokeWidth={3.5}/>}</button>)}</div>
      : step===3 ? <><div className="ob-options">{[[Clock,t('30 ruhige Minuten','30 quiet minutes','30 phút yên tĩnh')],[Ruler,t('3 Meter freie Fläche','3 metres of clear space','3 mét không gian trống')],[Armchair,t('Ein stabiler Stuhl','A sturdy chair','Một chiếc ghế chắc chắn')]].map(([icon,label])=>{const Icon=icon as typeof Clock;const id=String(Icon.displayName);return <button key={id} aria-pressed={kit.includes(id)} onClick={()=>setKit(kit.includes(id)?kit.filter(x=>x!==id):[...kit,id])}><span className="ob-flag"><Icon size={22} strokeWidth={2.6}/></span>{String(label)}{kit.includes(id) && <Check size={22} strokeWidth={3.5}/>}</button>})}</div><p className="ob-note">{t('18 Aufgaben. Du kannst Pausen machen.','18 tasks. Take breaks when you need them.','18 phần, bạn có thể nghỉ giữa chừng.')}</p></>
      : null}
    </div>
    <footer className="ob-foot"><button className="ob-primary" onClick={next}>{step===4&&!choosing?t('Selbsttest starten','Start self-test','Bắt đầu tự kiểm tra'):t('Weiter','Continue','Tiếp tục')}</button>
      {!choosing && step===3 && <button className="ob-later" onClick={later}>{t('Test später machen','Do the test later','Làm bài kiểm tra sau')}</button>}</footer>
  </main>
}
