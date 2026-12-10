import { useEffect, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { tasks, taskText, observations, obsLabel, groupOf, groupLabel } from '../../data/balanceCheck'
import { L } from '../../lib/i18n'
import type { Entry } from '../../lib/checks'
import BackArrow from '../../components/BackArrow'
import './check.css'

// One self-test task in two calm steps, the same for all 18 tasks:
// 1) do it (timer for timed tasks), 2) record result + felt safety (+ optional notes) on one screen.
type Props = { index: number; entry: Entry; update: (p: Partial<Entry>) => void; next: () => void; back: () => void; leave: () => void; last: boolean }

const TIMED_MAX = 30
const maxFor = (unit: string, detail: string) => unit === 'Sek.' ? TIMED_MAX : Number(detail.match(/^(\d+)/)?.[1] ?? 10)

export default function CheckTask({ index, entry, update, next, back, leave, last }: Props) {
  const t = tasks[index]
  const text = taskText(t)
  const timed = t.unit === 'Sek.'
  const max = maxFor(t.unit, t.detail)
  const step = t.unit === 'm' ? 0.5 : 1
  const [stage, setStage] = useState<'do' | 'record'>(entry.adventureSaved ? 'record' : 'do')
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const startAt = useRef(0)
  const skipped = entry.notes.includes('Abbruch') && entry.value === ''

  const stopRef = useRef<(s: number) => void>(() => {})
  useEffect(() => { stopRef.current = stop })
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const s = Math.min(TIMED_MAX, Math.floor((performance.now() - startAt.current) / 1000))
      setSeconds(s)
      if (s === TIMED_MAX) stopRef.current(s)
    }, 150)
    return () => window.clearInterval(id)
  }, [running])

  function stop(s: number) { setRunning(false); update({ value: String(s), notes: entry.notes.filter(n => n !== 'Abbruch') }); setStage('record') }
  function startTimer() { setSeconds(0); startAt.current = performance.now(); setRunning(true) }
  function doneCount() { update({ value: entry.value || String(max), notes: entry.notes.filter(n => n !== 'Abbruch') }); setStage('record') }
  function notSafe() { setRunning(false); update({ value: '', safety: null, notes: ['Abbruch'] }); setStage('record') }

  const num = Number(entry.value)
  const setNum = (v: number) => update({ value: String(Math.max(0, Math.min(max, Math.round(v / step) * step))) })
  const valid = skipped || (entry.value !== '' && Number.isFinite(num) && num >= 0 && num <= max && entry.safety !== null)
  const toggleNote = (o: string) => update({ notes: entry.notes.includes(o) ? entry.notes.filter(n => n !== o) : [...entry.notes, o] })

  return <main className="chk-screen">
    <header className="chk-head">
      <button type="button" className="cartoon-back" aria-label={L('Zurück', 'Quay lại')} onClick={() => stage === 'record' && !entry.adventureSaved ? setStage('do') : back()}><BackArrow /></button>
      <div className="chk-track">
        <span>{L('Aufgabe', 'Bài')} {index + 1}/{tasks.length} · {groupLabel(groupOf(index))}</span>
        <i><b style={{ width: `${((index + (stage === 'record' ? .5 : 0)) / tasks.length) * 100}%` }} /></i>
      </div>
      <button type="button" className="chk-later" onClick={leave}>{L('Später', 'Để sau')}</button>
    </header>

    {stage === 'do' ? <section className="chk-body" key="do">
      <div className="chk-card chk-task">
        <h1>{text.title}</h1>
        <p>{text.detail}</p>
      </div>

      <div className="chk-hero">
        <img className="chk-actor" src="/vestibu/coach-character.webp" alt="" draggable={false} />
        {timed
          ? <div className={`chk-dial ${running ? 'is-on' : ''}`} role="timer" aria-label={L(`${seconds} von 30 Sekunden`, `${seconds} trên 30 giây`)}>
              <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="44" pathLength={TIMED_MAX} strokeDasharray={`${seconds} ${TIMED_MAX}`} /></svg>
              <strong>{seconds}<small>/ 30 {L('Sek.', 'giây')}</small></strong>
            </div>
          : <div className="chk-goal"><strong>{max}</strong><small>{text.unit}</small></div>}
      </div>

      <p className="chk-safe">{L('Stuhl in Reichweite. Bei Schwindel stoppen und hinsetzen.', 'Để ghế trong tầm với. Chóng mặt thì dừng lại và ngồi xuống.')}</p>

      <div className="chk-actions">
        {timed
          ? <button type="button" className="chk-primary" onClick={() => running ? stop(seconds) : startTimer()}>{running ? L('Stopp', 'Dừng') : L('Timer starten', 'Bắt đầu bấm giờ')}</button>
          : <button type="button" className="chk-primary" onClick={doneCount}>{L('Fertig – Ergebnis eintragen', 'Xong – ghi kết quả')}</button>}
        {!running && <button type="button" className="chk-link" onClick={notSafe}>{L('Nicht sicher durchführbar', 'Không thể làm an toàn')}</button>}
      </div>
    </section>

    : <section className="chk-body" key="record">
      <div className="chk-card chk-task is-small"><h1>{text.title}</h1></div>

      {skipped
        ? <div className="chk-card chk-skip"><b>{L('Übersprungen', 'Đã bỏ qua')}</b><p>{L('Nicht sicher durchführbar – das ist völlig in Ordnung.', 'Không thể làm an toàn – hoàn toàn không sao cả.')}</p></div>
        : <>
          <div className="chk-card">
            <h2>{L('Dein Ergebnis', 'Kết quả của bạn')}</h2>
            <div className="chk-stepper">
              <button type="button" aria-label={L('Weniger', 'Bớt')} onClick={() => setNum((Number.isFinite(num) ? num : 0) - step)}><Minus size={26} strokeWidth={3} /></button>
              <label><input aria-label={text.unit} inputMode="decimal" value={entry.value} onChange={e => update({ value: e.target.value.replace(',', '.') })} /><small>{text.unit}</small></label>
              <button type="button" aria-label={L('Mehr', 'Thêm')} onClick={() => setNum((Number.isFinite(num) ? num : 0) + step)}><Plus size={26} strokeWidth={3} /></button>
            </div>
          </div>

          <div className="chk-card">
            <h2>{L('Wie sicher hast du dich gefühlt?', 'Bạn thấy vững đến mức nào?')}</h2>
            <div className="chk-rating">{Array.from({ length: 10 }, (_, i) => i + 1).map(n => <button key={n} type="button" aria-pressed={entry.safety === n} onClick={() => update({ safety: n })}>{n}</button>)}</div>
            <div className="chk-scale"><span>{L('unsicher', 'chưa vững')}</span><span>{L('sehr sicher', 'rất vững')}</span></div>
          </div>

          <div className="chk-card">
            <h2>{L('Ist dir etwas aufgefallen?', 'Bạn có nhận thấy gì không?')} <small>{L('optional', 'không bắt buộc')}</small></h2>
            <div className="chk-chips">{observations.filter(o => o !== 'Abbruch').map(o => <button key={o} type="button" aria-pressed={entry.notes.includes(o)} onClick={() => toggleNote(o)}>{obsLabel(o)}</button>)}</div>
          </div>
        </>}

      <div className="chk-actions">
        <button type="button" className="chk-primary" disabled={!valid} onClick={() => { update({ adventureSaved: true }); next() }}>{last ? L('Speichern und abschließen', 'Lưu và hoàn thành') : L('Speichern – nächste Aufgabe', 'Lưu – sang bài tiếp')}</button>
        <button type="button" className="chk-link" onClick={() => { update({ value: '', safety: null, notes: [], adventureSaved: false }); setSeconds(0); setStage('do') }}>{L('Aufgabe wiederholen', 'Làm lại bài này')}</button>
      </div>
    </section>}
  </main>
}
