import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { BackKey, GoldButton, Hearts } from '../components/Adventure'
import { CodeRow } from '../components/CodeSigns'
import { InkChest, InkDone, InkHome, InkPicture } from '../components/inkIcons'
import { BOAT, Chest, HeartRain, Place, Scroll } from '../components/storyProps'
import { preloadVestibu, VestibuMotion } from '../components/VestibuMotion'
import { balanceCode, chestState, markOpened, sampleCode } from '../lib/balanceCode'
import { demoMode } from '../lib/demo'
import { playGameSound, unlockGameAudio } from '../lib/gameAudio'
import { appName, L } from '../lib/i18n'
import { keepPicture, paintPaper, paperWords } from '../lib/paperPicture'
import { loadProfile } from '../lib/profile'
import { useCompleted } from '../lib/progress'
import './settings.css'
import '../components/chapter-postcard.css'
import './check/check.css'
import './workouts/practice.css'
import './workouts/chest.css'
import './treasure.css'

const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const chime = (sound: 'tap' | 'tick' | 'sparkle' | 'success') => { if (loadProfile()?.chime ?? true) playGameSound(sound) }

/** The end of the 90 days: the chest by the lighthouse, where the map has its X. The nine signs from the postcards open
    it once the second self-test is done; inside lies the person's own balance code, to keep as a picture.
    /treasure?demo=1 shows it with example values and saves nothing (demo only). */
