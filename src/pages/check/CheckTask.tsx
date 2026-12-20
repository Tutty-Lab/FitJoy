import { useEffect, useRef, useState, type ReactNode } from 'react'
import { GoldButton, Sheet, Steps } from '../../components/Adventure'
import { InkAgain, InkDone, InkHome, InkPlay, InkStop, InkWatch } from '../../components/inkIcons'
import { Place } from '../../components/storyProps'
import { type Act, VestibuMotion } from '../../components/VestibuMotion'
import { observations, obsLabel, taskText, tasks } from '../../data/balanceCheck'
import { checkVideos, taskWords } from '../../data/checkWords'
import { PART_SIZE, partOf, type Entry } from '../../lib/checks'
import { playGameSound, unlockGameAudio } from '../../lib/gameAudio'
import { L, uiLang as lang } from '../../lib/i18n'
import Stance from './Stance'

/** The place of a video that is not there yet. */
export const VideoToCome = () => <span className="chk-empty"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#fffaf0" stroke="#50200a" strokeWidth="3" /><path d="M25 20.500Q25 17 28.500 19L46 30Q49 32 46 34.500L28.500 45Q25 47 25 43.500Z" fill="#ffc53d" stroke="#50200a" strokeWidth="3" strokeLinejoin="round" /></svg>{L('Video folgt', 'Video sẽ có ở đây', 'Video to come')}</span>

