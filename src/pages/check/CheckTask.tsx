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
  const [notesOpen, setNotesOpen] = useState(entry.notes.some(n => n !== 'Abbruch'))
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
      <div className="chk-title"><h1>{text.title}</h1><p>{text.detail}</p></div>

      <div className="chk-hero">
        {timed
          ? <div className="chk-dial" role="timer" aria-label={L(`${seconds} von 30 Sekunden`, `${seconds} trên 30 giây`)}>
              <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="44" pathLength={TIMED_MAX} strokeDasharray={`${seconds} ${TIMED_MAX}`} /></svg>
              <strong>{seconds}<small>{L('von 30 Sek.', 'trên 30 giây')}</small></strong>
            </div>
          : <div className="chk-dial is-goal"><strong>{max}<small>{text.unit}</small></strong></div>}
        <img className="chk-actor" src="/vestibu/coach-character.webp" alt="" draggable={false} />
      </div>

      <div className="chk-actions">
        <p className="chk-safe">{L('Stuhl in Reichweite · bei Schwindel hinsetzen', 'Ghế trong tầm với · chóng mặt thì ngồi xuống')}</p>
        {timed
          ? <button type="button" className="chk-primary" onClick={() => running ? stop(seconds) : startTimer()}>{running ? L('Stopp', 'Dừng') : L('Timer starten', 'Bắt đầu bấm giờ')}</button>
          : <button type="button" className="chk-primary" onClick={doneCount}>{L('Fertig', 'Đã làm xong')}</button>}
        <button type="button" className="chk-link" style={{ visibility: running ? 'hidden' : undefined }} onClick={notSafe}>{L('Nicht sicher durchführbar', 'Không thể làm an toàn')}</button>
      </div>
    </section>

    : <section className="chk-body" key="record">
      <div className="chk-title"><h1>{text.title}</h1></div>

      {skipped
        ? <div className="chk-cart chk-skip"><p>{L('Übersprungen – das ist völlig in Ordnung.', 'Đã bỏ qua – hoàn toàn không sao cả.')}</p></div>
        : <>
          <div className="chk-cart">
            <span className="chk-cart-label">{L('Ergebnis', 'Kết quả')}</span>
            <div className="chk-stepper">
              <button type="button" aria-label={L('Weniger', 'Bớt')} onClick={() => setNum((Number.isFinite(num) ? num : 0) - step)}><Minus size={28} strokeWidth={3.5} /></button>
              <label><input aria-label={text.unit} inputMode="decimal" value={entry.value} onChange={e => update({ value: e.target.value.replace(',', '.') })} /><small>{text.unit}</small></label>
              <button type="button" aria-label={L('Mehr', 'Thêm')} onClick={() => setNum((Number.isFinite(num) ? num : 0) + step)}><Plus size={28} strokeWidth={3.5} /></button>
            </div>
          </div>

          <div className="chk-cart">
            <span className="chk-cart-label">{L('Wie sicher?', 'Bạn thấy vững đến đâu?')}</span>
            <SafetySlider value={entry.safety} onChange={v => update({ safety: v })} />
          </div>

          <div className="chk-notes">
            {!notesOpen
              ? <button type="button" className="chk-notes-open" onClick={() => setNotesOpen(true)}>+ {L('Notiz hinzufügen', 'Thêm ghi chú')}{entry.notes.length ? ` (${entry.notes.length})` : ''}</button>
              : <div className="chk-chips">{observations.filter(o => o !== 'Abbruch').map(o => <button key={o} type="button" aria-pressed={entry.notes.includes(o)} onClick={() => toggleNote(o)}>{obsLabel(o)}</button>)}</div>}
          </div>
        </>}

      <div className="chk-actions">
        <button type="button" className="chk-primary" disabled={!valid} onClick={() => { update({ adventureSaved: true }); next() }}>{last ? L('Speichern und abschließen', 'Lưu và hoàn thành') : L('Weiter', 'Lưu và tiếp tục')}</button>
        <button type="button" className="chk-link" onClick={() => { update({ value: '', safety: null, notes: [], adventureSaved: false }); setSeconds(0); setStage('do') }}>{L('Aufgabe wiederholen', 'Làm lại bài này')}</button>
      </div>
    </section>}
  </main>
}

// Felt safety 1-10 as a chunky drag bar with a face that brightens as the value rises.
function SafetySlider({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const v = value ?? 5
  const set = value !== null
  const hue = Math.round(8 + (v - 1) * 13) // coral → gold → mint
  const smile = (v - 5.5) * 2.2 // mouth curve
  return <div className={`chk-slider ${set ? '' : 'is-unset'}`} style={{ ['--pct' as string]: `${((v - 1) / 9) * 100}%`, ['--face' as string]: `hsl(${hue} 85% 58%)` }}>
    <div className="chk-face" aria-hidden="true">
      <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" /><circle cx="22" cy="27" r="4" className="e" /><circle cx="42" cy="27" r="4" className="e" /><path d={`M19 ${42 - smile} Q32 ${42 + smile} 45 ${42 - smile}`} /></svg>
      <b>{set ? v : '?'}</b>
    </div>
    <input type="range" min={1} max={10} step={1} value={v} aria-label={L('Gefühlte Sicherheit 1 bis 10', 'Mức vững từ 1 đến 10')} aria-valuetext={set ? String(v) : L('nicht gewählt', 'chưa chọn')}
      onChange={e => onChange(Number(e.target.value))} onPointerDown={() => { if (!set) onChange(v) }} />
    <div className="chk-scale"><span>{L('unsicher', 'chưa vững')}</span><span>{set ? '' : L('Ziehen zum Wählen', 'Kéo để chọn')}</span><span>{L('sehr sicher', 'rất vững')}</span></div>
  </div>
}