export default function Treasure() {
  const navigate = useNavigate(), { state: from } = useLocation() as { state: { from?: string } | null }
  const [params] = useSearchParams(), demo = demoMode && params.get('demo') === '1'
  const { completed } = useCompleted()
  const chest = demo ? 'ready' : chestState(completed)
  // 0 closed · 1 the signs light up · 2 it rattles and opens · 3 the paper
  const [step, setStep] = useState(chest === 'open' ? 3 : 0)
  const [code] = useState(() => demo ? sampleCode() : balanceCode(completed))
  const [paper, setPaper] = useState<{ blob: Blob; url: string }>()
  const [kept, setKept] = useState<'done' | 'hold' | 'no'>('no')
  useEffect(() => { if (kept !== 'done') return; const t = setTimeout(() => setKept('no'), 2600); return () => clearTimeout(t) }, [kept])
  const fresh = useRef(false)
  useEffect(() => { void preloadVestibu('unbox') }, [])
  useEffect(() => {
    let url = '', here = true
    void paintPaper(code).then(blob => { if (here) { url = URL.createObjectURL(blob); setPaper({ blob, url }) } }).catch(() => {})
    return () => { here = false; if (url) URL.revokeObjectURL(url) }
  }, [code])
  const running = step === 1 || step === 2
  useEffect(() => { // one take: signs 1.6 s, then the chest of the bonus (chest.css) 4.5 s
    if (!running) return
    const at = (ms: number, f: () => void) => setTimeout(f, ms)
    const timers = [...ALL.map(i => at(120 + i * 140, () => chime('tick'))), at(1700, () => { setStep(2); chime('tap') }),
      at(2260, () => chime('tap')), ...[2830, 2950, 3070, 3190, 3280].map(ms => at(ms, () => chime('tick'))), at(3650, () => chime('sparkle')), at(4650, () => chime('tap')),
      at(6200, () => { fresh.current = true; if (!demo) markOpened(); setStep(3); chime('success'); window.scrollTo(0, 0) })]
    return () => timers.forEach(clearTimeout)
  }, [running]) // eslint-disable-line react-hooks/exhaustive-deps

  if (chest === 'far') return <Navigate to="/collection" replace />
  if (chest === 'test') return <Navigate to="/check/end" replace />
  const home = () => navigate('/', { replace: true })
  const back = () => from?.from ? navigate(from.from, { replace: true }) : home()

  if (step === 3) return <main className={`adv-page is-flow is-ink ct pc tr ${fresh.current ? 'is-new' : ''}`}>
    <div className="adv-col">
      <header className="ct-top"><BackKey onClick={back} /><p className="ct-tag">{code.sample ? L('Beispiel', 'Ví dụ', 'Example') : L('Dein Schatz', 'Kho báu của bạn', 'Your treasure')}</p><i className="ct-gap" /></header>
      <h1 className="sr-only">{appName}</h1>
      {fresh.current && <div className="tr-rain" aria-hidden="true"><HeartRain /></div>}
      <div className={`tr-paper ${paper ? '' : 'is-coming'}`}>{paper && <img src={paper.url} alt={paperWords(code)} />}</div>
      {kept === 'hold' && <p className="tr-hold" role="status">{L('Halte das Bild gedrückt, dann kannst du es sichern.', 'Nhấn giữ vào tấm ảnh để lưu lại nhé.', 'Press and hold the picture to save it.')}</p>}
      <footer className="ct-foot">
        <GoldButton art={kept === 'done' ? <InkDone /> : <InkPicture />} disabled={!paper} onClick={() => paper && void keepPicture(paper.blob).then(setKept)}><span aria-live="polite">{kept === 'done' ? L('Geschafft!', 'Xong rồi!', 'Done!') : L('Als Bild sichern', 'Lưu ảnh hoặc gửi đi', 'Save as a picture')}</span></GoldButton>
        <p className="chk-links">
          {!demo && <button type="button" onClick={() => navigate('/compare')}>{L('Alle Ergebnisse', 'Xem mọi kết quả', 'All results')}</button>}
          <button type="button" onClick={back}>{L('Fertig', 'Xong', 'Done')}</button>
        </p>
      </footer>
    </div>
  </main>

  const opening = step === 2
  const open = () => { if (step) return; unlockGameAudio(); setStep(window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 3 : 1); if (window.matchMedia('(prefers-reduced-motion:reduce)').matches && !demo) markOpened() }
  return <main className="adv-page is-ink is-check tr"><div className="adv-col">
    <header className="adv-top chk-head">
      <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={home}><InkHome /></button>
      <Hearts />
    </header>
    <div className={`adv-scene is-place wk-boat tr-tower${opening ? ' is-opening' : ''}`}>
      <div className="adv-study"><Place name="tower" /><Chest part="light" opening={opening} />
        {opening ? <VestibuMotion act="unbox" canvas={BOAT} /> : <VestibuMotion act="stand" face={step ? 'head-hello' : 'head-curious'} canvas={BOAT} />}
        <Chest part="back" opening={opening} />
        {opening && <div className="wk-scroll" aria-hidden="true"><div><div className="wk-sheet" style={{ '--t': 34 } as CSSProperties}><span>{appName}</span></div><i /><i /><Scroll /></div></div>}
        <Chest part="front" opening={opening} />
      </div>
      <button type="button" className={`wk-chest${step ? ' is-all' : ''}`} aria-label={L('Truhe öffnen', 'Mở rương', 'Open the chest')} onClick={open} />
    </div>
    <article className="adv-talk wk-done wk-bonus tr-talk">
      <header><span>Vestibu</span></header>
      <h1 role="status">{step ? L('Der Code stimmt!', 'Đúng mật mã rồi!', 'The code is right!') : L('Hier liegt das X!', 'Dấu X ở đây!', 'Here is the X!')}</h1>
      <CodeRow found={ALL} className={step ? 'is-entered' : ''} />
      <p>{L('Neun Postkarten, neun Zeichen: Damit öffnest du die Truhe.', 'Chín tấm thiệp, chín ký hiệu: đủ mật mã để mở rương rồi.', 'Nine postcards, nine signs: they open the chest.')}</p>
    </article>
    <div className={`adv-actions${step ? ' is-away' : ''}`} inert={!!step}>
      <GoldButton art={<InkChest />} onClick={open}>{L('Truhe öffnen', 'Mở rương', 'Open the chest')}</GoldButton>
    </div>
  </div></main>
}