// One self-test task in two screens, like a Duolingo exercise: do it (the clock knows the result), then one page that notes how much, how safe and what was noticed;
// saving slides up a short "noted" banner with the way on. `last` ends a part (6 tasks) or the whole test.
type Props = { index: number; entry: Entry; update: (p: Partial<Entry>) => void; next: () => void; back: () => void; leave: () => void; last: boolean; skipAll?: () => void }
type Stage = 'held' | 'do' | 'ask'
const SECONDS = 30
const marked = (text: string) => text.split('*').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)
export default function CheckTask({ index, entry, update, next, back, leave, last, skipAll }: Props) {
  const task = tasks[index], text = taskText(task), part = partOf(index), pos = index % PART_SIZE + 1
  const timed = task.unit === 'Sek.', video = checkVideos[task.id]
  const max = timed ? SECONDS : Number(task.detail.match(/^(\d+)/)?.[1] ?? 10)
  const unitStep = task.unit === 'm' ? .5 : 1
  const [stage, setStage] = useState<Stage>(timed && entry.adventureSaved && entry.value ? 'held' : 'do')
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [guide, setGuide] = useState(false)
  const [other, setOther] = useState(entry.comment !== '')
  const [noted, setNoted] = useState(false) // the banner after saving
  const [fixing, setFixing] = useState(false) // a timed task whose seconds are typed in
  const startAt = useRef(0)
  const skipped = entry.notes.includes('Abbruch') && entry.value === ''

  useEffect(() => { window.scrollTo(0, 0) }, [stage])
  const finished = useRef<(s: number) => void>(() => {})
  useEffect(() => { finished.current = stop })
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const s = Math.min(SECONDS, Math.floor((performance.now() - startAt.current) / 1000))
      setSeconds(s)
      if (s === SECONDS) finished.current(s)
    }, 150)
    return () => window.clearInterval(id)
  }, [running])

  const start = () => { unlockGameAudio(); setSeconds(0); startAt.current = performance.now(); setRunning(true) }
  // The bell tells people with closed eyes that the 30 seconds are over.
  function stop(s: number) {
    setRunning(false)
    if (s < 1) return // a slip of the finger, nothing was held yet
    playGameSound(s === SECONDS ? 'bell' : 'success'); update({ value: String(s), notes: entry.notes.filter(n => n !== 'Abbruch') }); setStage('held')
  }
  const counted = () => { update({ value: entry.value || String(max), notes: entry.notes.filter(n => n !== 'Abbruch') }); setStage('ask') }
  const save = (patch: Partial<Entry> = {}) => { update({ ...patch, adventureSaved: true }); setNoted(true); playGameSound('success') }
  const repeat = () => { update({ value: '', safety: null, notes: [], comment: '', adventureSaved: false }); setOther(false); setSeconds(0); setNoted(false); setFixing(false); setStage('do') }

  const num = Number(entry.value)
  const validValue = entry.value.trim() !== '' && Number.isFinite(num) && num >= 0 && num <= max
  const setNum = (v: number) => update({ value: String(Math.max(0, Math.min(max, Math.round(v / unitStep) * unitStep))) })
  const toggle = (o: string) => update({ notes: entry.notes.includes(o) ? entry.notes.filter(n => n !== o) : [...entry.notes, o] })

  const cannot = () => save({ value: '', safety: null, notes: ['Abbruch'], comment: '' })
  const page = (onBack: () => void, children: ReactNode) => <main className="adv-page is-ink is-check"><div className="adv-col">
    <header className="adv-top chk-head">
      <button type="button" className="adv-sq" aria-label={L('Zurück', 'Quay lại', 'Back')} onClick={onBack}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
      <span className="chk-bar" aria-hidden="true"><i style={{ width: `${pos / PART_SIZE * 100}%` }} /></span>
      <b className="chk-count"><small>{L('Teil', 'Phần', 'Part')} {part + 1}/3</small>{pos}/{PART_SIZE}</b>
      <button type="button" className="adv-sq" aria-label={L('Zur Startseite', 'Về màn hình chính', 'Home')} onClick={leave}><InkHome /></button>
    </header>
    {children}
  </div></main>
  /** Vestibu in the test room; `close` shows his face while he asks. */
  const room = (act: Act, face: string, close = false) => <div className={`adv-scene is-place chk-scene ${close ? 'is-close' : ''}`}>
    <div className="adv-study"><Place name="check" /><VestibuMotion act={act} face={face} className={act === 'yay' ? 'is-jump' : ''} /></div>
  </div>
  const again = (label: string) => <button type="button" className="chk-again" onClick={repeat}><InkAgain />{label}</button>
  const say = (words: ReactNode, key: string, peek?: ReactNode, answers?: ReactNode) => <article className="adv-talk chk-say">{peek && <div className="chk-peek">{peek}</div>}<header><span>Vestibu</span></header><p key={key} aria-live="polite">{words}</p>{answers && <div className="chk-answers">{answers}</div>}</article>

  // What was noticed, repeated by Vestibu so nobody thinks it got lost; a long list is shortened here, never in what is stored.
  const own = entry.comment.trim().replaceAll('*', '')
  const all = [...entry.notes.map(o => lang === 'de' ? obsLabel(o) : obsLabel(o).toLowerCase()), ...(own ? [own.length > 32 ? own.slice(0, 30).trimEnd() + '…' : own] : [])]
  const noticed = all.length <= 3 ? all.join(', ') : all.slice(0, 2).join(', ') + L(` und ${all.length - 2} weitere`, ` và ${all.length - 2} điều nữa`, ` and ${all.length - 2} more`)
  const nextLabel = index === tasks.length - 1 ? L('Abschließen', 'Hoàn thành', 'Finish') : last ? L(`Teil ${part + 1} fertig`, `Xong phần ${part + 1}`, `Part ${part + 1} done`) : L('Weiter', 'Tiếp tục', 'Continue')
  /** Slides up after saving, like Duolingo's answer bar: what was noted, try again, and the way on. */
  const banner = noted && <div className="chk-noted" onClick={e => { if (e.target === e.currentTarget) setNoted(false) }}><aside aria-live="polite">
    <header><span className="chk-tick" aria-hidden="true"><InkDone /></span><h2>{skipped ? L('Übersprungen – alles gut!', 'Bỏ qua cũng không sao!', 'Skipped – all good!') : L('Alles notiert!', 'Mình ghi lại rồi!', 'All noted!')}</h2></header>
    <p>{skipped ? L('Du kennst deinen Körper am besten.', 'Bạn hiểu cơ thể mình nhất.', 'You know your body best.')
      : marked(L(`*${entry.value} ${text.unit}*, Sicherheit *${entry.safety} von 10*. ${noticed ? `Aufgefallen: *${noticed}*.` : 'Nichts aufgefallen.'}`,
        `*${entry.value} ${text.unit}*, độ vững *${entry.safety}/10*. ${noticed ? `Bạn nhận thấy: *${noticed}*.` : 'Không nhận thấy gì lạ.'}`,
        `*${entry.value} ${text.unit}*, safety *${entry.safety} out of 10*. ${noticed ? `You noticed: *${noticed}*.` : 'Nothing unusual.'}`).replace('…*.', '…*'))}</p>
    <div>{again(skipped ? L('Doch versuchen', 'Vẫn muốn thử', 'Try it after all') : L('Noch einmal', 'Làm lại', 'Try again'))}<GoldButton next onClick={next}>{nextLabel}</GoldButton></div>
  </aside></div>

  // After stopping he stays here: the clock keeps the result, and people decide themselves whether to try again or go on.
  const held = stage === 'held', full = num === SECONDS
  if (stage === 'do' || held) return page(() => running ? setRunning(false) : noted ? setNoted(false) : back(), <>
    <div className="adv-scene chk-video">
      {video ? <video key={video} src={import.meta.env.BASE_URL + video} autoPlay loop muted playsInline />
        : <VideoToCome />}
      <span className="adv-chapter">{text.title}</span>
      {timed && <InkWatch value={held ? num : running ? SECONDS - seconds : SECONDS} left={held ? num / SECONDS : running ? 1 - seconds / SECONDS : 1} label={held ? L(`${num} Sekunden gehalten`, `Giữ được ${num} giây`, `Held for ${num} seconds`) : L(`Noch ${SECONDS - seconds} Sekunden`, `Còn ${SECONDS - seconds} giây`, `${SECONDS - seconds} seconds left`)} />}
    </div>
    {say(held ? marked(full ? L('Geschafft, *volle 30 Sekunden*! Atme erst einmal in Ruhe durch.', 'Tuyệt quá, đủ *30 giây* rồi! Bạn cứ thở đều, nghỉ một chút nhé.', 'You did it, the *full 30 seconds*! Take a calm breath first.')
      : L(`Du hast *${num} ${num === 1 ? 'Sekunde' : 'Sekunden'}* gehalten. Möchtest du es noch einmal versuchen oder weitergehen?`, `Bạn giữ được *${num} giây*. Bạn muốn thử lại hay đi tiếp?`, `You held it for *${num} ${num === 1 ? 'second' : 'seconds'}*. Would you like to try again or go on?`)) : running ? marked(L('Super, halte die Position! *Stoppe jederzeit*, wenn du dich nicht sicher fühlst.', 'Tốt lắm, giữ nguyên nhé! Thấy chưa vững thì *dừng bất cứ lúc nào*.', 'Great, hold it! *Stop any time* if you don’t feel safe.')) : marked(taskWords(task.id)), stage + running, <VestibuMotion act="stand" face={running ? 'head-steady' : 'head-hello'} className={running ? 'is-on' : ''} />,
      held && <>{again(L('Noch einmal', 'Làm lại', 'Try again'))}{!full && <button type="button" className="chk-fix" onClick={() => { setFixing(true); setStage('ask') }}>{L('Korrigieren', 'Sửa số giây', 'Change seconds')}</button>}</>)}
    <div className="adv-actions">
      {held ? <GoldButton next onClick={() => { setFixing(false); setStage('ask') }}>{L('Weiter', 'Tiếp tục')}</GoldButton>
        : <GoldButton art={running ? <InkStop /> : timed ? <InkPlay /> : <InkDone />} onClick={running ? () => stop(seconds) : timed ? start : counted}>{running ? L('Stoppen', 'Dừng', 'Stop') : timed ? L('Starten', 'Bắt đầu', 'Start') : L('Fertig', 'Đã xong', 'Done')}</GoldButton>}
    </div>
    {!held && <p className="chk-links" style={running ? { visibility: 'hidden' } : undefined}>
      <button type="button" onClick={() => setGuide(true)}>{L('Anleitung', 'Hướng dẫn')}</button><button type="button" onClick={cannot}>{L('Nicht sicher durchführbar', 'Không thể làm an toàn')}</button>
      {skipAll && <button type="button" className="is-demo" onClick={skipAll}>{L('Demo: ganzen Test überspringen', 'Bỏ qua cả bài · demo', 'Skip the whole test · demo')}</button>}
    </p>}
    {guide && <Sheet title={text.title} onClose={() => setGuide(false)}>
      <div className="chk-feet"><Stance id={task.id} label={text.detail} /></div>
      <p>{text.detail}</p>
      <Steps items={[L('Ebener Boden und genügend Freiraum.', 'Sàn bằng phẳng, đủ khoảng trống.', 'Level floor and enough clear space.'), L('Wand oder stabiler Stuhl in Reichweite.', 'Tường hoặc ghế chắc chắn trong tầm tay.', 'A wall or sturdy chair within reach.'), L('Bei Unwohlsein sofort aufhören.', 'Dừng ngay nếu thấy khó chịu.', 'Stop at once if you feel unwell.')]} />
      <GoldButton next onClick={() => setGuide(false)}>{L('Verstanden', 'Mình hiểu rồi', 'Got it')}</GoldButton>
    </Sheet>}
    {banner}
  </>)

  // One page for the answers: how much (counted tasks, or typed seconds), how safe, what was noticed.
  const chips = [...observations.map(o => ({ o, label: obsLabel(o), on: entry.notes.includes(o), tap: () => toggle(o) })),
    { o: 'other', label: L('Sonstiges', 'Điều khác', 'Something else'), on: other, tap: () => { if (other) update({ comment: '' }); setOther(!other) } },
    { o: 'none', label: L('Nichts aufgefallen', 'Không có gì', 'Nothing'), on: entry.notes.length === 0 && !other, tap: () => { update({ notes: [], comment: '' }); setOther(false) } }]
  const howSafe = L('Wie sicher hast du dich gefühlt?', 'Bạn thấy vững đến đâu?', 'How safe did you feel?')
  return page(() => noted ? setNoted(false) : setStage(timed ? 'held' : 'do'), <>
    <h1 className="chk-task">{text.title}</h1>
    <section className="adv-talk chk-say chk-record">
      <div className="chk-peek"><VestibuMotion act="stand" face={entry.safety === null ? 'head-ponder' : 'head-curious'} /></div>
      <header><span>Vestibu</span></header>
      {(!timed || fixing) && <div className="chk-q">
        <h2>{timed ? L('Wie lange hast du es geschafft?', 'Bạn giữ được bao lâu?', 'How long did you manage?') : L('Wie viel hast du geschafft?', 'Bạn làm được bao nhiêu?', 'How much did you manage?')}</h2>
        <div className="chk-num">
          <button type="button" className="adv-sq" aria-label={L('Weniger', 'Bớt', 'Less')} onClick={() => setNum((num || 0) - unitStep)}>−</button>
          <label><input aria-label={text.unit} inputMode="decimal" value={entry.value} onChange={e => update({ value: e.target.value.replace(',', '.') })} /><span>{text.unit}</span></label>
          <button type="button" className="adv-sq" aria-label={L('Mehr', 'Thêm', 'More')} onClick={() => setNum((num || 0) + unitStep)}>+</button>
        </div>
      </div>}
      <div className="chk-q">
        <h2>{howSafe}</h2>
        <div className="chk-ten" role="radiogroup" aria-label={howSafe}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map(n => <button key={n} type="button" role="radio" aria-checked={entry.safety === n} onClick={() => update({ safety: n })}>{n}</button>)}
        </div>
        <p className="chk-ends"><span>1 · {L('unsicher', 'chưa vững', 'unsteady')}</span><span>10 · {L('sehr sicher', 'rất vững', 'very safe')}</span></p>
      </div>
      <div className="chk-q">
        <h2>{L('Was ist dir aufgefallen?', 'Bạn nhận thấy điều gì?', 'What did you notice?')}</h2>
        <div className="chk-seen">{chips.map(({ o, label, on, tap }) => <button key={o} type="button" aria-pressed={on} onClick={tap}>{label}</button>)}</div>
        {other && <input className="chk-other" autoFocus maxLength={160} value={entry.comment} placeholder={L('Was war noch?', 'Còn điều gì nữa?', 'What else?')} aria-label={L('Sonstiges', 'Điều khác', 'Something else')} onChange={e => update({ comment: e.target.value })} />}
      </div>
    </section>
    <div className="adv-actions chk-keep"><GoldButton art={<InkDone />} disabled={!validValue || entry.safety === null} onClick={() => save()}>{L('Speichern', 'Lưu lại', 'Save')}</GoldButton></div>
    {banner}
  </>)
}
